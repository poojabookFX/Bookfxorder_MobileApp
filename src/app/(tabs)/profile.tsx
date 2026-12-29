import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router, type Href } from 'expo-router';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PressableTilt, usePulse } from '@/components/motion';
import { Avatar } from '@/components/avatar';
import { PhotoMenu } from '@/components/photo-menu';
import { Colors } from '@/constants/colors';
import { useActivity } from '@/hooks/use-activity';
import { authClient, useSession } from '@/lib/auth-client';
import { useProfilePhoto } from '@/hooks/use-profile-photo';

type Item = {
  label: string;
  hint?: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  route: Href;
  navigate?: boolean;
};

const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: 'Account',
    items: [
      { label: 'Edit Profile', hint: 'Name and contact details', icon: 'person-outline', color: Colors.navy, route: '/edit-profile' },
      { label: 'Change Password', hint: 'Keep your account secure', icon: 'lock-closed-outline', color: '#7C3AED', route: '/change-password' },
    ],
  },
  {
    title: 'My Activity',
    items: [
      { label: 'Track Applications', icon: 'receipt-outline', color: Colors.amber, route: '/track', navigate: true },
      { label: 'Transaction History', icon: 'swap-horizontal-outline', color: Colors.green, route: '/history', navigate: true },
      { label: 'All Services', icon: 'apps-outline', color: '#1E4FD8', route: '/services' },
    ],
  },
  {
    title: 'Help & Info',
    items: [
      { label: 'Help & Support', icon: 'headset-outline', color: Colors.red, route: '/support' },
      { label: 'About BookFXOrder', icon: 'information-circle-outline', color: Colors.navy, route: '/about' },
      { label: 'Privacy Policy', icon: 'shield-checkmark-outline', color: Colors.green, route: '/privacy-policy' },
    ],
  },
];

function memberSince(createdAt?: string | Date) {
  if (!createdAt) return '';
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return '';
  return `Member since ${d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`;
}

