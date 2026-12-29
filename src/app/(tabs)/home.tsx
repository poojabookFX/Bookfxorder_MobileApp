import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BannerSlider } from '@/components/banner-slider';
import { ContactSection } from '@/components/contact-section';
import { Logo } from '@/components/logo';
import { PressableTilt, useFloat } from '@/components/motion';
import { OfferCard } from '@/components/offer-card';
import { Colors } from '@/constants/colors';
import { OFFERS } from '@/lib/offers';

type Service = {
  label: string;
  accent: string;
  tint: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
};

const SERVICES: Service[] = [
  { accent: '#0B1F5C', tint: '#E6ECFF', label: 'Indo-Nepal\nMoney Transfer', icon: 'swap-horizontal', onPress: () => router.push('/transfer') },
  { accent: '#E53935', tint: '#FDECEC', label: 'Become a\nPartner', icon: 'people', onPress: () => router.push('/support') },
  { accent: '#7C3AED', tint: '#F0E8FF', label: 'Digital\nSignature', icon: 'finger-print', onPress: () => router.push('/digital-signature') },
  { accent: '#0E9F9A', tint: '#DFF6F5', label: 'Supply Chain\nFinance', icon: 'document-text', onPress: () => router.push('/supply-chain-finance') },
  { accent: '#22A45D', tint: '#E4F6EC', label: 'Loans', icon: 'cash', onPress: () => router.push('/loans') },
  { accent: '#D97706', tint: '#FEF0DA', label: 'Credit Cards', icon: 'card', onPress: () => router.push('/credit-cards') },
  { accent: '#2563EB', tint: '#E3EDFF', label: 'ArthPay Export\nPayment', icon: 'globe', onPress: () => router.push('/arthpay-export-payment') },
  { accent: '#DB2777', tint: '#FDE7F1', label: 'International\nSIM', icon: 'phone-portrait', onPress: () => router.push('/international-sim') },
  { accent: '#0891B2', tint: '#DDF3F9', label: 'MBBS in\nIndia', icon: 'school', onPress: () => router.push('/mbbs-in-india') },
  { accent: '#475569', tint: '#E8ECF2', label: 'Buy USB\nToken', icon: 'key', onPress: () => router.push('/buy-token') },
];

// One service tile: staggered entrance, 3D press, and a glossy accent-coloured icon that floats.
function ServiceTile({ service, index }: { service: Service; index: number }) {
  const float = useFloat(2.5, 1500 + (index % 4) * 150);

  return (
    <Animated.View
      style={styles.tileWrap}
      entering={FadeInDown.delay(60 + index * 30)
        .duration(450)}>
      <PressableTilt
        style={[styles.serviceCard, { shadowColor: service.accent }]}
        tilt={12}
        onPress={service.onPress}>
        <View style={styles.cardClip} pointerEvents="none">
          <View style={[styles.cardDisc, { backgroundColor: service.tint }]} />
        </View>
        <View style={[styles.accentBar, { backgroundColor: service.accent }]} />
        <Animated.View style={float}>
          <View style={[styles.serviceIcon, { backgroundColor: service.tint, shadowColor: service.accent }]}>
            <View style={styles.iconGloss} />
            <Ionicons name={service.icon} size={23} color={service.accent} />
          </View>
        </Animated.View>
        <Text style={styles.serviceLabel}>{service.label}</Text>
      </PressableTilt>
    </Animated.View>
  );
}

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable hitSlop={10} onPress={() => router.push('/services')} accessibilityLabel="All services">
          <Ionicons name="menu" size={26} color={Colors.text} />
        </Pressable>
        <Logo width={170} />
        <Pressable hitSlop={10} onPress={() => router.navigate('/history')} accessibilityLabel="Activity">
          <Ionicons name="notifications" size={22} color={Colors.navy} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BannerSlider />

        <View style={styles.grid}>
          {SERVICES.map((service, i) => (
            <ServiceTile key={service.label} service={service} index={i} />
          ))}
          <ContactSection />
        </View>

        <Animated.View style={styles.sectionHeader} entering={FadeInDown.delay(150).duration(500)}>
          <Text style={styles.sectionTitle}>Latest Offers</Text>
          <Pressable style={styles.viewAll} onPress={() => router.push('/offers')}>
            <Text style={styles.viewAllText}>View All</Text>
            <Ionicons name="arrow-forward" size={12} color={Colors.red} />
          </Pressable>
        </Animated.View>

        <OfferCard offer={OFFERS[0]} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.white,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  pressed: {
    opacity: 0.8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  tileWrap: {
    width: '31.5%',
    aspectRatio: 1,
  },
  serviceCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(11,31,92,0.05)',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  cardClip: {
    ...StyleSheet.absoluteFill,
    borderRadius: 18,
    overflow: 'hidden',
  },
  cardDisc: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    right: -24,
    bottom: -26,
    opacity: 0.7,
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    width: 26,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  serviceIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
    borderWidth: 1.5,
    borderColor: Colors.white,
    shadowOpacity: 0.35,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  iconGloss: {
    position: 'absolute',
    top: 4,
    left: 8,
    width: 16,
    height: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  serviceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  viewAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    color: Colors.red,
    fontSize: 13,
    fontWeight: '600',
  },
});
