import { isRunningInExpoGo } from 'expo';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text } from 'react-native';

import { PressableTilt } from '@/components/motion';
import { Colors } from '@/constants/colors';
import { authClient } from '@/lib/auth-client';

type Props = {
  onError: (message: string) => void;
};

// Google is the only social provider enabled on bookfxorder.com (Facebook and Apple return
// PROVIDER_NOT_FOUND). The website only accepts callbacks to the app's own scheme
// (bookfxorderapp://), so this works in a development or store build, not in Expo Go or on web.
function unsupportedReason() {
  if (Platform.OS === 'web') {
    return 'Google sign-in works in the Android and iOS app. On the web, please use email and password.';
  }
  // executionEnvironment is 'storeClient' in development builds too, so check for Expo Go itself.
  if (isRunningInExpoGo()) {
    return 'Google sign-in needs the installed BookFX app, not Expo Go. For now, please log in with your email and password.';
  }
  return null;
}

// Google sign-in only works in the installed Android / iOS app (see above), so screens hide the
// divider and button on web instead of showing one that always fails.
export const GOOGLE_SIGN_IN_AVAILABLE = Platform.OS !== 'web';

export function GoogleButton({ onError }: Props) {
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    const reason = unsupportedReason();
    if (reason) return onError(reason);

    onError('');
    setLoading(true);
    try {
      // The Expo plugin opens Google in an auth session and stores the session cookie on return.
      // Without errorCallbackURL the website sends failures to its own error page and the user
      // is stranded in the browser. On Android the auth session only closes for links starting
      // with callbackURL, so the root ('/' -> bookfxorderapp://) is used to cover both
      // bookfxorderapp://?cookie=... (success) and bookfxorderapp://login?error=... (failure).
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/',
        newUserCallbackURL: '/',
        errorCallbackURL: '/login',
      });
      if (error) return onError(error.message || 'Google sign-in failed. Please try again.');

      const { data } = await authClient.getSession();
      // No session means the user closed the browser before finishing.
      if (data) router.replace('/home');
    } catch (e) {
      onError(e instanceof Error ? e.message : 'Google sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!GOOGLE_SIGN_IN_AVAILABLE) return null;

  return (
    <PressableTilt
      tilt={0}
      style={[styles.button, loading && styles.pressed]}
      onPress={signIn}
      disabled={loading}
      accessibilityLabel="Continue with Google">
      {loading ? (
        <ActivityIndicator color={Colors.text} />
      ) : (
        <>
          <Image source={require('../../assets/images/google-g.svg')} style={styles.logo} contentFit="contain" />
          <Text style={styles.text}>Continue with Google</Text>
        </>
      )}
    </PressableTilt>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 12,
    height: 54,
    borderRadius: 16,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  logo: {
    width: 22,
    height: 22,
  },
  pressed: {
    opacity: 0.8,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
});
