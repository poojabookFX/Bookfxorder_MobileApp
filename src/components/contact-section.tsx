import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { PressableTilt, usePulse } from '@/components/motion';

import { Colors } from '@/constants/colors';
import { openWhatsAppSupport, SUPPORT_EMAIL, SUPPORT_PHONE } from '@/lib/links';

type Action = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  bg: string;
  onPress: () => void;
};

const ACTIONS: Action[] = [
  { label: 'Call', icon: 'call', bg: Colors.red, onPress: () => Linking.openURL(`tel:${SUPPORT_PHONE}`) },
  { label: 'WhatsApp', icon: 'logo-whatsapp', bg: Colors.green, onPress: openWhatsAppSupport },
  { label: 'Email', icon: 'mail', bg: '#3B5BDB', onPress: () => Linking.openURL(`mailto:${SUPPORT_EMAIL}`) },
];

// Compact card that sits in the empty space beside the last service tile (spans two grid columns).
export function ContactSection() {
  const pulse = usePulse(1, 1.1, 1300);

  return (
    <Animated.View style={styles.card} entering={FadeInUp.delay(150).duration(500)}>
      <View style={styles.glow} pointerEvents="none" />
      <Pressable style={styles.top} onPress={() => router.push('/support')} accessibilityLabel="Contact and support">
        <Animated.View style={[styles.headIcon, pulse]}>
          <Ionicons name="headset" size={16} color={Colors.white} />
        </Animated.View>
        <View style={styles.topText}>
          <Text style={styles.title}>Contact Us</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            We&apos;re here to help
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.7)" />
      </Pressable>

      <View style={styles.actions}>
        {ACTIONS.map((a) => (
          <PressableTilt
            key={a.label}
            tilt={14}
            pressedScale={0.9}
            style={styles.action}
            onPress={a.onPress}
            accessibilityRole="button"
            accessibilityLabel={a.label}>
            <View style={[styles.actionIcon, { backgroundColor: a.bg, shadowColor: a.bg }]}>
              <Ionicons name={a.icon} size={18} color={Colors.white} />
            </View>
            <Text style={styles.actionLabel}>{a.label}</Text>
          </PressableTilt>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '65.75%',
    backgroundColor: Colors.navy,
    borderRadius: 16,
    padding: 12,
    overflow: 'hidden',
    justifyContent: 'space-between',
    gap: 10,
    shadowColor: Colors.navy,
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  glow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    right: -30,
    top: -50,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topText: {
    flex: 1,
  },
  title: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
  },
  actions: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 8,
  },
  action: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  actionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowOpacity: 0.6,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  actionLabel: {
    color: Colors.white,
    fontSize: 10.5,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
