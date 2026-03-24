import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts } from '../theme';
import BottomNavBar from '../components/BottomNavBar';
import Button from '../components/ui/Button';
import BackButton from '../components/ui/BackButton';
import RadioGroup from '../components/ui/RadioGroup';
import { SectionLabel } from '../components/ui/Typography';
import QUOTES, { CATEGORIES } from '../data/motivationQuotes';
import { getCustomQuotes } from './CustomQuoteScreen';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Square checkbox matching BlockerScreen ──────────
function SquareCheck({ checked, onPress }) {
  return (
    <Pressable
      style={[s.check, checked && s.checkChecked]}
      onPress={onPress}
      hitSlop={8}
    >
      {checked && <Text style={s.checkMark}>✓</Text>}
    </Pressable>
  );
}

// ── Special card (RANDOMIZE / CUSTOM / SAVED) ──────
// Tap card body → direct action, tap checkbox → select (single)
function SpecialCard({ icon, label, desc, onCardPress, selected, onSelect }) {
  return (
    <Pressable
      style={[s.specialCard, selected && s.specialCardSelected]}
      onPress={onCardPress}
    >
      <Text style={s.specialIcon}>{icon}</Text>
      <Text style={[s.specialName, selected && s.specialNameSelected]}>{label}</Text>
      <Text style={[s.specialDesc, selected && s.specialDescSelected]}>{desc}</Text>
      <View style={s.specialCheckWrap}>
        <SquareCheck
          checked={selected}
          onPress={(e) => { e?.stopPropagation?.(); onSelect(); }}
        />
      </View>
    </Pressable>
  );
}

// ── Category card ───────────────────────────────────
// RadioGroup injects `selected` + `onPress` (the select handler).
// We route `onPress` to the checkbox only; card body uses `onCardPress`.
function CategoryCard({ icon, label, count, selected, onPress, onCardPress }) {
  return (
    <Pressable style={[s.catCard, selected && s.catCardSelected]} onPress={onCardPress}>
      <Text style={s.catIcon}>{icon}</Text>
      <View style={s.catInfo}>
        <Text style={s.catName}>{label}</Text>
        <Text style={[s.catMeta, selected && s.catMetaSelected]}>{count} QUOTES</Text>
      </View>
      <SquareCheck
        checked={selected}
        onPress={(e) => { e?.stopPropagation?.(); onPress?.(); }}
      />
    </Pressable>
  );
}

// ── Main screen ─────────────────────────────────────
export default function MotivationScreen({ navigation, route }) {
  const inFlow = route.params?.inFlow === true;

  // Single selection across all cards — specials + categories
  const [selectedKey, setSelectedKey] = useState(null);

  const hasSelection = selectedKey !== null;

  // When a special is selected via checkbox, it sets selectedKey directly.
  // RadioGroup also writes to selectedKey via onChange.
  // Since special keys (randomize/custom/saved) don't match any category
  // groupValue, the RadioGroup automatically deselects.

  const selectSpecial = useCallback((key) => {
    setSelectedKey((prev) => (prev === key ? null : key));
  }, []);

  // ── Card body tap handlers (navigate to BlockScreen) ──

  const openCategory = useCallback((key, label) => {
    const quotes = [...QUOTES[key]];
    navigation.navigate('Flow', {
      screen: 'BlockScreen',
      params: { quotes, categoryName: label },
    });
  }, [navigation]);

  const openRandom = useCallback(() => {
    const all = Object.values(QUOTES).flat();
    const quotes = shuffle(all).slice(0, 50);
    navigation.navigate('Flow', {
      screen: 'BlockScreen',
      params: { quotes, categoryName: 'RANDOM' },
    });
  }, [navigation]);

  const openCustom = useCallback(() => {
    navigation.navigate('CustomQuotes');
  }, [navigation]);

  const openSaved = useCallback(() => {
    const saved = getCustomQuotes();
    if (saved.length === 0) return;
    navigation.navigate('Flow', {
      screen: 'BlockScreen',
      params: { quotes: [...saved], categoryName: 'SAVED' },
    });
  }, [navigation]);

  const savedCount = getCustomQuotes().length;

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      <View style={s.gridOverlay} pointerEvents="none" />

      {/* Header */}
      <View style={[s.header, !inFlow && s.headerStandalone]}>
        {inFlow && (
          <BackButton onPress={() => navigation.goBack()} style={{ marginBottom: 12 }} />
        )}
        <Text style={s.eyebrow}>// FUEL YOUR SESSION</Text>
        <Text style={s.title}>
          MOTIV<Text style={s.titleAccent}>ATION.</Text>
        </Text>
        <Text style={s.sub}>// PICK A CATEGORY</Text>
      </View>

      {/* Scrollable content */}
      <ScrollView
        style={s.scroll}
        contentContainerStyle={{ paddingBottom: inFlow ? 120 : 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Special row — manual single-select */}
        <View style={s.specialRow}>
          <SpecialCard
            icon="🎲"
            label="RANDOMIZE"
            desc={'Mix all\ncategories'}
            onCardPress={openRandom}
            selected={selectedKey === 'randomize'}
            onSelect={() => selectSpecial('randomize')}
          />
          <SpecialCard
            icon="✏️"
            label="CUSTOM"
            desc={'Your own\nquotes'}
            onCardPress={openCustom}
            selected={selectedKey === 'custom'}
            onSelect={() => selectSpecial('custom')}
          />
          <SpecialCard
            icon="🔖"
            label="SAVED"
            desc={`${savedCount} QUOTES`}
            onCardPress={openSaved}
            selected={selectedKey === 'saved'}
            onSelect={() => selectSpecial('saved')}
          />
        </View>

        {/* Section label */}
        <SectionLabel label="CATEGORIES" />

        {/* Category list — RadioGroup for single select */}
        <RadioGroup value={selectedKey} onChange={setSelectedKey} style={s.catList}>
          {CATEGORIES.map((cat) => (
            <CategoryCard
              key={cat.key}
              groupValue={cat.key}
              icon={cat.icon}
              label={cat.label}
              count={cat.count}
              onCardPress={() => openCategory(cat.key, cat.label)}
            />
          ))}
        </RadioGroup>
      </ScrollView>

      {/* Bottom CTA — only in flow */}
      {inFlow && (
        <View style={s.bottomCta}>
          <LinearGradient
            colors={['transparent', colors.black]}
            locations={[0, 0.4]}
            style={s.bottomGradient}
            pointerEvents="none"
          />
          <View style={s.bottomCtaInner}>
            <Button
              variant="primary"
              onPress={() => navigation.navigate('Duration')}
              disabled={!hasSelection}
            >
              <Text>SAVE & PROCEED →</Text>
            </Button>
          </View>
        </View>
      )}

      {/* Bottom nav — only standalone */}
      {!inFlow && <BottomNavBar active="Motivation" />}
    </SafeAreaView>
  );
}

