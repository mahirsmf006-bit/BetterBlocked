import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

/**
 * Dashed SVG ring shown on the idle screen.
 *
 * @param {Function} [onPress] - Press handler for the ring area.
 * @param {React.ReactNode} children - Content rendered inside the ring face.
 */
export default function IdleRing({ onPress, children }) {
  const Wrapper = onPress ? Pressable : View;

  return (
    <Wrapper style={s.ringWrap} onPress={onPress}>
      <View style={s.svgWrap}>
        <Svg viewBox="0 0 196 196" width={296} height={296}>
          <Circle
            cx={98}
            cy={98}
            r={90}
            fill="none"
            stroke="#151515"
            strokeWidth={5}
          />
          <Circle
            cx={98}
            cy={98}
            r={90}
            fill="none"
            stroke="#202020"
            strokeWidth={5}
            strokeDasharray="6 8"
            strokeLinecap="butt"
          />
        </Svg>
      </View>
      <View style={s.ringFace}>
        {children}
      </View>
    </Wrapper>
  );
}

const s = StyleSheet.create({
  ringWrap: {
    width: 296,
    height: 296,
  },
  svgWrap: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ rotate: '-90deg' }],
  },
  ringFace: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    bottom: 20,
    backgroundColor: colors.black,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.darkBorder,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
});
