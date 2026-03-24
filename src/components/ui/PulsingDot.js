import React, { useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { colors } from '../../theme';

/**
 * Reusable pulsing dot animation.
 *
 * @param {string}  color        - Dot color (default: colors.acid)
 * @param {number}  size         - Dot diameter (default: 5)
 * @param {number}  duration     - Half-cycle duration in ms (default: 600)
 * @param {number[]} opacityRange - [from, to] opacity values (default: [1, 0.3])
 * @param {number[]} scaleRange   - [from, to] scale values (default: [1, 1] = no scale)
 * @param {boolean} glow         - Add shadow glow matching the color (default: false)
 * @param {object}  style        - Additional style overrides
 */
export default function PulsingDot({
  color = colors.acid,
  size = 5,
  duration = 600,
  opacityRange = [1, 0.3],
  scaleRange = [1, 1],
  glow = false,
  style,
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withSequence(
        withTiming(1, { duration, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], opacityRange),
    transform: [{ scale: interpolate(progress.value, [0, 1], scaleRange) }],
  }));

  const baseStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: color,
    ...(glow && {
      shadowColor: color,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.5,
      shadowRadius: 6,
      elevation: 4,
    }),
  };

  return <Animated.View style={[baseStyle, style, animStyle]} />;
}
