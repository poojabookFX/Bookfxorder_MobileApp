import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';

const STAGE = 264;
const RADIUS = 112;
const CHIP = 40;
const ORBIT_MS = 9000;

const CURRENCIES = [
  { symbol: '₹', color: Colors.navy },
  { symbol: '$', color: Colors.red },
  { symbol: '€', color: Colors.navy },
  { symbol: '£', color: Colors.red },
  { symbol: '¥', color: Colors.navy },
  { symbol: 'रू', color: Colors.red },
];

// BookFX emblem with currency symbols circling it, the name underneath and a progress bar
// that fills over `durationMs`.
export function Preloader({ durationMs }: { durationMs: number }) {
  const spin = useSharedValue(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    spin.set(withRepeat(withTiming(360, { duration: ORBIT_MS, easing: Easing.linear }), -1));
    progress.set(withTiming(1, { duration: durationMs, easing: Easing.inOut(Easing.quad) }));
  }, [spin, progress, durationMs]);

  const orbit = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  // Turns each chip the opposite way, so its symbol stays upright.
  const upright = useAnimatedStyle(() => ({ transform: [{ rotate: `${-spin.value}deg` }] }));
  const bar = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={styles.root}>
      <View style={styles.discTop} />
      <View style={styles.discBottom} />

      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <View style={styles.stage}>
            <View style={styles.ring} />
            <Animated.View style={[StyleSheet.absoluteFill, orbit]}>
              {CURRENCIES.map(({ symbol, color }, i) => {
                const angle = (i / CURRENCIES.length) * 2 * Math.PI;
                const position = {
                  left: Math.round(STAGE / 2 + RADIUS * Math.cos(angle) - CHIP / 2),
                  top: Math.round(STAGE / 2 + RADIUS * Math.sin(angle) - CHIP / 2),
                };
                return (
                  <Animated.View key={symbol} style={[styles.chip, position, upright]}>
                    <Text style={[styles.symbol, { color }]}>{symbol}</Text>
                  </Animated.View>
                );
              })}
            </Animated.View>
            <Animated.View style={styles.core} entering={ZoomIn.duration(600)}>
              <Image
                source={require('@/assets/images/logo-emblem.png')}
                style={styles.emblem}
                contentFit="contain"
              />
            </Animated.View>
          </View>

          <Animated.View style={styles.brand} entering={FadeInDown.delay(250).duration(500)}>
            <Image
              source={require('@/assets/images/logo-wordmark.png')}
              style={styles.wordmark}
              contentFit="contain"
              accessibilityLabel="BookFXOrder"
            />
            <Text style={styles.tagline}>Fast • Secure • Reliable</Text>
          </Animated.View>
        </View>

        <View style={styles.footer}>
          <View style={styles.track}>
            <Animated.View style={[styles.bar, bar]} />
          </View>
          <Text style={styles.status}>Getting things ready…</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
    overflow: 'hidden',
  },
  discTop: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    right: -140,
    top: -120,
    backgroundColor: Colors.iconBg,
  },
  discBottom: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    left: -140,
    bottom: -120,
    backgroundColor: Colors.redBg,
  },
  safe: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  stage: {
    width: STAGE,
    height: STAGE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: RADIUS * 2,
    height: RADIUS * 2,
    borderRadius: RADIUS,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  chip: {
    position: 'absolute',
    width: CHIP,
    height: CHIP,
    borderRadius: CHIP / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    boxShadow: '0 4px 12px rgba(11, 31, 92, 0.14)',
  },
  symbol: {
    fontSize: 18,
    fontWeight: '800',
  },
  core: {
    width: 148,
    height: 148,
    borderRadius: 74,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    boxShadow: '0 10px 30px rgba(11, 31, 92, 0.18)',
  },
  emblem: {
    width: 112,
    height: 108,
  },
  brand: {
    alignItems: 'center',
    gap: 10,
  },
  wordmark: {
    width: 236,
    height: 236 * (222 / 885),
  },
  tagline: {
    color: Colors.muted,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1.5,
  },
  footer: {
    alignItems: 'center',
    gap: 10,
    paddingBottom: 36,
  },
  track: {
    width: 160,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.input,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.red,
  },
  status: {
    color: Colors.muted,
    fontSize: 12,
  },
});
