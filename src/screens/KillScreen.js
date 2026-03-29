import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Button from '../components/ui/Button';
import { ReasonChip } from '../components/ui/Chips';
import { SectionLabel } from '../components/ui/Typography';
import PulsingDot from '../components/ui/PulsingDot';
import { useSession } from '../context/SessionContext';

// ── Data ─────────────────────────────────────────────
const REASONS = [
  'EMERGENCY',
  'FINISHED EARLY',
  'NEED A BREAK',
  'TOO TIRED',
  'CHANGED PLANS',
  'OTHER',
];

const CONFIRM_SECONDS = 30;

// ── Main screen ──────────────────────────────────────
export default function KillScreen({ navigation }) {
  const { monitoringActivityName, endSession } = useSession();
  const [selectedReason, setSelectedReason] = useState(null);
  const [counting, setCounting] = useState(false);
  const [countdown, setCountdown] = useState(CONFIRM_SECONDS);
  const [armed, setArmed] = useState(false);
  const timerRef = useRef(null);

  const resetAll = useCallback(() => {
    clearInterval(timerRef.current);
    setCounting(false);
    setCountdown(CONFIRM_SECONDS);
    setArmed(false);
  }, []);

  const startCountdown = useCallback(() => {
    if (counting || armed) return;
    setCounting(true);
    setCountdown(CONFIRM_SECONDS);
  }, [counting, armed]);

  // Countdown tick via setInterval
  useEffect(() => {
    if (!counting) return;
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setCounting(false);
          setArmed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [counting]);

  const handleAbandon = () => {
    if (armed) {
      // Stop app blocking
      if (Platform.OS === 'ios' && monitoringActivityName) {
        import('react-native-device-activity')
          .then(({ stopMonitoring }) => stopMonitoring(monitoringActivityName))
          .catch((err) => console.warn('Failed to stop monitoring:', err));
        endSession();
      }
      navigation.popToTop();
    } else if (counting) {
      resetAll();
    } else {
      startCountdown();
    }
  };

  const sweepWidth = counting
    ? `${((CONFIRM_SECONDS - countdown) / CONFIRM_SECONDS) * 100}%`
    : armed
      ? '100%'
      : '0%';

  const btnText = armed
    ? '💀 END SESSION NOW'
    : counting
      ? 'TAP TO CANCEL'
      : 'ABANDON SESSION →';

  const timerLabel = armed
    ? '// CONFIRMED — TAP TO ABANDON'
    : counting
      ? `// HOLD ${countdown}S TO CONFIRM`
      : '// TAP TO BEGIN 30-SECOND CONFIRM';

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {/* Red wash */}
      <View style={s.killWash} pointerEvents="none" />
      {/* Grid overlay */}
      <View style={s.gridOverlay} pointerEvents="none" />

      {/* Header */}
      <View style={s.header}>
        <View style={s.eyebrowRow}>
          <PulsingDot color="#ff4444" scaleRange={[1, 0.7]} glow />
          <Text style={s.eyebrow}>// SESSION IN PROGRESS</Text>
        </View>
        <Text style={s.headline}>
          QUIT{'\n'}<Text style={s.headlineRed}>NOW?</Text>
        </Text>
      </View>

      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>28:14</Text>
          <Text style={s.statLbl}>DONE</Text>
        </View>
        <View style={s.stat}>
          <Text style={s.statVal}>16:46</Text>
          <Text style={s.statLbl}>REMAINING</Text>
        </View>
        <View style={[s.stat, s.statStreak]}>
          <Text style={[s.statVal, s.statValStreak]}>🔥 6</Text>
          <Text style={[s.statLbl, s.statLblStreak]}>DAY STREAK</Text>
        </View>
      </View>

      {/* Warning */}
      <View style={s.warn}>
        <Text style={s.warnIcon}>⚠️</Text>
        <Text style={s.warnText}>
          <Text style={s.warnBold}>6-DAY STREAK AT RISK.</Text>
          {'\n'}YOU'RE 63% THROUGH — ONLY 16 MINUTES LEFT.
        </Text>
      </View>

      {/* Why */}
      <View style={s.whySection}>
        <SectionLabel label="WHY ARE YOU QUITTING" />
        <View style={s.reasons}>
          {REASONS.map((r) => (
            <ReasonChip
              key={r}
              label={r}
              selected={selectedReason === r}
              onPress={() => setSelectedReason(selectedReason === r ? null : r)}
            />
          ))}
        </View>
      </View>

      {/* Actions */}
      <View style={s.actions}>
        <Button variant="acid-ghost" onPress={() => navigation.goBack()}>
          <Text>← KEEP GOING</Text>
        </Button>

        <View style={s.killBtnWrap}>
          {/* Sweep fill */}
          <View style={[s.sweepFill, { width: sweepWidth }]} pointerEvents="none" />
          <Pressable
            style={[s.killBtn, armed && s.killBtnArmed]}
            onPress={handleAbandon}
          >
            <Text style={[s.killBtnText, armed && s.killBtnTextArmed]}>
              {btnText}
            </Text>
          </Pressable>
        </View>

        <Text style={[s.timerLbl, counting && s.timerLblCounting, armed && s.timerLblReady]}>
          {timerLabel}
        </Text>
      </View>
    </SafeAreaView>
  );
}

