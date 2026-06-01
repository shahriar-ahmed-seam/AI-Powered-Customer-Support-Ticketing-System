import { Bot, Clock, Crown, Shield, Star, Zap, type LucideIcon } from 'lucide-react';

export interface FreeFeature {
  text: string;
  included: boolean;
}

export interface PremiumFeature {
  icon: LucideIcon;
  text: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const PRICING = {
  free: { name: 'Free', price: 0, tagline: 'Perfect for individuals and small teams' },
  premium: { name: 'Premium', price: 29, tagline: 'Priority support for businesses and power users' },
  boost: { price: 5 },
} as const;

export const FREE_FEATURES: FreeFeature[] = [
  { text: 'Unlimited support tickets', included: true },
  { text: 'AI-powered instant responses', included: true },
  { text: 'Real-time ticket tracking', included: true },
  { text: '4-hour response SLA', included: true },
  { text: '1-hour response SLA', included: false },
  { text: 'Priority agent queue', included: false },
  { text: 'Dedicated agent', included: false },
];

export const PREMIUM_FEATURES: PremiumFeature[] = [
  { icon: Clock, text: '1-hour response SLA (vs 4-hour standard)' },
  { icon: Star, text: 'Priority queue — agents see your tickets first' },
  { icon: Shield, text: 'Dedicated support agent assignment' },
  { icon: Bot, text: 'Advanced AI with deeper knowledge base access' },
  { icon: Crown, text: 'Premium badge on your profile' },
  { icon: Zap, text: 'Unlimited ticket boosts included' },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'What is the SLA difference?',
    a: 'Free users get responses within 4 hours. Premium users get responses within 1 hour, guaranteed.',
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes, cancel your Premium subscription anytime from Settings → Billing. Your benefits continue until the end of the billing period.',
  },
  {
    q: 'What happens to my tickets if I downgrade?',
    a: 'All existing tickets and history are preserved. New tickets are processed under Free-tier SLAs.',
  },
  {
    q: 'Is there a team plan?',
    a: 'Team plans with multiple seats and shared billing are coming soon. Contact us for early access.',
  },
];
