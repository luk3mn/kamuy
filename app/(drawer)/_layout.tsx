import { HeroDrawerContent } from '@/features/home/components/hero-drawer-content';
import { usePlayer } from '@/features/player/provider';
import { useAppTheme } from '@/theme/use-app-theme';
import { useSegments } from 'expo-router';
import { Drawer } from 'expo-router/drawer';

export const unstable_settings = {
  initialRouteName: 'index',
};

export default function DrawerLayout() {
  const segments = useSegments();
  const theme = useAppTheme();
  const { data } = usePlayer();

  const lastSegment = segments[segments.length - 1];
  const activeRoute =
    lastSegment && lastSegment !== '(drawer)' ? lastSegment : 'index';

  return (
    <Drawer
      drawerContent={() => (
        <HeroDrawerContent
          activeRoute={activeRoute}
          avatarUrl={data?.profile.avatarUrl ?? null}
          displayName={data?.profile.displayName ?? null}
          level={data?.progression.level ?? 1}
          rank={data?.progression.rankTitle ?? 'Iniciante'}
        />
      )}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        overlayColor: 'rgba(0,0,0,0.55)',
        drawerStyle: {
          width: 296,
          backgroundColor: theme.surfaceCard,
        },
        swipeEdgeWidth: 48,
      }}>
      <Drawer.Screen name="index" options={{ title: "Hero's Hub" }} />
      <Drawer.Screen name="quests" options={{ title: 'Quest Log' }} />
      <Drawer.Screen name="workout" options={{ title: 'Diário de treino' }} />
      <Drawer.Screen name="reflection" options={{ title: 'Reflexão' }} />
      <Drawer.Screen name="attributes" options={{ title: 'Ficha de Atributos' }} />
      <Drawer.Screen name="settings" options={{ title: 'Configurações' }} />
    </Drawer>
  );
}
