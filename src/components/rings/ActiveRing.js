import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RING_R = 140;
const CIRCUMFERENCE = 2 * Math.PI * RING_R;

/**
 * Animated countdown ring shown on the active session screen.
 *
 * @param {Animated.Value} animatedOffset - Animated strokeDashoffset value.
 * @param {React.ReactNode} children      - Content rendered inside the ring.
 */
export default function ActiveRing({ animatedOffset, children }) {
  return (
    <View style={s.ringWrap}>
      <View style={s.svgWrap}>
        <Svg viewBox="0 0 296 296" width={296} height={296}>
          <Circle
            cx={148}
            cy={148}
            r={RING_R}
            fill="none"
            stroke="#1e1e1e"
            strokeWidth={6}
          />
          <AnimatedCircle
            cx={148}
            cy={148}
            r={RING_R}
            fill="none"
            stroke={colors.acid}
            strokeWidth={6}
            strokeLinecap="butt"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={animatedOffset}
          />
        </Svg>
      </View>
      <View style={s.ringInner}>
        {children}
      </View>
    </View>
  );
}

export { RING_R, CIRCUMFERENCE };

const s = StyleSheet.create({
  ringWrap: {
    width: 296,
    height: 296,
  },
  svgWrap: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ rotate: '-90deg' }],
  },
  ringInner: {
    position: 'absolute',
    top: 20,
    left: 20,
    right: 20,
    bottom: 20,
    backgroundColor: '#0a0c00',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(200,255,0,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
