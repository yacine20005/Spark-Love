import { Alert, Platform } from 'react-native';
import { strings, type Strings } from '../i18n';

const messages: Record<string, keyof Strings['errors']> = {
  invalid_code: 'invalidCode',
  own_code: 'ownCode',
  already_linked: 'alreadyLinked',
  not_linked: 'notLinked',
  not_authenticated: 'notAuthenticated',
};

/** Turns Supabase / RPC errors into a sentence a person can act on. */
export function errorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : typeof error === 'object' && error && 'message' in error ? String(error.message) : '';
  const t = strings().errors;
  if (Object.hasOwn(messages, raw)) return t[messages[raw]];
  if (/network|fetch/i.test(raw)) return t.network;
  if (/token has expired or is invalid/i.test(raw)) return t.otpInvalid;
  if (/rate limit|too many/i.test(raw)) return t.rateLimit;
  return raw || t.generic;
}

/** Cross-platform confirm dialog (Alert buttons are a no-op on web). */
export function confirm(title: string, message: string, confirmLabel = strings().common.confirm): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: strings().common.cancel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

export function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}
