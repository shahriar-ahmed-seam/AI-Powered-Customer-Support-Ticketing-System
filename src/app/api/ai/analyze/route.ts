import { NextRequest, NextResponse } from 'next/server';
import type { AIResponse, KnowledgeBaseArticle } from '@/lib/types';

/**
 * AI ticket triage endpoint.
 *
 * Provider is selected via `AI_PROVIDER`:
 *   - "ollama" → fully local models (default: gemma3:4b + nomic-embed-text),
 *                no API key required. Point OLLAMA_BASE_URL at your host.
 *   - "openai" → hosted OpenAI (gpt-4o-mini + text-embedding-ada-002).
 *
 * Both paths run the same retrieval-augmented flow: embed the query, match
 * against the pgvector knowledge base, then complete a grounded reply.
 */

const PROVIDER = (process.env.AI_PROVIDER ?? 'openai').toLowerCase();
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
const OLLAMA_CHAT_MODEL = process.env.OLLAMA_CHAT_MODEL ?? 'gemma3:4b';
const OLLAMA_EMBED_MODEL = process.env.OLLAMA_EMBED_MODEL ?? 'nomic-embed-text';

const SYSTEM_PROMPT = `You are a helpful customer support AI assistant. Analyze the support ticket and provide a clear, structured reply grounded in the provided knowledge base context. Be empathetic and concise, and always note that a human agent will follow up if needed. Format the reply in Markdown with headers and bullet points.`;

function buildUserPrompt(title: string, description: string, kbContext: string) {
  return `Support Ticket Title: ${title}\n\nTicket Description: ${description}\n\nKnowledge Base:\n${kbContext}\n\nProvide a helpful initial response.`;
}

/* ------------------------------- Ollama ------------------------------- */

async function ollamaEmbed(text: string): Promise<number[]> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/embeddings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: OLLAMA_EMBED_MODEL, prompt: text }),
  });
  if (!res.ok) throw new Error(`Ollama embedding failed (${res.status})`);
  const json = (await res.json()) as { embedding: number[] };
  return json.embedding;
}

async function ollamaChat(system: string, user: string): Promise<string> {
  const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_CHAT_MODEL,
      stream: false,
      options: { temperature: 0.3 },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) throw new Error(`Ollama chat failed (${res.status})`);
  const json = (await res.json()) as { message?: { content?: string } };
  return json.message?.content ?? '';
}

/* ------------------------------- OpenAI ------------------------------- */

async function openaiEmbed(text: string): Promise<number[]> {
  const { OpenAIEmbeddings } = await import('@langchain/openai');
  const embeddings = new OpenAIEmbeddings({
    apiKey: process.env.OPENAI_API_KEY,
    model: 'text-embedding-ada-002',
  });
  return embeddings.embedQuery(text);
}

async function openaiChat(system: string, user: string): Promise<string> {
  const { ChatOpenAI } = await import('@langchain/openai');
  const { HumanMessage, SystemMessage } = await import('@langchain/core/messages');
  const model = new ChatOpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    model: 'gpt-4o-mini',
    temperature: 0.3,
    maxTokens: 600,
  });
  const response = await model.invoke([new SystemMessage(system), new HumanMessage(user)]);
  return typeof response.content === 'string'
    ? response.content
    : response.content.map((c) => (c.type === 'text' ? c.text : '')).join('');
}

/* ------------------------------- Route ------------------------------- */

export async function POST(request: NextRequest) {
  try {
    const { title, description } = (await request.json()) as {
      title: string;
      description: string;
    };

    if (!title || !description) {
      return NextResponse.json({ error: 'Missing title or description' }, { status: 400 });
    }

    const useOllama = PROVIDER === 'ollama';
    const query = `${title}\n${description}`;

    // Step 1 — embed the query with the selected provider.
    const queryEmbedding = useOllama ? await ollamaEmbed(query) : await openaiEmbed(query);

    // Step 2 — semantic KB search over pgvector.
    const { createSupabaseServiceClient } = await import('@/lib/supabase-server');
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

    // Step 3 — grounded completion.
    const userPrompt = buildUserPrompt(title, description, kbContext);
    const reply = useOllama
      ? await ollamaChat(SYSTEM_PROMPT, userPrompt)
      : await openaiChat(SYSTEM_PROMPT, userPrompt);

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
