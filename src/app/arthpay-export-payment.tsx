import { router } from 'expo-router';
import { useState } from 'react';

import { Card, ChipGroup, ErrorText, PrimaryButton, SuccessView, TextField } from '@/components/form';
import { FormScreen } from '@/components/form-screen';
import { SelectField } from '@/components/select-field';
import { FaqCard, FeatureList, ServiceHero, type Faq, type Feature } from '@/components/service-intro';
import { useAccountField } from '@/hooks/use-account-field';
import { recordOrder } from '@/lib/orders';
import {
  EXPORT_BUSINESS_TYPES,
  EXPORT_CURRENCIES,
  EXPORT_VOLUMES,
  isValidEmail,
  isValidMobile,
  submitArthPayExport,
} from '@/lib/services-api';

// Content from bookfxorder.com/arthpay-export-payment.
const FEATURES: Feature[] = [
  {
    title: 'Receive in Global Currencies',
    text: 'Get paid in USD, EUR, GBP, AED and other major currencies by buyers across the world.',
    icon: 'globe',
  },
  {
    title: 'Transparent FX Rates',
    text: 'Clear conversion rates and charges shown upfront, so you always know what you receive.',
    icon: 'pricetag',
  },
  {
    title: 'Documentation Support',
    text: 'Payment advice and records for every inward remittance to help with your export compliance.',
    icon: 'document-text',
  },
  {
    title: 'Track Every Payment',
    text: 'Follow each payment from your buyer to your bank account, with status updates along the way.',
    icon: 'locate',
  },
  {
    title: 'Secure & Compliant',
    text: 'Payments are processed through regulated banking partners with secure handling of your data.',
    icon: 'shield-checkmark',
  },
];

const FAQS: Faq[] = [
  {
    q: 'What is ArthPay Export Payment?',
    a: 'A service that lets Indian exporters, service providers and freelancers receive overseas payments in INR, straight to their Indian bank account.',
  },
  {
    q: 'Who can use it?',
    a: 'Goods exporters, IT and service exporters, freelancers, consultants, manufacturers, MSMEs and online sellers receiving payments from outside India.',
  },
  {
    q: 'Which currencies can I receive?',
    a: 'Major currencies such as USD, EUR, GBP, AED, AUD, CAD and SGD. Contact us to confirm other currencies.',
  },
  {
    q: 'How long does it take to receive a payment?',
    a: "It depends on the currency, your buyer's bank and compliance checks. Typical settlement times are shared during onboarding.",
  },
];

const toOptions = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

export default function ArthPayExportScreen() {
  const [fullName, setFullName] = useAccountField('name');
  const [email, setEmail] = useAccountField('email');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [businessType, setBusinessType] = useState<string>(EXPORT_BUSINESS_TYPES[0]);
  const [currency, setCurrency] = useState<string>(EXPORT_CURRENCIES[0]);
  const [monthlyVolume, setMonthlyVolume] = useState<string>(EXPORT_VOLUMES[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requestCode, setRequestCode] = useState<string | null>(null);
  const [trackId, setTrackId] = useState('');

  const submit = async () => {
    if (!fullName.trim() || !businessName.trim() || !email.trim() || !mobile.trim())
      return setError('Please fill in your name, business name, email, and mobile number.');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!isValidMobile(mobile)) return setError('Please enter a valid 10-digit mobile number.');

    setError('');
    setLoading(true);
    try {
      const result = await submitArthPayExport({
        fullName: fullName.trim(),
        businessName: businessName.trim(),
        email: email.trim(),
        mobile: mobile.replace(/\D/g, ''),
        businessType,
        currency,
        monthlyVolume,
        message: message.trim(),
      });
      const order = await recordOrder({
        kind: 'arthpay',
        title: `ArthPay Export · ${businessName.trim()}`,
        subtitle: `Receiving ${currency}`,
        amountLabel: monthlyVolume,
        reference: result.requestCode,
      });
      setTrackId(`order:${order.id}`);
      setRequestCode(result.requestCode ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit your enquiry.');
    } finally {
      setLoading(false);
    }
  };

  if (requestCode !== null) {
    return (
      <FormScreen title="ArthPay Export Payment" plain>
        <SuccessView
          title="Enquiry submitted"
          code={requestCode || undefined}
          message={`Thanks! Our team will review the export details for ${businessName.trim()} and contact you shortly.`}
          actionTitle="Track Request"
          onAction={() => router.replace({ pathname: '/track', params: { id: trackId } })}
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen title="ArthPay Export Payment">
      <ServiceHero
        title="Get Paid Globally, Settled in INR."
        text="Receive international payments for your exports quickly and securely — collect in major global currencies and get INR in your Indian bank account."
      />

      <FeatureList features={FEATURES} />

      <Card title="Your Details">
        <TextField label="Full Name" value={fullName} onChangeText={setFullName} placeholder="Your full name" />
        <TextField label="Business Name" value={businessName} onChangeText={setBusinessName} placeholder="Registered business name" />
        <TextField label="Email" value={email} onChangeText={setEmail} placeholder="you@company.com" keyboardType="email-address" autoCapitalize="none" />
        <TextField label="Mobile Number" value={mobile} onChangeText={setMobile} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={14} />
        <SelectField label="Business Type" placeholder="Select" value={businessType} options={toOptions(EXPORT_BUSINESS_TYPES)} onChange={setBusinessType} />
        <ChipGroup label="Currency You Receive" value={currency} options={toOptions(EXPORT_CURRENCIES)} onChange={setCurrency} />
        <ChipGroup label="Monthly Export Volume" value={monthlyVolume} options={toOptions(EXPORT_VOLUMES)} onChange={setMonthlyVolume} />
        <TextField label="Message (optional)" value={message} onChangeText={setMessage} placeholder="Tell us about your export business" multiline />
        <ErrorText>{error}</ErrorText>
        <PrimaryButton title="Submit Enquiry" onPress={submit} loading={loading} />
      </Card>

      <FaqCard faqs={FAQS} />
    </FormScreen>
  );
}
