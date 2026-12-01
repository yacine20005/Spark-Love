/// <reference types="bun" />
import { expect, test } from 'bun:test';
import { contentFor } from './content';

const question = {
  text: 'How do you prefer to communicate?',
  options: ['Calls', 'Texts'],
  scale_labels: null,
  translations: { fr: { text: 'Comment préfères-tu communiquer ?', options: ['Appels', 'SMS'] } },
};

test('stored English options are labelled by position in the active language', () => {
  expect(contentFor('fr').option(question, 'Texts')).toBe('SMS');
  expect(contentFor('en').option(question, 'Texts')).toBe('Texts');
  expect(contentFor('fr').option(question, 'Unknown')).toBe('Unknown');
});

test('falls back to English when a translation is missing or misaligned', () => {
  const misaligned = { ...question, translations: { fr: { options: ['Appels'] } } };
  expect(contentFor('fr').option(misaligned, 'Texts')).toBe('Texts');
  expect(contentFor('fr').question(misaligned)).toBe(question.text);
  expect(contentFor('fr').swipe({ title: 'Picnic', description: 'Outside', tags: ['outdoor'], translations: {} }).title).toBe('Picnic');
});
