import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import { PHONE_MAX_WIDTH } from '@/constants/layout';
import type { PhotoSource } from '@/lib/profile-photo';

export type PhotoMenuProps = {
  visible: boolean;
  image?: string | null;
  onClose: () => void;
  onPick: (source: PhotoSource) => void;
  onDelete: () => void;
};

// Bottom sheet for the profile photo: view, change or delete. Alert can't be used because its
// buttons don't work on web.
export function PhotoMenu({ visible, image, onClose, onPick, onDelete }: PhotoMenuProps) {
  const [step, setStep] = useState<'menu' | 'view' | 'delete'>('menu');
  const pending = useRef<PhotoSource | null>(null);

  const close = () => {
    setStep('menu');
    onClose();
  };

  const pick = (source: PhotoSource) => {
    // iOS can't open the picker until this sheet has finished closing (see onDismiss).
    if (Platform.OS === 'ios') pending.current = source;
    close();
    // Called straight from the press: browsers only open a file picker on a user action.
    if (Platform.OS !== 'ios') onPick(source);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
      onDismiss={() => {
        const source = pending.current;
        pending.current = null;
        if (source) onPick(source);
      }}>
      {step === 'view' && image ? (
        <Pressable style={styles.viewer} onPress={close} accessibilityLabel="Close photo">
          <Image source={{ uri: image }} style={styles.photo} contentFit="contain" />
          <View style={styles.viewerClose}>
            <Ionicons name="close" size={24} color={Colors.white} />
          </View>
        </Pressable>
      ) : (
        <>
          <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close" />
          <View style={styles.backdropColor}>
            <SafeAreaView edges={['bottom']} style={styles.sheet}>
              {step === 'delete' ? (
                <>
                  <Text style={styles.title}>Delete your profile photo?</Text>
                  <Option
                    icon="trash-outline"
                    label="Yes, delete"
                    danger
                    onPress={() => {
                      close();
                      onDelete();
                    }}
                  />
                </>
              ) : (
                <>
                  <Text style={styles.title}>Profile Photo</Text>
                  {image ? (
                    <Option icon="eye-outline" label="View Photo" onPress={() => setStep('view')} />
                  ) : null}
                  <Option
                    icon="image-outline"
                    label={image ? 'Change Photo' : 'Add Photo'}
                    onPress={() => pick('library')}
                  />
                  {/* On web the file picker already offers the camera. */}
                  {Platform.OS !== 'web' ? (
                    <Option icon="camera-outline" label="Take Photo" onPress={() => pick('camera')} />
                  ) : null}
                  {image ? (
                    <Option icon="trash-outline" label="Delete Photo" danger onPress={() => setStep('delete')} />
                  ) : null}
                </>
              )}
              <Option icon="close-outline" label="Cancel" onPress={close} />
            </SafeAreaView>
          </View>
        </>
      )}
    </Modal>
  );
}

function Option({
  icon,
  label,
  danger,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  danger?: boolean;
  onPress: () => void;
}) {
  const color = danger ? Colors.red : Colors.text;
  return (
    <Pressable
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button">
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.optionText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const BACKDROP = 'rgba(0,0,0,0.4)';

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: BACKDROP,
  },
  // Keeps the area around the sheet's rounded corners (and beside it on web) dimmed.
  backdropColor: {
    backgroundColor: BACKDROP,
  },
  sheet: {
    width: '100%',
    maxWidth: PHONE_MAX_WIDTH,
    alignSelf: 'center',
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.6,
  },
  viewer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.92)',
    padding: 24,
  },
  photo: {
    width: '100%',
    maxWidth: PHONE_MAX_WIDTH,
    aspectRatio: 1,
  },
  viewerClose: {
    position: 'absolute',
    top: 48,
    right: 24,
  },
});
