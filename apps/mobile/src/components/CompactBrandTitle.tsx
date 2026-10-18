import { NATIVE_WORKSPACE_COLUMNS_SUPPORTED } from "../native/NativeWorkspaceColumns";
import Constants from "expo-constants";
<<<<<<< a40d32fdc0
import type {
  NativeStackHeaderItem,
  NativeStackNavigationOptions,
} from "@react-navigation/native-stack";
=======
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { useState } from "react";
>>>>>>> 0bf265e2ba
import { Platform, View } from "react-native";

import { AppText as Text } from "./ui/AppText";
import { T3Wordmark } from "./T3Wordmark";
import { IPAD_HOME_TITLE_OFFSET } from "../lib/layoutMetrics";
import { resolveMobileStageLabel } from "../lib/mobileBranding";
<<<<<<< a40d32fdc0
import { NATIVE_LIQUID_GLASS_SUPPORTED } from "../native/native-glass";
import { useAndroidControlSizing } from "./useAndroidControlSizing";

// Native leading items inherit different UIKit margins than title views.
const IOS_NATIVE_LEADING_TITLE_OFFSET = -6;
const IPAD_NATIVE_LEADING_TITLE_OFFSET = 7;

/**
 * Horizontal correction applied to content rendered in the brand title slot,
 * shared with the connection-status swap so both align identically.
 */
export function brandTitleOffset(nativeLeadingItem = false): number {
=======
import { useAndroidControlSizing } from "./ui/useAndroidControlSizing";

export function brandTitleOffset(): number {
>>>>>>> 0bf265e2ba
  if (Platform.OS !== "ios") return 0;
  if (nativeLeadingItem) {
    return Platform.isPad ? IPAD_NATIVE_LEADING_TITLE_OFFSET : IOS_NATIVE_LEADING_TITLE_OFFSET;
  }
  return Platform.isPad && !NATIVE_WORKSPACE_COLUMNS_SUPPORTED ? IPAD_HOME_TITLE_OFFSET : 0;
}

export function CompactBrandTitle(
  props: {
    readonly nativeLeadingItem?: boolean;
    readonly allowFontScaling?: boolean;
    readonly accessibilityLabel?: string;
    /**
     * Fills the parent row and drops the stage badge when the full title does not fit.
     * Narrow Android sidebar headers otherwise draw their actions over the badge.
     */
    readonly fit?: boolean;
  } = {},
) {
  const stageLabel = resolveMobileStageLabel(Constants.expoConfig?.extra?.appVariant);
  const titleOffset = brandTitleOffset(props.nativeLeadingItem === true);
  const { scale } = useAndroidControlSizing();
  const [availableWidth, setAvailableWidth] = useState<number | null>(null);
  // Measured only while the badge shows, so hiding it does not make it look like it fits.
  const [fullWidth, setFullWidth] = useState<number | null>(null);
  const showStage =
    !props.fit || availableWidth === null || fullWidth === null || fullWidth <= availableWidth;

  const title = (
    <View
      onLayout={
        props.fit && showStage ? (event) => setFullWidth(event.nativeEvent.layout.width) : undefined
      }
      aria-level={1}
      accessibilityLabel={props.accessibilityLabel ?? "d4research, Threads"}
      accessible
      role="heading"
<<<<<<< a40d32fdc0
      style={[
        {
          alignItems: "center",
          flexDirection: "row",
          gap: 6,
          marginLeft: titleOffset,
        },
        Platform.OS === "android" && { gap: 5.25 * scale },
=======
      className="flex-row items-center gap-1.5"
      style={[
        { marginLeft: titleOffset },
        Platform.OS === "android" && { gap: 5.25 * scale },
        props.fit && { flexShrink: 0 },
>>>>>>> 0bf265e2ba
      ]}
    >
      <T3Wordmark colorClassName="accent-icon" height={Math.round(15 * scale)} />
      <Text
        className="text-foreground-muted"
        allowFontScaling={props.allowFontScaling}
        style={{
          fontFamily: "DMSans-Medium",
          fontSize: 21 * scale,
          letterSpacing: -0.5 * scale,
        }}
      >
        Code
      </Text>
<<<<<<< a40d32fdc0
      <View
        className="bg-subtle"
        style={[
          {
            borderRadius: 999,
            paddingHorizontal: 6,
            paddingVertical: 2,
          },
          Platform.OS === "android" && {
            paddingHorizontal: 5.25 * scale,
            paddingVertical: 1.75 * scale,
          },
        ]}
      >
        <Text
          className="text-foreground-muted"
          allowFontScaling={props.allowFontScaling}
          style={{
            fontFamily: "DMSans-Bold",
            fontSize: 9 * scale,
            letterSpacing: 0.9 * scale,
            textTransform: "uppercase",
          }}
=======
      {showStage ? (
        <View
          className="rounded-full bg-subtle px-1.5 py-0.5"
          style={
            Platform.OS === "android"
              ? { paddingHorizontal: 5.25 * scale, paddingVertical: 1.75 * scale }
              : undefined
          }
>>>>>>> 0bf265e2ba
        >
          <Text
            allowFontScaling={props.allowFontScaling}
            className="font-t3-bold text-foreground-muted uppercase"
            style={{ fontSize: 9 * scale, letterSpacing: 0.9 * scale }}
          >
            {stageLabel}
          </Text>
        </View>
      ) : null}
    </View>
  );

  return props.fit ? (
    <View
      className="min-w-0 flex-1 flex-row items-center"
      onLayout={(event) => setAvailableWidth(event.nativeEvent.layout.width)}
    >
      {title}
    </View>
  ) : (
    title
  );
}

export function renderCompactBrandTitle() {
  return <CompactBrandTitle />;
}

export function renderCompactBrandHeaderItems(): NativeStackHeaderItem[] {
  return [
    {
      element: <CompactBrandTitle nativeLeadingItem />,
      hidesSharedBackground: true,
      type: "custom",
    },
  ];
}

export function getCompactBrandHeaderOptions(
  fallbackTitleStyle?: NativeStackNavigationOptions["headerTitleStyle"],
): NativeStackNavigationOptions {
  if (Platform.OS === "ios" && NATIVE_LIQUID_GLASS_SUPPORTED) {
    return {
      headerTitle: "Threads",
      headerTitleStyle: { color: "transparent", fontSize: 18, fontWeight: "800" },
      title: "Threads",
      unstable_headerLeftItems: renderCompactBrandHeaderItems,
    };
  }

  return {
    headerTitle: renderCompactBrandTitle,
    headerTitleStyle: fallbackTitleStyle,
    title: "Threads",
  };
}
