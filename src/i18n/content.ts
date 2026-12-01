import type { Json } from '../lib/database.types';
import type { Category, Question, SwipeItem } from '../lib/types';
import { sparkFr } from './spark.fr';

type Lang = 'en' | 'fr';
type Translatable = { translations?: Json | null };

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v : fallback);
/** Translated list only when it lines up item-for-item with the English one. */
const list = (v: unknown, fallback: string[]) =>
  Array.isArray(v) && v.length === fallback.length && v.every((x) => typeof x === 'string') ? (v as string[]) : fallback;

function overrides(row: Translatable, lang: Lang): Record<string, unknown> {
  if (lang === 'en' || !isObject(row.translations)) return {};
  const o = row.translations[lang];
  return isObject(o) ? o : {};
}

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** Display text for curated DB content; falls back to the canonical English columns. */
export function contentFor(lang: Lang) {
  return {
    category: (c: Pick<Category, 'name' | 'description' | 'translations'>) => {
      const o = overrides(c, lang);
      return { name: text(o.name, c.name), description: text(o.description, c.description) };
    },
    question: (q: Pick<Question, 'text' | 'translations'>) => text(overrides(q, lang).text, q.text),
    scale: (q: Pick<Question, 'scale_labels' | 'translations'>) => {
      const en = isObject(q.scale_labels) ? q.scale_labels : {};
      const o = overrides(q, lang).scale_labels;
      const tr = isObject(o) ? o : {};
      return {
        min: typeof en.min === 'string' ? text(tr.min, en.min) : undefined,
        max: typeof en.max === 'string' ? text(tr.max, en.max) : undefined,
      };
    },
    /** Label for a stored (English) multiple-choice option, matched by position. */
    option: (q: Pick<Question, 'options' | 'translations'>, option: string) => {
      const en = strings(q.options);
      const i = en.indexOf(option);
      return i < 0 ? option : list(overrides(q, lang).options, en)[i];
    },
    swipe: (item: Pick<SwipeItem, 'title' | 'description' | 'tags' | 'translations'>) => {
      const o = overrides(item, lang);
      return { title: text(o.title, item.title), description: text(o.description, item.description), tags: list(o.tags, item.tags) };
    },
    spark: (prompt: string) => (lang === 'fr' ? (sparkFr as Record<string, string>)[prompt] ?? prompt : prompt),
  };
}

export type Content = ReturnType<typeof contentFor>;
