import { NextRequest, NextResponse } from 'next/server';
import type { KnowledgeBaseArticle } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query } = body as { query: string };

    if (!query) {
      return NextResponse.json({ error: 'Missing query' }, { status: 400 });
    }

    const { OpenAIEmbeddings } = await import('@langchain/openai');
    const { createSupabaseServerClient } = await import('@/lib/supabase-server');

    const embeddings = new OpenAIEmbeddings({
      apiKey: process.env.OPENAI_API_KEY,
      model: 'text-embedding-ada-002',
    });

    const queryEmbedding = await embeddings.embedQuery(query);
    const supabase = await createSupabaseServerClient();

    const { data } = await supabase.rpc('match_knowledge_base', {
      query_embedding: queryEmbedding,
      match_threshold: 0.65,
      match_count: 5,
    });

    return NextResponse.json(data as KnowledgeBaseArticle[]);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'KB search failed';
    console.error('KB search error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
