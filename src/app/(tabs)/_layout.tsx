import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/js-tabs';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Colors } from '@/constants/colors';

type IconName = keyof typeof Ionicons.glyphMap;

// Icon that pops up with a spring when its tab becomes active, with a dot underneath.
function tabIcon(active: IconName, inactive: IconName) {
  function TabIcon({ focused }: { focused: boolean }) {
    const t = useSharedValue(focused ? 1 : 0);

    useEffect(() => {
      t.set(withTiming(focused ? 1 : 0, { duration: 220 }));
    }, [focused, t]);

    const icon = useAnimatedStyle(() => ({
      transform: [{ translateY: -1 * t.value }, { scale: 1 + 0.08 * t.value }],
    }));
    const dot = useAnimatedStyle(() => ({
      opacity: t.value,
      transform: [{ scale: t.value }],
    }));

    return (
      <View style={{ alignItems: 'center' }}>
        <Animated.View style={icon}>
          <Ionicons name={focused ? active : inactive} size={22} color={focused ? Colors.red : Colors.navy} />
        </Animated.View>
        <Animated.View
          style={[{ position: 'absolute', bottom: -6, width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.red }, dot]}
        />
      </View>
    );
  }
  return TabIcon;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.red,
        tabBarInactiveTintColor: Colors.navy,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopWidth: 0,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          shadowColor: Colors.navy,
          shadowOpacity: 0.12,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: -4 },
          elevation: 16,
        },
      }}>
      <Tabs.Screen
        name="home"
        options={{ title: 'Home', tabBarIcon: tabIcon('home', 'home-outline') }}
      />
      <Tabs.Screen
        name="track"
        options={{ title: 'Track', tabBarIcon: tabIcon('search', 'search-outline') }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'History', tabBarIcon: tabIcon('time', 'time-outline') }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: tabIcon('person', 'person-outline') }}
      />
    </Tabs>
  );
}
