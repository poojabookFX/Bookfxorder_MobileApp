import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AuthCard, AuthField, AuthScreen, authStyles } from '@/components/auth-ui';
import { PrimaryButton } from '@/components/form';
import { GOOGLE_SIGN_IN_AVAILABLE, GoogleButton } from '@/components/google-button';
import { Logo } from '@/components/logo';
import { Colors } from '@/constants/colors';
import { authClient } from '@/lib/auth-client';

// Error codes the website appends when Google sign-in fails (bookfxorderapp://login?error=...).
const GOOGLE_ERRORS: Record<string, string> = {
  state_mismatch: 'Google sign-in expired. Please try again.',
  invalid_code: 'Google sign-in could not be completed. Please try again.',
  access_denied: 'Google sign-in was cancelled.',
  account_not_linked: 'This email is already registered. Please log in with your email and password.',
  'account not linked': 'This email is already registered. Please log in with your email and password.',
  email_not_found: 'Your Google account did not share an email address.',
  signup_disabled: 'New sign-ups with Google are currently disabled.',
};

function googleErrorMessage(code: string) {
  return GOOGLE_ERRORS[code] ?? `Google sign-in failed (${code.replace(/_/g, ' ')}). Please try again.`;
}

export default function LoginScreen() {
  const { error: googleError } = useLocalSearchParams<{ error?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [socialError, setSocialError] = useState(() =>
    googleError ? googleErrorMessage(googleError) : '',
  );
  // The deep link can land on an already-mounted login screen, so react to new error params too.
  const [lastGoogleError, setLastGoogleError] = useState(googleError);
  if (googleError !== lastGoogleError) {
    setLastGoogleError(googleError);
    if (googleError) setSocialError(googleErrorMessage(googleError));
  }

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setLoading(true);
    const { error: signInError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signInError) {
      setError(signInError.message || 'Login failed. Please try again.');
      return;
    }
    router.replace('/home');
  };

  return (
    <AuthScreen>
      <Animated.View style={authStyles.header} entering={FadeIn.duration(450)}>
        <Logo width={220} />
        <Text style={authStyles.title}>Welcome Back!</Text>
        <Text style={authStyles.subtitle}>Sign in to manage your services</Text>
      </Animated.View>

      <AuthCard>
        <AuthField
          icon="person"
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="username"
          value={email}
          onChangeText={setEmail}
        />

        <AuthField
          icon="lock-closed"
          placeholder="Password"
          secureTextEntry={!showPassword}
          autoComplete="current-password"
          value={password}
          onChangeText={setPassword}
          right={
            <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={10}>
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color={Colors.muted} />
            </Pressable>
          }
        />

        <Pressable style={styles.forgot} onPress={() => router.push('/forgot-password')}>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </Pressable>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {error ? (
          <Pressable onPress={() => router.push({ pathname: '/email-code', params: { email: email.trim() } })}>
            <Text style={styles.codeHint}>
              Signed up with Google or forgot your password? <Text style={styles.codeLink}>Get a login code by email</Text>
            </Text>
          </Pressable>
        ) : null}

        <PrimaryButton title="Login" onPress={handleLogin} loading={loading} />

        {GOOGLE_SIGN_IN_AVAILABLE ? (
          <>
          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.divider} />
          </View>

          <GoogleButton onError={setSocialError} />
          </>
        ) : null}
        {socialError ? <Text style={styles.errorText}>{socialError}</Text> : null}
      </AuthCard>

      <View style={styles.registerRow}>
        <Text style={styles.registerText}>Don&apos;t have an account? </Text>
        <Pressable onPress={() => router.push('/register')}>
          <Text style={styles.registerLink}>Register</Text>
        </Pressable>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  codeHint: {
    fontSize: 13,
    color: Colors.muted,
    textAlign: 'center',
    marginBottom: 4,
  },
  codeLink: {
    color: Colors.red,
    fontWeight: '700',
  },
  forgot: {
    alignSelf: 'flex-end',
  },
  forgotText: {
    color: Colors.red,
    fontWeight: '600',
    fontSize: 13,
  },
  errorText: {
    color: Colors.red,
    fontSize: 13,
    textAlign: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  divider: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontSize: 12,
    color: Colors.muted,
  },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  registerText: {
    color: Colors.text,
    fontSize: 14,
  },
  registerLink: {
    color: Colors.red,
    fontWeight: '700',
    fontSize: 14,
  },
});
