import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Bullet, Card, PrimaryButton } from '@/components/form';
import { ScreenHeader } from '@/components/screen-header';
import { Colors } from '@/constants/colors';
import { findOffer } from '@/lib/offers';

export default function OfferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const offer = findOffer(id);

  if (!offer) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScreenHeader title="Offer" back />
        <View style={styles.missing}>
          <Text style={styles.missingText}>This offer is no longer available.</Text>
          <PrimaryButton title="See Latest Offers" onPress={() => router.replace('/offers')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="Offer Details" back />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: offer.color }]}>
          <View style={styles.heroIcon}>
            <Ionicons name={offer.icon} size={36} color={Colors.white} />
          </View>
          <Text style={styles.badge}>{offer.badge.toUpperCase()}</Text>
          <Text style={styles.title}>{offer.title}</Text>
          <Text style={styles.subtitle}>{offer.subtitle}</Text>
        </View>

        <Card title="About this offer">
          <Text style={styles.description}>{offer.description}</Text>
          {offer.highlights.map((h) => (
            <Bullet key={h}>{h}</Bullet>
          ))}
        </Card>

        <PrimaryButton title={offer.cta} onPress={() => router.push(offer.route)} />
        <PrimaryButton title="See All Offers" variant="navy" onPress={() => router.push('/offers')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  hero: {
    alignItems: 'center',
    borderRadius: 18,
    padding: 24,
    gap: 4,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badge: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  title: {
    color: Colors.white,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: Colors.white,
    fontSize: 15,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.text,
  },
  missing: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  missingText: {
    fontSize: 15,
    color: Colors.muted,
    textAlign: 'center',
  },
});
