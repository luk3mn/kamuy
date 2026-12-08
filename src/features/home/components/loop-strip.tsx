import { AppText } from '@/components/ui/app-text';
import { useAppTheme } from '@/theme/use-app-theme';
import { Check, PencilLine, Sparkles } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

interface LoopStripProps {
  planned: number;
  doneToday: number;
  reflectionDone: boolean;
  onPlan: () => void;
  onDo: () => void;
  onReflect: () => void;
}

export function LoopStrip({ planned, doneToday, reflectionDone, onPlan, onDo, onReflect }: LoopStripProps) {
  const theme = useAppTheme();

  const steps = [
    {
      key: 'plan',
      label: 'Planejar',
      detail: planned > 0 ? `${planned} missões` : 'Criar missão',
      done: planned > 0,
      icon: PencilLine,
      onPress: onPlan,
    },
    {
      key: 'do',
      label: 'Fazer',
      detail: doneToday > 0 ? `${doneToday} hoje` : 'Primeiro passo',
      done: doneToday > 0,
      icon: Check,
      onPress: onDo,
    },
    {
      key: 'reflect',
      label: 'Refletir',
      detail: reflectionDone ? 'Feita hoje' : 'Pendente',
      done: reflectionDone,
      icon: Sparkles,
      onPress: onReflect,
    },
  ] as const;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.colors.backgroundElement,
        gap: 6,
      }}>
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <View key={step.key} style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <Pressable
              onPress={step.onPress}
              style={({ pressed }) => ({
                flex: 1,
                alignItems: 'center',
                gap: 3,
                paddingVertical: 8,
                borderRadius: 12,
                backgroundColor: step.done ? theme.primaryTint : 'transparent',
                opacity: pressed ? 0.75 : 1,
              })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon
                  color={step.done ? theme.colors.primary : theme.colors.textSecondary}
                  size={14}
                />
                <AppText
                  variant="label"
                  tone={step.done ? 'primary' : 'secondary'}>
                  {step.label}
                </AppText>
              </View>
              <AppText variant="tiny" tone="muted" numberOfLines={1}>
                {step.detail}
              </AppText>
            </Pressable>
            {index < steps.length - 1 ? (
              <View style={{ width: 1, height: 24, backgroundColor: theme.borderSubtle }} />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}
