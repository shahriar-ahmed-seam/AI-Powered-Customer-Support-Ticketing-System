import { BookOpen, Bot, Sparkles, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { renderMarkdown } from '../lib/renderMarkdown';
import type { Message } from '@/lib/types';

interface MessageBubbleProps {
  message: Message;
  /** Map of profile id → display name. */
  profileNames: Map<string, string>;
  /** The id of the viewing user, to right-align their own messages. */
  currentUserId: string;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({ message, profileNames, currentUserId }: MessageBubbleProps) {
  const time = formatTime(message.created_at);

  // ---- AI message ----
  if (message.is_ai_generated) {
    const sources = Array.isArray(message.metadata?.kb_sources)
      ? (message.metadata.kb_sources as string[])
      : [];
    const confidence =
      typeof message.metadata?.confidence === 'number'
        ? (message.metadata.confidence as number)
        : null;

    return (
      <div className="flex gap-3 animate-fade-in-up">
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10">
          <Bot className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0 max-w-[85%] flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="text-xs font-medium text-primary">AI Assistant</span>
            <Badge variant="info" className="h-4 py-0">
              <Sparkles className="h-2.5 w-2.5" /> AI
            </Badge>
            <span className="nums text-xs text-muted-foreground">{time}</span>
          </div>
          <div className="rounded-2xl rounded-tl-sm border border-primary/10 bg-primary/[0.06] p-3">
            <div className="ai-message">{renderMarkdown(message.content)}</div>

            {(sources.length > 0 || confidence !== null) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-primary/10 pt-2 text-xs text-muted-foreground">
                {sources.length > 0 && (
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    Sources: {sources.join(', ')}
                  </span>
                )}
                {confidence !== null && (
                  <span className="nums">Confidence: {Math.round(confidence * 100)}%</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---- Human message ----
  const isSelf = message.sender_id === currentUserId;
  const senderName = message.sender_id
    ? profileNames.get(message.sender_id) ?? 'Support Agent'
    : 'Support Agent';

  return (
    <div className={cn('flex gap-3 animate-fade-in-up', isSelf && 'flex-row-reverse')}>
      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary">
        <User className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className={cn('flex min-w-0 max-w-[78%] flex-col', isSelf && 'items-end')}>
        <div className={cn('mb-1 flex items-center gap-2', isSelf && 'flex-row-reverse')}>
          <span className="text-xs font-medium">{senderName}</span>
          <span className="nums text-xs text-muted-foreground">{time}</span>
        </div>
        <div
          className={cn(
            'whitespace-pre-wrap break-words rounded-2xl p-3 text-sm leading-relaxed',
            isSelf
              ? 'rounded-tr-sm bg-primary text-primary-foreground'
              : 'rounded-tl-sm bg-secondary text-secondary-foreground'
          )}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}
