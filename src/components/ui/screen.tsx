import { useAppTheme } from '@/theme/use-app-theme';
import { useNavigation } from 'expo-router';
import { Flame, Menu } from 'lucide-react-native';
import { Children, isValidElement } from 'react';
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './app-text';

interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

export function Screen({ children, scroll = true, contentStyle }: ScreenProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const padding = {
    paddingTop: insets.top + 8,
    paddingHorizontal: 20,
    paddingBottom: insets.bottom + 32,
    gap: 16,
  };

  const childArray = Children.toArray(children);
  const [firstChild, ...restChildren] = childArray;
  const hasFixedHeader =
    scroll && isValidElement(firstChild) && firstChild.type === ScreenHeader;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {hasFixedHeader ? (
        <View
          style={{
            paddingTop: insets.top + 8,
            paddingHorizontal: 20,
            paddingBottom: 8,
          }}>
          {firstChild}
        </View>
      ) : null}

      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={[
            padding,
            hasFixedHeader && { paddingTop: 8 },
            contentStyle,
          ]}>
          {hasFixedHeader ? restChildren : children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padding, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

interface ScreenHeaderProps {
  title: string;
  streak?: number;
  right?: React.ReactNode;
}

export function ScreenHeader({ title, streak, right }: ScreenHeaderProps) {
  const theme = useAppTheme();
  const navigation = useNavigation();

  const openDrawer = () => {
    (navigation as unknown as { openDrawer?: () => void }).openDrawer?.();
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 56,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
        <Pressable
          onPress={openDrawer}
          hitSlop={8}
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Menu color={theme.colors.text} size={22} />
        </Pressable>
        <AppText variant="h2" numberOfLines={1} style={{ flex: 1 }}>
          {title}
        </AppText>
      </View>

      {right ??
        (streak !== undefined ? (
          <View
            style={{
              height: 34,
              paddingHorizontal: 12,
              borderRadius: 17,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              backgroundColor: theme.amberTint,
              borderWidth: 1,
              borderColor: theme.colors.secondary,
            }}>
            <Flame color={theme.colors.secondary} size={15} />
            <AppText variant="bodyStrong" color={theme.colors.secondary}>
              {streak}
            </AppText>
          </View>
        ) : null)}
    </View>
  );
}
