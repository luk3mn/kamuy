import { AppText } from '@/components/ui/app-text';
import { Sora } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { useRouter } from 'expo-router';
import {
  BookOpen,
  Compass,
  ListChecks,
  Radar,
  Settings,
  WifiOff,
} from 'lucide-react-native';
import type { ComponentType } from 'react';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type RouteName = 'index' | 'quests' | 'reflection' | 'attributes' | 'settings';

type DrawerItem = {
  icon: ComponentType<{ color: string; size: number; strokeWidth?: number }>;
  label: string;
  route: RouteName;
};

const MAIN_ITEMS: DrawerItem[] = [
  { icon: Compass, label: "Hero's Hub", route: 'index' },
  { icon: ListChecks, label: 'Quest Log', route: 'quests' },
  { icon: BookOpen, label: 'Reflexão', route: 'reflection' },
  { icon: Radar, label: 'Ficha de Atributos', route: 'attributes' },
];

type HeroDrawerContentProps = {
  activeRoute: string;
  avatarUrl?: string | null;
  displayName?: string | null;
  level: number;
  rank: string;
  offline?: boolean;
};

export function HeroDrawerContent({
  activeRoute,
  avatarUrl,
  displayName,
  level,
  rank,
  offline = false,
}: HeroDrawerContentProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const name = displayName?.trim() || 'Herói';

  const navigate = (route: RouteName) => {
    if (route === 'index') router.navigate('/');
    else router.navigate(`/(drawer)/${route}` as never);
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.surfaceCard,
        paddingHorizontal: 16,
        paddingTop: insets.top,
        paddingBottom: insets.bottom + 28,
        justifyContent: 'space-between',
      }}>
      <View style={{ gap: 20 }}>
        <View style={{ height: 48 }} />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            borderRadius: 16,
            backgroundColor: theme.colors.backgroundElement,
            borderWidth: 1,
            borderColor: theme.border,
          }}>
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.primaryTint,
              borderWidth: 1,
              borderColor: theme.colors.primary,
              overflow: 'hidden',
            }}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={{ width: 46, height: 46 }} />
            ) : (
              <AppText variant="h2" tone="primary">
                {name.slice(0, 1).toUpperCase()}
              </AppText>
            )}
          </View>

          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {name}
            </AppText>
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              Nível {String(level).padStart(2, '0')} · {rank}
            </AppText>
          </View>
        </View>

        {offline ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              padding: 10,
              borderRadius: 12,
              backgroundColor: theme.amberTint,
              borderWidth: 1,
              borderColor: theme.colors.secondary,
            }}>
            <WifiOff color={theme.colors.secondary} size={14} />
            <AppText variant="tiny" tone="amber" style={{ flex: 1 }}>
              Modo offline · suas ações serão sincronizadas.
            </AppText>
          </View>
        ) : null}

        <View style={{ gap: 6 }}>
          {MAIN_ITEMS.map((item) => {
            const active = activeRoute === item.route;
            const Icon = item.icon;

            return (
              <Pressable
                key={item.route}
                onPress={() => navigate(item.route)}
                style={({ pressed }) => ({
                  height: 48,
                  borderRadius: 14,
                  paddingHorizontal: 14,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  backgroundColor: active ? theme.colors.primary : theme.surfaceCard,
                  opacity: pressed ? 0.8 : 1,
                })}>
                <Icon
                  color={active ? theme.colors.primaryForeground : theme.colors.textSecondary}
                  size={19}
                />
                <AppText
                  variant="subtitle"
                  color={active ? theme.colors.primaryForeground : theme.colors.text}
                  style={{
                    flex: 1,
                    fontSize: 14,
                    fontFamily: active ? Sora.bold : Sora.semibold,
                  }}>
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 12 }}>
        <View style={{ height: 1, backgroundColor: theme.border }} />

        <Pressable
          onPress={() => navigate('settings')}
          style={({ pressed }) => ({
            height: 48,
            borderRadius: 14,
            paddingHorizontal: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            backgroundColor: theme.colors.backgroundElement,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            opacity: pressed ? 0.8 : 1,
          })}>
          <Settings color={theme.colors.textSecondary} size={19} />
          <AppText
            variant="subtitle"
            style={{ flex: 1, fontSize: 14, fontFamily: Sora.semibold }}>
            Configurações
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}
