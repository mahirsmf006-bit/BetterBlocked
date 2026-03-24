import React, { useCallback } from 'react';
import { Text, StyleSheet, Pressable, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { colors, fonts } from '../../theme';

const PRESS_SCALE = 0.97;
const PRESS_OPACITY = 0.8;
const TIMING_CONFIG = { duration: 150 };

/**
 * Composable button with NativeWindUI-style press animations & haptics.
 *
 * Any child `<Text>` elements are automatically styled to match the active
 * variant (font, color, size), so callers don't need to apply text styles.
 *
 * @param {'primary'|'ghost'|'danger'|'acid-ghost'} [variant='primary']
 * @param {Function}  onPress
 * @param {boolean}   [disabled]
 * @param {React.ReactNode} children
 */
export default function Button({ variant = 'primary', onPress, disabled, children }) {
  const v = variantDefs[variant] || variantDefs.primary;

  // ── Animated press feedback ──────────────────────────
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(PRESS_SCALE, TIMING_CONFIG);
    opacity.value = withTiming(PRESS_OPACITY, TIMING_CONFIG);
  }, [scale, opacity]);

  const handlePressOut = useCallback(() => {
    scale.value = withTiming(1, TIMING_CONFIG);
    opacity.value = withTiming(1, TIMING_CONFIG);
  }, [scale, opacity]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  }, [disabled, onPress]);

  // ── Auto-inject text styles into <Text> children ─────
  const styledChildren = React.Children.map(children, (child) => {
    if (React.isValidElement(child) && child.type === Text) {
      return React.cloneElement(child, {
        style: [styles.baseText, v.text, child.props.style],
      });
    }
    return child;
  });

  return (
    <Pressable
      style={[styles.base, v.container, disabled && styles.disabled]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      android_ripple={Platform.OS === 'android' ? rippleColors[variant] || rippleColors.primary : undefined}
    >
      <Animated.View style={[styles.inner, animatedStyle]}>
        {styledChildren}
      </Animated.View>
    </Pressable>
  );
}

// ── Android ripple colours per variant ──────────────────
const rippleColors = {
  primary: { color: 'rgba(0,0,0,0.15)', borderless: false },
  ghost: { color: 'rgba(255,255,255,0.08)', borderless: false },
  danger: { color: 'rgba(255,43,43,0.15)', borderless: false },
  'acid-ghost': { color: 'rgba(200,255,0,0.12)', borderless: false },
};

// ── Variant definitions ─────────────────────────────────
const variantDefs = {
  primary: {
    container: {
      backgroundColor: colors.acid,
      shadowColor: colors.acid,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.25,
      shadowRadius: 28,
      elevation: 8,
    },
    text: {
      fontFamily: fonts.bebas,
      fontSize: 22,
      letterSpacing: 3,
      color: colors.black,
    },
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 23,
    },
    text: {
      fontFamily: fonts.mono,
      fontSize: 12,
      letterSpacing: 2,
      color: colors.muted,
    },
  },
  danger: {
    container: {
      backgroundColor: colors.darkRed,
      borderWidth: 2,
      borderColor: 'rgba(255,43,43,0.4)',
    },
    text: {
      fontFamily: fonts.bebas,
      fontSize: 20,
      letterSpacing: 2,
      color: colors.redBright,
    },
  },
  'acid-ghost': {
    container: {
      backgroundColor: 'rgba(200,255,0,0.05)',
      borderWidth: 1,
      borderColor: 'rgba(200,255,0,0.15)',
    },
    text: {
      fontFamily: fonts.bebas,
      fontSize: 20,
      letterSpacing: 2,
      color: colors.acid,
    },
  },
};

// ── Base styles shared by every variant ─────────────────
const styles = StyleSheet.create({
  base: {
    width: '100%',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 4,
    alignItems: 'center',
    overflow: 'hidden', // clip Android ripple to border radius
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  baseText: {
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
});
