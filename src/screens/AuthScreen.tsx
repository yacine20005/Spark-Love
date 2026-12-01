import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import {
  isAuthCallbackUrl,
  isValidEmail,
  isValidOtpCode,
  normalizeEmail,
  normalizeOtpCode,
  parseAuthCallbackUrl,
  resolveWebAuthRedirectUrl,
  stripAuthParamsFromUrl,
} from '../lib/auth';
import { strings, useI18n } from '../i18n';
import authStrings from '../i18n/strings/auth';
import { errorMessage } from '../lib/feedback';
import { supabase } from '../lib/supabase';
import { Button, makeStyles, Screen, space, Stripe, Text, TextField, useTheme } from '../ui';

WebBrowser.maybeCompleteAuthSession();

const RESEND_COOLDOWN_SEC = 30;

function getAuthRedirectUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return resolveWebAuthRedirectUrl(window.location.href, process.env.EXPO_PUBLIC_BASE_URL);
  }
  return Linking.createURL('auth/callback');
}

/** src/lib/auth.ts builds callback errors in English; swap the known ones for the active language. */
function localizeCallbackError(message: string): string {
  const t = strings().auth;
  const en = authStrings.en;
  if (message === en.callbackExpired) return t.callbackExpired;
  if (message === en.callbackCancelled) return t.callbackCancelled;
  if (message === en.callbackFailed) return t.callbackFailed;
  return message;
}

function cleanWebAuthUrl() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  const cleaned = stripAuthParamsFromUrl(window.location.href);
  if (cleaned !== window.location.href) {
    window.history.replaceState(window.history.state, '', cleaned);
  }
}

