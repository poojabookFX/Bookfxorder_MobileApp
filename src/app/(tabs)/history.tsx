import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PressableTilt } from '@/components/motion';
import { ScreenHeader } from '@/components/screen-header';
import { ActivityRow } from '@/components/transfer-row';
import { Colors } from '@/constants/colors';
import { useActivity } from '@/hooks/use-activity';
import { useSession } from '@/lib/auth-client';

type Action = {
  color: string;
  tint: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
};

const ACTIONS: Action[] = [
  { color: '#2563EB', tint: '#E3EDFF', label: 'Track Order', icon: 'search', onPress: () => router.navigate('/track') },
  { color: '#D97706', tint: '#FEF0DA', label: 'DSC Calc', icon: 'calculator', onPress: () => router.push('/dsc-calculator') },
  { color: '#0E9F9A', tint: '#DFF6F5', label: 'Support', icon: 'headset', onPress: () => router.push('/support') },
];

// The design's "Dashboard": account summary, quick actions and everything the user has ordered.
export default function HistoryScreen() {
  const { data: session } = useSession();
  const { items, refreshing, refresh } = useActivity();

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
              <Text style={styles.muted}>No orders yet</Text>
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
    width: '32%',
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
