import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';

// Shared look for the login / register screens: soft backdrop, a floating white card and
// icon-badge inputs.

export function AuthScreen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.backdrop} pointerEvents="none">
        <View style={styles.discBig} />
        <View style={styles.discSmall} />
      </View>
      <KeyboardAwareScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}>
        {children}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

export function AuthCard({ children }: { children: ReactNode }) {
  return (
    <Animated.View style={styles.card} entering={FadeInDown.delay(80).duration(450)}>
      {children}
    </Animated.View>
  );
}

type FieldProps = TextInputProps & {
  icon: keyof typeof Ionicons.glyphMap;
  right?: ReactNode;
};

// Same plain input row the app used before the redesign (no focus-state tracking), so the
// browser's own focus handling is left alone.
export function AuthField({ icon, right, ...props }: FieldProps) {
  return (
    <View style={styles.inputRow}>
      <Ionicons name={icon} size={18} color={Colors.navy} />
      <TextInput placeholderTextColor={Colors.muted} {...props} style={styles.input} />
      {right}
    </View>
  );
}

export const authStyles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    marginTop: 20,
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: Colors.muted,
    textAlign: 'center',
  },
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  discBig: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    right: -110,
    top: -120,
    backgroundColor: Colors.iconBg,
  },
  discSmall: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    left: -80,
    bottom: -60,
    backgroundColor: Colors.redBg,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(11,31,92,0.05)',
    shadowColor: Colors.navy,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.input,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 54,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    paddingRight: 6,
  },
});
