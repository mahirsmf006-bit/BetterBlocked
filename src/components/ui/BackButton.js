import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../../theme';

/**
 * Shared "← BACK" navigation button used across screens.
 *
 * @param {function} onPress - Called when the button is pressed.
 * @param {object}   style   - Additional style overrides for the Pressable container.
 */
export default function BackButton({ onPress, style }) {
  return (
    <Pressable onPress={onPress} style={[s.container, style]} hitSlop={8}>
      <Text style={s.text}>← BACK</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 2,
  },
});