// ── Styles ──────────────────────────────────────────
const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.55,
    backgroundColor: 'transparent',
  },

  // ── Header ──
  header: {
    paddingTop: 2,
    paddingHorizontal: 28,
    paddingBottom: 4,
  },
  headerStandalone: {
    paddingTop: 18,
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: 'rgba(200,255,0,0.4)',
    letterSpacing: 3,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.bebas,
    fontSize: 52,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 52 * 0.9,
    marginBottom: 4,
  },
  titleAccent: {
    color: colors.acid,
  },
  sub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: 6,
  },

  // ── Scroll ──
  scroll: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 14,
  },

  // ── Square checkbox (matches BlockerScreen) ──
  check: {
    width: 22,
    height: 22,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: colors.muted2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkChecked: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  checkMark: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.black,
  },

  // ── Special cards ──
  specialRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  specialCard: {
    flex: 1,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 5,
    padding: 15,
    paddingHorizontal: 14,
  },
  specialCardSelected: {
    borderColor: colors.acid,
    backgroundColor: colors.acidBg,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
    elevation: 4,
  },
  specialIcon: {
    fontSize: 22,
    marginBottom: 7,
  },
  specialName: {
    fontFamily: fonts.bebas,
    fontSize: 18,
    color: colors.white,
    letterSpacing: 2,
    lineHeight: 18,
  },
  specialNameSelected: {
    color: colors.acid,
  },
  specialDesc: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    marginTop: 4,
    lineHeight: 11,
  },
  specialDescSelected: {
    color: 'rgba(200,255,0,0.4)',
  },
  specialCheckWrap: {
    position: 'absolute',
    top: 10,
    right: 10,
  },

  // ── Category cards ──
  catList: {
    gap: 7,
  },
  catCard: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    borderRadius: 4,
    padding: 13,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  catCardSelected: {
    borderColor: 'rgba(200,255,0,0.25)',
    borderLeftColor: colors.acid,
    backgroundColor: colors.acidBg,
  },
  catIcon: {
    fontSize: 18,
    width: 26,
    textAlign: 'center',
  },
  catInfo: {
    flex: 1,
  },
  catName: {
    fontFamily: fonts.bebas,
    fontSize: 20,
    color: colors.white,
    letterSpacing: 1,
    lineHeight: 20,
  },
  catMeta: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    marginTop: 2,
  },
  catMetaSelected: {
    color: 'rgba(200,255,0,0.4)',
  },

  // ── Bottom CTA ──
  bottomCta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  bottomGradient: {
    ...StyleSheet.absoluteFillObject,
    top: -40,
  },
  bottomCtaInner: {
    paddingHorizontal: 28,
    paddingBottom: 30,
    paddingTop: 10,
  },
});
