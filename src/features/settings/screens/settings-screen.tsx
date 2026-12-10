import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { Toggle } from '@/components/ui/toggle';
import { signOutGoogle } from '@/features/auth/api/google-auth';
import { useAuthStore } from '@/features/auth/store/auth.store';
import { useSpotifyAuthContext } from '@/features/auth/store/spotify-auth.context';
import { usePlayer } from '@/features/player/provider';
import type { ThemePreference } from '@/features/player/types';
import { DEFAULT_REMINDERS, formatTime, syncReminders } from '@/features/reminders/reminders';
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
  const [planHour, setPlanHour] = useState(data?.settings.reminderPlanHour ?? DEFAULT_REMINDERS.planHour);
  const [planMinute, setPlanMinute] = useState(data?.settings.reminderPlanMinute ?? DEFAULT_REMINDERS.planMinute);
  const [reflectHour, setReflectHour] = useState(data?.settings.reminderReflectHour ?? DEFAULT_REMINDERS.reflectHour);
  const [reflectMinute, setReflectMinute] = useState(data?.settings.reminderReflectMinute ?? DEFAULT_REMINDERS.reflectMinute);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data?.settings.theme) setThemePref(data.settings.theme);
    setReminders(data?.settings.reminders ?? true);
    setPlanHour(data?.settings.reminderPlanHour ?? DEFAULT_REMINDERS.planHour);
    setPlanMinute(data?.settings.reminderPlanMinute ?? DEFAULT_REMINDERS.planMinute);
    setReflectHour(data?.settings.reminderReflectHour ?? DEFAULT_REMINDERS.reflectHour);
    setReflectMinute(data?.settings.reminderReflectMinute ?? DEFAULT_REMINDERS.reflectMinute);
  }, [data?.settings.theme, data?.settings.reminders, data?.settings.reminderPlanHour, data?.settings.reminderPlanMinute, data?.settings.reminderReflectHour, data?.settings.reminderReflectMinute]);

  useEffect(() => {
    void syncReminders({ enabled: reminders, planHour, planMinute, reflectHour, reflectMinute });
  }, [reminders, planHour, planMinute, reflectHour, reflectMinute]);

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

  const persistReminderSettings = async (next: {
    reminders?: boolean;
    reminderPlanHour?: number;
    reminderPlanMinute?: number;
    reminderReflectHour?: number;
    reminderReflectMinute?: number;
  }) => {
    if (!uid) return;
    const patch: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(next)) patch[`settings.${k}`] = v;
    await firestore.updateDoc(userRef(uid), patch).catch(() => undefined);
  };

  const toggleReminders = async (value: boolean) => {
    setReminders(value);
    await persistReminderSettings({ reminders: value });
  };

  const adjustTime = async (
    kind: 'plan' | 'reflect',
    field: 'hour' | 'minute',
    delta: number,
  ) => {
    const hour = kind === 'plan' ? planHour : reflectHour;
    const minute = kind === 'plan' ? planMinute : reflectMinute;
    let nextHour = hour;
    let nextMinute = minute;
    if (field === 'hour') nextHour = (hour + delta + 24) % 24;
    else nextMinute = (minute + delta + 60) % 60;

    if (kind === 'plan') {
      setPlanHour(nextHour);
      setPlanMinute(nextMinute);
      await persistReminderSettings({ reminderPlanHour: nextHour, reminderPlanMinute: nextMinute });
    } else {
      setReflectHour(nextHour);
      setReflectMinute(nextMinute);
      await persistReminderSettings({ reminderReflectHour: nextHour, reminderReflectMinute: nextMinute });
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
                Um toque de manhã para planejar e à noite para refletir.
              </AppText>
            </View>
            <Toggle value={reminders} onValueChange={toggleReminders} />
          </View>

          {reminders ? (
            <>
              <View style={{ height: 1, backgroundColor: theme.borderSubtle }} />
              <TimeRow
                label="Planejar"
                hour={planHour}
                minute={planMinute}
                onMinusHour={() => adjustTime('plan', 'hour', -1)}
                onPlusHour={() => adjustTime('plan', 'hour', 1)}
                onMinusMinute={() => adjustTime('plan', 'minute', -5)}
                onPlusMinute={() => adjustTime('plan', 'minute', 5)}
              />
              <View style={{ height: 1, backgroundColor: theme.borderSubtle }} />
              <TimeRow
                label="Refletir"
                hour={reflectHour}
                minute={reflectMinute}
                onMinusHour={() => adjustTime('reflect', 'hour', -1)}
                onPlusHour={() => adjustTime('reflect', 'hour', 1)}
                onMinusMinute={() => adjustTime('reflect', 'minute', -5)}
                onPlusMinute={() => adjustTime('reflect', 'minute', 5)}
              />
            </>
          ) : null}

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

function TimeRow({
  label,
  hour,
  minute,
  onMinusHour,
  onPlusHour,
  onMinusMinute,
  onPlusMinute,
}: {
  label: string;
  hour: number;
  minute: number;
  onMinusHour: () => void;
  onPlusHour: () => void;
  onMinusMinute: () => void;
  onPlusMinute: () => void;
}) {
  const theme = useAppTheme();
  const Btn = ({ text, onPress }: { text: string; onPress: () => void }) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width: 30,
        height: 30,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.borderSubtle,
        opacity: pressed ? 0.7 : 1,
      })}>
      <AppText variant="caption">{text}</AppText>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="body">{label}</AppText>
        <AppText variant="tiny" tone="muted">
          {formatTime(hour, minute)}
        </AppText>
      </View>
      <Btn text="-" onPress={onMinusHour} />
      <AppText variant="caption" tone="muted">h</AppText>
      <Btn text="+" onPress={onPlusHour} />
      <View style={{ width: 6 }} />
      <Btn text="-" onPress={onMinusMinute} />
      <AppText variant="caption" tone="muted">m</AppText>
      <Btn text="+" onPress={onPlusMinute} />
    </View>
  );
}
