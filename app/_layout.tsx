import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
  Slot,
  useRouter,
  useSegments,
} from 'expo-router';
import { ActivityIndicator, StatusBar, View, useColorScheme } from 'react-native';

import { useSpotifyAuth } from '@/features/auth/hooks/use-spotify-auth';
import { SpotifyAuthContext } from '@/features/auth/store/spotify-auth.context';
import { PlayerProvider, usePlayer } from '@/features/player/provider';
import { DEFAULT_REMINDERS, syncReminders } from '@/features/reminders/reminders';
import '@/global.css';
import {
  ThemeMode,
  ThemeProvider as ThemeSwitchProvider,
} from '@/shared/ui/organisms/theme-switch/context';
import { useTheme as useThemeSwitch } from '@/shared/ui/organisms/theme-switch/hooks';
import { getAuth, onAuthStateChanged, User } from '@react-native-firebase/auth';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  Sora_400Regular,
  Sora_600SemiBold,
  Sora_700Bold,
  useFonts,
} from '@expo-google-fonts/sora';
import { useEffect, useState } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 300000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Sora_400Regular,
    Sora_600SemiBold,
    Sora_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#000000',
        }}>
        <ActivityIndicator color="#818cf8" />
      </View>
    );
  }

  return (
    <ThemeSwitchProvider
      defaultTheme={ThemeMode.Dark}
      customLightColors={{}}
      customDarkColors={{}}>
      <QueryClientProvider client={queryClient}>
        <AuthGate />
      </QueryClientProvider>
    </ThemeSwitchProvider>
  );
}

function ThemeSync() {
  const colorScheme = useColorScheme();
  const { theme, setTheme } = useThemeSwitch();
  const { data } = usePlayer();

  useEffect(() => {
    const preference = data?.settings.theme;
    if (!preference) return;
    const next =
      preference === 'system'
        ? colorScheme === 'light'
          ? ThemeMode.Light
          : ThemeMode.Dark
        : preference === 'light'
          ? ThemeMode.Light
          : ThemeMode.Dark;

    if (next !== theme) setTheme(next);
  }, [data?.settings.theme, colorScheme, theme, setTheme]);

  useEffect(() => {
    const s = data?.settings;
    void syncReminders({
      enabled: s?.reminders ?? DEFAULT_REMINDERS.enabled,
      planHour: s?.reminderPlanHour ?? DEFAULT_REMINDERS.planHour,
      planMinute: s?.reminderPlanMinute ?? DEFAULT_REMINDERS.planMinute,
      reflectHour: s?.reminderReflectHour ?? DEFAULT_REMINDERS.reflectHour,
      reflectMinute: s?.reminderReflectMinute ?? DEFAULT_REMINDERS.reflectMinute,
    });
  }, [
    data?.settings?.reminders,
    data?.settings?.reminderPlanHour,
    data?.settings?.reminderPlanMinute,
    data?.settings?.reminderReflectHour,
    data?.settings?.reminderReflectMinute,
  ]);

  return null;
}

function AuthGate() {
  const router = useRouter();
  const segments = useSegments();
  const { isDark } = useThemeSwitch();

  const spotifyAuth = useSpotifyAuth();

  const [firebaseUser, setFirebaseUser] = useState<User | null | undefined>(
    getAuth().currentUser ?? undefined
  );

  useEffect(() => {
    return onAuthStateChanged(getAuth(), setFirebaseUser);
  }, []);

  useEffect(() => {
    if (firebaseUser === undefined) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!firebaseUser && !inAuthGroup) {
      router.replace('/(auth)');
    } else if (firebaseUser && inAuthGroup) {
      router.replace('/(drawer)');
    }
  }, [firebaseUser, segments]);

  if (firebaseUser === undefined) {
    return (
      <NavigationThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isDark ? '#000000' : '#ffffff',
          }}>
          <ActivityIndicator color={isDark ? '#818cf8' : '#6366f1'} />
        </View>
      </NavigationThemeProvider>
    );
  }

  return (
    <SpotifyAuthContext.Provider value={spotifyAuth}>
      <PlayerProvider>
        <ThemeSync />
        <NavigationThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
          <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
          <Slot />
        </NavigationThemeProvider>
      </PlayerProvider>
    </SpotifyAuthContext.Provider>
  );
}
