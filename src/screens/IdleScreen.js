import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts } from '../theme';
import BottomNavBar from '../components/BottomNavBar';
import Button from '../components/ui/Button';
import IdleRing from '../components/rings/IdleRing';
import PulsingDot from '../components/ui/PulsingDot';

function PulsingDashes() {
  return <Text style={styles.idleDashes}>--:--</Text>;
}

// ── Shimmer sweep for the LOCK IN button ──────────────
function ShimmerButton({ children }) {
  const shimmerX = useSharedValue(-1.2);

  useEffect(() => {
    shimmerX.value = withRepeat(
      withSequence(
        withTiming(1.2, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        withDelay(1800, withTiming(-1.2, { duration: 0 })),
      ),
      -1,
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shimmerX.value * 250 },
      { skewX: '-20deg' },
    ],
  }));

  return (
    <View style={shimStyles.wrapper}>
      {/* Shimmer behind the button — full width on the dark background */}
      <View style={shimStyles.behindClip} pointerEvents="none">
        <Animated.View style={[shimStyles.strip, shimmerStyle]}>
          <LinearGradient
            colors={['transparent', 'rgba(200,255,0,0.35)', 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
      {children}
    </View>
  );
}

// ── Main screen ───────────────────────────────────────
export default function IdleScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      {/* Grid background overlay */}
      <View style={styles.gridOverlay} pointerEvents="none" />

      <StatusBar barStyle="light-content" backgroundColor={colors.black} />

      {/* Header */}
      <View style={styles.idleHeader}>
        <Text style={styles.timeGreeting}>
          // GOOD MORNING — 2H FOCUSED TODAY
        </Text>
        <Text style={styles.idleHeadline}>
          READY{'\n'}TO <Text style={styles.dim}>Focus?</Text>
        </Text>
        <Text style={styles.sessionStatus}>
          NO ACTIVE SESSION {'  '}—{'  '}
          <Text style={styles.sessionVal}>2H FOCUSED TODAY</Text>
        </Text>
      </View>

      {/* Ring zone */}
      <View style={styles.idleRingZone}>
        <IdleRing onPress={() => navigation.navigate('Sessions')}>
          <Text style={styles.idleRingLabel}>NO SESSION</Text>
          <PulsingDashes />
          <Text style={styles.idleSub}>IDLE</Text>
          <PulsingDot
            color="#252525"
            duration={1750}
            opacityRange={[0.3, 0.7]}
            scaleRange={[1, 1.4]}
          />
        </IdleRing>
      </View>

      {/* TEMP: test button for BlockScreen */}
      <View style={styles.testBtnRow}>
        <Button variant="acid-ghost" onPress={() => navigation.navigate('BlockScreen', { appName: 'Instagram' })}>
          <Text>⚡ TEST BLOCK SCREEN</Text>
        </Button>
      </View>

      {/* Stats row */}
      <View style={styles.idleStats}>
        <View style={styles.statBox}>
          <Text style={[styles.statVal, { color: colors.white }]}>12h</Text>
          <Text style={styles.statLbl}>THIS WEEK</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statVal, { color: colors.white }]}>6</Text>
          <Text style={styles.statLbl}>SESSIONS WON</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.brokenFlame}>🔥</Text>
          <Text style={[styles.statVal, { fontSize: 22, color: colors.mid }]}>
            0
          </Text>
          <Text style={styles.statLbl}>STREAK BROKEN</Text>
        </View>
      </View>

      {/* CTA buttons */}
      <View style={styles.idleCta}>
        <ShimmerButton>
          <Button variant="primary" onPress={() => navigation.navigate('Blocker')}>
            <Text>LOCK IN NOW →</Text>
          </Button>
        </ShimmerButton>
        <Button variant="ghost" onPress={() => navigation.navigate('Schedule')}>
          <Text>↓ SCHEDULE A SESSION</Text>
        </Button>
      </View>

      {/* Bottom nav */}
      <BottomNavBar active="Focus" />
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.55,
    // Grid effect approximated with a semi-transparent border pattern;
    // in production you'd use a tiled image or canvas. Left as a placeholder.
    backgroundColor: 'transparent',
  },

  // ── Header ──
  idleHeader: {
    paddingTop: 18,
    paddingHorizontal: 28,
  },
  timeGreeting: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 7,
  },
  idleHeadline: {
    fontFamily: fonts.bebas,
    fontSize: 58,
    color: colors.white,
    letterSpacing: 2,
    lineHeight: 58 * 0.9,
    marginBottom: 8,
  },
  dim: {
    color: colors.mutedLight,
  },
  sessionStatus: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1.5,
  },
  sessionVal: {
    color: colors.mutedLight,
  },

  // ── Ring ──
  idleRingZone: {
    alignItems: 'center',
    paddingTop: 20,
    paddingHorizontal: 28,
  },
  idleRingLabel: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.dimLight,
    letterSpacing: 4,
    textTransform: 'uppercase',
  },
  idleDashes: {
    fontFamily: fonts.bebas,
    fontSize: 44,
    color: colors.dim,
    letterSpacing: 5,
    lineHeight: 44,
  },
  idleSub: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.dim,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  // ── Test button ──
  testBtnRow: {
    paddingHorizontal: 28,
    marginTop: 12,
  },

  // ── Stats ──
  idleStats: {
    flexDirection: 'row',
    marginTop: 16,
    marginHorizontal: 28,
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 2,
    borderLeftColor: colors.dark,
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
  },
  statVal: {
    fontFamily: fonts.bebas,
    fontSize: 26,
    lineHeight: 26,
    marginBottom: 4,
  },
  statLbl: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  brokenFlame: {
    fontSize: 18,
    lineHeight: 22,
    marginBottom: 2,
    opacity: 0.35,
  },

  // ── CTA ──
  idleCta: {
    paddingTop: 20,
    paddingHorizontal: 28,
    paddingBottom: 90,
    gap: 20,
  },
});

// ── Shimmer overlay styles ───────────────────────────────
const shimStyles = StyleSheet.create({
  wrapper: {
    width: '100%',
    position: 'relative',
  },
  behindClip: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: -28,   // extend to screen edges (counteract parent padding)
    right: -28,
    overflow: 'hidden',
  },
  strip: {
    position: 'absolute',
    top: 0,
    left: '25%',
    width: '60%',
    height: '100%',
  },
});
