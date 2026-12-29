import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OfferCard } from '@/components/offer-card';
import { ScreenHeader } from '@/components/screen-header';
import { Colors } from '@/constants/colors';
import { OFFERS } from '@/lib/offers';

export default function OffersScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="Latest Offers" back />
      <ScrollView contentContainerStyle={styles.list}>
        <Text style={styles.intro}>Tap an offer to see the details.</Text>
        {OFFERS.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  intro: {
    fontSize: 13,
    color: Colors.muted,
  },
});
