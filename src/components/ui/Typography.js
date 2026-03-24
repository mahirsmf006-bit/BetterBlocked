import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../../theme';

/**
 * "// LABEL ─────" section divider row used on every screen.
 *
 * @param {string} label - Section title text.
 */
export function SectionLabel({ label, count, style }) {
  return (
    <View style={[s.sectionLabelRow, style]}>
      <Text style={s.sectionLabel}>{label}</Text>
      {count !== undefined && <Text style={s.sectionCount}>{count}</Text>}
      <View style={s.sectionLine} />
    </View>
  );
}

/**
 * Large Bebas Neue screen title.
 *
 * @param {React.ReactNode} children - Title content (supports nested Text).
 * @param {object} [style] - Additional style overrides.
 */
export function PageTitle({ children, style }) {
  return <Text style={[s.pageTitle, style]}>{children}</Text>;
}

/**
 * Small Space Mono subtitle line.
 *
 * @param {string} text - Subtitle text.
 * @param {object} [style] - Additional style overrides.
 */
export function PageSub({ text, style }) {
  return <Text style={[s.pageSub, style]}>{text}</Text>;
}

/**
 * Large number display for stats.
 *
 * @param {string} value - Stat value.
 * @param {object} [style] - Additional style overrides.
 */
export function StatValue({ value, style }) {
  return <Text style={[s.statValue, style]}>{value}</Text>;
}

/**
 * Small uppercase label under a stat.
 *
 * @param {string} label - Stat label text.
 * @param {object} [style] - Additional style overrides.
 */
export function StatLabel({ label, style }) {
  return <Text style={[s.statLabel, style]}>{label}</Text>;
}

// ── Styles ───────────────────────────────────────────
const s = StyleSheet.create({
  // ── SectionLabel ──
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  sectionCount: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: 'rgba(200,255,0,0.4)',
    letterSpacing: 1,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.dim,
  },

  // ── PageTitle ──
  pageTitle: {
    fontFamily: fonts.bebas,
    fontSize: 52,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 52 * 0.95,
    marginBottom: 4,
  },

  // ── PageSub ──
  pageSub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: 18,
  },

  // ── StatValue ──
  statValue: {
    fontFamily: fonts.bebas,
    fontSize: 26,
    color: colors.white,
    lineHeight: 26,
    marginBottom: 4,
  },

  // ── StatLabel ──
  statLabel: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
