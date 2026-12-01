import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { deleteEntry, fetchJournal, type EntryWithPhoto } from '../api/journal';
import { useHousehold } from '../context/session';
import { useI18n } from '../i18n';
import { confirm, errorMessage, notify } from '../lib/feedback';
import { sparkDate } from '../lib/dates';
import { useLoader } from '../lib/useLoader';
import type { TabProps } from '../navigation/types';
import { Avatar, Button, Card, EmptyState, ErrorState, Loading, makeStyles, Screen, Side, space, Text, useTheme } from '../ui';
import { NeedsPartner } from './NeedsPartner';

export function JournalScreen(props: TabProps<'Journal'>) {
  const { linked } = useHousehold();
  const { t } = useI18n();
  if (!linked) return <NeedsPartner body={t.journal.needsPartner} />;
  return <Journal {...props} />;
}

function Journal({ navigation }: TabProps<'Journal'>) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { me, partner } = useHousehold();
  const { t, c, locale } = useI18n();
  const formatDay = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const pageSize = 50;
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const { data, setData, error, reload, refreshing, refresh } = useLoader(async () => {
    const entries = await fetchJournal(pageSize);
    setHasMore(entries.length === pageSize);
    return entries;
  }, []);

  async function loadMore() {
    if (!data || loadingMore) return;
    setLoadingMore(true);
    try {
      const entries = await fetchJournal(pageSize, data.length);
      setData((current) => [...(current ?? []), ...entries]);
      setHasMore(entries.length === pageSize);
    } catch (e) {
      notify(t.journal.couldNotLoadMore, errorMessage(e));
    } finally {
      setLoadingMore(false);
    }
  }

  async function remove(entry: EntryWithPhoto) {
    if (!(await confirm(t.journal.deleteTitle, t.journal.deleteBody, t.journal.delete))) return;
    try {
      await deleteEntry(entry);
      setData((d) => d?.filter((e) => e.id !== entry.id) ?? null);
    } catch (e) {
      notify(t.journal.couldNotDelete, errorMessage(e));
    }
  }

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      <View style={styles.header}>
        <Text variant="display" style={{ flex: 1 }}>
          {t.journal.title}
        </Text>
        <Button title={t.journal.new} icon="add" onPress={() => navigation.navigate('Compose', { kind: 'memory' })} style={styles.new} />
      </View>
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title={t.journal.emptyTitle}
          body={t.journal.emptyBody}
          action={{ title: t.journal.writeFirst, onPress: () => navigation.navigate('Compose', { kind: 'memory' }) }}
        />
      ) : (
        groupSparks(data).map((item) => {
          if (item.type === 'spark') {
            const [a, b] = [item.entries.find((e) => e.user_id === me.id), item.entries.find((e) => e.user_id !== me.id)];
            return (
              <Card key={item.key} style={{ gap: space.sm }}>
                <Text variant="heading">{item.prompt ? c.spark(item.prompt) : t.journal.todaysSpark}</Text>
                {a && <Side side="A" who={t.journal.you}>{a.body}</Side>}
                {b && <Side side="B" who={partner?.display_name ?? t.journal.partner}>{b.body}</Side>}
                <View style={styles.meta}>
                  <Text variant="caption" style={{ flex: 1 }}>
                    {t.journal.dailySpark(formatDay(item.entries[0].created_at))}
                  </Text>
                  {a && (
                    <Pressable accessibilityRole="button" accessibilityLabel={t.journal.deleteMyAnswer} onPress={() => remove(a)} hitSlop={12}>
                      <Ionicons name="trash-outline" size={18} color={colors.textSubtle} />
                    </Pressable>
                  )}
                </View>
              </Card>
            );
          }
          const e = item.entry;
          const mine = e.user_id === me.id;
          return (
            <Card key={e.id} style={{ padding: 0, overflow: 'hidden' }}>
              {e.photoUrl && <Image source={{ uri: e.photoUrl }} style={styles.photo} contentFit="cover" transition={200} />}
              <View style={{ padding: space.md, gap: space.xs }}>
                {e.title && <Text variant="heading">{e.title}</Text>}
                <Text variant="body">{e.body}</Text>
                <View style={styles.meta}>
                  <Avatar name={mine ? me.display_name : partner?.display_name} side={mine ? 'A' : 'B'} size={22} />
                  <Text variant="caption" style={{ flex: 1 }}>
                    {mine ? t.journal.you : partner?.display_name} · {formatDay(e.created_at)}
                  </Text>
                  {mine && (
                    <Pressable accessibilityRole="button" accessibilityLabel={t.journal.deleteEntry} onPress={() => remove(e)} hitSlop={12}>
                      <Ionicons name="trash-outline" size={18} color={colors.textSubtle} />
                    </Pressable>
                  )}
                </View>
              </View>
            </Card>
          );
        })
      )}
      {data && data.length > 0 && hasMore && (
        <Button title={t.journal.loadOlder} variant="secondary" onPress={loadMore} loading={loadingMore} />
      )}
    </Screen>
  );
}

type Item =
  | { type: 'entry'; entry: EntryWithPhoto }
  | { type: 'spark'; key: string; prompt: string | null; entries: EntryWithPhoto[] };

/** Both answers to the same day's spark read as one tape: side A and side B. */
function groupSparks(entries: EntryWithPhoto[]): Item[] {
  const items: Item[] = [];
  const sparks = new Map<string, Extract<Item, { type: 'spark' }>>();
  for (const e of entries) {
    if (e.kind !== 'spark') {
      items.push({ type: 'entry', entry: e });
      continue;
    }
    const key = `${sparkDate(new Date(e.created_at))}|${e.title}`;
    const group = sparks.get(key);
    if (group) group.entries.push(e);
    else {
      const created = { type: 'spark' as const, key, prompt: e.title, entries: [e] };
      sparks.set(key, created);
      items.push(created);
    }
  }
  return items;
}

const useStyles = makeStyles((colors) => ({
  header: { flexDirection: 'row', alignItems: 'center' },
  new: { minHeight: 40, paddingHorizontal: space.md },
  photo: { width: '100%', aspectRatio: 4 / 3, backgroundColor: colors.surfaceMuted },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs },
}));
