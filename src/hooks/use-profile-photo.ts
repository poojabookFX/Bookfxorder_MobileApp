import { useState } from 'react';
import { Alert, Platform } from 'react-native';

import type { PhotoMenuProps } from '@/components/photo-menu';
import { pickProfilePhoto, saveProfilePhoto, type PhotoSource } from '@/lib/profile-photo';

function showError(message: string) {
  if (Platform.OS === 'web') globalThis.alert?.(message);
  else Alert.alert('Profile Photo', message);
}

// State for <PhotoMenu>. Changes are saved on the account, so the session's user.image updates
// everywhere the avatar is shown.
export function useProfilePhoto(image: string | null | undefined) {
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);

  const run = async (source: PhotoSource | 'remove') => {
    try {
      const picked = source === 'remove' ? null : await pickProfilePhoto(source);
      if (source !== 'remove' && !picked) return; // cancelled
      setSaving(true);
      await saveProfilePhoto(picked);
    } catch (e) {
      showError(e instanceof Error ? e.message : 'Could not update your photo.');
    } finally {
      setSaving(false);
    }
  };

  const openMenu = () => {
    if (!saving) setOpen(true);
  };

  const menu: PhotoMenuProps = {
    visible: open,
    image,
    onClose: () => setOpen(false),
    onPick: run,
    onDelete: () => run('remove'),
  };

  return { openMenu, menu, saving };
}
