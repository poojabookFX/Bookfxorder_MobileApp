import { api } from '@/lib/api';

// Website endpoints behind the service forms on bookfxorder.com. Request bodies match the
// ones the website's own forms send.

export const CONTACT_SUBJECTS = [
  'General Inquiry',
  'Indo-Nepal Transfer',
  'Digital Signature (DSC)',
  'Loans',
  'Credit Cards',
  'Partnership / Business',
  'Other',
] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export type ContactRequest = {
  name: string;
  email: string;
  phone: string;
  subject: ContactSubject;
  message: string;
};

export function submitContact(body: ContactRequest) {
  return api<Record<string, unknown>>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export type DscRequest = {
  name: string;
  mobile: string;
  email: string;
  pan: string;
  panName: string;
  aadhaar: string;
  aadhaarVid: string;
  dob: string;
  fatherName: string;
  address: string;
  pinCode: string;
  state: string;
  city: string;
  remarks: string;
  verificationMode: string;
  emailVerified: boolean;
  applicantType: 'Individual' | 'Organisation';
  plan: string;
  documentNames: string[];
  videoKycCompleted: boolean;
};

export function submitDsc(body: DscRequest) {
  return api<Record<string, unknown>>('/api/dsc/submit-request', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export type LoanRequest = {
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  employmentType: string;
  monthlyIncome: string;
  loanType: string;
  loanAmount: number;
  tenureMonths: number;
};

export type LoanOrder = {
  applicationCode: string;
  loanTypeLabel: string;
  loanAmount: number;
  tenureMonths: number;
  interestRate: number;
  emi: number;
};

export function createLoanOrder(body: LoanRequest) {
  return api<LoanOrder>('/api/loans/create-order', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export type LoanStage = {
  key: string;
  label: string;
  status: string;
  reached: boolean;
  isCurrent: boolean;
};

export type LoanLookup = LoanOrder & {
  success: boolean;
  currentStatus: string;
  stages: LoanStage[];
};

export function lookupLoan(code: string, email: string) {
  const query = `code=${encodeURIComponent(code.trim())}&email=${encodeURIComponent(email.trim())}`;
  return api<LoanLookup>(`/api/loans/lookup?${query}`);
}

export const BUSINESS_TYPES = ['Exporter', 'Supplier', 'Manufacturer', 'MSME', 'Distributor', 'Enterprise', 'Other'] as const;
export const FINANCING_TYPES = ['Invoice Financing', 'Purchase Order Finance', 'Receivables Finance', 'Not Sure Yet'] as const;
export const REQUIREMENT_AMOUNTS = ['Under ₹5 Lakh', '₹5–25 Lakh', '₹25 Lakh – ₹1 Crore', 'Above ₹1 Crore'] as const;

export type ScfRequest = {
  fullName: string;
  businessName: string;
  email: string;
  mobile: string;
  businessType: string;
  financingType: string;
  requirementAmount: string;
  message: string;
};

export function submitSupplyChainFinance(body: ScfRequest) {
  return api<{ requestCode?: string }>('/api/supply-chain-finance/submit-request', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// ArthPay Export Payment (bookfxorder.com/arthpay-export-payment)
export const EXPORT_BUSINESS_TYPES = ['Exporter of Goods', 'Service / IT Exporter', 'Freelancer / Consultant', 'Manufacturer', 'MSME', 'Other'] as const;
export const EXPORT_CURRENCIES = ['USD', 'EUR', 'GBP', 'AED', 'AUD', 'CAD', 'SGD', 'Other'] as const;
export const EXPORT_VOLUMES = ['Under $10K', '$10K – $50K', '$50K – $200K', 'Above $200K'] as const;

export type ArthPayRequest = {
  fullName: string;
  businessName: string;
  email: string;
  mobile: string;
  businessType: string;
  currency: string;
  monthlyVolume: string;
  message: string;
};

export function submitArthPayExport(body: ArthPayRequest) {
  return api<{ requestCode?: string }>('/api/arthpay-export/submit-request', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// International SIM (bookfxorder.com/international-sim)
export const SIM_DESTINATIONS = [
  'USA',
  'United Kingdom',
  'UAE / Dubai',
  'Europe (multi-country)',
  'Singapore',
  'Thailand',
  'Malaysia',
  'Australia',
  'Canada',
  'Saudi Arabia',
  'Japan',
  'Multiple countries / Other',
] as const;
export const SIM_TYPES = ['eSIM', 'Physical SIM', 'Not sure'] as const;
export const SIM_QUANTITIES = ['1', '2', '3', '4+'] as const;

export type SimRequest = {
  fullName: string;
  email: string;
  mobile: string;
  destination: string;
  travelDate: string; // YYYY-MM-DD or empty
  simType: string;
  quantity: string;
  message: string;
};

export function submitInternationalSim(body: SimRequest) {
  return api<{ requestCode?: string }>('/api/international-sim/submit-request', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// MBBS in India (bookfxorder.com/mbbs-in-india)
export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Other',
] as const;
export const NEET_STATUSES = ['NEET qualified', 'Result awaited', 'Appearing next year'] as const;
export const NEET_CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS'] as const;
export const COLLEGE_TYPES = ['Government', 'Private', 'Deemed', 'Any'] as const;
export const MBBS_BUDGETS = ['Government fee only', 'Up to ₹50 Lakh', '₹50 Lakh – ₹1 Crore', 'Above ₹1 Crore'] as const;

export type MbbsRequest = {
  studentName: string;
  parentName: string;
  email: string;
  mobile: string;
  state: string;
  neetStatus: string;
  neetScore: string; // only sent when NEET qualified
  category: string;
  collegeType: string;
  budget: string;
  message: string;
};

export function submitMbbsIndia(body: MbbsRequest) {
  return api<{ requestCode?: string }>('/api/mbbs-india/submit-request', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// The website's general enquiry form (the "Enquire now" pop-up on its service cards).
export type ServiceEnquiry = {
  service: string;
  name: string;
  email: string;
  phone: string;
  pincode: string;
  state: string;
  city: string;
  message: string;
};

export function submitServiceEnquiry(body: ServiceEnquiry) {
  return api<{ requestCode?: string }>('/api/service-enquiry', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

// USB tokens for Digital Signature Certificates, ordered through the enquiry form above.
export const TOKEN_TYPES = ['ePass 2003', 'HYP2003', 'ProxKey', 'Not sure – suggest one'] as const;
export const TOKEN_PURPOSES = ['New DSC', 'Renewal / replacement', 'Spare token'] as const;

export function lookupPincode(pin: string) {
  return api<{ state: string; city: string }>(`/api/pincode?pin=${pin}`);
}

export function isValidMobile(phone: string) {
  return phone.replace(/\D/g, '').length === 10;
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
