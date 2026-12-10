import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type ReminderSettings = {
  enabled: boolean;
  planHour: number;
  planMinute: number;
  reflectHour: number;
  reflectMinute: number;
};

export const DEFAULT_REMINDERS: ReminderSettings = {
  enabled: true,
  planHour: 9,
  planMinute: 0,
  reflectHour: 21,
  reflectMinute: 0,
};

const PLAN_ID = 'kamuy-plan-reminder';
const REFLECT_ID = 'kamuy-reflect-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export function formatTime(hour: number, minute: number) {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

async function scheduleDaily(id: string, title: string, body: string, hour: number, minute: number) {
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined);
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, sound: false },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: Platform.OS === 'android' ? 'reminders' : undefined,
    },
  });
}

export async function syncReminders(settings: ReminderSettings) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Lembretes',
      importance: Notifications.AndroidImportance.DEFAULT,
    }).catch(() => undefined);
  }

  await Notifications.cancelScheduledNotificationAsync(PLAN_ID).catch(() => undefined);
  await Notifications.cancelScheduledNotificationAsync(REFLECT_ID).catch(() => undefined);

  if (!settings.enabled) return;

  const granted = await ensureNotificationPermission();
  if (!granted) return;

  await scheduleDaily(
    PLAN_ID,
    'Planejar o dia',
    'Escolha um passo pequeno para hoje.',
    settings.planHour,
    settings.planMinute,
  );
  await scheduleDaily(
    REFLECT_ID,
    'Reflexão do dia',
    'Como foi seu dia? Registre uma reflexão rápida.',
    settings.reflectHour,
    settings.reflectMinute,
  );
}
