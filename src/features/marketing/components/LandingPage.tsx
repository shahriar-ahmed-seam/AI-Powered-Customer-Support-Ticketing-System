import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Check,
  Clock,
  Gauge,
  KanbanSquare,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PRICING, FREE_FEATURES, PREMIUM_FEATURES, FAQ_ITEMS } from '@/features/billing/config';
import { IMAGERY, UNSPLASH_ATTRIBUTION } from '@/features/marketing/imagery';
import { MarketingNav } from './MarketingNav';

const STATS = [
  { value: '< 30s', label: 'Median first response' },
  { value: '92%', label: 'Auto-resolved by AI' },
  { value: '4.9/5', label: 'Customer satisfaction' },
  { value: '24/7', label: 'Always-on coverage' },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: 'AI triage in seconds',
    body: 'Every ticket is classified, prioritized, and answered from your knowledge base the moment it lands — no queue, no waiting.',
    image: IMAGERY.features.triage,
  },
  {
    icon: KanbanSquare,
    title: 'Real-time agent board',
    body: 'A live drag-and-drop Kanban keeps your team in sync. Status, priority, and ownership update instantly across every screen.',
    image: IMAGERY.features.realtime,
  },
  {
    icon: MessageSquareText,
    title: 'Knowledge that learns',
    body: 'Semantic search over your docs means answers get sharper over time. Customers get accurate help; agents get superpowers.',
    image: IMAGERY.features.knowledge,
  },
];

