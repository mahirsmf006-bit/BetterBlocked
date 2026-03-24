import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme';

// Stage configs: width, height, opacity, rotation (degrees)
const STAGES = [
  { width: 280, height: 420, opacity: 0.12, rotation: 15 }, // Stage 0 - Idle
  { width: 200, height: 400, opacity: 0.18, rotation: 35 }, // Stage 1 - Blocker
  { width: 90,  height: 360, opacity: 0.35, rotation: 65 }, // Stage 2 - Duration
  { width: 50,  height: 340, opacity: 0.50, rotation: 90 }, // Stage 3 - Active
];

const BEAM_COLOR = colors.acid;
const TIMING_CONFIG = { duration: 600, easing: Easing.inOut(Easing.ease) };

export default function FocusBeam({ stage = 0 }) {
  const animWidth = useSharedValue(STAGES[0].width);
  const animHeight = useSharedValue(STAGES[0].height);
  const animOpacity = useSharedValue(STAGES[0].opacity);
  const animRotation = useSharedValue(STAGES[0].rotation);

  useEffect(() => {
    const s = STAGES[Math.min(Math.max(stage, 0), STAGES.length - 1)];
    animWidth.value = withTiming(s.width, TIMING_CONFIG);
    animHeight.value = withTiming(s.height, TIMING_CONFIG);
    animOpacity.value = withTiming(s.opacity, TIMING_CONFIG);
    animRotation.value = withTiming(s.rotation, TIMING_CONFIG);
  }, [stage]);

  // Core beam layer
  const coreStyle = useAnimatedStyle(() => ({
    width: animWidth.value,
    height: animHeight.value,
    opacity: animOpacity.value,
    transform: [{ rotate: `${animRotation.value}deg` }],
  }));

  // Middle glow layer (wider, softer) — fades out at higher stages
  const midStyle = useAnimatedStyle(() => ({
    width: animWidth.value * 1.6,
    height: animHeight.value * 1.1,
    opacity: animOpacity.value * 0.5,
    transform: [{ rotate: `${animRotation.value}deg` }],
  }));

  // Outer glow layer (widest, softest) — fades out at higher stages
  const outerStyle = useAnimatedStyle(() => ({
    width: animWidth.value * 2.2,
    height: animHeight.value * 1.2,
    opacity: animOpacity.value * 0.25,
    transform: [{ rotate: `${animRotation.value}deg` }],
  }));

  return (
    <Animated.View style={styles.container} pointerEvents="none">
      {/* Outer glow — visible at stages 0-2 */}
      <Animated.View style={[styles.beam, outerStyle]}>
        <LinearGradient
          colors={[BEAM_COLOR, 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Mid glow — visible at stages 0-3 */}
      <Animated.View style={[styles.beam, midStyle]}>
        <LinearGradient
          colors={[BEAM_COLOR, 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Core beam — always visible */}
      <Animated.View style={[styles.beam, coreStyle]}>
        <LinearGradient
          colors={[BEAM_COLOR, BEAM_COLOR, 'transparent']}
          locations={[0, 0.15, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'flex-end',
    overflow: 'hidden',
    zIndex: 1,
  },
  beam: {
    position: 'absolute',
    top: -40,
    right: -40,
    borderRadius: 0,
    overflow: 'hidden',
  },
});
