import Ionicons from '@expo/vector-icons/Ionicons';
import { router, type Href } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PressableTilt } from '@/components/motion';
import { ScreenHeader } from '@/components/screen-header';
import { Colors } from '@/constants/colors';

type Service = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: Href;
};

// The services bookfxorder.com offers today.
const SERVICES: Service[] = [
  {
    title: 'DSC Calculator',
    subtitle: 'Calculate your DSC cost',
    icon: 'calculator',
    color: '#F59E0B',
    route: '/dsc-calculator',
  },
  {
    title: 'Indo-Nepal Money Transfer',
    subtitle: 'Send money across borders',
    icon: 'swap-horizontal',
    color: Colors.red,
    route: '/transfer',
  },
  {
    title: 'Digital Signature',
    subtitle: 'Apply for a Class 3 DSC online',
    icon: 'finger-print',
    color: '#2563EB',
    route: '/digital-signature',
  },
  {
    title: 'Loans',
    subtitle: 'Personal, business & study loans',
    icon: 'cash',
    color: '#F97316',
    route: '/loans',
  },
  {
    title: 'Credit Cards',
    subtitle: 'Premium cards with rewards',
    icon: 'card',
    color: '#0EA5E9',
    route: '/credit-cards',
  },
  {
    title: 'Supply Chain Finance',
    subtitle: 'Working capital against invoices',
    icon: 'document-text',
    color: '#334155',
    route: '/supply-chain-finance',
  },
  {
    title: 'ArthPay Export Payment',
    subtitle: 'Receive export payments easily',
    icon: 'globe',
    color: '#059669',
    route: '/arthpay-export-payment',
  },
  {
    title: 'International SIM',
    subtitle: 'Stay connected while abroad',
    icon: 'phone-portrait',
    color: '#7C3AED',
    route: '/international-sim',
  },
  {
    title: 'MBBS in India',
    subtitle: 'Admission guidance & education loans',
    icon: 'school',
    color: '#DC2626',
    route: '/mbbs-in-india',
  },
  {
    title: 'Buy USB Token',
    subtitle: 'DSC tokens delivered to your address',
    icon: 'key',
    color: '#B45309',
    route: '/buy-token',
  },
  {
    title: 'Become a Partner',
    subtitle: 'Grow with BookFxOrder',
    icon: 'people',
    color: '#0D9488',
    route: '/support',
  },
  {
    title: 'Other Services',
    subtitle: 'Talk to us about anything else',
    icon: 'grid',
    color: '#C026D3',
    route: '/support',
  },
];

export default function ServicesScreen() {
  const open = (service: Service) => {
    router.push(service.route);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="All Services" back />
      <ScrollView contentContainerStyle={styles.list}>
        {SERVICES.map((service, i) => (
          <Animated.View key={service.title} entering={FadeInDown.delay(i * 35).duration(420)}>
            <PressableTilt
              tilt={6}
              pressedScale={0.97}
              style={[styles.card, { shadowColor: service.color }]}
              onPress={() => open(service)}>
              <View style={[styles.stripe, { backgroundColor: service.color }]} />
              <View style={[styles.icon, { backgroundColor: `${service.color}1A`, shadowColor: service.color }]}>
                <View style={styles.iconGloss} />
                <Ionicons name={service.icon} size={22} color={service.color} />
              </View>
              <View style={styles.body}>
                <Text style={styles.title}>{service.title}</Text>
                <Text style={styles.subtitle}>{service.subtitle}</Text>
              </View>
              <View style={[styles.chevron, { backgroundColor: `${service.color}14` }]}>
                <Ionicons name="chevron-forward" size={16} color={service.color} />
              </View>
            </PressableTilt>
          </Animated.View>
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
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    paddingLeft: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(11,31,92,0.05)',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  stripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Colors.white,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  iconGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  chevron: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.muted,
  },
});