const STEPS = [
  {
    icon: MessageSquareText,
    title: 'Customer submits a ticket',
    body: 'A clean, guided form captures intent, priority, and context in seconds.',
  },
  {
    icon: Bot,
    title: 'AI responds instantly',
    body: 'The assistant triages, drafts a grounded answer, and routes anything it cannot resolve.',
  },
  {
    icon: ShieldCheck,
    title: 'Agents close the loop',
    body: 'Your team picks up escalations on a live board with full history and SLAs in view.',
  },
];

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MarketingNav />

      {/* ============================ HERO ============================ */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
        <Image
          src={IMAGERY.hero}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-center"
        />
        {/* Cinematic legibility wash */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/85 via-background/70 to-background" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.28),transparent_55%)]" />

        <div className="container mx-auto max-w-7xl px-4 py-32">
          <div className="max-w-3xl">
            <Badge
              variant="secondary"
              className="mb-6 animate-fade-in gap-1.5 border border-border/60 px-3 py-1 text-xs backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Now with grounded, knowledge-aware AI
            </Badge>

            <h1 className="animate-fade-in-up text-balance text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Support that answers
              <span className="block bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent">
                before customers wait.
              </span>
            </h1>

            <p className="mt-6 max-w-xl animate-fade-in-up text-pretty text-lg leading-relaxed text-muted-foreground [animation-delay:80ms]">
              SupportAI triages every ticket, drafts a grounded reply in seconds, and hands the
              hard ones to your team on a real-time board. Less waiting, happier customers, calmer
              agents.
            </p>

            <div className="mt-9 flex animate-fade-in-up flex-col gap-3 sm:flex-row [animation-delay:160ms]">
              <Link href="/login">
                <Button size="lg" className="group h-12 w-full gap-2 px-7 text-base sm:w-auto">
                  Start free — no card
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  size="lg"
                  variant="secondary"
                  className="h-12 w-full gap-2 px-7 text-base backdrop-blur sm:w-auto"
                >
                  <Gauge className="h-4 w-4" />
                  Explore live demo
                </Button>
              </Link>
            </div>

            <div className="mt-10 flex animate-fade-in items-center gap-4 [animation-delay:240ms]">
              <div className="flex -space-x-3">
                {IMAGERY.avatars.map((src, i) => (
                  <span
                    key={i}
                    className="relative h-10 w-10 overflow-hidden rounded-full ring-2 ring-background"
                  >
                    <Image src={src} alt="" fill sizes="40px" className="object-cover" />
                  </span>
                ))}
              </div>
              <div className="text-sm">
                <div className="flex items-center gap-1 text-warning">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-0.5 text-muted-foreground">
                  Loved by <span className="font-semibold text-foreground">2,400+</span> support
                  teams
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats band anchored to hero base */}
        <div className="absolute inset-x-0 bottom-0 border-t border-border/50 bg-background/40 backdrop-blur-md">
          <div className="container mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 py-6 sm:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="px-2 text-center sm:text-left">
                <div className="nums text-2xl font-bold tracking-tight sm:text-3xl">{s.value}</div>
                <div className="mt-1 text-xs text-muted-foreground sm:text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================== FEATURES ========================== */}
      <section id="features" className="container mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Capabilities</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything a modern support desk needs
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground">
            Purpose-built for speed and clarity — from the first AI reply to the final resolution.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <article
              key={f.title}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-elevation-low transition-all duration-300 ease-settle hover:-translate-y-1 hover:shadow-elevation-high"
            >
              <div className="relative h-44 overflow-hidden">
                <Image
                  src={f.image}
                  alt=""
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-settle group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/90 shadow-glow-primary backdrop-blur">
                  <f.icon className="h-5 w-5 text-primary-foreground" />
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold tracking-tight">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ========================== HOW IT WORKS ========================== */}
      <section id="how" className="relative scroll-mt-24 border-y border-border bg-secondary/30 py-24 sm:py-32">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                From question to resolution in three steps
              </h2>
              <p className="mt-4 text-muted-foreground">
                The AI does the heavy lifting. Your team stays focused on the conversations that
                truly need a human.
              </p>

              <ol className="mt-10 space-y-8">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
                        <s.icon className="h-5 w-5" />
                      </span>
                      {i < STEPS.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
                    </div>
                    <div className="pb-2">
                      <h3 className="font-semibold tracking-tight">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-border shadow-elevation-high">
              <Image
                src={IMAGERY.product}
                alt="SupportAI dashboard in use"
                width={1100}
                height={760}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* ========================== PRICING ========================== */}
      <section id="pricing" className="container mx-auto max-w-7xl scroll-mt-24 px-4 py-24 sm:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Pricing</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, honest pricing
          </h2>
          <p className="mt-4 text-muted-foreground">
            Start free forever. Upgrade when you need priority SLAs and a dedicated agent.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
          {/* Free */}
          <div className="flex flex-col rounded-2xl border border-border bg-card p-8 shadow-elevation-low">
            <h3 className="text-lg font-semibold">{PRICING.free.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{PRICING.free.tagline}</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-bold tracking-tight">${PRICING.free.price}</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <ul className="mt-8 space-y-3 text-sm">
              {FREE_FEATURES.map((f) => (
                <li
                  key={f.text}
                  className={f.included ? 'flex items-center gap-2.5' : 'flex items-center gap-2.5 text-muted-foreground/60'}
                >
                  <Check className={f.included ? 'h-4 w-4 text-success' : 'h-4 w-4 opacity-30'} />
                  {f.text}
                </li>
              ))}
            </ul>
            <Link href="/login" className="mt-8">
              <Button variant="secondary" className="w-full">
                Get started free
              </Button>
            </Link>
          </div>

          {/* Premium */}
          <div className="relative flex flex-col rounded-2xl border border-primary/40 bg-card p-8 shadow-glow-primary">
            <Badge className="absolute -top-3 left-8 gap-1">
              <Star className="h-3 w-3 fill-current" /> Most popular
            </Badge>
            <h3 className="text-lg font-semibold">{PRICING.premium.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{PRICING.premium.tagline}</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className="text-4xl font-bold tracking-tight">${PRICING.premium.price}</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <ul className="mt-8 space-y-3 text-sm">
              {PREMIUM_FEATURES.map((f) => (
                <li key={f.text} className="flex items-center gap-2.5">
                  <f.icon className="h-4 w-4 text-primary" />
                  {f.text}
                </li>
              ))}
            </ul>
            <Link href="/login" className="mt-8">
              <Button className="w-full gap-2">
                <Zap className="h-4 w-4" />
                Upgrade to Premium
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================== FAQ ========================== */}
      <section id="faq" className="border-t border-border bg-secondary/30 py-24 scroll-mt-24 sm:py-32">
        <div className="container mx-auto max-w-3xl px-4">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">FAQ</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              Questions, answered
            </h2>
          </div>
          <dl className="mt-12 divide-y divide-border">
            {FAQ_ITEMS.map((item) => (
              <div key={item.q} className="py-6">
                <dt className="flex items-start gap-2 font-medium">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {item.q}
                </dt>
                <dd className="mt-2 pl-6 text-sm leading-relaxed text-muted-foreground">{item.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ========================== CTA BAND ========================== */}
      <section className="relative isolate overflow-hidden">
        <Image src={IMAGERY.ctaBand} alt="" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-background/80" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.3),transparent_60%)]" />
        <div className="container mx-auto max-w-3xl px-4 py-28 text-center">
          <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
            Give every customer an instant, accurate answer
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground">
            Set up in minutes. Run the full experience in mock mode with zero external services, or
            connect Supabase, Stripe, and your model of choice when you are ready.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/login">
              <Button size="lg" className="h-12 w-full gap-2 px-8 text-base sm:w-auto">
                Start free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button size="lg" variant="secondary" className="h-12 w-full px-8 text-base sm:w-auto">
                Compare plans
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================== FOOTER ========================== */}
      <footer className="border-t border-border bg-background">
        <div className="container mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-10 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </span>
            <span className="text-sm font-semibold">SupportAI</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} SupportAI. Built with Next.js.{' '}
            <a
              href={UNSPLASH_ATTRIBUTION.href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 hover:underline"
            >
              {UNSPLASH_ATTRIBUTION.label}
            </a>
            .
          </p>
        </div>
      </footer>
    </div>
  );
}
