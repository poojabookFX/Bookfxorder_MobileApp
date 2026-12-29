import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, ChipGroup, ErrorText, PrimaryButton, SuccessView, TextField } from '@/components/form';
import { FormScreen } from '@/components/form-screen';
import { FaqCard, FeatureList, ServiceHero, type Faq, type Feature } from '@/components/service-intro';
import { Colors } from '@/constants/colors';
import { useAccountField } from '@/hooks/use-account-field';
import { recordOrder } from '@/lib/orders';
import {
  isValidEmail,
  isValidMobile,
  lookupPincode,
  submitServiceEnquiry,
  TOKEN_PURPOSES,
  TOKEN_TYPES,
} from '@/lib/services-api';

const FEATURES: Feature[] = [
  {
    title: 'Secure DSC Storage',
    text: 'A USB token is the most secure way to store your Digital Signature Certificate.',
    icon: 'shield-checkmark',
  },
  {
    title: 'Works Everywhere',
    text: 'Use it for income tax, GST, MCA, e-tenders and DGFT filings.',
    icon: 'checkmark-done',
  },
  {
    title: 'Delivered to Your Door',
    text: 'Order one or many tokens and get them delivered to your address.',
    icon: 'cube',
  },
];

const FAQS: Faq[] = [
  {
    q: 'Do I need a USB token?',
    a: 'A USB token is the most secure way to store your DSC. Our Sign + Encrypt and DGFT DSC plans already include a free USB token.',
  },
  {
    q: 'Which token should I choose?',
    a: 'If you are not sure, pick "Not sure – suggest one" and our team will recommend a token that works with your DSC.',
  },
  {
    q: 'How do I pay?',
    a: 'No payment is taken now. Our team confirms the price and sends a secure payment link to your mobile and email.',
  },
];

const toOptions = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

