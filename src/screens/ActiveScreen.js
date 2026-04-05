import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  Animated as RNAnimated,
  Easing as RNEasing,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import BottomNavBar from '../components/BottomNavBar';
import ActiveRing, { CIRCUMFERENCE } from '../components/rings/ActiveRing';
import PulsingDot from '../components/ui/PulsingDot';
import { useSession } from '../context/SessionContext';
import { stopBlocking } from '../services/screenTime';

/* ── Helpers ─────────────────────────────────────────── */
function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ── Stats ────────────────────────────────────────────
const STATS = [
  { val: '12h', label: 'THIS WEEK' },
  { val: '92%', label: 'SESSIONS WON' },
  { val: '1', label: 'DAY STREAK' },
];

// ── Main screen ──────────────────────────────────────
export default function ActiveScreen({ navigation, route }) {
  const totalSeconds = route.params?.durationSeconds ?? 45 * 60;
  const remainingRef = useRef(totalSeconds);
  const [displayTime, setDisplayTime] = useState(formatTime(totalSeconds));
  const { activityName, setIsBlocking, setActivityName } = useSession();
  const activityNameRef = useRef(activityName);
  activityNameRef.current = activityName;

  // Start empty (offset = CIRCUMFERENCE means no stroke visible), fill to 0, then drain
  const animOffset = useRef(new RNAnimated.Value(CIRCUMFERENCE)).current;

  useEffect(() => {
    // ── 1. Intro: ring fills from empty → full (fast) ──
    RNAnimated.timing(animOffset, {
      toValue: 0,
      duration: 600,
      easing: RNEasing.out(RNEasing.ease),
      useNativeDriver: false,
    }).start(() => {
      // ── 2. Countdown drain: full → empty (session duration) ──
      RNAnimated.timing(animOffset, {
        toValue: CIRCUMFERENCE,
        duration: totalSeconds * 1000,
        easing: RNEasing.linear,
        useNativeDriver: false,
      }).start();
    });

    // ── 3. 1-second countdown for the MM:SS display ──
    const intervalId = setInterval(() => {
      remainingRef.current -= 1;
      if (remainingRef.current <= 0) {
        remainingRef.current = 0;
        clearInterval(intervalId);
        setDisplayTime(formatTime(0));

        // Stop app blocking
        stopBlocking({ activityName: activityNameRef.current })
          .then(() => { setIsBlocking(false); setActivityName(null); })
          .catch(() => {});

        navigation.navigate('Idle');
        return;
      }
      setDisplayTime(formatTime(remainingRef.current));
    }, 1000);

    // ── Cleanup ──
    return () => {
      clearInterval(intervalId);
      animOffset.stopAnimation();
    };
  }, []);

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />

      {/* Grid overlay */}
      <View style={s.gridOverlay} pointerEvents="none" />

      {/* Header */}
      <View style={s.header}>
        <Pressable
          style={s.streakBadge}
          onPress={() => navigation.navigate('Kill')}
        >
          <Text style={s.streakBadgeText}>🔥 SESSION ACTIVE</Text>
        </Pressable>
        <View style={{ marginTop: 12 }}>
          <Text style={s.headline}>
            YOU'RE{'\n'}<Text style={s.headlineAccent}>LOCKED IN.</Text>
          </Text>
          <Text style={s.sub}>// SOCIAL MEDIA + GAMES BLOCKED</Text>
        </View>
      </View>

      {/* Ring section */}
      <View style={s.ringSection}>
        <ActiveRing animatedOffset={animOffset}>
          <Text style={s.timerVal}>{displayTime}</Text>
          <Text style={s.timerLbl}>REMAINING</Text>
          <PulsingDot
            color={colors.acid}
            scaleRange={[1, 0.7]}
            glow
            style={{ marginTop: 6 }}
          />
        </ActiveRing>
      </View>

      {/* Lock display */}
      <View style={s.lockDisplay}>
        <View style={s.lockRow}>
          <Text style={s.lockIcon}>🔒</Text>
          <Text style={s.lockText}>LOCK IN</Text>
        </View>
        <Text style={s.lockSubtext}>FOCUS MODE</Text>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        {STATS.map((st, i) => (
          <View key={i} style={s.statBox}>
            <Text style={s.statVal}>{st.val}</Text>
            <Text style={s.statLbl}>{st.label}</Text>
          </View>
        ))}
      </View>

      {/* Bottom nav */}
      <BottomNavBar active="Focus" />
    </SafeAreaView>
  );
}

// ── Styles ───────────────────────────────────────────
const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
    backgroundColor: 'transparent',
  },

  // ── Header ──
  header: {
    position: 'relative',
    zIndex: 2,
    paddingTop: 8,
    paddingHorizontal: 28,
  },
  streakBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.acid,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 2,
    marginBottom: 16,
  },
  streakBadgeText: {
    fontFamily: fonts.monoBold,
    fontSize: 10,
    color: colors.black,
    letterSpacing: 1,
  },
  headline: {
    fontFamily: fonts.bebas,
    fontSize: 56,
    color: colors.white,
    letterSpacing: 2,
    lineHeight: 56 * 0.9,
    marginBottom: 6,
  },
  headlineAccent: {
    color: colors.acid,
  },
  sub: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.muted,
    letterSpacing: 1,
    marginBottom: 20,
  },

  // ── Ring ──
  ringSection: {
    position: 'relative',
    zIndex: 2,
    alignItems: 'center',
    paddingHorizontal: 28,
    marginBottom: 24,
  },
  timerVal: {
    fontFamily: fonts.bebas,
    fontSize: 52,
    color: colors.acid,
    letterSpacing: 3,
    lineHeight: 52,
    textShadowColor: colors.acidGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  timerLbl: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: 'rgba(200,255,0,0.5)',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  // ── Lock display ──
  lockDisplay: {
    position: 'relative',
    zIndex: 2,
    marginHorizontal: 28,
    marginBottom: 16,
    backgroundColor: '#1a1f00',
    borderWidth: 1,
    borderColor: 'rgba(200,255,0,0.3)',
    borderRadius: 4,
    padding: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  lockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
  },
  lockIcon: {
    fontSize: 22,
  },
  lockText: {
    fontFamily: fonts.bebas,
    fontSize: 22,
    color: colors.acid,
    letterSpacing: 3,
  },
  lockSubtext: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: 'rgba(200,255,0,0.4)',
    letterSpacing: 1,
    textAlign: 'center',
    marginTop: 2,
  },

  // ── Stats ──
  statsRow: {
    position: 'relative',
    zIndex: 2,
    flexDirection: 'row',
    marginHorizontal: 28,
    paddingBottom: 90,
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    borderRadius: 4,
    borderLeftWidth: 2,
    borderLeftColor: colors.acid,
  },
  statVal: {
    fontFamily: fonts.bebas,
    fontSize: 28,
    color: colors.white,
    lineHeight: 28,
  },
  statLbl: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 2,
  },
});
