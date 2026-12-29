import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { PressableTilt, useFloat } from '@/components/motion';
import { Colors } from '@/constants/colors';
import type { Offer } from '@/lib/offers';

// A coloured offer banner with depth (soft discs + glossy floating icon); opens the offer's details.
export function OfferCard({ offer }: { offer: Offer }) {
  const float = useFloat(4, 1700);

  return (
    <Animated.View entering={FadeInUp.delay(150).duration(500)}>
      <PressableTilt
        tilt={6}
        pressedScale={0.97}
        style={[styles.card, { backgroundColor: offer.color, shadowColor: offer.color }]}
        onPress={() => router.push({ pathname: '/offer/[id]', params: { id: offer.id } })}>
        <View style={styles.clip} pointerEvents="none">
          <View style={[styles.disc, styles.discBig]} />
          <View style={[styles.disc, styles.discSmall]} />
          <View style={styles.sheen} />
        </View>

        <View style={styles.text}>
          <View style={styles.badgeWrap}>
            <Text style={styles.badge}>{offer.badge.toUpperCase()}</Text>
          </View>
          <Text style={styles.title}>{offer.title}</Text>
          <Text style={styles.subtitle}>{offer.subtitle}</Text>
          <View style={styles.cta}>
            <Text style={[styles.ctaText, { color: offer.color }]}>View offer</Text>
            <Ionicons name="arrow-forward" size={12} color={offer.color} />
          </View>
        </View>

        <Animated.View style={[styles.icon, float]}>
          <View style={styles.iconGloss} />
          <Ionicons name={offer.icon} size={32} color={Colors.white} />
        </Animated.View>
      </PressableTilt>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 18,
    gap: 12,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  clip: {
    ...StyleSheet.absoluteFill,
    borderRadius: 20,
    overflow: 'hidden',
  },
  disc: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  discBig: {
    width: 170,
    height: 170,
    right: -50,
    top: -70,
  },
  discSmall: {
    width: 90,
    height: 90,
    right: 70,
    bottom: -45,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  text: {
    flex: 1,
  },
  badgeWrap: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  badge: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  title: {
    color: Colors.white,
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13.5,
    marginTop: 2,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: Colors.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 12,
  },
  ctaText: {
    fontSize: 12,
    fontWeight: '700',
  },
  icon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iconGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '48%',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});
