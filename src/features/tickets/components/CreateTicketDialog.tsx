'use client';

import { useState, type FormEvent } from 'react';
import { Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { ticketService } from '@/lib/services/ticketService';
import { aiService } from '@/lib/services/aiService';
import { PRIORITY_META } from '@/config/tickets';
import type { Ticket, TicketPriority } from '@/lib/types';

const DESCRIPTION_LIMIT = 2000;
const TITLE_LIMIT = 120;
const PRIORITY_ORDER: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];

const PRIORITY_HINT: Record<TicketPriority, string> = {
  low: 'General question',
  medium: "Something isn't working",
  high: 'Significant impact',
  urgent: 'Complete blocker',
};

interface CreateTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  onCreated: (ticket: Ticket) => void;
}

export function CreateTicketDialog({
  open,
  onOpenChange,
  userId,
  onCreated,
}: CreateTicketDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPriority('medium');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const ticket = await ticketService.createTicket(userId, { title, description, priority });
      await ticketService.addMessage(ticket.id, userId, description, false);

      toast({ title: 'Ticket created', description: 'AI is analyzing your issue…' });
      onCreated(ticket);
      resetForm();

      // Background AI triage — non-blocking.
      void (async () => {
        try {
          const ai = await aiService.analyzeTicket(title, description);
          await ticketService.addMessage(ticket.id, null, ai.reply, true, {
            kb_sources: ai.sources.map((s) => s.title),
            confidence: ai.confidence,
          });
          toast({
            title: 'AI response ready',
            description: 'The assistant suggested a solution.',
          });
        } catch {
          /* AI failures are non-fatal — a human agent will follow up. */
        }
      })();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create ticket';
      toast({ title: 'Error', description: msg, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary">
              <Plus className="h-4 w-4" />
            </span>
            Create support ticket
          </DialogTitle>
          <DialogDescription>
            Describe your issue and our AI will suggest solutions instantly.
          </DialogDescription>
        </DialogHeader>

        <form id="create-ticket-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ticket-title">
              Issue title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="ticket-title"
              placeholder="e.g. Cannot access my account after password change"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={TITLE_LIMIT}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <Label htmlFor="ticket-description">
                Detailed description <span className="text-destructive">*</span>
              </Label>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Sparkles className="h-3 w-3 text-primary" />
                more detail = better AI suggestions
              </span>
            </div>
            <Textarea
              id="ticket-description"
              placeholder="What were you doing, what happened, and any error messages you saw…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={5}
              maxLength={DESCRIPTION_LIMIT}
            />
            <p className="nums text-right text-xs text-muted-foreground">
              {description.length}/{DESCRIPTION_LIMIT}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ticket-priority">Priority</Label>
            <Select value={priority} onValueChange={(v) => setPriority(v as TicketPriority)}>
              <SelectTrigger id="ticket-priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRIORITY_ORDER.map((p) => (
                  <SelectItem key={p} value={p}>
                    <span className="mr-1">{PRIORITY_META[p].glyph}</span>
                    {PRIORITY_META[p].label} — {PRIORITY_HINT[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </form>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" form="create-ticket-form" isLoading={isSubmitting}>
            {!isSubmitting && <Plus className="h-4 w-4" />}
            {isSubmitting ? 'Submitting…' : 'Submit ticket'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