export default function ProfileScreen() {
  const { data: session } = useSession();
  const { items } = useActivity();
  const user = session?.user;
  const ring = usePulse(1, 1.07, 1600);
  const { openMenu, menu, saving: photoSaving } = useProfilePhoto(user?.image);

  const transfers = items?.filter((a) => a.kind === 'transfer').length;
  const applications = items?.filter((a) => a.kind !== 'transfer').length;
  const pending = items?.filter((a) => a.state === 'pending').length;

  const logout = async () => {
    const doLogout = async () => {
      await authClient.signOut();
      router.replace('/login');
    };
    // Alert buttons aren't supported on web.
    if (Platform.OS === 'web') return doLogout();
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: doLogout },
    ]);
  };

  const open = (item: Item) => (item.navigate ? router.navigate(item.route) : router.push(item.route));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={styles.hero} entering={FadeIn.duration(500)}>
          <View style={styles.heroClip} pointerEvents="none">
            <View style={styles.heroDisc} />
            <View style={styles.heroDiscSmall} />
          </View>
          <View style={styles.heroTop}>
            <Text style={styles.heroTitle}>My Profile</Text>
            <Pressable
              hitSlop={10}
              onPress={() => router.push('/edit-profile')}
              accessibilityLabel="Edit profile"
              style={styles.heroEdit}>
              <Ionicons name="create-outline" size={20} color={Colors.white} />
            </Pressable>
          </View>

          <Animated.View entering={FadeIn.delay(150).duration(400)}>
            <Pressable style={styles.avatarWrap} onPress={openMenu} accessibilityLabel="Profile photo options">
              <Animated.View style={[styles.avatarRing, ring]}>
                <Avatar name={user?.name ?? ''} image={user?.image} size={88} />
              </Animated.View>
              <View style={styles.avatarBadge}>
                <Ionicons name={photoSaving ? 'hourglass' : 'camera'} size={13} color={Colors.white} />
              </View>
            </Pressable>
          </Animated.View>

          <Text style={styles.name}>{user?.name || 'BookFX User'}</Text>
          <View style={styles.emailRow}>
            <Text style={styles.email}>{user?.email ?? ''}</Text>
            {user?.emailVerified ? <Ionicons name="checkmark-circle" size={15} color="#4ADE80" /> : null}
          </View>
          {user?.phoneNumber ? <Text style={styles.meta}>{user.phoneNumber}</Text> : null}
          {memberSince(user?.createdAt) ? <Text style={styles.meta}>{memberSince(user?.createdAt)}</Text> : null}
        </Animated.View>

        <Animated.View style={styles.stats} entering={FadeInUp.delay(150).duration(480)}>
          <Stat label="Transfers" value={transfers} icon="paper-plane" onPress={() => router.navigate('/history')} />
          <View style={styles.statDivider} />
          <Stat label="Applications" value={applications} icon="document-text" onPress={() => router.navigate('/track')} />
          <View style={styles.statDivider} />
          <Stat label="Pending" value={pending} icon="time" onPress={() => router.navigate('/track')} />
        </Animated.View>

        {SECTIONS.map((section, si) => (
          <Animated.View
            key={section.title}
            style={styles.section}
            entering={FadeInDown.delay(100 + si * 60).duration(450)}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.menu}>
              {section.items.map((item, i) => (
                <PressableTilt
                  key={item.label}
                  tilt={4}
                  pressedScale={0.98}
                  style={[styles.menuRow, i < section.items.length - 1 && styles.menuDivider]}
                  onPress={() => open(item)}>
                  <View style={[styles.menuIcon, { backgroundColor: `${item.color}1A`, shadowColor: item.color }]}>
                    <View style={styles.menuGloss} />
                    <Ionicons name={item.icon} size={19} color={item.color} />
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    {item.hint ? <Text style={styles.menuHint}>{item.hint}</Text> : null}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
                </PressableTilt>
              ))}
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInUp.delay(150).duration(450)}>
          <PressableTilt tilt={8} style={styles.logout} onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color={Colors.red} />
            <Text style={styles.logoutText}>Logout</Text>
          </PressableTilt>
        </Animated.View>

        <Text style={styles.version}>BookFXOrder v{Constants.expoConfig?.version ?? '1.0.0'}</Text>
      </ScrollView>
      <PhotoMenu {...menu} />
    </SafeAreaView>
  );
}

function Stat({
  label,
  value,
  icon,
  onPress,
}: {
  label: string;
  value: number | undefined;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  return (
    <PressableTilt tilt={10} pressedScale={0.92} style={styles.stat} onPress={onPress}>
      <View style={styles.statIcon}>
        <Ionicons name={icon} size={16} color={Colors.red} />
      </View>
      <Text style={styles.statValue}>{value ?? '–'}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </PressableTilt>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 32,
  },
  pressed: {
    opacity: 0.7,
  },
  hero: {
    backgroundColor: Colors.navy,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    shadowColor: Colors.navy,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  heroClip: {
    ...StyleSheet.absoluteFill,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  heroDisc: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    right: -70,
    top: -80,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  heroDiscSmall: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    left: -30,
    bottom: 20,
    backgroundColor: 'rgba(229,57,53,0.25)',
  },
  avatarRing: {
    borderRadius: 52,
    padding: 4,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  heroTop: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  heroTitle: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
  heroEdit: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: {
    marginBottom: 12,
  },
  avatarBadge: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.red,
    borderWidth: 2,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '800',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  email: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
  },
  meta: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    marginTop: 4,
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: -36,
    borderRadius: 18,
    paddingVertical: 14,
    shadowColor: Colors.navy,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.redBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
    marginTop: 2,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.muted,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 4,
  },
  menu: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    shadowColor: Colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
  },
  menuDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Colors.white,
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  menuGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  menuHint: {
    fontSize: 12,
    color: Colors.muted,
    marginTop: 1,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 24,
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.redBg,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.red,
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: Colors.muted,
    marginTop: 16,
  },
});
