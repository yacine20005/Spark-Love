import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { deleteAccount, leaveCouple, updateDisplayName, updateTogetherSince } from '../api/couple';
import { useHousehold } from '../context/session';
import { useI18n, type LanguagePreference } from '../i18n';
import { parseISODate } from '../lib/dates';
import { confirm, errorMessage, notify } from '../lib/feedback';
import { supabase } from '../lib/supabase';
import type { StackProps } from '../navigation/types';
import { Avatar, Button, Card, Screen, Segmented, space, Text, TextField, useTheme, type ThemePreference } from '../ui';

export function ProfileScreen({ navigation }: StackProps<'Profile'>) {
  const { colors, preference, setPreference } = useTheme();
  const { t, preference: langPreference, setPreference: setLangPreference } = useI18n();
  const appearance: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: t.profile.system },
    { value: 'light', label: t.profile.light },
    { value: 'dark', label: t.profile.dark },
  ];
  const languages: { value: LanguagePreference; label: string }[] = [
    { value: 'system', label: t.profile.system },
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'Français' },
  ];
  const { me, couple, partner, linked, refresh } = useHousehold();
  const [name, setName] = useState(me.display_name ?? '');
  const [since, setSince] = useState(couple?.together_since ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ name?: string; since?: string }>({});

  const dirty = name.trim() !== me.display_name || (linked && since !== (couple?.together_since ?? ''));

  async function save() {
    const parsed = since.trim() ? parseISODate(since) : null;
    if (since.trim() && !parsed) return setError({ since: t.profile.invalidDate });
    if (!name.trim()) return setError({ name: t.profile.emptyName });
    setSaving(true);
    setError({});
    try {
      if (name.trim() !== me.display_name) await updateDisplayName(me.id, name);
      if (linked && parsed !== couple?.together_since) await updateTogetherSince(couple!.id, parsed);
      await refresh();
    } catch (e) {
      setError({ name: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  }

  async function run(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e) {
      notify(t.common.somethingWrong, errorMessage(e));
    }
  }

  const unlink = async () => {
    const ok = await confirm(
      t.profile.unlinkTitle(partner?.display_name ?? ''),
      t.profile.unlinkBody,
      t.profile.unlink,
    );
    if (ok) run(async () => (await leaveCouple(), await refresh(), navigation.goBack()));
  };

  const removeAccount = async () => {
    const ok = await confirm(t.profile.deleteTitle, t.profile.deleteBody, t.profile.delete);
    if (ok) run(async () => (await deleteAccount(), await supabase.auth.signOut()));
  };

  return (
    <Screen edges={['bottom']}>
      <View style={styles.identity}>
        <Avatar name={me.display_name} size={64} />
        {linked && <Avatar name={partner?.display_name} size={64} side="B" />}
      </View>

      <Card style={{ gap: space.md }}>
        <TextField label={t.common.yourName} value={name} onChangeText={setName} maxLength={40} error={error.name} />
        {linked && (
          <TextField
            label={t.profile.togetherSince}
            value={since}
            onChangeText={setSince}
            placeholder={t.profile.datePlaceholder}
            hint={t.profile.sinceHint}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            error={error.since}
          />
        )}
        <Button title={t.profile.saveChanges} onPress={save} loading={saving} disabled={!dirty} />
      </Card>

      <Card style={{ gap: space.md }}>
        <Text variant="heading">{t.profile.partner}</Text>
        {linked ? (
          <>
            <Text variant="bodyMuted">{t.profile.linkedWith(partner?.display_name ?? '')}</Text>
            <Button title={t.profile.unlink} variant="danger" icon="unlink-outline" onPress={unlink} />
          </>
        ) : (
          <>
            <Text variant="bodyMuted">{couple ? t.profile.invitePending : t.profile.notLinked}</Text>
            <Button title={couple ? t.profile.seeInvite : t.common.linkYourPartner} variant="secondary" onPress={() => navigation.navigate('Link')} />
          </>
        )}
      </Card>

      <Card style={{ gap: space.md }}>
        <Text variant="heading">{t.profile.appearance}</Text>
        <Segmented options={appearance} value={preference} onChange={setPreference} />
      </Card>

      <Card style={{ gap: space.md }}>
        <Text variant="heading">{t.profile.language}</Text>
        <Segmented options={languages} value={langPreference} onChange={setLangPreference} />
      </Card>

      <Button title={t.profile.signOut} variant="secondary" icon="log-out-outline" onPress={() => run(() => supabase.auth.signOut())} />
      <Button title={t.profile.deleteAccount} variant="ghost" onPress={removeAccount} style={styles.delete} />
      <Text variant="caption" center color={colors.textSubtle}>
        Spark Love 1.0.0
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', justifyContent: 'center', gap: space.sm, paddingVertical: space.sm },
  delete: { alignSelf: 'center' },
});
