import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts } from '../theme';
import BottomNavBar from '../components/BottomNavBar';
import RadioGroup from '../components/ui/RadioGroup';

// ── Static data keyed by period ──────────────────────
const PERIODS = ['DAY', 'WEEK', 'ALL TIME'];

const AN = {
  DAY: {
    heroVal: '2',
    heroUnit: 'H 14M',
    heroLbl: 'FOCUSED TODAY',
    graph: [
      { label: '6AM', focus: 0, dist: 0 },
      { label: '8AM', focus: 35, dist: 5 },
      { label: '10AM', focus: 60, dist: 8 },
      { label: '12PM', focus: 45, dist: 12 },
      { label: '2PM', focus: 70, dist: 6, hi: true },
      { label: '4PM', focus: 25, dist: 10 },
      { label: '6PM', focus: 15, dist: 3 },
    ],
    graphY: ['2H', '1H', '0'],
    stats: [
      { icon: '⚡', val: '09:00', label: 'PEAK FOCUS\nTIME', delta: '↑ 22M', type: 'du' },
      { icon: '✅', val: '4', label: 'TASKS\nCOMPLETED', delta: '↑ 2', type: 'du', hi: true },
      { icon: '🔥', val: '1H 45M', label: 'LONGEST\nFOCUS', delta: '↑ 15M', type: 'du' },
      { icon: '🎯', val: '3', label: 'SESSIONS\nTODAY', delta: '↑ 1', type: 'du' },
      { icon: '⏱️', val: '44M', label: 'AVG SESSION\nLENGTH', delta: '↑ 8M', type: 'du' },
      { icon: '🚫', val: '2', label: 'BLOCK\nOVERRIDES', delta: '↑ 1', type: 'dd' },
      { icon: '🏆', val: '87%', label: 'SESSION\nWIN RATE', delta: '↑ 4%', type: 'du', hi: true },
      { icon: '📵', val: '34M', label: 'TIME\nDISTRACTED', delta: '— 0M', type: 'dn' },
    ],
    muscle: { score: 74, title: 'STRONG', desc: 'Above average consistency.\nPush past 80 to go elite.', emoji: '💪' },
    streak: { count: 7, days: [true, true, true, true, true, true, true, false, false, false, false, false, false, false] },
    breakdown: { focus: 54, dist: 28, idle: 18 },
    peak: [4, 2, 1, 0, 0, 0, 8, 20, 38, 45, 48, 40, 30, 35, 42, 48, 38, 25, 15, 10, 8, 5, 3, 2],
  },
  WEEK: {
    heroVal: '12',
    heroUnit: 'H 38M',
    heroLbl: 'FOCUSED THIS WEEK',
    graph: [
      { label: 'MON', focus: 45, dist: 12 },
      { label: 'TUE', focus: 72, dist: 8 },
      { label: 'WED', focus: 58, dist: 15 },
      { label: 'THU', focus: 90, dist: 5, hi: true },
      { label: 'FRI', focus: 65, dist: 20 },
      { label: 'SAT', focus: 30, dist: 10 },
      { label: 'SUN', focus: 80, dist: 6 },
    ],
    graphY: ['4H', '2H', '0'],
    stats: [
      { icon: '⚡', val: '10:00', label: 'PEAK FOCUS\nTIME', delta: '↑ 45M', type: 'du' },
      { icon: '✅', val: '18', label: 'TASKS\nCOMPLETED', delta: '↑ 5', type: 'du', hi: true },
      { icon: '🔥', val: '2H 10M', label: 'LONGEST\nFOCUS', delta: '↑ 20M', type: 'du' },
      { icon: '🎯', val: '14', label: 'SESSIONS\nTHIS WEEK', delta: '↑ 3', type: 'du' },
      { icon: '⏱️', val: '54M', label: 'AVG SESSION\nLENGTH', delta: '↑ 12M', type: 'du' },
      { icon: '🚫', val: '5', label: 'BLOCK\nOVERRIDES', delta: '↑ 2', type: 'dd' },
      { icon: '🏆', val: '82%', label: 'SESSION\nWIN RATE', delta: '↑ 3%', type: 'du', hi: true },
      { icon: '📵', val: '2H 05M', label: 'TIME\nDISTRACTED', delta: '↓ 15M', type: 'du' },
    ],
    muscle: { score: 71, title: 'SOLID', desc: 'Good weekly consistency.\nKeep building momentum.', emoji: '💪' },
    streak: { count: 7, days: [true, true, true, true, true, true, true, false, false, false, false, false, false, false] },
    breakdown: { focus: 60, dist: 22, idle: 18 },
    peak: [2, 1, 0, 0, 0, 0, 12, 28, 42, 48, 45, 38, 32, 40, 46, 48, 35, 22, 12, 8, 5, 4, 3, 2],
  },
  'ALL TIME': {
    heroVal: '142',
    heroUnit: 'H 20M',
    heroLbl: 'TOTAL FOCUS TIME',
    graph: [
      { label: 'JAN', focus: 38, dist: 18 },
      { label: 'FEB', focus: 52, dist: 14 },
      { label: 'MAR', focus: 65, dist: 10, hi: true },
      { label: 'APR', focus: 48, dist: 16 },
      { label: 'MAY', focus: 70, dist: 8 },
      { label: 'JUN', focus: 60, dist: 12 },
    ],
    graphY: ['40H', '20H', '0'],
    stats: [
      { icon: '⚡', val: '09:30', label: 'PEAK FOCUS\nTIME', delta: '—', type: 'dn' },
      { icon: '✅', val: '284', label: 'TASKS\nCOMPLETED', delta: '—', type: 'dn', hi: true },
      { icon: '🔥', val: '3H 22M', label: 'LONGEST\nFOCUS', delta: '—', type: 'dn' },
      { icon: '🎯', val: '196', label: 'TOTAL\nSESSIONS', delta: '—', type: 'dn' },
      { icon: '⏱️', val: '48M', label: 'AVG SESSION\nLENGTH', delta: '—', type: 'dn' },
      { icon: '🚫', val: '41', label: 'BLOCK\nOVERRIDES', delta: '—', type: 'dn' },
      { icon: '🏆', val: '79%', label: 'SESSION\nWIN RATE', delta: '—', type: 'dn', hi: true },
      { icon: '📵', val: '38H', label: 'TIME\nDISTRACTED', delta: '—', type: 'dn' },
    ],
    muscle: { score: 79, title: 'ELITE', desc: 'Top-tier consistency.\nYou are locked in.', emoji: '🧠' },
    streak: { count: 7, days: [true, true, true, true, true, true, true, false, false, false, false, false, false, false] },
    breakdown: { focus: 62, dist: 24, idle: 14 },
    peak: [3, 1, 1, 0, 0, 0, 10, 25, 40, 48, 46, 42, 34, 38, 44, 48, 36, 24, 14, 9, 6, 4, 3, 2],
  },
};

