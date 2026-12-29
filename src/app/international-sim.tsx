import { router } from 'expo-router';
import { useState } from 'react';

import { Card, ChipGroup, ErrorText, PrimaryButton, SuccessView, TextField } from '@/components/form';
import { FormScreen } from '@/components/form-screen';
import { SelectField } from '@/components/select-field';
import { FaqCard, FeatureList, ServiceHero, type Faq, type Feature } from '@/components/service-intro';
import { useAccountField } from '@/hooks/use-account-field';
import { recordOrder } from '@/lib/orders';
import {
  isValidEmail,
  isValidMobile,
  SIM_DESTINATIONS,
  SIM_QUANTITIES,
  SIM_TYPES,
  submitInternationalSim,
} from '@/lib/services-api';

// Content from bookfxorder.com/international-sim.
const FEATURES: Feature[] = [
  {
    title: 'Avoid Roaming Bill Shock',
    text: 'Prepaid plans with a fixed price, so there are no surprise roaming charges when you get back.',
    icon: 'wallet',
  },
  {
    title: 'Fast Mobile Data',
    text: 'Use maps, ride apps, translation tools and video calls on local networks.',
    icon: 'cellular',
  },
  {
    title: 'Keep Your WhatsApp',
    text: 'Your WhatsApp keeps working on your existing number while you use the travel SIM for data.',
    icon: 'logo-whatsapp',
  },
  {
    title: 'Instant eSIM Delivery',
    text: 'Get an eSIM QR code by email and install it in minutes, with no SIM card to collect.',
    icon: 'qr-code',
  },
  {
    title: 'Travel Support',
    text: 'Help with setup before you leave and with any connection issues during your trip.',
    icon: 'headset',
  },
];

const FAQS: Faq[] = [
  {
    q: 'What is an international SIM?',
    a: 'A travel SIM gives you mobile data — and calling on many plans — on local networks abroad, so you avoid high roaming charges.',
  },
  {
    q: 'Should I choose an eSIM or a physical SIM?',
    a: 'Choose eSIM if your phone supports it: you install it from a QR code and keep your Indian SIM. Otherwise choose a physical SIM.',
  },
  {
    q: 'How do I know if my phone supports eSIM?',
    a: 'Recent iPhones, Google Pixel and many Samsung Galaxy phones support eSIM. Share your phone model and we confirm before purchase.',
  },
  {
    q: 'Will my WhatsApp keep working?',
    a: "Yes. WhatsApp stays on your existing number and works over the travel SIM's data.",
  },
];

const toOptions = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

// Accepts DD/MM/YYYY (how people type dates in India) and sends YYYY-MM-DD, like the website's date input.
function parseTravelDate(input: string): string | null {
  const match = input.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!match) return null;
  const [, d, m, y] = match;
  const date = new Date(Number(y), Number(m) - 1, Number(d));
  if (date.getDate() !== Number(d) || date.getMonth() !== Number(m) - 1) return null;
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

export default function InternationalSimScreen() {
  const [fullName, setFullName] = useAccountField('name');
  const [email, setEmail] = useAccountField('email');
  const [mobile, setMobile] = useState('');
  const [destination, setDestination] = useState<string>(SIM_DESTINATIONS[0]);
  const [travelDate, setTravelDate] = useState('');
  const [simType, setSimType] = useState<string>(SIM_TYPES[0]);
  const [quantity, setQuantity] = useState<string>(SIM_QUANTITIES[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requestCode, setRequestCode] = useState<string | null>(null);
  const [trackId, setTrackId] = useState('');

  const submit = async () => {
    if (!fullName.trim() || !email.trim() || !mobile.trim())
      return setError('Please fill in your name, email, and mobile number.');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!isValidMobile(mobile)) return setError('Please enter a valid 10-digit mobile number.');
    const isoDate = travelDate.trim() ? parseTravelDate(travelDate) : '';
    if (isoDate === null) return setError('Please enter the travel date as DD/MM/YYYY, or leave it blank.');

    setError('');
    setLoading(true);
    try {
      const result = await submitInternationalSim({
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.replace(/\D/g, ''),
        destination,
        travelDate: isoDate,
        simType,
        quantity,
        message: message.trim(),
      });
      const order = await recordOrder({
        kind: 'sim',
        title: `International SIM · ${destination}`,
        subtitle: simType,
        amountLabel: `${quantity} SIM${quantity === '1' ? '' : 's'}`,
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
      <FormScreen title="International SIM" plain>
        <SuccessView
          title="Request submitted"
          code={requestCode || undefined}
          message={`Thanks! Our team will confirm the best plan for ${destination} and contact you shortly.`}
          actionTitle="Track Request"
          onAction={() => router.replace({ pathname: '/track', params: { id: trackId } })}
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen title="International SIM">
      <ServiceHero
        title="Stay Connected, Wherever You Travel."
        text="Affordable international SIM cards and eSIMs with data and calling for your trip abroad — no roaming bills."
      />

      <FeatureList features={FEATURES} />

      <Card title="Your Trip Details">
        <TextField label="Full Name" value={fullName} onChangeText={setFullName} placeholder="Your full name" />
        <TextField label="Mobile Number" value={mobile} onChangeText={setMobile} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={14} />
        <TextField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
        <SelectField label="Destination" placeholder="Select" value={destination} options={toOptions(SIM_DESTINATIONS)} onChange={setDestination} />
        <TextField label="Travel Date (optional)" value={travelDate} onChangeText={setTravelDate} placeholder="DD/MM/YYYY" keyboardType="numbers-and-punctuation" maxLength={10} />
        <ChipGroup label="SIM Type" value={simType} options={toOptions(SIM_TYPES)} onChange={setSimType} />
        <ChipGroup label="Number of SIMs" value={quantity} options={toOptions(SIM_QUANTITIES)} onChange={setQuantity} />
        <TextField label="Message (optional)" value={message} onChangeText={setMessage} placeholder="Phone model, trip length, anything else" multiline />
        <ErrorText>{error}</ErrorText>
        <PrimaryButton title="Get My SIM" onPress={submit} loading={loading} />
      </Card>

      <FaqCard faqs={FAQS} />
    </FormScreen>
  );
}
