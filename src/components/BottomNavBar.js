import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, fonts } from '../theme';

const TABS = [
  { key: 'Focus', icon: '⚡', label: 'FOCUS', route: 'Flow', screen: 'Idle' },
  { key: 'Motivation', icon: '💬', label: 'MOTIVATION', route: 'Motivation' },
  { key: 'Stats', icon: '📊', label: 'STATS', route: 'MainTabs', screen: 'Analytics' },
];

export default function BottomNavBar({ active = 'Focus' }) {
  const navigation = useNavigation();

  const handlePress = (tab) => {
    if (tab.key === active) return;
    if (tab.screen) {
      navigation.navigate(tab.route, { screen: tab.screen });
    } else {
      navigation.navigate(tab.route);
    }
  };

  return (
    <View style={s.bottomNav}>
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Pressable key={tab.key} style={s.navItem} onPress={() => handlePress(tab)}>
            <View style={[s.navIcon, isActive && s.navIconActive]}>
              <Text style={s.navIconText}>{tab.icon}</Text>
            </View>
            <Text style={[s.navLbl, isActive && s.navLblActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 78,
    borderTopWidth: 1,
    borderTopColor: colors.darkBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 14,
    backgroundColor: colors.black,
    zIndex: 10,
    elevation: 10,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navIcon: {
    width: 26,
    height: 26,
    borderRadius: 5,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconActive: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
  },
  navIconText: {
    fontSize: 13,
  },
  navLbl: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  navLblActive: {
    color: colors.acid,
  },
});
