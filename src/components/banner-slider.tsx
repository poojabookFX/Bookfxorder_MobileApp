import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, type ImageContentPosition, type ImageSource } from 'expo-image';
import { router, type Href } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Colors } from '@/constants/colors';

type Banner = {
  key: string;
  title: string;
  subtitle: string;
  cta: string;
  route: Href;
  image: ImageSource;
  position?: ImageContentPosition;
};

// Banner images come from the matching service pages on bookfxorder.com (resized for mobile).
const BANNERS: Banner[] = [
  {
    key: 'transfer',
    title: 'Send Money to India & Nepal',
    subtitle: 'Fast. Secure. Reliable.',
    cta: 'Send Now',
    route: '/transfer',
    image: require('@/assets/images/banners/indo-nepal.jpg'),
  },
  {
    key: 'dsc',
    title: 'Digital Signature Certificate',
    subtitle: 'Apply for a Class 3 DSC online',
    cta: 'Apply Now',
    route: '/digital-signature',
    image: require('@/assets/images/banners/digital-signature.jpg'),
    position: 'right',
  },
  {
    key: 'loans',
    title: 'Loans for Every Need',
    subtitle: 'Personal, business & study loans',
    cta: 'Explore Loans',
    route: '/loans',
    image: require('@/assets/images/banners/loans.jpg'),
    position: 'top',
  },
  {
    key: 'cards',
    title: 'Premium Credit Cards',
    subtitle: 'Rewards, cashback & more',
    cta: 'View Cards',
    route: '/credit-cards',
    image: require('@/assets/images/banners/credit-cards.jpg'),
    position: 'right',
  },
  {
    key: 'scf',
    title: 'Supply Chain Finance',
    subtitle: 'Working capital against invoices',
    cta: 'Learn More',
    route: '/supply-chain-finance',
    image: require('@/assets/images/banners/supply-chain-finance.jpg'),
  },
];

const AUTO_PLAY_MS = 4000;
const SLIDE_MS = 380;
const HEIGHT = 190;

const mod = (n: number) => ((n % BANNERS.length) + BANNERS.length) % BANNERS.length;

// A drag-driven carousel: only the previous / current / next banners are mounted and moved with a
// single Animated value, so it loops forever in both directions and behaves the same on web and
// native (no scroll-snap or momentum events involved).
export function BannerSlider() {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [drag] = useState(() => new Animated.Value(0));
  const busy = useRef(false);
  const dragged = useRef(false);
  const widthRef = useRef(0);

  useEffect(() => {
    widthRef.current = width;
  }, [width]);

  // The new current slide is already in place once `index` changes; reset the drag before paint.
  useLayoutEffect(() => {
    drag.setValue(0);
    busy.current = false;
  }, [index, drag]);

  const slideBy = useCallback(
    (dir: 1 | -1) => {
      const w = widthRef.current;
      if (!w || busy.current) return;
      busy.current = true;
      Animated.timing(drag, {
        toValue: -dir * w,
        duration: SLIDE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setIndex((i) => mod(i + dir));
        else busy.current = false;
      });
    },
    [drag],
  );

  const springBack = useCallback(() => {
    Animated.spring(drag, { toValue: 0, useNativeDriver: true, bounciness: 0, speed: 20 }).start();
  }, [drag]);

  // Auto-advance; the timer restarts after every slide change and while a finger is down.
  useEffect(() => {
    if (!width || paused) return;
    const timer = setTimeout(() => slideBy(1), AUTO_PLAY_MS);
    return () => clearTimeout(timer);
  }, [index, width, paused, slideBy]);

  // Refs are only read inside the gesture callbacks, never during render.
  const panResponder = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          !busy.current && Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderGrant: () => {
          dragged.current = true;
          setPaused(true);
        },
        onPanResponderMove: (_, g) => drag.setValue(g.dx),
        onPanResponderRelease: (_, g) => {
          const threshold = widthRef.current * 0.2;
          if (g.dx < -threshold || g.vx < -0.5) slideBy(1);
          else if (g.dx > threshold || g.vx > 0.5) slideBy(-1);
          else springBack();
          setPaused(false);
          setTimeout(() => {
            dragged.current = false;
          }, 100);
        },
        onPanResponderTerminate: () => {
          springBack();
          setPaused(false);
          dragged.current = false;
        },
      }),
    [drag, slideBy, springBack],
  );

  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));

  const goTo = (i: number) => {
    if (i === index || busy.current) return;
    setIndex(i);
  };

  return (
    <View>
      <View
        style={[styles.container, Platform.OS === 'web' && ({ touchAction: 'pan-y', userSelect: 'none' } as object)]}
        onLayout={onLayout}
        {...panResponder.panHandlers}>
        {width > 0 &&
          [-1, 0, 1].map((offset) => {
            const item = BANNERS[mod(index + offset)];
            return (
              <Animated.View
                key={item.key}
                style={[styles.slide, { width, transform: [{ translateX: Animated.add(drag, offset * width) }] }]}>
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={() => {
                    if (!dragged.current) router.push(item.route);
                  }}>
                  <Image
                    source={item.image}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    contentPosition={item.position ?? 'center'}
                  />
                  <View style={styles.overlay} />
                  <View style={styles.text}>
                    <Text style={styles.title} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.subtitle} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                    <View style={styles.button}>
                      <Text style={styles.buttonText}>{item.cta}</Text>
                      <Ionicons name="arrow-forward" size={14} color={Colors.white} />
                    </View>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
      </View>
      <View style={styles.dots}>
        {BANNERS.map((b, i) => (
          <Pressable key={b.key} hitSlop={6} onPress={() => goTo(i)} accessibilityLabel={`Show ${b.title}`}>
            <View style={[styles.dot, i === index && styles.dotActive]} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: HEIGHT,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: Colors.navy,
  },
  slide: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: HEIGHT,
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 31, 92, 0.55)',
  },
  text: {
    padding: 20,
    maxWidth: '75%',
  },
  title: {
    color: Colors.white,
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 27,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 6,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    marginTop: 6,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.red,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 14,
  },
  buttonText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: 20,
    backgroundColor: Colors.red,
  },
});
