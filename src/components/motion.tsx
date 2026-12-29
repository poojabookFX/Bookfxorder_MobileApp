import { useEffect, type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const MAX_TILT = 3;
const MIN_SCALE = 0.97;
const MAX_FLOAT = 2;
const MAX_PULSE = 1.04;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type PressableTiltProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  /** Degrees the card leans back while pressed (gives a 3D "push" feel). */
  tilt?: number;
  /** Scale while pressed. */
  pressedScale?: number;
};

// Pressable that springs down and tilts in 3D while held, then bounces back.
export function PressableTilt({ style, children, tilt = 10, pressedScale = 0.95, ...rest }: PressableTiltProps) {
  const down = useSharedValue(0);
  // Keep the press feedback subtle whatever a caller asks for.
  const maxTilt = Math.min(tilt, MAX_TILT);
  const minScale = Math.max(pressedScale, MIN_SCALE);

  const animated = useAnimatedStyle(() => ({
    transform: [
      { perspective: 600 },
      { rotateX: `${interpolate(down.value, [0, 1], [0, maxTilt])}deg` },
      { scale: interpolate(down.value, [0, 1], [1, minScale]) },
    ],
  }));

  return (
    <AnimatedPressable
      {...rest}
      style={[style, animated]}
      onPressIn={(e) => {
        down.set(withTiming(1, { duration: 110 }));
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        down.set(withTiming(0, { duration: 200, easing: Easing.out(Easing.quad) }));
        rest.onPressOut?.(e);
      }}>
      {children}
    </AnimatedPressable>
  );
}

// Gentle endless up/down drift, for icons that should feel like they float.
export function useFloat(amplitude = 4, duration = 1800) {
  amplitude = Math.min(amplitude, MAX_FLOAT);
  duration = Math.max(duration, 2400);
  const t = useSharedValue(0);

  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [t, duration]);

  return useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(t.value, [0, 1], [-amplitude, amplitude]) }],
  }));
}

// Slow breathing glow/scale, for call-to-action accents.
export function usePulse(from = 1, to = 1.08, duration = 1400) {
  to = Math.min(to, MAX_PULSE);
  duration = Math.max(duration, 2000);
  const t = useSharedValue(0);

  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [t, duration]);

  return useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(t.value, [0, 1], [from, to]) }],
  }));
}
