import { NextRequest, NextResponse } from 'next/server';
import type { AIResponse, KnowledgeBaseArticle } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description } = body as { title: string; description: string };

    if (!title || !description) {
      return NextResponse.json({ error: 'Missing title or description' }, { status: 400 });
    }

    const { ChatOpenAI, OpenAIEmbeddings } = await import('@langchain/openai');
    const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');
    const { createSupabaseServiceClient } = await import('@/lib/supabase-server');

    // Step 1: Generate embedding
    const embeddings = new OpenAIEmbeddings({
      apiKey: process.env.OPENAI_API_KEY,
      model: 'text-embedding-ada-002',
    });

    const queryEmbedding = await embeddings.embedQuery(`${title}\n${description}`);

    // Step 2: Semantic KB search
    const supabase = await createSupabaseServiceClient();
    const { data: kbResults } = await supabase.rpc('match_knowledge_base', {
      query_embedding: queryEmbedding,
      match_threshold: 0.7,
      match_count: 3,
    });

    const sources: KnowledgeBaseArticle[] = (kbResults ?? []) as KnowledgeBaseArticle[];
    const kbContext =
      sources.length > 0
        ? sources.map((doc, i) => `[Article ${i + 1}: ${doc.title}]\n${doc.content}`).join('\n\n')
        : 'No directly relevant knowledge base articles found.';

    // Step 3: LangChain completion
    const model = new ChatOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      model: 'gpt-4o-mini',
      temperature: 0.3,
      maxTokens: 600,
    });

    const messages = [
      new SystemMessage(
        `You are a helpful customer support AI assistant. Analyze the support ticket and provide a clear, 
        structured reply based on the knowledge base context. Be empathetic, concise, and always note that 
        a human agent will follow up if needed. Format in Markdown with bullet points and headers.`
      ),
      new HumanMessage(
        `Support Ticket Title: ${title}\n\nTicket Description: ${description}\n\nKnowledge Base:\n${kbContext}\n\nProvide a helpful initial response.`
      ),
    ];

    const response = await model.invoke(messages);
    const reply =
      typeof response.content === 'string'
        ? response.content
        : response.content.map((c) => (c.type === 'text' ? c.text : '')).join('');

    const result: AIResponse = {
      reply,
      sources,
      confidence: sources.length > 0 ? 0.85 : 0.5,
    };

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI analysis failed';
    console.error('AI analyze error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