// ── Components ───────────────────────────────────────

function PeriodTab({ label, selected, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      style={[s.periodTab, selected && s.periodTabActive]}
      onPress={onPress}
    >
      <Text style={[s.periodTabText, selected && s.periodTabTextActive]}>
        {label}
      </Text>
    </Wrapper>
  );
}

function PeriodTabs({ active, onPress }) {
  return (
    <RadioGroup value={active} onChange={onPress} style={s.periodTabs}>
      {PERIODS.map((p) => (
        <PeriodTab key={p} groupValue={p} label={p} />
      ))}
    </RadioGroup>
  );
}

function GraphBar({ label, focus, dist, hi, maxVal }) {
  const focusH = (focus / maxVal) * 100;
  const distH = (dist / maxVal) * 100;
  return (
    <View style={s.barCol}>
      <View style={[s.barF, { height: `${focusH}%` }, hi && s.barFHi]} />
      <View style={[s.barD, { height: `${distH}%` }]} />
      <Text style={[s.barXlbl, hi && s.barXlblHi]}>{label}</Text>
    </View>
  );
}

function MuscleCard({ score, title, desc, emoji }) {
  const circumference = 2 * Math.PI * 30;
  const offset = circumference - (score / 100) * circumference;

  return (
    <View style={s.muscleCard}>
      <View style={s.muscleAccent} />
      <View style={s.mringWrap}>
        <View style={s.mringSvg}>
          <Svg viewBox="0 0 68 68" width={68} height={68}>
            <Circle cx={34} cy={34} r={30} fill="none" stroke="#252525" strokeWidth={5} />
            <Circle
              cx={34}
              cy={34}
              r={30}
              fill="none"
              stroke={colors.acid}
              strokeWidth={5}
              strokeLinecap="butt"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </Svg>
        </View>
        <View style={s.mringInner}>
          <Text style={s.mnum}>{score}</Text>
          <Text style={s.mdenom}>/100</Text>
        </View>
      </View>
      <View style={s.minfo}>
        <Text style={s.mtitle}>{title}</Text>
        <Text style={s.mdesc}>{desc}</Text>
        <View style={s.mbarTrack}>
          <View style={[s.mbarFill, { width: `${score}%` }]} />
        </View>
      </View>
      <Text style={s.memoji}>{emoji}</Text>
    </View>
  );
}

