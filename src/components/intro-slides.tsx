import { Image, type ImageSource } from 'expo-image';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/colors';

type Slide = {
  key: string;
  title: string;
  text: string;
  accent: string;
  image: ImageSource;
  aspect: number; // width / height of the banner, so it is always shown whole (never cropped)
};

const SLIDES: Slide[] = [
  {
    key: 'transfer',
    title: 'Send Money to Nepal',
    text: 'Fast, secure and reliable transfers between India and Nepal.',
    accent: '#3B5BDB',
    image: require('@/assets/images/banners/indo-nepal.jpg'),
    aspect: 1000 / 375,
  },
  {
    key: 'dsc',
    title: 'Digital Signature Certificate',
    text: 'Apply for a Class 3 DSC online and finish with our team.',
    accent: '#7C3AED',
    image: require('@/assets/images/banners/digital-signature.jpg'),
    aspect: 1000 / 400,
  },
  {
    key: 'loans',
    title: 'Loans for Every Need',
    text: 'Personal, business and study loans, tracked in one place.',
    accent: '#0E9F6E',
    image: require('@/assets/images/banners/loans.jpg'),
    aspect: 1000 / 799,
  },
  {
    key: 'cards',
    title: 'Premium Credit Cards',
    text: 'Explore rewards and cashback cards and apply in minutes.',
    accent: '#E53935',
    image: require('@/assets/images/banners/credit-cards.jpg'),
    aspect: 1000 / 400,
  },
];

const FADE_MS = 500;
const OUT_MS = 250;
const N = SLIDES.length;
const mod = (n: number) => ((n % N) + N) % N;

function useFade(active: boolean) {
  const visible = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    // Out first, then the next one in, so two slides never overlap.
    visible.set(
      active
        ? withDelay(OUT_MS, withTiming(1, { duration: FADE_MS, easing: Easing.out(Easing.quad) }))
        : withTiming(0, { duration: OUT_MS, easing: Easing.in(Easing.quad) }),
    );
  }, [active, visible]);
  return visible;
}

// A banner shown whole and edge to edge (never cropped), sliding in from the right.
function SlideBanner({ slide, active }: { slide: Slide; active: boolean }) {
  const visible = useFade(active);

  const layer = useAnimatedStyle(() => ({
    opacity: visible.value,
    transform: [{ translateX: interpolate(visible.value, [0, 1], [36, 0]) }],
  }));

  return (
    <Animated.View style={[styles.slideLayer, layer]} pointerEvents="none">
      <View style={[styles.glow, { backgroundColor: slide.accent }]} />
      <View style={[styles.banner, { aspectRatio: slide.aspect }]}>
        <Image source={slide.image} style={StyleSheet.absoluteFill} contentFit="cover" />
      </View>
    </Animated.View>
  );
}

function SlideCopy({ slide, index, active }: { slide: Slide; index: number; active: boolean }) {
  const visible = useFade(active);
  const copy = useAnimatedStyle(() => ({
    opacity: visible.value,
    transform: [{ translateY: interpolate(visible.value, [0, 1], [10, 0]) }],
  }));
  return (
    <Animated.View style={[styles.copy, copy]} pointerEvents="none">
      <View style={[styles.counter, { backgroundColor: slide.accent }]}>
        <Text style={styles.counterText}>{String(index + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</Text>
      </View>
      <Text style={styles.title}>{slide.title}</Text>
      <Text style={styles.text}>{slide.text}</Text>
    </Animated.View>
  );
}

// Preloader slides: full (uncropped) banners on a light background, advancing on a timer.
// `children` (the progress bar) sit at the bottom.
export function IntroSlides({ children, intervalMs = 2400 }: { children?: ReactNode; intervalMs?: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIndex((i) => mod(i + 1)), intervalMs);
    return () => clearTimeout(timer);
  }, [index, intervalMs]);

  return (
    <View style={styles.root}>
      <View style={styles.discTop} pointerEvents="none" />
      <View style={styles.discBottom} pointerEvents="none" />

      <View style={styles.slides}>
        {SLIDES.map((slide, i) => (
          <SlideBanner key={slide.key} slide={slide} active={i === index} />
        ))}
      </View>

      {SLIDES.map((slide, i) => (
        <SlideCopy key={slide.key} slide={slide} index={i} active={i === index} />
      ))}

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View key={s.key} style={[styles.dot, i === index && { width: 24, backgroundColor: s.accent }]} />
          ))}
        </View>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#071445',
    overflow: 'hidden',
  },
  discTop: {
    position: 'absolute',
    width: 380,
    height: 380,
    borderRadius: 190,
    right: -150,
    top: -100,
    backgroundColor: 'rgba(59, 91, 219, 0.3)',
  },
  discBottom: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    left: -130,
    bottom: -60,
    backgroundColor: 'rgba(229, 57, 53, 0.2)',
  },
  slides: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '20%',
    height: '38%',
  },
  slideLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: '60%',
    height: '90%',
    borderRadius: 999,
    opacity: 0.35,
  },
  banner: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: Colors.white,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: 'rgba(255,255,255,0.85)',
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 14 },
    elevation: 12,
  },
  copy: {
    position: 'absolute',
    left: 28,
    right: 28,
    top: '62%',
    gap: 8,
  },
  counter: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 2,
  },
  counterText: {
    color: Colors.white,
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: Colors.white,
    fontSize: 27,
    fontWeight: '800',
    lineHeight: 33,
  },
  text: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14.5,
    lineHeight: 21,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 28,
    paddingBottom: 24,
    gap: 14,
  },
  dots: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
});
