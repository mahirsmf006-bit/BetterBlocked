import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const ACID = '#c8ff00';
const FLASH_ON = { duration: 80, easing: Easing.out(Easing.ease) };
const FLASH_OFF = { duration: 60, easing: Easing.in(Easing.ease) };

/**
 * Flickering acid-yellow ring overlay with synchronised content flash.
 *
 * Renders an SVG circle that flashes twice when `active` flips to true,
 * fires haptic feedback on each flash, then calls `onComplete`.
 *
 * Pass a render function as `children` to receive the shared flicker
 * opacity and animate inner content (e.g. dashes) in sync.
 *
 * @param {boolean}  active      - Set true to trigger a flicker burst.
 * @param {Function} onComplete  - Called when the burst finishes.
 * @param {Function} [children]  - Render prop: (flickerOpacity) => ReactNode
 * @param {number}   [size=296]  - Outer SVG dimension (match the ring it overlays).
 * @param {number}   [cx=98]     - Circle centre x (in viewBox coords).
 * @param {number}   [cy=98]     - Circle centre y (in viewBox coords).
 * @param {number}   [r=90]      - Circle radius.
 */
export default function FlickerRing({
  active,
  onComplete,
  children,
  size = 296,
  cx = 98,
  cy = 98,
  r = 90,
}) {
  const opacity = useSharedValue(0);

  const fireHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const done = () => {
    onComplete?.();
  };

  useEffect(() => {
    if (!active) return;

    // Two rapid flashes then stop
    opacity.value = withSequence(
      // Flash 1
      withTiming(0.85, FLASH_ON),
      withTiming(0, FLASH_OFF),
      // Flash 2
      withDelay(80, withTiming(0.65, FLASH_ON)),
      withTiming(0, FLASH_OFF),
    );

    // Fire haptics to match each flash (JS thread)
    fireHaptic();
    const t = setTimeout(() => {
      fireHaptic();
    }, 80 + 60 + 80); // delay = flash1 on + off + gap

    const cleanup = setTimeout(() => {
      done();
    }, 80 + 60 + 80 + 80 + 60 + 40); // total sequence duration + buffer

    return () => {
      clearTimeout(t);
      clearTimeout(cleanup);
    };
  }, [active]);

  const animatedProps = useAnimatedProps(() => ({
    strokeOpacity: opacity.value,
  }));

  // Animated style for child content (text glow, colour flash, etc.)
  const contentStyle = useAnimatedStyle(() => ({
    color: opacity.value > 0.1 ? ACID : '#222222',
    textShadowColor: `rgba(200, 255, 0, ${opacity.value * 0.6})`,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: opacity.value * 15,
  }));

  return (
    <>
      {/* SVG ring overlay */}
      <Svg
        viewBox="0 0 196 196"
        width={size}
        height={size}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        {/* Outer glow layer */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={ACID}
          strokeWidth={12}
          strokeDasharray="6 8"
          strokeLinecap="butt"
          animatedProps={animatedProps}
        />
        {/* Core flash layer */}
        <AnimatedCircle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={ACID}
          strokeWidth={5}
          strokeDasharray="6 8"
          strokeLinecap="butt"
          animatedProps={animatedProps}
        />
      </Svg>

      {/* Optional synced content overlay */}
      {typeof children === 'function' ? children(contentStyle) : null}
    </>
  );
}