export function AuthScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState<'email' | 'code' | 'resend' | 'google' | 'callback' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const handledKey = useRef<string | null>(null);
  const inFlight = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function run(kind: NonNullable<typeof busy>, fn: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  function handleCallbackUrl(url: string): Promise<void> {
    const parsed = parseAuthCallbackUrl(url);
    if (parsed.kind === 'none') return Promise.resolve();
    if (parsed.kind === 'error') return Promise.reject(new Error(localizeCallbackError(parsed.message)));

    const key =
      parsed.kind === 'pkce'
        ? `pkce:${parsed.code}`
        : parsed.kind === 'implicit'
          ? `implicit:${parsed.accessToken}`
          : `token_hash:${parsed.tokenHash}`;

    if (handledKey.current === key && inFlight.current) return inFlight.current;
    handledKey.current = key;

    let work: Promise<void>;
    if (parsed.kind === 'pkce') {
      work = supabase.auth
        .exchangeCodeForSession(parsed.code, parsed.flowId ? { flowId: parsed.flowId } : undefined)
        .then(({ error: exchangeError }) => {
          if (exchangeError) throw exchangeError;
        });
    } else if (parsed.kind === 'implicit') {
      work = supabase.auth
        .setSession({ access_token: parsed.accessToken, refresh_token: parsed.refreshToken })
        .then(({ error: sessionError }) => {
          if (sessionError) throw sessionError;
        });
    } else {
      work = supabase.auth
        .verifyOtp({ token_hash: parsed.tokenHash, type: parsed.type })
        .then(({ error: verifyError }) => {
          if (verifyError) throw verifyError;
        });
    }

    inFlight.current = work.catch((err) => {
      if (handledKey.current === key) {
        handledKey.current = null;
        inFlight.current = null;
      }
      throw err;
    });
    return inFlight.current;
  }

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      const initialHref = window.location.href;
      const parsed = parseAuthCallbackUrl(initialHref);
      if (parsed.kind === 'none') return;

      let active = true;
      (async () => {
        // Wait for Supabase's detectSessionInUrl initialization to settle first.
        const { data } = await supabase.auth.getSession();
        if (!active || data.session) return;

        if (parsed.kind === 'error') {
          cleanWebAuthUrl();
          setError(localizeCallbackError(parsed.message));
          return;
        }

        if (parsed.kind === 'pkce') {
          // Supabase already attempted PKCE exchange during init. If we're still signed out,
          // the link expired or was opened in a different browser context (e.g. Safari vs iOS PWA).
          cleanWebAuthUrl();
          setError(strings().auth.linkElsewhere);
          return;
        }

        // Fallback for implicit (#access_token=...) or token_hash links arriving on a PKCE web client.
        await run('callback', async () => {
          try {
            await handleCallbackUrl(initialHref);
          } finally {
            cleanWebAuthUrl();
          }
        });
      })();

      return () => {
        active = false;
      };
    }

    Linking.getInitialURL().then((url) => {
      if (url && isAuthCallbackUrl(url)) {
        run('callback', () => handleCallbackUrl(url));
      }
    });
    const sub = Linking.addEventListener('url', ({ url }) => {
      if (isAuthCallbackUrl(url)) {
        run('callback', () => handleCallbackUrl(url));
      }
    });
    return () => sub.remove();
  }, []);

  const requestEmailOtp = (kind: 'email' | 'resend') =>
    run(kind, async () => {
      const normalized = normalizeEmail(email);
      if (!isValidEmail(normalized)) throw new Error(t.auth.invalidEmail);
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: normalized,
        options: { emailRedirectTo: getAuthRedirectUrl() },
      });
      if (otpError) throw otpError;
      setEmail(normalized);
      setStep('code');
      setCooldown(RESEND_COOLDOWN_SEC);
    });

  const sendCode = () => requestEmailOtp('email');
  const resendCode = () => requestEmailOtp('resend');

  const verify = () =>
    run('code', async () => {
      const normalizedEmail = normalizeEmail(email);
      const token = normalizeOtpCode(code);
      if (!isValidOtpCode(token)) throw new Error(t.auth.invalidOtp);
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: normalizedEmail,
        token,
        type: 'email',
      });
      if (verifyError) throw verifyError;
    });

  const google = () =>
    run('google', async () => {
      const redirectTo = getAuthRedirectUrl();
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: Platform.OS !== 'web' },
      });
      if (oauthError) throw oauthError;
      if (Platform.OS === 'web') return; // the browser navigates away and back
      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type === 'success' && result.url) {
        await handleCallbackUrl(result.url);
      }
    });

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <Stripe style={styles.stripe} />
        <Text variant="display" style={styles.wordmark}>
          Spark{'\n'}Love
        </Text>
        <View style={styles.sides}>
          <Text variant="tag" color={colors.sideA}>{t.auth.sideA}</Text>
          <Text variant="tag" color={colors.sideB}>{t.auth.sideB}</Text>
        </View>
        <Text variant="bodyMuted" style={{ maxWidth: 320 }}>
          {t.auth.pitch}
        </Text>
      </View>

      {busy === 'callback' && (
        <View style={styles.callbackBanner}>
          <ActivityIndicator size="small" color={colors.sideA} />
          <Text variant="bodyMuted">{t.auth.completing}</Text>
        </View>
      )}

      {step === 'email' ? (
        <View style={styles.form}>
          <TextField
            label={t.auth.email}
            value={email}
            onChangeText={setEmail}
            placeholder={t.auth.emailPlaceholder}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            onSubmitEditing={sendCode}
            returnKeyType="send"
            error={error}
          />
          <Button
            title={t.auth.emailMeCode}
            onPress={sendCode}
            loading={busy === 'email'}
            disabled={!email.trim() || busy === 'callback'}
          />
          <View style={styles.divider}>
            <View style={styles.line} />
            <Text variant="caption">{t.auth.or}</Text>
            <View style={styles.line} />
          </View>
          <Button
            title={t.auth.google}
            icon="logo-google"
            variant="secondary"
            onPress={google}
            loading={busy === 'google'}
            disabled={busy === 'callback'}
          />
        </View>
      ) : (
        <View style={styles.form}>
          <Text variant="bodyMuted">
            {t.auth.sentCodeBefore}
            <Text variant="label">{normalizeEmail(email)}</Text>
            {t.auth.sentCodeAfter}
          </Text>
          <TextField
            label={t.auth.code}
            value={code}
            onChangeText={(v) => setCode(normalizeOtpCode(v))}
            placeholder="123456"
            keyboardType="number-pad"
            inputMode="numeric"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={16}
            onSubmitEditing={() => isValidOtpCode(code) && verify()}
            error={error}
            style={styles.code}
          />
          <Button
            title={t.auth.signIn}
            onPress={verify}
            loading={busy === 'code'}
            disabled={!isValidOtpCode(code) || busy === 'callback'}
          />
          <Button
            title={cooldown > 0 ? t.auth.resendIn(cooldown) : t.auth.resend}
            variant="secondary"
            onPress={resendCode}
            loading={busy === 'resend'}
            disabled={cooldown > 0 || busy === 'callback'}
          />
          <Button
            title={t.auth.differentEmail}
            variant="ghost"
            onPress={() => {
              setStep('email');
              setCode('');
              setError(null);
              setCooldown(0);
            }}
          />
        </View>
      )}
    </Screen>
  );
}

const useStyles = makeStyles((colors) => ({
  hero: { gap: space.md - 4, paddingTop: space.xl, paddingBottom: space.lg },
  stripe: { width: 96 },
  wordmark: { fontSize: 76, lineHeight: 70, paddingTop: 6, letterSpacing: -0.5 },
  sides: { flexDirection: 'row', gap: space.md },
  callbackBanner: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingBottom: space.sm },
  form: { gap: space.md },
  divider: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  code: { fontSize: 24, letterSpacing: 6, textAlign: 'center' },
}));
