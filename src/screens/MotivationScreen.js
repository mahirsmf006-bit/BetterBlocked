import React, { useCallback } from 'react';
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
import { SectionLabel } from '../components/ui/Typography';
import QUOTES, { CATEGORIES } from '../data/motivationQuotes';
import { useSession } from '../context/SessionContext';

// ── Special card (CUSTOM only) ───────────────────────
function SpecialCard({ icon, label, desc, onPress }) {
  return (
    <Pressable style={s.specialCard} onPress={onPress}>
      <Text style={s.specialIcon}>{icon}</Text>
      <Text style={s.specialName}>{label}</Text>
      <Text style={s.specialDesc}>{desc}</Text>
    </Pressable>
  );
}

// ── Category card ───────────────────────────────────
function CategoryCard({ icon, label, count, onPress }) {
  return (
    <Pressable style={s.catCard} onPress={onPress}>
      <Text style={s.catIcon}>{icon}</Text>
      <View style={s.catInfo}>
        <Text style={s.catName}>{label}</Text>
        <Text style={s.catMeta}>{count} QUOTES</Text>
      </View>
    </Pressable>
  );
}

// ── Main screen ─────────────────────────────────────
export default function MotivationScreen({ navigation, route }) {
  const inFlow = route.params?.inFlow === true;
  const { setMotivationQuote } = useSession();

  const openCategory = useCallback((key, label) => {
    const quotes = [...QUOTES[key]];
    navigation.navigate('Flow', {
      screen: 'BlockScreen',
      params: { quotes, categoryName: label },
    });
  }, [navigation]);

  const openCustom = useCallback(() => {
    navigation.navigate('CustomQuotes');
  }, [navigation]);

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      <View style={s.gridOverlay} pointerEvents="none" />

      {/* Header */}
      <View style={[s.header, !inFlow && s.headerStandalone]}>
        {inFlow && (
          <BackButton onPress={() => navigation.goBack()} style={{ marginBottom: 12 }} />
        )}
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
        {/* Custom card */}
        <View style={s.specialRow}>
          <SpecialCard
            icon="✏️"
            label="CUSTOM"
            desc={'Your own\nquotes'}
            onPress={openCustom}
          />
        </View>

        {/* Section label */}
        <SectionLabel label="CATEGORIES" />

        {/* Category list */}
        <View style={s.catList}>
          {CATEGORIES.map((cat) => (
            <CategoryCard
              key={cat.key}
              icon={cat.icon}
              label={cat.label}
              count={cat.count}
              onPress={() => openCategory(cat.key, cat.label)}
            />
          ))}
        </View>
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
              onPress={() => {
                // Pick a random quote from all categories for the shield overlay
                const allQuotes = Object.values(QUOTES).flat();
                const pick = allQuotes.length > 0
                  ? allQuotes[Math.floor(Math.random() * allQuotes.length)]
                  : null;
                const randomQuote = pick ? `${pick.text} — ${pick.author}` : 'Stay focused. You got this.';
                setMotivationQuote(randomQuote);
                navigation.navigate('Duration');
              }}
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

  // ── Special card ──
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
  specialDesc: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    marginTop: 4,
    lineHeight: 11,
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
