import type Ionicons from '@expo/vector-icons/Ionicons';

import { formatDateTime, formatInr, type StepState } from '@/lib/api';
import type { AppOrder, OrderKind } from '@/lib/orders';

// One row in History / one thing to track: an order placed from the app.

export type Activity = {
  key: string;
  kind: OrderKind;
  title: string;
  amountLabel: string;
  subtitle: string;
  createdAt: string;
  state: StepState;
  statusLabel: string;
  order: AppOrder;
};

export type Step = {
  title: string;
  detail: string;
  state: StepState;
};

export const KIND_ICONS: Record<Activity['kind'], keyof typeof Ionicons.glyphMap> = {
  dsc: 'finger-print',
  loan: 'cash',
  'credit-card': 'card',
  scf: 'document-text',
  arthpay: 'globe',
  sim: 'phone-portrait',
  mbbs: 'school',
  token: 'key',
};

export function orderActivity(o: AppOrder): Activity {
  let state: StepState = 'pending';
  let statusLabel = 'Submitted';
  if (o.kind === 'loan' && o.loanStatus) {
    const s = o.loanStatus.toUpperCase();
    if (s === 'DISBURSED') state = 'done';
    if (/REJECT|CANCEL/.test(s)) state = 'failed';
    statusLabel = s === 'DISBURSED' ? 'Disbursed' : s === 'APPROVED' ? 'Approved' : state === 'failed' ? 'Rejected' : 'In Review';
  }
  return {
    key: `order:${o.id}`,
    kind: o.kind,
    title: o.title,
    amountLabel: o.amountLabel ?? (o.amount ? formatInr(o.amount) : ''),
    subtitle: o.subtitle,
    createdAt: o.createdAt,
    state,
    statusLabel,
    order: o,
  };
}

// The service steps each request goes through. Only loans have a live status API, so for
// the others just the submission is confirmed; our team updates customers by phone/email.
const SERVICE_STEPS: Record<Exclude<OrderKind, 'loan'>, [string, string][]> = {
  dsc: [
    ['Verification & Video KYC', 'Our team contacts you to verify documents'],
    ['Payment', 'Secure payment link sent to your mobile and email'],
    ['CA Approval', 'Certifying Authority approves your certificate'],
    ['Certificate Issued', 'DSC delivered on your USB token'],
  ],
  'credit-card': [
    ['Specialist Call', 'Our card specialist calls to confirm your details'],
    ['Bank Application', 'Application submitted with the issuing bank'],
    ['Card Approved', 'Usually within 24–48 hours of bank review'],
  ],
  scf: [
    ['Business Assessment', 'Our finance team reviews your requirement'],
    ['Documents & Offer', 'KYC, GST and invoice review, then a financing offer'],
    ['Funds Disbursed', 'Working capital released against your invoices/POs'],
  ],
  arthpay: [
    ['Onboarding Call', 'Our team reviews your export details and contacts you'],
    ['Account Setup', 'KYC and documentation to start receiving payments'],
    ['Receiving Payments', 'Overseas payments settled in INR to your bank'],
  ],
  sim: [
    ['Plan Confirmation', 'Our team confirms the right plan for your trip'],
    ['Payment', 'Secure payment link sent to your mobile and email'],
    ['SIM Delivered', 'eSIM QR code by email or physical SIM delivered'],
  ],
  mbbs: [
    ['Counsellor Call', 'A counsellor calls to discuss your NEET details'],
    ['College Shortlist', 'Options matched to your score, category and budget'],
    ['Counselling Support', 'Help with registration and choice filling each round'],
  ],
  token: [
    ['Order Confirmation', 'Our team confirms the token type, quantity and price'],
    ['Payment', 'Secure payment link sent to your mobile and email'],
    ['Token Delivered', 'Shipped to the delivery address you gave'],
  ],
};

export function orderSteps(o: AppOrder): Step[] {
  const submitted: Step = { title: 'Request Submitted', detail: formatDateTime(o.createdAt), state: 'done' };
  if (o.kind === 'loan') {
    if (o.loanStages?.length) {
      return o.loanStages.map((s) => ({
        title: s.label,
        detail: s.isCurrent ? 'Current stage' : s.reached ? 'Completed' : 'Pending',
        state: s.reached ? 'done' : 'pending',
      }));
    }
    return [
      submitted,
      { title: 'Document & Credit Review', detail: 'Pending', state: 'pending' },
      { title: 'Loan Approved', detail: 'Pending', state: 'pending' },
      { title: 'Amount Disbursed', detail: 'Pending', state: 'pending' },
    ];
  }
  return [submitted, ...SERVICE_STEPS[o.kind].map(([title, detail]) => ({ title, detail, state: 'pending' as const }))];
}
