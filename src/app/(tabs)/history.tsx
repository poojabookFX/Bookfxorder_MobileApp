import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PressableTilt, useFloat } from '@/components/motion';
import { ScreenHeader } from '@/components/screen-header';
import { ActivityRow } from '@/components/transfer-row';
import { Colors } from '@/constants/colors';
import { useActivity } from '@/hooks/use-activity';
import { formatInr, statusState } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

type Action = {
  color: string;
  tint: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
};

const ACTIONS: Action[] = [
  { color: '#E53935', tint: '#FDECEC', label: 'Send Money', icon: 'paper-plane', onPress: () => router.push('/transfer') },
  { color: '#2563EB', tint: '#E3EDFF', label: 'Track Order', icon: 'search', onPress: () => router.navigate('/track') },
  { color: '#D97706', tint: '#FEF0DA', label: 'DSC Calc', icon: 'calculator', onPress: () => router.push('/dsc-calculator') },
  { color: '#0E9F9A', tint: '#DFF6F5', label: 'Support', icon: 'headset', onPress: () => router.push('/support') },
];

// The design's "Dashboard": account summary, quick actions and everything the user has ordered.
export default function HistoryScreen() {
  const float = useFloat(4, 1800);
  const { data: session } = useSession();
  const { items, transfers, error, refreshing, refresh } = useActivity();

  // Failed transfers never moved money, so leave them out of the total.
  const total = transfers
    .filter((t) => statusState(t.paymentStatus) !== 'failed')
    .reduce((sum, t) => sum + t.amountInr, 0);

  const header = (
    <View style={styles.headerContent}>
      <Animated.View style={styles.userCard} entering={FadeInDown.duration(450)}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={28} color={Colors.white} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.userName}>{session?.user.name ?? 'Guest'}</Text>
          <Text style={styles.muted}>{session?.user.email ?? ''}</Text>
        </View>
        <Pressable style={styles.viewProfile} onPress={() => router.navigate('/profile')}>
          <Text style={styles.viewProfileText}>View Profile</Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.navy} />
        </Pressable>
      </Animated.View>

      <Animated.View style={styles.totalCard} entering={FadeInDown.delay(120).duration(450)}>
        <View style={styles.totalClip} pointerEvents="none">
          <View style={styles.totalDisc} />
          <View style={styles.totalDiscSmall} />
        </View>
        <View>
          <Text style={styles.totalLabel}>Total Money Sent</Text>
          <Text style={styles.totalValue}>{formatInr(total)}</Text>
        </View>
        <Animated.View style={[styles.totalIcon, float]}>
          <Ionicons name="stats-chart" size={26} color={Colors.white} />
        </Animated.View>
      </Animated.View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actions}>
        {ACTIONS.map((action, i) => (
          <Animated.View key={action.label} style={styles.action} entering={FadeInUp.delay(110 + i * 40).duration(420)}>
            <PressableTilt tilt={14} pressedScale={0.9} style={styles.actionPress} onPress={action.onPress}>
              <View style={[styles.actionIcon, { backgroundColor: action.tint, shadowColor: action.color }]}>
                <View style={styles.actionGloss} />
                <Ionicons name={action.icon} size={22} color={action.color} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </PressableTilt>
          </Animated.View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Recent Activity</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="Dashboard" />
      {items === null ? (
        <ActivityIndicator style={styles.flex} color={Colors.navy} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="time" size={40} color={Colors.navy} />
              <Text style={styles.muted}>{items.length === 0 && error ? error : 'No orders yet'}</Text>
            </View>
          }
          renderItem={({ item }) => (
            <ActivityRow
              item={item}
              onPress={() => router.navigate({ pathname: '/track', params: { id: item.key } })}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  headerContent: {
    gap: 14,
    marginBottom: 2,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 14,
    shadowColor: Colors.navy,
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.navy,
    borderWidth: 2,
    borderColor: Colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  muted: {
    fontSize: 13,
    color: Colors.muted,
  },
  viewProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    alignSelf: 'flex-end',
  },
  viewProfileText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.navy,
  },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.navy,
    borderRadius: 20,
    padding: 20,
    shadowColor: Colors.navy,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  totalClip: {
    ...StyleSheet.absoluteFill,
    borderRadius: 20,
    overflow: 'hidden',
  },
  totalDisc: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    right: -40,
    top: -60,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  totalDiscSmall: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    left: 90,
    bottom: -40,
    backgroundColor: 'rgba(229,57,53,0.3)',
  },
  totalIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  totalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  totalValue: {
    color: Colors.white,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  action: {
    width: '24%',
  },
  actionPress: {
    alignItems: 'center',
    gap: 6,
  },
  actionIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
    borderWidth: 1.5,
    borderColor: Colors.white,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  actionGloss: {
    position: 'absolute',
    top: 5,
    left: 10,
    width: 18,
    height: 9,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  actionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 32,
  },
});
