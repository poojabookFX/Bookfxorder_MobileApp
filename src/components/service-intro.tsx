import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useFloat } from '@/components/motion';

import { Card } from '@/components/form';
import { Colors } from '@/constants/colors';

// Hero banner, feature list and FAQs shared by the service screens.

export type Feature = { title: string; text: string; icon: keyof typeof Ionicons.glyphMap };
export type Faq = { q: string; a: string };

export function ServiceHero({ title, text }: { title: string; text: string }) {
  const float = useFloat(5, 2200);
  return (
    <Animated.View style={styles.hero} entering={FadeInDown.duration(500)}>
      <View style={styles.heroClip} pointerEvents="none">
        <Animated.View style={[styles.heroDisc, styles.heroDiscBig, float]} />
        <View style={[styles.heroDisc, styles.heroDiscSmall]} />
        <View style={styles.heroSheen} />
      </View>
      <View style={styles.heroAccent} />
      <Text style={styles.heroTitle}>{title}</Text>
      <Text style={styles.heroText}>{text}</Text>
    </Animated.View>
  );
}

export function FeatureList({ features }: { features: Feature[] }) {
  return features.map((f, i) => (
    <Animated.View key={f.title} style={styles.feature} entering={FadeInDown.delay(50 + i * 40).duration(420)}>
      <View style={styles.featureIcon}>
        <View style={styles.featureGloss} />
        <Ionicons name={f.icon} size={22} color={Colors.navy} />
      </View>
      <View style={styles.featureBody}>
        <Text style={styles.featureTitle}>{f.title}</Text>
        <Text style={styles.featureText}>{f.text}</Text>
      </View>
    </Animated.View>
  ));
}

export function FaqCard({ faqs }: { faqs: Faq[] }) {
  return (
    <Card title="Frequently Asked Questions">
      {faqs.map((f) => (
        <View key={f.q} style={styles.faq}>
          <Text style={styles.faqQ}>{f.q}</Text>
          <Text style={styles.faqA}>{f.a}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: Colors.navy,
    borderRadius: 20,
    padding: 20,
    gap: 8,
    shadowColor: Colors.navy,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  heroClip: {
    ...StyleSheet.absoluteFill,
    borderRadius: 20,
    overflow: 'hidden',
  },
  heroDisc: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroDiscBig: {
    width: 170,
    height: 170,
    right: -50,
    top: -60,
  },
  heroDiscSmall: {
    width: 90,
    height: 90,
    right: 60,
    bottom: -40,
    backgroundColor: 'rgba(229,57,53,0.25)',
  },
  heroSheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  heroAccent: {
    width: 34,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.red,
    marginBottom: 4,
  },
  heroTitle: {
    color: Colors.white,
    fontSize: 19,
    fontWeight: '700',
  },
  heroText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    lineHeight: 19,
  },
  feature: {
    flexDirection: 'row',
    gap: 14,
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(11,31,92,0.05)',
    shadowColor: Colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  featureIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: Colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Colors.white,
    shadowColor: Colors.navy,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  featureGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  featureBody: {
    flex: 1,
    gap: 3,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  featureText: {
    fontSize: 13,
    lineHeight: 18,
    color: Colors.muted,
  },
  faq: {
    gap: 4,
  },
  faqQ: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  faqA: {
    fontSize: 13,
    lineHeight: 19,
    color: Colors.muted,
  },
});
