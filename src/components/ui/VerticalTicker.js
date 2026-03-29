import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

/**
 * Vertical ticker that cycles through children with a smooth
 * slide-up + fade transition. Like a vertical marquee, but one
 * item at a time on a fixed interval.
 *
 * @param {React.ReactNode[]} children  - Items to cycle through.
 * @param {number} [interval=3000]      - Ms between transitions.
 * @param {number} [duration=400]       - Ms for the slide animation.
 * @param {number} [slideDistance=20]    - Px the outgoing item travels up.
 * @param {number} [delay=0]            - Ms to wait before starting the cycle.
 * @param {object} [style]              - Container style override.
 */
export default function VerticalTicker({
  children,
  interval = 3000,
  duration = 400,
  slideDistance = 20,
  delay = 0,
  style,
}) {
  const items = React.Children.toArray(children);
  const count = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (count <= 1) return;

    let id;
    const startTimer = () => {
      id = setInterval(() => {
      // Slide out current item
      translateY.value = withTiming(-slideDistance, {
        duration,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, { duration });

      // After exit animation, swap item and slide in from below
      setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % count);
        translateY.value = slideDistance;
        opacity.value = 0;

        // Small frame delay so the new position registers
        requestAnimationFrame(() => {
          translateY.value = withTiming(0, {
            duration,
            easing: Easing.out(Easing.ease),
          });
          opacity.value = withTiming(1, { duration });
        });
      }, duration);
      }, interval);
    };

    const delayId = setTimeout(startTimer, delay);

    return () => {
      clearTimeout(delayId);
      clearInterval(id);
    };
  }, [count, interval, duration, slideDistance, delay]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={[s.container, style]}>
      <Animated.View style={animStyle}>
        {items[activeIndex]}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
