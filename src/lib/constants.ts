export const APP_NAME = 'NEXBIO';
export const APP_DESCRIPTION = 'AI-powered portfolio and link-in-bio builder';
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://nexbio.me';

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    features: [
      'AI portfolio generation',
      '1 portfolio page',
      'Basic templates',
      'Portfolio analytics',
      'nexbio.me/username URL',
    ],
    limits: {
      aiGenerationsPerDay: 5,
    },
  },
  pro: {
    name: 'Pro',
    price: 9,
    features: [
      'Unlimited AI generations',
      '1 portfolio page',
      'Premium templates',
      'Advanced analytics',
      'nexbio.me/username URL',
      'Priority support',
      'Custom meta tags',
    ],
    limits: {
      aiGenerationsPerDay: -1, // unlimited
    },
  },
} as const;

export const TEMPLATE_CATEGORIES = [
  'all',
  'developer',
  'designer',
  'photographer',
  'writer',
  'creator',
  'business',
  'minimal',
] as const;

export const AI_MODEL = 'gemini-1.5-flash';
