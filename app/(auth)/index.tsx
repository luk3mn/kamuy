import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { signInWithGoogle } from '@/features/auth/api/google-auth';
import { useAppTheme } from '@/theme/use-app-theme';
import { AntDesign } from '@expo/vector-icons';
import { Check, PencilLine, Sparkles } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao entrar com Google');
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 32,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 24,
          justifyContent: 'space-between',
          gap: 32,
        }}
        showsVerticalScrollIndicator={false}>
        <View style={{ gap: 24 }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.backgroundElement,
              borderWidth: 1,
              borderColor: theme.border,
            }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: theme.colors.primary,
                transform: [{ rotate: '45deg' }],
              }}
            />
          </View>

          <View style={{ gap: 10 }}>
            <AppText variant="label" tone="primary">
              kamuy
            </AppText>
            <AppText variant="h1" style={{ fontSize: 32, lineHeight: 38 }}>
              Uma vida com mais intenção.
            </AppText>
            <AppText variant="body" tone="secondary">
              Um RPG minimalista da vida real para observar e ajustar seus hábitos em 30
              segundos.
            </AppText>
          </View>

          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              padding: 12,
              borderRadius: 16,
              backgroundColor: theme.colors.backgroundElement,
              borderWidth: 1,
              borderColor: theme.border,
            }}>
            {[
              { icon: PencilLine, title: 'Planejar', sub: 'Versão mínima' },
              { icon: Check, title: 'Fazer', sub: 'Um passo' },
              { icon: Sparkles, title: 'Refletir', sub: 'Observar' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <View
                  key={item.title}
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    gap: 4,
                    paddingVertical: 10,
                    paddingHorizontal: 6,
                    borderRadius: 12,
                    backgroundColor: theme.colors.background,
                  }}>
                  <Icon color={theme.colors.primary} size={16} />
                  <AppText variant="label">{item.title}</AppText>
                  <AppText variant="tiny" tone="muted">
                    {item.sub}
                  </AppText>
                </View>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 12 }}>
          <Button
            label={loading ? 'Entrando...' : 'Entrar com Google'}
            onPress={handleSignIn}
            loading={loading}
            left={<AntDesign name="google" size={18} color={theme.colors.primaryForeground} />}
          />
          {error ? (
            <AppText variant="caption" tone="danger" style={{ textAlign: 'center' }}>
              {error}
            </AppText>
          ) : (
            <AppText variant="tiny" tone="muted" style={{ textAlign: 'center' }}>
              O Google é a única forma de entrar. Seus dados ficam na sua conta.
            </AppText>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
