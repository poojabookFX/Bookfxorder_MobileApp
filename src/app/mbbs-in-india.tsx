import { router } from 'expo-router';
import { useState } from 'react';

import { Card, ChipGroup, ErrorText, PrimaryButton, SuccessView, TextField } from '@/components/form';
import { FormScreen } from '@/components/form-screen';
import { SelectField } from '@/components/select-field';
import { FaqCard, FeatureList, ServiceHero, type Faq, type Feature } from '@/components/service-intro';
import { useAccountField } from '@/hooks/use-account-field';
import { recordOrder } from '@/lib/orders';
import {
  COLLEGE_TYPES,
  INDIAN_STATES,
  isValidEmail,
  isValidMobile,
  MBBS_BUDGETS,
  NEET_CATEGORIES,
  NEET_STATUSES,
  submitMbbsIndia,
} from '@/lib/services-api';

// Content from bookfxorder.com/mbbs-in-india.
const FEATURES: Feature[] = [
  {
    title: 'Realistic Shortlisting',
    text: 'College options matched to your NEET score, category, state and budget.',
    icon: 'list',
  },
  {
    title: 'Deadline Tracking',
    text: 'Reminders for registration, choice filling and every counselling round.',
    icon: 'alarm',
  },
  {
    title: 'Honest Guidance',
    text: 'Clear advice on fees, bonds and seat options, with no false promises of seats.',
    icon: 'shield-checkmark',
  },
  {
    title: 'Parent-Friendly Support',
    text: 'A counsellor available on call and WhatsApp for students and parents.',
    icon: 'people',
  },
];

const FAQS: Faq[] = [
  {
    q: 'Is NEET compulsory for MBBS admission in India?',
    a: 'Yes. Admission to government, private and deemed colleges is based on NEET UG results, through MCC or state counselling.',
  },
  {
    q: 'What is the difference between All India Quota and State Quota?',
    a: "All India Quota (15% of government seats, via MCC) is open to students from every state. State quota (85%) usually requires meeting that state's domicile rules.",
  },
  {
    q: 'Can I apply in both MCC and state counselling?',
    a: 'Yes, if you are eligible for both. We help you plan both together.',
  },
  {
    q: 'Do you guarantee an MBBS seat?',
    a: 'No. Seats are allotted only through official MCC and state counselling, based on NEET rank.',
  },
];

const toOptions = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

export default function MbbsInIndiaScreen() {
  const [studentName, setStudentName] = useAccountField('name');
  const [email, setEmail] = useAccountField('email');
  const [parentName, setParentName] = useState('');
  const [mobile, setMobile] = useState('');
  const [homeState, setHomeState] = useState<string | null>(null);
  const [neetStatus, setNeetStatus] = useState<string>(NEET_STATUSES[0]);
  const [neetScore, setNeetScore] = useState('');
  const [category, setCategory] = useState<string>(NEET_CATEGORIES[0]);
  const [collegeType, setCollegeType] = useState<string>(COLLEGE_TYPES[3]);
  const [budget, setBudget] = useState<string>(MBBS_BUDGETS[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requestCode, setRequestCode] = useState<string | null>(null);
  const [trackId, setTrackId] = useState('');

  const qualified = neetStatus === 'NEET qualified';

  const submit = async () => {
    if (!studentName.trim() || !email.trim() || !mobile.trim() || !homeState)
      return setError("Please fill in the student's name, email, mobile number and home state.");
    if (!isValidEmail(email)) return setError('Please enter a valid email address.');
    if (!isValidMobile(mobile)) return setError('Please enter a valid 10-digit mobile number.');
    const score = neetScore.trim();
    if (qualified && (!/^\d{1,3}$/.test(score) || Number(score) > 720))
      return setError('Please enter a valid NEET score (out of 720).');

    setError('');
    setLoading(true);
    try {
      const result = await submitMbbsIndia({
        studentName: studentName.trim(),
        parentName: parentName.trim(),
        email: email.trim(),
        mobile: mobile.replace(/\D/g, ''),
        state: homeState,
        neetStatus,
        neetScore: qualified ? score : '',
        category,
        collegeType,
        budget,
        message: message.trim(),
      });
      const order = await recordOrder({
        kind: 'mbbs',
        title: `MBBS Counselling · ${studentName.trim()}`,
        subtitle: qualified ? `NEET ${score}/720 · ${category}` : neetStatus,
        amountLabel: collegeType === 'Any' ? 'Any college' : collegeType,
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
      <FormScreen title="MBBS in India" plain>
        <SuccessView
          title="Request submitted"
          code={requestCode || undefined}
          message={`Thanks! A counsellor will call to discuss MBBS options for ${studentName.trim()} shortly.`}
          actionTitle="Track Request"
          onAction={() => router.replace({ pathname: '/track', params: { id: trackId } })}
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen title="MBBS in India">
      <ServiceHero
        title="MBBS in India, Made Simpler."
        text="Expert counselling and admission support for MBBS colleges across India — NEET score analysis, college shortlisting, and MCC/state counselling."
      />

      <FeatureList features={FEATURES} />

      <Card title="Student Details">
        <TextField label="Student Name" value={studentName} onChangeText={setStudentName} placeholder="Student's full name" />
        <TextField label="Parent / Guardian Name (optional)" value={parentName} onChangeText={setParentName} placeholder="Parent or guardian name" />
        <TextField label="Mobile Number" value={mobile} onChangeText={setMobile} placeholder="10-digit mobile number" keyboardType="phone-pad" maxLength={14} />
        <TextField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
        <SelectField label="Home State" placeholder="Select state" value={homeState} options={toOptions(INDIAN_STATES)} onChange={setHomeState} />
        <ChipGroup label="NEET Status" value={neetStatus} options={toOptions(NEET_STATUSES)} onChange={setNeetStatus} />
        {qualified ? (
          <TextField label="NEET Score (out of 720)" value={neetScore} onChangeText={setNeetScore} placeholder="e.g. 580" keyboardType="number-pad" maxLength={3} />
        ) : null}
        <ChipGroup label="Category" value={category} options={toOptions(NEET_CATEGORIES)} onChange={setCategory} />
        <ChipGroup label="Preferred College Type" value={collegeType} options={toOptions(COLLEGE_TYPES)} onChange={setCollegeType} />
        <ChipGroup label="Budget for Full Course" value={budget} options={toOptions(MBBS_BUDGETS)} onChange={setBudget} />
        <TextField label="Message (optional)" value={message} onChangeText={setMessage} placeholder="Anything you'd like the counsellor to know" multiline />
        <ErrorText>{error}</ErrorText>
        <PrimaryButton title="Request a Counselling Call" onPress={submit} loading={loading} />
      </Card>

      <FaqCard faqs={FAQS} />
    </FormScreen>
  );
}
