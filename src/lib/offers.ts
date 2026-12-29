import type Ionicons from '@expo/vector-icons/Ionicons';
import type { Href } from 'expo-router';

// Current offers. Each one comes from the app or bookfxorder.com — update this list when
// offers change; the home banner shows the first one.

export type Offer = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  cta: string;
  route: Href;
};

export const OFFERS: Offer[] = [
  {
    id: 'first-transfer-cashback',
    badge: 'Money Transfer',
    title: 'Get ₹50 Cashback',
    subtitle: 'on Your First Transfer',
    description: 'Send money from India to Nepal with BookFXOrder for the first time and get ₹50 cashback.',
    highlights: [
      'Valid on your first Indo-Nepal money transfer',
      'Fast, secure transfers to Nepal',
      'Track your transfer in the app',
    ],
    icon: 'gift',
    color: '#1E4FD8',
    cta: 'Send Money Now',
    route: '/transfer',
  },
  {
    id: 'dsc-free-usb-token',
    badge: 'Digital Signature',
    title: 'Free USB Token',
    subtitle: 'with Sign + Encrypt & DGFT DSC plans',
    description: 'Apply for a Class 3 Digital Signature Certificate on a Sign + Encrypt or DGFT plan and get the USB token free.',
    highlights: [
      'Free USB token on Sign + Encrypt and DGFT plans',
      'DSC approved within 2–4 hours',
      'Apply fully online with Video KYC',
    ],
    icon: 'key',
    color: '#059669',
    cta: 'Apply for DSC',
    route: '/digital-signature',
  },
  {
    id: 'credit-card-zero-fee',
    badge: 'Credit Cards',
    title: '₹0 Advisory Fees',
    subtitle: 'on credit card applications',
    description: 'Compare cards from leading banks, check your eligibility for free, and apply with no advisory fees.',
    highlights: [
      'Lifetime-free and zero annual fee cards available',
      'Up to 10% cashback cards on dining & groceries',
      'Free eligibility check',
    ],
    icon: 'card',
    color: '#C026D3',
    cta: 'View Cards',
    route: '/credit-cards',
  },
];

export function findOffer(id: string | undefined) {
  return OFFERS.find((o) => o.id === id);
}
