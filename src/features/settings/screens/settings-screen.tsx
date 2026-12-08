import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { Toggle } from '@/components/ui/toggle';
import { signOutGoogle } from '@/features/auth/api/google-auth';
import { useAuthStore } from '@/features/auth/store/auth.store';
import { useSpotifyAuthContext } from '@/features/auth/store/spotify-auth.context';
import { usePlayer } from '@/features/player/provider';
import type { ThemePreference } from '@/features/player/types';
import { firestore, userRef } from '@/lib/firestore';
import { useAppTheme } from '@/theme/use-app-theme';
import { ThemeMode } from '@/shared/ui/organisms/theme-switch/types';
import { useRouter } from 'expo-router';
import {
  Check,
  ChevronRight,
  Database,
  LogOut,
  Music2,
  ShieldCheck,
  Smartphone,
  Sun,
  Moon,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, Pressable, useColorScheme, View } from 'react-native';

const THEMES: { id: ThemePreference; label: string; icon: typeof Sun }[] = [
  { id: 'system', label: 'Sistema', icon: Smartphone },
  { id: 'light', label: 'Claro', icon: Sun },
  { id: 'dark', label: 'Escuro', icon: Moon },
];

export default function SettingsScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const { uid, data } = usePlayer();
  const { login, isReady } = useSpotifyAuthContext();
  const isSpotifyConnected = useAuthStore((s) => s.isSpotifyConnected);
  const clearSpotifyTokens = useAuthStore((s) => s.clearSpotifyTokens);

  const [themePref, setThemePref] = useState<ThemePreference>(data?.settings.theme ?? 'dark');
  const [reminders, setReminders] = useState(data?.settings.reminders ?? true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data?.settings.theme) setThemePref(data.settings.theme);
    setReminders(data?.settings.reminders ?? true);
  }, [data?.settings.theme, data?.settings.reminders]);

  const applyTheme = async (value: ThemePreference) => {
    setThemePref(value);
    theme.setTheme(
      value === 'system'
        ? colorScheme === 'light'
          ? ThemeMode.Light
          : ThemeMode.Dark
        : value === 'light'
          ? ThemeMode.Light
          : ThemeMode.Dark
    );
    if (uid) {
      await firestore.updateDoc(userRef(uid), { 'settings.theme': value }).catch(() => undefined);
    }
  };

  const toggleReminders = async (value: boolean) => {
    setReminders(value);
    if (uid) {
      await firestore.updateDoc(userRef(uid), { 'settings.reminders': value }).catch(() => undefined);
    }
  };

  const disconnectSpotify = async () => {
    setBusy(true);
    try {
      clearSpotifyTokens();
      if (uid) {
        await firestore.updateDoc(userRef(uid), {
          spotifyIntegration: {
            isConnected: false,
            spotifyUserId: data?.spotifyIntegration.spotifyUserId ?? null,
            refreshToken: null,
            lastSyncedAt: new Date().toISOString(),
          },
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    try {
      clearSpotifyTokens();
      await signOutGoogle();
      router.replace('/(auth)');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title="Configurações" streak={data?.streak.currentStreak ?? 0} />

      <View style={{ gap: 8 }}>
        <AppText variant="caption" tone="muted">
          CONTA
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            padding: 14,
            borderRadius: 16,
            backgroundColor: theme.colors.backgroundElement,
            borderWidth: 1,
            borderColor: theme.border,
          }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.primaryTint,
              overflow: 'hidden',
            }}>
            {data?.profile.avatarUrl ? (
              <Image source={{ uri: data.profile.avatarUrl }} style={{ width: 44, height: 44 }} />
            ) : (
              <AppText variant="title" tone="primary">
                {(data?.profile.displayName ?? 'H').slice(0, 1).toUpperCase()}
              </AppText>
            )}
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyStrong">{data?.profile.displayName ?? 'Herói'}</AppText>
            <AppText variant="tiny" tone="secondary" numberOfLines={1}>
              {data?.profile.email ?? 'Conta Google'}
            </AppText>
          </View>
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 3,
              borderRadius: 6,
              backgroundColor: theme.primaryTint,
            }}>
            <AppText variant="tiny" tone="primary">
              GOOGLE
            </AppText>
          </View>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <AppText variant="caption" tone="muted">
          CONEXÕES
        </AppText>
        <View
          style={{
            borderRadius: 16,
            backgroundColor: theme.colors.backgroundElement,
            borderWidth: 1,
            borderColor: theme.border,
            padding: 14,
            gap: 10,
          }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#1ED760',
              }}>
              <Music2 color="#04110A" size={18} strokeWidth={3} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyStrong">Spotify</AppText>
              <AppText variant="tiny" tone="secondary">
                {isSpotifyConnected
                  ? 'Humor musical ativo, apenas observação.'
                  : 'Conecte para acompanhar seu humor musical.'}
              </AppText>
            </View>
            {isSpotifyConnected ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Check color="#1ED760" size={14} strokeWidth={3} />
                <AppText variant="tiny" tone="primary">
                  Ativo
                </AppText>
              </View>
            ) : null}
          </View>

          <Button
            label={isSpotifyConnected ? 'Desconectar Spotify' : 'Conectar Spotify'}
            variant={isSpotifyConnected ? 'secondary' : 'primary'}
            loading={busy}
            onPress={() => {
              if (isSpotifyConnected) disconnectSpotify();
              else if (isReady) login();
            }}
          />
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <AppText variant="caption" tone="muted">
          APARÊNCIA
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {THEMES.map((item) => {
            const active = themePref === item.id;
            const Icon = item.icon;
            return (
              <Pressable
                key={item.id}
                onPress={() => applyTheme(item.id)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: active ? theme.colors.primary : theme.borderSubtle,
                  backgroundColor: active ? theme.primaryTint : theme.colors.backgroundElement,
                }}>
                <Icon color={active ? theme.colors.primary : theme.colors.textSecondary} size={18} />
                <AppText variant="label" tone={active ? 'primary' : 'secondary'}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <AppText variant="caption" tone="muted">
          PREFERÊNCIAS
        </AppText>
        <View
          style={{
            borderRadius: 16,
            backgroundColor: theme.colors.backgroundElement,
            borderWidth: 1,
            borderColor: theme.border,
            paddingHorizontal: 14,
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              minHeight: 56,
            }}>
            <ShieldCheck color={theme.colors.textSecondary} size={19} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyStrong">Lembretes</AppText>
              <AppText variant="tiny" tone="muted">
                Um toque gentil para fechar o loop.
              </AppText>
            </View>
            <Toggle value={reminders} onValueChange={toggleReminders} />
          </View>

          <View style={{ height: 1, backgroundColor: theme.borderSubtle }} />

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 }}>
            <Database color={theme.colors.textSecondary} size={19} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyStrong">Dados e privacidade</AppText>
              <AppText variant="tiny" tone="muted">
                Seus dados ficam no seu Firebase e no dispositivo.
              </AppText>
            </View>
            <ChevronRight color={theme.colors.muted} size={17} />
          </View>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <AppText variant="caption" tone="muted">
          CONTA
        </AppText>
        <Pressable
          onPress={handleLogout}
          disabled={busy}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            minHeight: 52,
            paddingHorizontal: 14,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.colors.destructive,
            backgroundColor: theme.dangerTint,
            opacity: pressed ? 0.8 : 1,
          })}>
          <LogOut color={theme.colors.destructive} size={19} />
          <AppText variant="bodyStrong" color={theme.colors.destructive}>
            Sair da conta
          </AppText>
        </Pressable>
      </View>

      <AppText variant="tiny" tone="muted" style={{ textAlign: 'center' }}>
        Kamuy 2.0.0 (MVP) · offline-first
      </AppText>
    </Screen>
  );
}
