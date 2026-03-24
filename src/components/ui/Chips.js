import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors, fonts } from '../../theme';

// ── Shared base chip style ───────────────────────────
const baseChip = {
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: 3,
  backgroundColor: colors.grey,
};

const baseChipSelected = {
  backgroundColor: colors.acidDim,
  borderColor: 'rgba(200,255,0,0.3)',
};

/**
 * App selector chip used on the blocker screen.
 *
 * @param {string}  icon    - Emoji icon.
 * @param {string}  name    - App name.
 * @param {boolean} blocked - Whether app is blocked (selected state).
 * @param {Function} [onPress] - Press handler.
 */
export function AppChip({ icon, name, blocked, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper style={[s.appChip, blocked && s.appChipBlocked]} onPress={onPress}>
      <Text style={s.appChipIcon}>{icon}</Text>
      <Text style={[s.appChipName, blocked && s.appChipNameBlocked]}>{name}</Text>
      <View style={[s.appChipDot, blocked && s.appChipDotBlocked]} />
    </Wrapper>
  );
}

/**
 * Quit-reason selector chip on the kill screen.
 *
 * @param {string}  label    - Reason text.
 * @param {boolean} selected - Whether this reason is chosen.
 * @param {Function} [onPress] - Press handler.
 */
export function ReasonChip({ label, selected, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper style={[s.reason, selected && s.reasonSelected]} onPress={onPress}>
      <Text style={[s.reasonText, selected && s.reasonTextSelected]}>{label}</Text>
    </Wrapper>
  );
}

/**
 * Circular day selector used on schedule/sessions screens.
 *
 * @param {string}  label  - Single-letter day abbreviation.
 * @param {boolean} active - Whether this day is selected.
 * @param {Function} [onPress] - Press handler.
 */
export function DayButton({ label, active, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper style={[s.dayBtn, active && s.dayBtnActive]} onPress={onPress}>
      <Text style={[s.dayBtnText, active && s.dayBtnTextActive]}>{label}</Text>
    </Wrapper>
  );
}

// ── Styles ───────────────────────────────────────────
const s = StyleSheet.create({
  // ── AppChip ──
  appChip: {
    ...baseChip,
    paddingVertical: 6,
    paddingRight: 10,
    paddingLeft: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  appChipBlocked: {
    ...baseChipSelected,
  },
  appChipIcon: {
    fontSize: 13,
  },
  appChipName: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 0.5,
  },
  appChipNameBlocked: {
    color: colors.acid,
  },
  appChipDot: {
    width: 5,
    height: 5,
    borderRadius: 1,
    borderWidth: 1,
    borderColor: colors.muted2,
  },
  appChipDotBlocked: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
  },

  // ── ReasonChip ──
  reason: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.redBorder,
    borderRadius: 3,
    backgroundColor: colors.redBg,
  },
  reasonSelected: {
    borderColor: 'rgba(255,68,68,0.5)',
    backgroundColor: colors.redBg,
  },
  reasonText: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.mutedLight,
    letterSpacing: 1,
  },
  reasonTextSelected: {
    color: colors.redBright,
  },

  // ── DayButton ──
  dayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.darkCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBtnActive: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  dayBtnText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
  },
  dayBtnTextActive: {
    color: colors.black,
    fontFamily: fonts.monoBold,
  },
});
