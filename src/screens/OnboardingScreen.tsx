import { useState } from 'react';
import { View } from 'react-native';
import { updateDisplayName } from '../api/couple';
import { useHousehold } from '../context/session';
import { useI18n } from '../i18n';
import { errorMessage } from '../lib/feedback';
import { Button, Screen, space, Text, TextField } from '../ui';

export function OnboardingScreen() {
  const { me, refresh } = useHousehold();
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await updateDisplayName(me.id, name);
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ gap: space.sm, paddingTop: space.xxl, paddingBottom: space.lg }}>
        <Text variant="display">{t.auth.onboardingTitle}</Text>
        <Text variant="bodyMuted">{t.auth.onboardingBody}</Text>
      </View>
      <TextField
        label={t.common.yourName}
        value={name}
        onChangeText={setName}
        placeholder={t.auth.namePlaceholder}
        autoFocus
        autoComplete="given-name"
        maxLength={40}
        onSubmitEditing={() => name.trim() && save()}
        error={error}
      />
      <Button title={t.auth.continue} onPress={save} loading={busy} disabled={!name.trim()} />
    </Screen>
  );
}
