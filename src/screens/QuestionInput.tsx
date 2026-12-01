import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useI18n, type Content, type Strings } from '../i18n';
import { tap } from '../lib/haptics';
import type { Question } from '../lib/types';
import { makeStyles, radius, space, Text, TextField, useTheme } from '../ui';

type Props = { question: Question; value: string; onChange: (v: string) => void };

/** Display label for a stored (canonical English) answer. Free text is shown as written. */
export function answerLabel(q: Question, answer: string, t: Strings, c: Content): string {
  if (q.type === 'text' || q.type === 'scale') return answer;
  if (q.type === 'yes_no') return answer === 'Yes' ? t.quiz.yes : answer === 'No' ? t.quiz.no : answer;
  return c.option(q, answer);
}

export function QuestionInput({ question: q, value, onChange }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { t, c } = useI18n();
  if (q.type === 'text') {
    return (
      <TextField
        label={t.quiz.yourAnswer}
        value={value}
        onChangeText={onChange}
        multiline
        maxLength={2000}
        placeholder={t.quiz.answerPlaceholder}
      />
    );
  }

  if (q.type === 'scale') {
    const min = q.scale_min ?? 0;
    const max = q.scale_max ?? 10;
    const labels = c.scale(q);
    return (
      <View style={{ gap: space.sm }}>
        <View style={styles.scale} accessibilityRole="radiogroup">
          {Array.from({ length: max - min + 1 }, (_, i) => String(min + i)).map((n) => {
            const selected = value === n;
            return (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={n}
                onPress={() => {
                  tap();
                  onChange(n);
                }}
                style={[styles.step, selected && styles.selected]}
              >
                <Text variant="label" color={selected ? colors.onSide : colors.text}>
                  {n}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.labels}>
          <Text variant="caption">{labels.min}</Text>
          <Text variant="caption">{labels.max}</Text>
        </View>
      </View>
    );
  }

  const options = q.type === 'yes_no' ? ['Yes', 'No'] : ((q.options ?? []) as string[]);
  return (
    <View style={{ gap: space.sm }} accessibilityRole="radiogroup">
      {options.map((o) => {
        const selected = value === o;
        return (
          <Pressable
            key={o}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={answerLabel(q, o, t, c)}
            onPress={() => {
              tap();
              onChange(o);
            }}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <Text variant="body" style={{ flex: 1 }}>
              {answerLabel(q, o, t, c)}
            </Text>
            <Ionicons
              name={selected ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={selected ? colors.sideA : colors.textSubtle}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  scale: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  step: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.sideA, borderColor: colors.sideA },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: { borderColor: colors.sideA, backgroundColor: colors.sideASoft },
}));
