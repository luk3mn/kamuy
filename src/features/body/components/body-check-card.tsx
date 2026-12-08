import { AppText } from '@/components/ui/app-text';
import { Toggle } from '@/components/ui/toggle';
import { BODY_ITEMS, type BodyItem } from '@/features/body/types';
import { useBodyDays } from '@/features/body/hooks';
import { toggleBodyItem } from '@/features/body/mutations';
import { usePlayer } from '@/features/player/provider';
import { dateKey, lastNDays, weekdayLetter } from '@/lib/date';
import { useAppTheme } from '@/theme/use-app-theme';
import { Coffee, Moon, Sun } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

const ICONS = { sun: Sun, moon: Moon, coffee: Coffee } as const;

export function BodyCheckCard() {
  const theme = useAppTheme();
  const { uid } = usePlayer();
  const { byDate, bodyDays } = useBodyDays(uid, 7);
  const today = dateKey();
  const day = byDate[today];
  const [busy, setBusy] = useState<BodyItem | null>(null);

  const score = [day?.morningLight, day?.sleep7h, day?.caffeineBefore1pm].filter(Boolean).length;

  const handleToggle = async (item: BodyItem, next: boolean) => {
    if (!uid || busy) return;
    setBusy(item);
    try {
      await toggleBodyItem(uid, day, item, next);
    } finally {
      setBusy(null);
    }
  };

  return (
    <View
      style={{
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.colors.backgroundElement,
        padding: 14,
        gap: 12,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ gap: 2 }}>
          <AppText variant="subtitle">Body check</AppText>
          <AppText variant="tiny" tone="muted">
            Três sinais simples, sem sensores.
          </AppText>
        </View>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 8,
            backgroundColor: theme.attributeTint('vitality'),
          }}>
          <AppText variant="label" color={theme.attributes.vitality}>
            {score}/3 VIT
          </AppText>
        </View>
      </View>

      <View style={{ gap: 4 }}>
        {BODY_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          const checked = Boolean(day?.[item.key]);
          return (
            <View
              key={item.key}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                minHeight: 44,
              }}>
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.attributeTint('vitality'),
                }}>
                <Icon color={theme.attributes.vitality} size={16} />
              </View>
              <AppText variant="body" style={{ flex: 1 }}>
                {item.label}
              </AppText>
              <Toggle
                value={checked}
                disabled={busy === item.key}
                onValueChange={(next) => handleToggle(item.key, next)}
              />
            </View>
          );
        })}
      </View>

      <View style={{ gap: 6, paddingTop: 2 }}>
        <AppText variant="tiny" tone="muted">
          Últimos 7 dias
        </AppText>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {lastNDays(7).map((key) => {
            const item = byDate[key];
            const value = item?.score ?? 0;
            return (
              <View key={key} style={{ alignItems: 'center', gap: 4 }}>
                <View
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor:
                      value >= 2
                        ? theme.attributes.vitality
                        : value === 1
                          ? theme.attributeTint('vitality')
                          : theme.colors.background,
                    borderWidth: 1,
                    borderColor: value > 0 ? theme.attributes.vitality : theme.borderSubtle,
                  }}>
                  <AppText
                    variant="tiny"
                    color={value >= 2 ? theme.colors.primaryForeground : theme.colors.textSecondary}>
                    {value}
                  </AppText>
                </View>
                <AppText variant="tiny" tone="muted">
                  {weekdayLetter(key)}
                </AppText>
              </View>
            );
          })}
        </View>
      </View>

      {bodyDays.length === 0 ? (
        <AppText variant="tiny" tone="muted">
          Marque o primeiro item hoje para começar o histórico.
        </AppText>
      ) : null}
    </View>
  );
}
