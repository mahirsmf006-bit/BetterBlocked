import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
const TIMING = { duration: 250, easing: Easing.out(Easing.ease) };

/**
 * Animated accordion component.
 *
 * Renders a pressable header that expands / collapses a body section
 * with a smooth height + opacity animation.
 *
 * @param {boolean}         open          - Whether the body is expanded.
 * @param {Function}        onToggle      - Called when the header is pressed.
 * @param {Function}        renderHeader  - Render prop for the header content.
 *                                          Receives `{ open }`.
 * @param {React.ReactNode} children      - Body content shown when expanded.
 * @param {object}          [style]       - Style for the outer wrapper.
 * @param {object}          [bodyStyle]   - Extra style merged onto the body container.
 */
export default function Accordion({
  open,
  onToggle,
  renderHeader,
  children,
  style,
  bodyStyle: bodyStyleProp,
}) {
  // Track whether we should mount children (stays true during close animation)
  const [mounted, setMounted] = useState(open);
  const opacity = useSharedValue(open ? 1 : 0);

  React.useEffect(() => {
    if (open) {
      setMounted(true);
      opacity.value = withTiming(1, TIMING);
    } else {
      opacity.value = withTiming(0, TIMING, (finished) => {
        if (finished) {
          runOnJS(setMounted)(false);
        }
      });
    }
  }, [open]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const handlePress = () => {
    onToggle();
  };

  return (
    <View style={style}>
      <Pressable onPress={handlePress}>
        {renderHeader({ open })}
      </Pressable>
      {mounted && (
        <Animated.View style={[bodyStyleProp, animStyle]}>
          {children}
        </Animated.View>
      )}
    </View>
  );
}
