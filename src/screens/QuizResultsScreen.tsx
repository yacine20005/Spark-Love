import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { compareCategory, fetchProgress, fetchQuestions, resetMyAnswers } from '../api/quiz';
import { useHousehold } from '../context/session';
import { useI18n, type Strings } from '../i18n';
import { alignmentScore, isAligned } from '../lib/answers';
import { confirm, errorMessage, notify } from '../lib/feedback';
import { useLoader } from '../lib/useLoader';
import type { StackProps } from '../navigation/types';
import { answerLabel } from './QuestionInput';
import { Button, Card, EmptyState, ErrorState, Loading, Screen, Side, space, Stamp, Text, useTheme } from '../ui';

function verdict(score: number, t: Strings) {
  if (score >= 80) return t.quiz.verdictHigh;
  if (score >= 50) return t.quiz.verdictMid;
  return t.quiz.verdictLow;
}

export function QuizResultsScreen({ route, navigation }: StackProps<'QuizResults'>) {
  const { colors } = useTheme();
  const { categoryId, name } = route.params;
  const { partner } = useHousehold();
  const { t, c } = useI18n();
  const [resetting, setResetting] = useState(false);

  const { data, error, reload } = useLoader(async () => {
    const [questions, compared, progress] = await Promise.all([
      fetchQuestions(categoryId),
      compareCategory(categoryId),
      fetchProgress(),
    ]);
    const byId = new Map(compared.map((c) => [c.question_id, c]));
    const rows = questions.flatMap((q) => {
      const c = byId.get(q.id);
      return c ? [{ question: q, mine: c.mine, partner: c.partner }] : [];
    });
    return { questions, rows, progress: progress.find((p) => p.category_id === categoryId) };
  }, [categoryId]);

  async function retake() {
    if (!data) return;
    const ok = await confirm(t.quiz.retakeTitle, t.quiz.retakeBody, t.quiz.retakeConfirm);
    if (!ok) return;
    setResetting(true);
    try {
      await resetMyAnswers(data.questions.map((q) => q.id));
      navigation.replace('QuizSession', { categoryId, name });
    } catch (e) {
      notify(t.quiz.resetFailed, errorMessage(e));
      setResetting(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const footer = (
    <Button title={t.quiz.retakeQuiz} variant="secondary" icon="refresh" onPress={retake} loading={resetting} />
  );

  if (data.rows.length === 0) {
    return (
      <Screen edges={['bottom']} footer={footer}>
        <EmptyState
          icon="hourglass-outline"
          title={t.quiz.waitingTitle(partner?.display_name)}
          body={t.quiz.waitingBody(partner?.display_name, data.progress?.partner ?? 0, data.progress?.total ?? data.questions.length)}
          action={{ title: t.quiz.backToQuizzes, onPress: () => navigation.goBack() }}
        />
      </Screen>
    );
  }

  const score = alignmentScore(data.rows);

  return (
    <Screen edges={['bottom']} footer={footer}>
      {score !== null && (
        <View style={styles.score}>
          <Text variant="display" style={styles.scoreNum}>
            {score}%
          </Text>
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="tag">{t.quiz.inAgreement}</Text>
            <Text variant="body">{verdict(score, t)}</Text>
          </View>
        </View>
      )}
      {data.rows.map(({ question, mine, partner: theirs }) => {
        const aligned = isAligned(question, mine, theirs);
        return (
          <Card key={question.id} style={{ gap: space.sm }}>
            <View style={styles.qRow}>
              <Text variant="label" style={{ flex: 1 }}>
                {c.question(question)}
              </Text>
              {aligned && <Stamp label={mine === theirs ? t.quiz.same : t.quiz.close} color={colors.success} tilt={4} />}
            </View>
            <Side side="A" who={t.quiz.you}>{answerLabel(question, mine, t, c)}</Side>
            <Side side="B" who={partner?.display_name ?? t.quiz.partner}>{answerLabel(question, theirs, t, c)}</Side>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  score: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  scoreNum: { fontSize: 64, lineHeight: 64, paddingTop: 4 },
  qRow: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
});
