import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { Text, View, type ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Sora } from "@/theme/tokens";
import { useAppTheme } from "@/theme/use-app-theme";

import { BottomSheet as Sheet } from "./base";
import type { BottomSheetMethods } from "./types";

type ContentPaddingObject = {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
};

export type BottomSheetContentPadding = number | ContentPaddingObject;

export type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  contentPadding?: BottomSheetContentPadding;
  containerColor?: ColorValue;
  /** Height as points or percent of window (e.g. "60%"). */
  maxHeight?: string | number;
  dismissOnBackdrop?: boolean;
};

const DEFAULT_CONTENT_PADDING = {
  top: 8,
  right: 20,
  bottom: 20,
  left: 20,
} as const;

function resolveContentPadding(
  value: BottomSheetContentPadding | undefined,
  bottomInset: number,
) {
  const base =
    typeof value === "number"
      ? { top: value, right: value, bottom: value, left: value }
      : (value ?? {});

  return {
    top: base.top ?? DEFAULT_CONTENT_PADDING.top,
    right: base.right ?? DEFAULT_CONTENT_PADDING.right,
    bottom: (base.bottom ?? DEFAULT_CONTENT_PADDING.bottom) + bottomInset,
    left: base.left ?? DEFAULT_CONTENT_PADDING.left,
  };
}

export function BottomSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  contentPadding,
  containerColor,
  maxHeight = "60%",
  dismissOnBackdrop = true,
}: BottomSheetProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetMethods>(null);
  const wasVisible = useRef(false);
  const programmaticClose = useRef(false);
  const padding = resolveContentPadding(contentPadding, insets.bottom);
  const footerBottomPadding = Math.max(0, padding.bottom - insets.bottom);

  const handleClose = useCallback(() => {
    wasVisible.current = false;
    if (programmaticClose.current) {
      programmaticClose.current = false;
      return;
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (visible) {
      wasVisible.current = true;
      programmaticClose.current = false;
      sheetRef.current?.snapToIndex(0);
    } else if (wasVisible.current) {
      wasVisible.current = false;
      programmaticClose.current = true;
      sheetRef.current?.close();
    }
  }, [visible]);

  return (
    <Sheet
      ref={sheetRef}
      snapPoints={[maxHeight]}
      onClose={handleClose}
      dismissOnBackdropPress={dismissOnBackdrop}
      backgroundColor={
        (containerColor as string | undefined) ?? theme.surfaceCard
      }
      borderRadius={28}
      handleStyle={{ backgroundColor: theme.colors.muted }}
      footer={
        footer ? (
          <View
            style={{
              paddingTop: 12,
              paddingRight: padding.right,
              paddingBottom: footerBottomPadding,
              paddingLeft: padding.left,
            }}
          >
            {footer}
          </View>
        ) : undefined
      }
    >
      <View
        style={{
          paddingTop: padding.top,
          paddingRight: padding.right,
          paddingBottom: footer ? 0 : footerBottomPadding,
          paddingLeft: padding.left,
          gap: 16,
        }}
      >
        <View style={{ gap: 4 }}>
          <Text
            style={{
              color: theme.colors.text,
              fontFamily: Sora.bold,
              fontSize: 20,
              lineHeight: 26,
            }}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontFamily: Sora.regular,
                fontSize: 13,
                lineHeight: 19,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {children}
      </View>
    </Sheet>
  );
}