// ── Styles ───────────────────────────────────────────
const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  killWash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 320,
    backgroundColor: 'rgba(255,43,43,0.07)',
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
    paddingTop: 16,
    paddingHorizontal: 28,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: '#ff4444',
    letterSpacing: 3,
  },
  headline: {
    fontFamily: fonts.bebas,
    fontSize: 58,
    color: colors.white,
    letterSpacing: 2,
    lineHeight: 58 * 0.88,
  },
  headlineRed: {
    color: '#ff4444',
  },

  // ── Stats ──
  statsRow: {
    position: 'relative',
    zIndex: 2,
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    marginHorizontal: 28,
  },
  stat: {
    flex: 1,
    borderRadius: 4,
    padding: 12,
    paddingHorizontal: 10,
    backgroundColor: '#110808',
    borderWidth: 1,
    borderColor: '#2a1010',
    borderLeftWidth: 2,
    borderLeftColor: '#ff4444',
  },
  statStreak: {
    backgroundColor: '#110e00',
    borderColor: '#2a2000',
    borderLeftColor: '#ff9500',
  },
  statVal: {
    fontFamily: fonts.bebas,
    fontSize: 26,
    color: colors.white,
    lineHeight: 26,
  },
  statValStreak: {
    color: '#ff9500',
  },
  statLbl: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: '#554444',
    letterSpacing: 1,
    marginTop: 3,
    textTransform: 'uppercase',
  },
  statLblStreak: {
    color: '#554400',
  },

  // ── Warning ──
  warn: {
    position: 'relative',
    zIndex: 2,
    marginTop: 10,
    marginHorizontal: 28,
    backgroundColor: '#110e00',
    borderWidth: 1,
    borderColor: 'rgba(255,149,0,0.25)',
    borderLeftWidth: 3,
    borderLeftColor: '#ff9500',
    borderRadius: 4,
    padding: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  warnIcon: {
    fontSize: 14,
    marginTop: 1,
  },
  warnText: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 8,
    color: 'rgba(255,149,0,0.75)',
    letterSpacing: 0.5,
    lineHeight: 13,
  },
  warnBold: {
    color: '#ff9500',
    fontFamily: fonts.monoBold,
  },

  // ── Why ──
  whySection: {
    position: 'relative',
    zIndex: 2,
    paddingTop: 14,
    paddingHorizontal: 28,
  },
  reasons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  // ── Actions ──
  actions: {
    position: 'relative',
    zIndex: 2,
    paddingTop: 14,
    paddingHorizontal: 28,
  },
  killBtnWrap: {
    borderRadius: 4,
    overflow: 'hidden',
    position: 'relative',
  },
  sweepFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,43,43,0.15)',
    zIndex: 0,
    borderRadius: 4,
  },
  killBtn: {
    width: '100%',
    paddingVertical: 15,
    backgroundColor: '#0e0404',
    borderWidth: 2,
    borderColor: 'rgba(255,43,43,0.4)',
    borderRadius: 4,
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
  },
  killBtnArmed: {
    backgroundColor: colors.red,
    borderColor: colors.red,
    shadowColor: colors.red,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 28,
    elevation: 8,
  },
  killBtnText: {
    fontFamily: fonts.bebas,
    fontSize: 20,
    color: '#ff4444',
    letterSpacing: 2,
  },
  killBtnTextArmed: {
    color: colors.white,
  },
  timerLbl: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: '#442222',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 8,
  },
  timerLblCounting: {
    color: 'rgba(255,68,68,0.45)',
  },
  timerLblReady: {
    color: '#ff4444',
  },
});
