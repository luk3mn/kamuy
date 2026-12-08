import { Sora } from '@/theme/tokens';
import { useAppTheme } from '@/theme/use-app-theme';
import { TextInput, View, type TextInputProps } from 'react-native';
import { AppText } from './app-text';

interface FieldProps extends TextInputProps {
  label?: string;
  hint?: string;
}

export function Field({ label, hint, style, multiline, ...rest }: FieldProps) {
  const theme = useAppTheme();

  return (
    <View style={{ gap: 6 }}>
      {label ? <AppText variant="caption" style={{ fontFamily: Sora.semibold }}>{label}</AppText> : null}
      <TextInput
        {...rest}
        multiline={multiline}
        placeholderTextColor={theme.colors.muted}
        style={[
          {
            minHeight: multiline ? 76 : 44,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            backgroundColor: theme.colors.background,
            paddingHorizontal: 12,
            paddingVertical: multiline ? 10 : 0,
            color: theme.colors.text,
            fontFamily: Sora.regular,
            fontSize: 13,
            textAlignVertical: multiline ? 'top' : 'center',
          },
          style,
        ]}
      />
      {hint ? <AppText variant="tiny" tone="muted">{hint}</AppText> : null}
    </View>
  );
}
