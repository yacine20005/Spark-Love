import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { Platform } from 'react-native';
import { useSession } from '../context/session';
import { useI18n } from '../i18n';
import { AuthScreen } from '../screens/AuthScreen';
import { ComposeScreen } from '../screens/ComposeScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { JournalScreen } from '../screens/JournalScreen';
import { LinkScreen } from '../screens/LinkScreen';
import { MatchesScreen } from '../screens/MatchesScreen';
import { MatchScreen } from '../screens/MatchScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { QuizResultsScreen } from '../screens/QuizResultsScreen';
import { QuizSessionScreen } from '../screens/QuizSessionScreen';
import { QuizzesScreen } from '../screens/QuizzesScreen';
import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState, fonts, Loading, useTheme } from '../ui';
import type { StackParams, TabParams } from './types';

const Stack = createNativeStackNavigator<StackParams>();
const Tab = createBottomTabNavigator<TabParams>();


const tabIcons: Record<keyof TabParams, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  Home: ['home', 'home-outline'],
  Quizzes: ['help-circle', 'help-circle-outline'],
  Match: ['heart', 'heart-outline'],
  Journal: ['book', 'book-outline'],
};

function Tabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.sideA,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarLabelStyle: { fontFamily: fonts.label, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          ...(Platform.OS === 'web' && { height: 60 + insets.bottom, paddingBottom: 8 + insets.bottom }),
        },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={tabIcons[route.name][focused ? 0 : 1]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: t.nav.home }} />
      <Tab.Screen name="Quizzes" component={QuizzesScreen} options={{ title: t.nav.quizzes }} />
      <Tab.Screen name="Match" component={MatchScreen} options={{ title: t.nav.match }} />
      <Tab.Screen name="Journal" component={JournalScreen} options={{ title: t.nav.journal }} />
    </Tab.Navigator>
  );
}

const linking = { prefixes: [Linking.createURL('/')] };

const documentTitle = {
  formatter: (options: Record<string, unknown> | undefined) =>
    typeof options?.title === 'string' && options.title ? `${options.title} — Spark Love` : 'Spark Love',
};

export function RootNavigator() {
  const { colors, scheme } = useTheme();
  const { session, household, booting, error, refresh } = useSession();
  const { t } = useI18n();
  const theme = useMemo<Theme>(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: { ...base.colors, primary: colors.sideA, background: colors.background, card: colors.background, text: colors.text, border: colors.border },
    };
  }, [colors, scheme]);
  if (booting) return <Loading />;
  if (session && !household) return error ? <ErrorState message={error} onRetry={refresh} /> : <Loading />;

  return (
    <NavigationContainer theme={theme} linking={Platform.OS === 'web' ? undefined : linking} documentTitle={documentTitle}>
      <Stack.Navigator
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { fontFamily: fonts.display, fontSize: 22, color: colors.text },
          headerTintColor: colors.text,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {!session ? (
          <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
        ) : !household?.me.display_name ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: t.nav.profile }} />
            <Stack.Screen name="Link" component={LinkScreen} options={{ title: t.common.linkYourPartner }} />
            <Stack.Screen name="QuizSession" component={QuizSessionScreen} options={({ route }) => ({ title: route.params.name })} />
            <Stack.Screen name="QuizResults" component={QuizResultsScreen} options={({ route }) => ({ title: route.params.name })} />
            <Stack.Screen name="Matches" component={MatchesScreen} options={{ title: t.nav.matches }} />
            <Stack.Screen name="Compose" component={ComposeScreen} options={({ route }) => ({
                title: route.params.kind === 'spark' ? t.nav.todaysSpark : t.nav.newEntry,
                presentation: 'modal',
              })} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
