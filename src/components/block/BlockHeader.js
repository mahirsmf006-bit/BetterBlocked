import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../../theme';
import PulsingDot from '../ui/PulsingDot';

export default function BlockHeader({ appName, badge, title, titleAccent }) {
  return (
    <View style={s.container}>
      <View style={s.blockedRow}>
        <PulsingDot
          color={colors.red}
          size={8}
          duration={800}
          glow
          style={{ shadowOpacity: 0.6, shadowRadius: 8 }}
        />
        <Text style={s.blockedText}>{badge || `// ${appName} IS BLOCKED`}</Text>
      </View>
      <Text style={s.title}>{title || 'DAILY'}</Text>
      <Text style={s.titleAccent}>{titleAccent || 'SHORTS.'}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    height: 140,
    paddingTop: 16,
    paddingHorizontal: 28,
    justifyContent: 'center',
  },
  blockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  blockedText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.red,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.bebas,
    fontSize: 52,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 52 * 0.92,
  },
  titleAccent: {
    fontFamily: fonts.bebas,
    fontSize: 52,
    color: colors.acid,
    letterSpacing: 3,
    lineHeight: 52 * 0.92,
  },
});
