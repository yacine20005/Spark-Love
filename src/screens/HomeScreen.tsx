import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { fetchJournal, fetchTodaySparks } from '../api/journal';
import { fetchProgress } from '../api/quiz';
import { fetchMatches } from '../api/swipe';
import { useHousehold } from '../context/session';
import { useI18n } from '../i18n';
import { daysSince } from '../lib/dates';
import { sparkForDate } from '../lib/spark';
import { useLoader } from '../lib/useLoader';
import type { TabProps } from '../navigation/types';
import { Avatar, Button, Card, ErrorState, Loading, makeStyles, radius, Screen, SectionHead, Side, space, Stripe, Text, TrackRow } from '../ui';
import { LinkPanel } from './LinkPanel';

export function HomeScreen({ navigation }: TabProps<'Home'>) {
  const styles = useStyles();
  const { t } = useI18n();
  const { me, partner, couple, linked } = useHousehold();
  const prompt = sparkForDate();

  const header = (
    <View style={styles.header}>
      <View style={{ flex: 1, gap: space.xs }}>
        <Text variant="display">{t.home.hi(me.display_name ?? '')}</Text>
        {linked && couple?.together_since ? (
          <View style={styles.counterRow}>
            <Text variant="bodyMuted">{t.home.youAnd(partner?.display_name ?? '')}</Text>
            <View style={styles.counter} accessibilityLabel={t.home.dayTogether(daysSince(couple.together_since) + 1)}>
              <Text variant="counter">{t.home.dayCounter(String(daysSince(couple.together_since) + 1).padStart(4, '0'))}</Text>
            </View>
          </View>
        ) : null}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={t.home.openProfile} onPress={() => navigation.navigate('Profile')} hitSlop={8}>
        <Avatar name={me.display_name} size={44} />
      </Pressable>
    </View>
  );

  if (!linked) {
    return (
      <Screen>
        {header}
        <Text variant="bodyMuted">{t.home.unlinkedIntro}</Text>
        <LinkPanel />
      </Screen>
    );
  }

  return <LinkedHome header={header} prompt={prompt} navigation={navigation} />;
}

function LinkedHome({ header, prompt, navigation }: { header: React.ReactNode; prompt: string; navigation: TabProps<'Home'>['navigation'] }) {
  const styles = useStyles();
  const { t, c, locale } = useI18n();
  const { me, partner } = useHousehold();
  const partnerName = partner?.display_name ?? '';
  const { data, error, refreshing, refresh, reload } = useLoader(async () => {
    const [sparks, journal, progress, matches] = await Promise.all([
      fetchTodaySparks(prompt, new Date()),
      fetchJournal(1, 0, true),
      fetchProgress(),
      fetchMatches(),
    ]);
    return {
      mine: sparks.find((s) => s.user_id === me.id) ?? null,
      theirs: sparks.find((s) => s.user_id !== me.id) ?? null,
      memory: journal[0] ?? null,
      quizzesTogether: progress.filter((p) => p.total > 0 && p.mine === p.total && p.partner === p.total).length,
      matches: matches.length,
    };
  }, [prompt, me.id]);

  return (
    <Screen refreshing={refreshing} onRefresh={refresh}>
      {header}
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <View style={styles.spark}>
            <Stripe />
            <View style={styles.sparkBody}>
              <Text variant="title" accessibilityLabel={t.home.todaysSpark(c.spark(prompt))}>{c.spark(prompt)}</Text>
              <Side side="A" who={t.common.you} locked={!data.mine}>
                {data.mine?.body ?? t.home.yourSideBlank}
              </Side>
              <Side side="B" who={partner?.display_name ?? t.common.partner} locked={!data.mine || !data.theirs}>
                {!data.theirs
                  ? !data.mine ? t.home.answerToReveal : t.home.notAnsweredYet(partnerName)
                  : !data.mine
                    ? t.home.alreadyAnswered(partnerName)
                    : data.theirs.body}
              </Side>
              {!data.mine && (
                <Button title={t.home.answer} icon="pencil" onPress={() => navigation.navigate('Compose', { kind: 'spark', prompt })} />
              )}
            </View>
          </View>

          <View>
            <Pressable accessibilityRole="button" accessibilityLabel={t.home.openQuizzes} onPress={() => navigation.navigate('Quizzes')}>
              <TrackRow label={t.home.quizzesTogether} value={data.quizzesTogether} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t.home.openMatch} onPress={() => navigation.navigate('Match')}>
              <TrackRow label={t.home.bothWant} value={data.matches} />
            </Pressable>
          </View>

          <SectionHead>{t.home.latestMemory}</SectionHead>
          {data.memory ? (
            <Card onPress={() => navigation.navigate('Journal')} style={{ padding: 0, overflow: 'hidden' }} accessibilityLabel={t.home.openJournal}>
              {data.memory.photoUrl && (
                <Image source={{ uri: data.memory.photoUrl }} style={styles.photo} contentFit="cover" transition={200} />
              )}
              <View style={{ padding: space.md, gap: space.xs }}>
                {data.memory.title && <Text variant="heading">{data.memory.title}</Text>}
                <Text variant="bodyMuted" numberOfLines={3}>
                  {data.memory.body}
                </Text>
                <Text variant="caption">
                  {data.memory.user_id === me.id ? t.common.you : partner?.display_name},{' '}
                  {new Date(data.memory.created_at).toLocaleDateString(locale, { day: 'numeric', month: 'long' })}
                </Text>
              </View>
            </Card>
          ) : (
            <Card style={{ gap: space.sm }}>
              <Text variant="bodyMuted">{t.home.noMemory}</Text>
              <Button
                title={t.home.addMemory}
                variant="secondary"
                icon="add"
                onPress={() => navigation.navigate('Compose', { kind: 'memory' })}
              />
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, marginBottom: space.sm },
  counterRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexWrap: 'wrap' },
  counter: { borderWidth: 1, borderColor: colors.text, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 },
  spark: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  sparkBody: { padding: space.md, gap: space.md - 4 },
  photo: { width: '100%', aspectRatio: 16 / 10, backgroundColor: colors.surfaceMuted },
}));