function StatCard({ icon, val, label, delta, type, hi, wide }) {
  return (
    <View style={[s.sc, wide && s.scWide]}>
      <View style={[s.scDelta, type === 'du' && s.du, type === 'dd' && s.dd, type === 'dn' && s.dn]}>
        <Text style={[s.scDeltaText, type === 'du' && s.duText, type === 'dd' && s.ddText, type === 'dn' && s.dnText]}>
          {delta}
        </Text>
      </View>
      <Text style={s.scIcon}>{icon}</Text>
      <Text style={[s.scVal, hi && s.scValHi]}>{val}</Text>
      <Text style={s.scLbl}>{label}</Text>
    </View>
  );
}

function StreakCard({ count, days }) {
  return (
    <View style={[s.sc, s.scWide]}>
      <Text style={s.scIcon}>📅</Text>
      <View style={s.streakRow}>
        <View>
          <Text style={[s.scVal, s.scValHi]}>{count}</Text>
          <Text style={s.scLbl}>DAY STREAK</Text>
        </View>
        <View style={s.streakDots}>
          {days.map((on, i) => (
            <View
              key={i}
              style={[
                s.sdot,
                on && s.sdotOn,
                on && i === count - 1 && s.sdotNow,
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

function BreakdownCard({ focus, dist, idle }) {
  return (
    <View style={[s.sc, s.scWide]}>
      <Text style={s.scIcon}>📊</Text>
      <Text style={[s.scLbl, { marginBottom: 6 }]}>TIME BREAKDOWN</Text>
      <View style={s.bbLabels}>
        <Text style={[s.bbLabel, { color: colors.acid }]}>▪ FOCUS {focus}%</Text>
        <Text style={[s.bbLabel, { color: colors.red, opacity: 0.8 }]}>▪ DISTRACT {dist}%</Text>
        <Text style={[s.bbLabel, { color: colors.muted }]}>▪ IDLE {idle}%</Text>
      </View>
      <View style={s.bbTrack}>
        <View style={[s.bbF, { width: `${focus}%` }]} />
        <View style={[s.bbD, { width: `${dist}%` }]} />
        <View style={{ flex: 1, backgroundColor: colors.muted2 }} />
      </View>
    </View>
  );
}

function PeakHours({ data }) {
  const maxPeak = Math.max(...data);
  return (
    <View style={s.graphWrap}>
      <View style={s.peakRow}>
        {data.map((v, i) => {
          const h = maxPeak > 0 ? (v / maxPeak) * 100 : 0;
          const isPk = v === maxPeak;
          const isMid = v > maxPeak * 0.5 && !isPk;
          return (
            <View
              key={i}
              style={[
                s.pbar,
                { height: `${Math.max(h, 4)}%` },
                isPk && s.pbarPk,
                isMid && s.pbarMid,
              ]}
            />
          );
        })}
      </View>
      <View style={s.peakXlbls}>
        <Text style={s.peakXlbl}>12AM</Text>
        <Text style={s.peakXlbl}>6AM</Text>
        <Text style={s.peakXlbl}>12PM</Text>
        <Text style={s.peakXlbl}>6PM</Text>
        <Text style={s.peakXlbl}>11PM</Text>
      </View>
    </View>
  );
}

// ── Main screen ──────────────────────────────────────
export default function AnalyticsScreen() {
  const [period, setPeriod] = useState('DAY');
  const data = AN[period];
  const maxVal = Math.max(...data.graph.map((d) => d.focus + d.dist));

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {/* Grid overlay */}
      <View style={s.gridOverlay} pointerEvents="none" />

      {/* Header */}
      <View style={s.header}>
        <Text style={s.anTitle}>
          YOUR{'\n'}<Text style={s.anTitleAccent}>NUMBERS.</Text>
        </Text>
        <Text style={s.anSub}>// RESULTS DON'T LIE</Text>
        <PeriodTabs active={period} onPress={setPeriod} />
      </View>

      {/* Body */}
      <ScrollView style={s.body} contentContainerStyle={{ paddingBottom: 90 }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={s.hero}>
          <Text style={s.heroVal}>
            {data.heroVal}<Text style={s.heroValAccent}>{data.heroUnit}</Text>
          </Text>
          <Text style={s.heroLbl}>{data.heroLbl}</Text>
        </View>

        {/* Graph */}
        <View style={s.graphWrap}>
          <View style={s.graphBars}>
            <View style={s.graphGridLine} />
            <View style={[s.graphGridLine, { top: '50%' }]} />
            {data.graph.map((d, i) => (
              <GraphBar key={i} {...d} maxVal={maxVal} />
            ))}
          </View>
          <View style={s.graphY}>
            {data.graphY.map((label, i) => (
              <Text key={i} style={s.graphYText}>{label}</Text>
            ))}
          </View>
          <View style={s.graphLegend}>
            <View style={s.leg}>
              <View style={[s.legDot, { backgroundColor: colors.acid }]} />
              <Text style={s.legText}>FOCUS</Text>
            </View>
            <View style={s.leg}>
              <View style={[s.legDot, { backgroundColor: colors.red, opacity: 0.7 }]} />
              <Text style={s.legText}>DISTRACTION</Text>
            </View>
          </View>
        </View>

        {/* Focus Muscle */}
        <Text style={s.sl}>FOCUS MUSCLE 💪🧠</Text>
        <MuscleCard {...data.muscle} />

        {/* Core Stats */}
        <Text style={s.sl}>CORE STATS</Text>
        <View style={s.statsGrid}>
          {data.stats.map((st, i) => (
            <StatCard key={i} {...st} />
          ))}
          <StreakCard {...data.streak} />
          <BreakdownCard {...data.breakdown} />
        </View>

        {/* Peak Hours */}
        <Text style={s.sl}>PEAK HOURS</Text>
        <PeakHours data={data.peak} />
        <View style={{ height: 4 }} />
      </ScrollView>

      <BottomNavBar active="Stats" />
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
    opacity: 0.45,
    backgroundColor: 'transparent',
  },

  // ── Header ──
  header: {
    position: 'relative',
    zIndex: 2,
    paddingTop: 16,
    paddingHorizontal: 28,
  },
  anTitle: {
    fontFamily: fonts.bebas,
    fontSize: 48,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 48 * 0.92,
    marginBottom: 4,
  },
  anTitleAccent: {
    color: colors.acid,
  },
  anSub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: 14,
  },

  // ── Period tabs ──
  periodTabs: {
    flexDirection: 'row',
    backgroundColor: colors.grey,
    padding: 3,
    borderRadius: 4,
    gap: 3,
  },
  periodTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 2,
  },
  periodTabActive: {
    backgroundColor: colors.acid,
  },
  periodTabText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  periodTabTextActive: {
    color: colors.black,
    fontFamily: fonts.monoBold,
  },

  // ── Body ──
  body: {
    flex: 1,
    paddingHorizontal: 28,
    zIndex: 2,
  },

  // ── Hero ──
  hero: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 4,
  },
  heroVal: {
    fontFamily: fonts.bebas,
    fontSize: 68,
    color: colors.white,
    letterSpacing: 4,
    lineHeight: 68,
  },
  heroValAccent: {
    color: colors.acid,
  },
  heroLbl: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },

  // ── Graph ──
  graphWrap: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 14,
    marginVertical: 14,
    position: 'relative',
  },
  graphBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 110,
    paddingRight: 26,
    marginBottom: 6,
    position: 'relative',
  },
  graphGridLine: {
    position: 'absolute',
    left: 0,
    right: 26,
    top: 0,
    height: 1,
    backgroundColor: colors.border,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  barF: {
    width: '100%',
    backgroundColor: colors.acid,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  barFHi: {
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  barD: {
    width: '100%',
    backgroundColor: colors.red,
    opacity: 0.65,
  },
  barXlbl: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    marginTop: 5,
    textAlign: 'center',
  },
  barXlblHi: {
    color: colors.acid,
  },
  graphY: {
    position: 'absolute',
    right: 0,
    top: 14,
    bottom: 40,
    justifyContent: 'space-between',
  },
  graphYText: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
  },
  graphLegend: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 4,
  },
  leg: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legDot: {
    width: 6,
    height: 6,
    borderRadius: 1,
  },
  legText: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // ── Section label ──
  sl: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 4,
  },

  // ── Muscle card ──
  muscleCard: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: 'rgba(200,255,0,0.2)',
    borderRadius: 4,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  muscleAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    backgroundColor: colors.acid,
  },
  mringWrap: {
    width: 68,
    height: 68,
  },
  mringSvg: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ rotate: '-90deg' }],
  },
  mringInner: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mnum: {
    fontFamily: fonts.bebas,
    fontSize: 24,
    color: colors.acid,
    letterSpacing: 1,
    lineHeight: 24,
  },
  mdenom: {
    fontFamily: fonts.mono,
    fontSize: 6,
    color: colors.muted,
  },
  minfo: {
    flex: 1,
  },
  mtitle: {
    fontFamily: fonts.bebas,
    fontSize: 22,
    color: colors.white,
    letterSpacing: 2,
    lineHeight: 22,
    marginBottom: 3,
  },
  mdesc: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 0.5,
    lineHeight: 11,
  },
  mbarTrack: {
    height: 3,
    backgroundColor: colors.dark,
    borderRadius: 2,
    marginTop: 8,
    overflow: 'hidden',
  },
  mbarFill: {
    height: '100%',
    backgroundColor: colors.acid,
    borderRadius: 2,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 2,
  },
  memoji: {
    fontSize: 22,
  },

  // ── Stat cards ──
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  sc: {
    width: '48.5%',
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: colors.muted2,
    position: 'relative',
    overflow: 'hidden',
  },
  scWide: {
    width: '100%',
  },
  scIcon: {
    fontSize: 15,
    marginBottom: 8,
  },
  scVal: {
    fontFamily: fonts.bebas,
    fontSize: 28,
    color: colors.white,
    letterSpacing: 1,
    lineHeight: 28,
    marginBottom: 3,
  },
  scValHi: {
    color: colors.acid,
    textShadowColor: colors.acidGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  scLbl: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    lineHeight: 10,
  },
  scDelta: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 2,
  },
  scDeltaText: {
    fontFamily: fonts.mono,
    fontSize: 7,
  },
  du: { backgroundColor: 'rgba(200,255,0,0.1)' },
  duText: { color: colors.acid },
  dd: { backgroundColor: 'rgba(255,43,43,0.1)' },
  ddText: { color: colors.red },
  dn: { backgroundColor: 'rgba(90,90,90,0.2)' },
  dnText: { color: colors.muted },

  // ── Streak ──
  streakRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  streakDots: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
    marginTop: 8,
  },
  sdot: {
    width: 11,
    height: 11,
    borderRadius: 2,
    backgroundColor: colors.muted2,
  },
  sdotOn: {
    backgroundColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  sdotNow: {
    borderWidth: 1.5,
    borderColor: colors.white,
  },

  // ── Breakdown ──
  bbLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  bbLabel: {
    fontFamily: fonts.mono,
    fontSize: 8,
  },
  bbTrack: {
    height: 6,
    borderRadius: 2,
    backgroundColor: colors.mid,
    overflow: 'hidden',
    flexDirection: 'row',
    marginTop: 8,
  },
  bbF: {
    backgroundColor: colors.acid,
  },
  bbD: {
    backgroundColor: colors.red,
    opacity: 0.7,
  },

  // ── Peak hours ──
  peakRow: {
    flexDirection: 'row',
    gap: 3,
    alignItems: 'flex-end',
    height: 48,
  },
  pbar: {
    flex: 1,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    backgroundColor: colors.muted2,
  },
  pbarPk: {
    backgroundColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 2,
  },
  pbarMid: {
    backgroundColor: 'rgba(200,255,0,0.3)',
  },
  peakXlbls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  peakXlbl: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
  },
});
