import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AuthCard, AuthField, AuthScreen, authStyles } from '@/components/auth-ui';
import { PrimaryButton } from '@/components/form';
import { GOOGLE_SIGN_IN_AVAILABLE, GoogleButton } from '@/components/google-button';
import { Logo } from '@/components/logo';
import { Colors } from '@/constants/colors';
import { authClient } from '@/lib/auth-client';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verifyNotice, setVerifyNotice] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    setLoading(true);
    const { data, error: signUpError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (signUpError) {
      setError(signUpError.message || 'Could not create your account. Please try again.');
      return;
    }
    // No session token means the website requires email verification before sign-in.
    if (data?.token) {
      router.replace('/home');
    } else {
      setVerifyNotice(true);
    }
  };

  if (verifyNotice) {
    return (
      <AuthScreen>
        <AuthCard>
          <View style={styles.noticeIcon}>
            <Ionicons name="mail-unread" size={40} color={Colors.navy} />
          </View>
          <Text style={[authStyles.title, styles.noticeTitle]}>Check your email</Text>
          <Text style={styles.noticeText}>
            We sent a verification link to {email.trim()}. Verify your email, then log in.
          </Text>
          <PrimaryButton title="Go to Login" onPress={() => router.replace('/login')} />
        </AuthCard>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen>
      <Animated.View style={authStyles.header} entering={FadeIn.duration(450)}>
        <Logo width={200} />
        <Text style={authStyles.title}>Create Account</Text>
        <Text style={authStyles.subtitle}>Sign up to get started with BookFXOrder</Text>
      </Animated.View>

      <AuthCard>
        <AuthField icon="person" placeholder="Full Name" autoComplete="name" value={name} onChangeText={setName} />

        <AuthField
          icon="mail"
          placeholder="Email Address"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />

        <AuthField
          icon="lock-closed"
          placeholder="Password (min. 8 characters)"
          secureTextEntry={!showPassword}
          autoComplete="new-password"
          value={password}
          onChangeText={setPassword}
          right={
            <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={10}>
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color={Colors.muted} />
            </Pressable>
          }
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <PrimaryButton title="Register" onPress={handleRegister} loading={loading} />

        {GOOGLE_SIGN_IN_AVAILABLE ? (
          <>
          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>or sign up with</Text>
            <View style={styles.divider} />
          </View>
          <GoogleButton onError={setError} />
          </>
        ) : null}
      </AuthCard>

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>Already have an account? </Text>
        <Pressable onPress={() => router.replace('/login')}>
          <Text style={styles.footerLink}>Login</Text>
        </Pressable>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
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
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    color: Colors.text,
    fontSize: 14,
  },
  footerLink: {
    color: Colors.red,
    fontWeight: '700',
    fontSize: 14,
  },
  noticeIcon: {
    alignSelf: 'center',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeTitle: {
    marginTop: 0,
    textAlign: 'center',
  },
  noticeText: {
    fontSize: 15,
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
