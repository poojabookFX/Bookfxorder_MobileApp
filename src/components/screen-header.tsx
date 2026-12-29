import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableTilt } from '@/components/motion';
import { Colors } from '@/constants/colors';

type Props = {
  title: string;
  back?: boolean;
  right?: ReactNode;
};

export function ScreenHeader({ title, back, right }: Props) {
  return (
    <View style={styles.row}>
      {back ? (
        <PressableTilt
          tilt={0}
          pressedScale={0.85}
          hitSlop={12}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
          accessibilityLabel="Go back"
          style={styles.back}>
          <Ionicons name="chevron-back" size={22} color={Colors.navy} />
        </PressableTilt>
      ) : null}
      <Text style={[styles.title, back && styles.centered]} numberOfLines={1}>
        {title}
      </Text>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    shadowColor: Colors.navy,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    zIndex: 1,
  },
  back: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.iconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  side: {
    minWidth: 32,
  },
  right: {
    alignItems: 'flex-end',
  },
  title: {
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
    color: Colors.text,
  },
  centered: {
    textAlign: 'center',
  },
});