export default function BuyTokenScreen() {
  const [fullName, setFullName] = useAccountField('name');
  const [email, setEmail] = useAccountField('email');
  const [mobile, setMobile] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [tokenType, setTokenType] = useState<string>(TOKEN_TYPES[0]);
  const [purpose, setPurpose] = useState<string>(TOKEN_PURPOSES[0]);
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requestCode, setRequestCode] = useState<string | null>(null);
  const [trackId, setTrackId] = useState('');

  // City and state are filled in from the pincode, like the website's enquiry form.
  const changePin = async (text: string) => {
    const pin = text.replace(/\D/g, '').slice(0, 6);
    setPincode(pin);
    setState('');
    setCity('');
    if (pin.length !== 6) return;
    setPinLoading(true);
    try {
      const result = await lookupPincode(pin);
      setState(result.state);
      setCity(result.city);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please enter a valid pincode.');
    } finally {
      setPinLoading(false);
    }
  };

  const changeQuantity = (delta: number) => setQuantity((q) => Math.min(99, Math.max(1, q + delta)));

  const submit = async () => {
    if (!fullName.trim() || !email.trim() || !mobile.trim())
      return setError('Please fill in your name, email, and mobile number.');
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!isValidMobile(mobile)) return setError('Please enter a valid 10-digit mobile number.');
    if (address.trim().length < 10) return setError('Please enter your full delivery address (house no., street, area).');
    if (!/^\d{6}$/.test(pincode) || !state || !city) return setError('Please enter a valid 6-digit pincode.');

    const fullAddress = [address.trim(), landmark.trim() && `Landmark: ${landmark.trim()}`, `${city}, ${state} – ${pincode}`]
      .filter(Boolean)
      .join(', ');
    const details = [
      `Number of tokens: ${quantity}`,
      `Token type: ${tokenType}`,
      `Purpose: ${purpose}`,
      `Delivery address: ${fullAddress}`,
      message.trim() && `Notes: ${message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    setError('');
    setLoading(true);
    try {
      const result = await submitServiceEnquiry({
        service: 'DSC USB Token',
        name: fullName.trim(),
        email: email.trim(),
        phone: mobile.replace(/\D/g, ''),
        pincode,
        state,
        city,
        message: details,
      });
      const order = await recordOrder({
        kind: 'token',
        title: `USB Token · ${tokenType}`,
        subtitle: `Deliver to ${city}`,
        amountLabel: `${quantity} token${quantity === 1 ? '' : 's'}`,
        reference: result.requestCode,
      });
      setTrackId(`order:${order.id}`);
      setRequestCode(result.requestCode ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to place your order.');
    } finally {
      setLoading(false);
    }
  };

  if (requestCode !== null) {
    return (
      <FormScreen title="Buy USB Token" plain>
        <SuccessView
          title="Order request placed"
          code={requestCode || undefined}
          message={`Thanks! Our team will confirm your order of ${quantity} token${quantity === 1 ? '' : 's'} and send a payment link shortly.`}
          actionTitle="Track Order"
          onAction={() => router.replace({ pathname: '/track', params: { id: trackId } })}
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen title="Buy USB Token">
      <ServiceHero
        title="DSC USB Tokens, Delivered."
        text="Order USB tokens for your Digital Signature Certificates — tell us how many you need and where to deliver them."
      />

      <FeatureList features={FEATURES} />

      <Card title="Token Details">
        <View style={styles.qtyRow}>
          <View style={styles.flex}>
            <Text style={styles.label}>How many tokens do you need?</Text>
            <Text style={styles.hint}>1 to 99 tokens</Text>
          </View>
          <View style={styles.stepper}>
            <Pressable style={styles.stepBtn} onPress={() => changeQuantity(-1)} hitSlop={6} accessibilityLabel="Fewer tokens">
              <Ionicons name="remove" size={20} color={Colors.navy} />
            </Pressable>
            <Text style={styles.qty}>{quantity}</Text>
            <Pressable style={styles.stepBtn} onPress={() => changeQuantity(1)} hitSlop={6} accessibilityLabel="More tokens">
              <Ionicons name="add" size={20} color={Colors.navy} />
            </Pressable>
          </View>
        </View>
        <ChipGroup label="Token Type" value={tokenType} options={toOptions(TOKEN_TYPES)} onChange={setTokenType} />
        <ChipGroup label="Purpose" value={purpose} options={toOptions(TOKEN_PURPOSES)} onChange={setPurpose} />
      </Card>

      <Card title="Your Details">
        <TextField label="Full Name" value={fullName} onChangeText={setFullName} placeholder="Your full name" autoCapitalize="words" />
        <TextField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
        <TextField label="Mobile Number" value={mobile} onChangeText={setMobile} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={14} />
      </Card>

      <Card title="Delivery Address">
        <TextField label="Full Address" value={address} onChangeText={setAddress} placeholder="House / flat no., building, street, area" multiline />
        <TextField label="Landmark (optional)" value={landmark} onChangeText={setLandmark} placeholder="Near…" />
        <View>
          <TextField label="Pincode" value={pincode} onChangeText={changePin} placeholder="6-digit pincode" keyboardType="number-pad" maxLength={6} />
          {pinLoading ? <ActivityIndicator style={styles.pinSpinner} color={Colors.navy} /> : null}
        </View>
        <View style={styles.row}>
          <View style={styles.flex}>
            <TextField label="City" value={city} editable={false} placeholder="Auto-filled" />
          </View>
          <View style={styles.flex}>
            <TextField label="State" value={state} editable={false} placeholder="Auto-filled" />
          </View>
        </View>
        <TextField label="Message (optional)" value={message} onChangeText={setMessage} placeholder="Anything else we should know" multiline />
        <ErrorText>{error}</ErrorText>
        <PrimaryButton title="Place Order Request" onPress={submit} loading={loading} />
        <Text style={styles.hint}>No payment now — we confirm the price and send a secure payment link.</Text>
      </Card>

      <FaqCard faqs={FAQS} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  hint: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 2,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
  },
  pinSpinner: {
    position: 'absolute',
    right: 14,
    bottom: 15,
  },
});
