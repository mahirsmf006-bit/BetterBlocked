import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Button from '../components/ui/Button';
import BackButton from '../components/ui/BackButton';
import RadioGroup from '../components/ui/RadioGroup';
import CheckGroup from '../components/ui/CheckGroup';
import Accordion from '../components/ui/Accordion';

// ── Data ──────────────────────────────────────────────
const CATEGORIES = [
  {
    id: 'social',
    icon: '💬',
    name: 'SOCIAL MEDIA',
    count: '12 APPS',
    apps: [
      { icon: '📸', name: 'Instagram' },
      { icon: '🎵', name: 'TikTok' },
      { icon: '🐦', name: 'X' },
      { icon: '👻', name: 'Snapchat' },
      { icon: '📘', name: 'Facebook' },
      { icon: '🧵', name: 'Threads' },
    ],
  },
  {
    id: 'games',
    icon: '🎮',
    name: 'GAMES',
    count: '8 APPS',
    apps: [
      { icon: '🍬', name: 'Candy Crush' },
      { icon: '🎯', name: 'Chess.com' },
      { icon: '🃏', name: 'Solitaire' },
    ],
  },
  {
    id: 'ent',
    icon: '🎬',
    name: 'ENTERTAINMENT',
    count: '6 APPS',
    apps: [
      { icon: '▶️', name: 'YouTube' },
      { icon: '🎬', name: 'Netflix' },
      { icon: '📺', name: 'Twitch' },
    ],
  },
  {
    id: 'shop',
    icon: '🛒',
    name: 'SHOPPING & FOOD',
    count: '7 APPS',
    apps: [
      { icon: '📦', name: 'Amazon' },
      { icon: '🍔', name: 'Deliveroo' },
    ],
  },
];

const WEBSITES = [
  { url: 'instagram.com' },
  { url: 'tiktok.com' },
  { url: 'reddit.com' },
  { url: 'twitter.com' },
  { url: 'youtube.com' },
  { url: 'netflix.com' },
];

const KEYWORDS = [
  { word: 'reels' },
  { word: 'shorts' },
  { word: 'politics' },
  { word: 'feed' },
  { word: 'trending' },
];

// Precompute app names per category and total
const CAT_APP_NAMES = {};
const ALL_APP_NAMES = [];
CATEGORIES.forEach((cat) => {
  const names = cat.apps.map((a) => a.name);
  CAT_APP_NAMES[cat.id] = names;
  ALL_APP_NAMES.push(...names);
});

// ── Tab item ─────────────────────────────────────────
function TabItem({ label, selected, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      style={[s.tab, selected && s.tabActive]}
      onPress={onPress}
    >
      <Text style={[s.tabText, selected && s.tabTextActive]}>
        {label}
      </Text>
    </Wrapper>
  );
}

// ── App row (vertical list item) ─────────────────────
function AppRow({ icon, name, checked, onToggle }) {
  return (
    <View style={[s.appRow, checked && s.appRowChecked]}>
      <View style={[s.appRowIcon, checked && s.appRowIconChecked]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <Text style={[s.appRowName, checked && s.appRowNameChecked]}>{name}</Text>
      <Pressable
        style={[s.appRowCheck, checked && s.appRowCheckChecked]}
        onPress={onToggle}
        hitSlop={8}
      >
        {checked && <Text style={s.appRowCheckMark}>✓</Text>}
      </Pressable>
    </View>
  );
}

// ── Category (accordion) ─────────────────────────────
function Category({ cat, checked, onToggle, open, onToggleOpen, checkedApps, onChangeApps }) {
  const catAppNames = CAT_APP_NAMES[cat.id];
  const allSelected = catAppNames.every((n) => checkedApps.includes(n));

  const handleCatCheck = (e) => {
    e.stopPropagation?.();
    // Toggle all apps in this category
    if (allSelected) {
      // Deselect all apps in this category
      onChangeApps(checkedApps.filter((n) => !catAppNames.includes(n)));
    } else {
      // Select all apps in this category
      const merged = [...new Set([...checkedApps, ...catAppNames])];
      onChangeApps(merged);
    }
    // Also toggle the category itself via CheckGroup
    onToggle();
  };

  return (
    <View style={[s.category, checked && s.categoryChecked]}>
      <Accordion
        open={open}
        onToggle={onToggleOpen}
        renderHeader={({ open: isOpen }) => (
          <View style={[s.catRow, checked && s.catRowChecked]}>
            <View style={s.catHeaderPress}>
              <Text style={[s.catChevron, isOpen && s.catChevronOpen]}>▶</Text>
              <View style={[s.catIcon, checked && s.catIconChecked]}>
                <Text style={{ fontSize: 18 }}>{cat.icon}</Text>
              </View>
              <View style={s.catInfo}>
                <Text style={s.catName}>{cat.name}</Text>
                <Text style={[s.catCount, checked && s.catCountChecked]}>
                  {cat.count}
                </Text>
              </View>
            </View>
            {/* Checkbox — selects/deselects all apps in category */}
            <Pressable
              style={[s.catCheck, checked && s.catCheckChecked]}
              onPress={handleCatCheck}
              hitSlop={8}
            >
              {checked && <Text style={s.catCheckMark}>✓</Text>}
            </Pressable>
          </View>
        )}
        bodyStyle={s.appList}
      >
        <CheckGroup value={checkedApps} onChange={onChangeApps}>
          {cat.apps.map((app) => (
            <AppRow key={app.name} groupValue={app.name} icon={app.icon} name={app.name} />
          ))}
        </CheckGroup>
      </Accordion>
    </View>
  );
}

// ── Web row ───────────────────────────────────────────
function WebRow({ url, checked, onToggle }) {
  return (
    <View style={[s.webRow, checked && s.webRowBlocked]}>
      <Text style={s.webGlobe}>🌐</Text>
      <Text style={[s.webUrl, checked && s.webUrlBlocked]}>{url}</Text>
      <Pressable
        style={[s.webCheck, checked && s.webCheckBlocked]}
        onPress={onToggle}
        hitSlop={8}
      >
        {checked && <Text style={s.webCheckMark}>✓</Text>}
      </Pressable>
      <Text style={s.webDel}>✕</Text>
    </View>
  );
}

// ── Keyword chip ──────────────────────────────────────
function KwChip({ word, checked, onToggle }) {
  return (
    <View style={[s.kwChip, checked && s.kwChipBlocked]}>
      <Text style={[s.kwChipText, checked && s.kwChipTextBlocked]}>{word}</Text>
      <Pressable
        style={[s.kwChipDot, checked && s.kwChipDotBlocked]}
        onPress={onToggle}
        hitSlop={8}
      />
      <Text style={[s.kwChipDel, checked && s.kwChipDelBlocked]}>✕</Text>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────
export default function BlockerScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('APPS');
  const [nuclearMode, setNuclearMode] = useState(false);
  const [checkedCats, setCheckedCats] = useState([]);
  const [openCats, setOpenCats] = useState([]); // accordion state
  const [checkedApps, setCheckedApps] = useState([]);
  const [blockedWebs, setBlockedWebs] = useState([]);
  const [blockedKws, setBlockedKws] = useState([]);

  const toggleCatOpen = useCallback((id) => {
    setOpenCats((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  }, []);

  const toggleNuclear = useCallback(() => {
    setNuclearMode((prev) => {
      const next = !prev;
      if (next) {
        // Select all categories and all apps
        setCheckedCats(CATEGORIES.map((c) => c.id));
        setCheckedApps([...ALL_APP_NAMES]);
      } else {
        setCheckedCats([]);
        setCheckedApps([]);
      }
      return next;
    });
  }, []);

  // At least one app must be selected across any tab
  const hasSelection = checkedApps.length > 0 || blockedWebs.length > 0 || blockedKws.length > 0;

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.topbar}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={s.searchBtn}>🔍</Text>
        </View>
        <Text style={s.pageTitle}>
          CHOOSE{'\n'}YOUR{'\n'}ENEMIES
        </Text>
        <Text style={s.pageSub}>// SELECT WHAT GETS CUT OFF</Text>
        <RadioGroup value={activeTab} onChange={setActiveTab} style={s.tabs}>
          {['APPS', 'WEBS', 'KEYWORDS'].map((tab) => (
            <TabItem key={tab} groupValue={tab} label={tab} />
          ))}
        </RadioGroup>
      </View>

      {/* Nuclear banner (apps only) */}
      {activeTab === 'APPS' && (
        <View style={[s.nuclearBanner, nuclearMode && s.nuclearBannerActive]}>
          <Text style={s.nuclearIcon}>☢️</Text>
          <View style={s.nuclearText}>
            <Text style={s.nuclearTitle}>NUCLEAR MODE</Text>
            <Text style={s.nuclearSub}>
              // BLOCKS EVERYTHING EXCEPT CALLS + MAPS
            </Text>
          </View>
          <Pressable
            style={[s.nuclearToggle, nuclearMode && s.nuclearToggleActive]}
            onPress={toggleNuclear}
            hitSlop={8}
          >
            {nuclearMode && <Text style={s.nuclearCheckMark}>✓</Text>}
          </Pressable>
        </View>
      )}

      {/* Content panels */}
      <ScrollView style={s.listArea} contentContainerStyle={{ paddingBottom: 90 }} showsVerticalScrollIndicator={false}>
        {activeTab === 'APPS' && (
          <>
            <CheckGroup value={checkedCats} onChange={setCheckedCats}>
              {CATEGORIES.map((cat) => (
                <Category
                  key={cat.id}
                  groupValue={cat.id}
                  cat={cat}
                  open={openCats.includes(cat.id)}
                  onToggleOpen={() => toggleCatOpen(cat.id)}
                  checkedApps={checkedApps}
                  onChangeApps={setCheckedApps}
                />
              ))}
            </CheckGroup>
            <View style={{ height: 8 }} />
          </>
        )}

        {activeTab === 'WEBS' && (
          <>
            <View style={s.webInputRow}>
              <TextInput
                style={s.webInput}
                placeholder="ADD WEBSITE..."
                placeholderTextColor={colors.muted}
              />
              <View style={s.webAddBtn}>
                <Text style={s.webAddBtnText}>+</Text>
              </View>
            </View>
            <CheckGroup value={blockedWebs} onChange={setBlockedWebs}>
              {WEBSITES.map((w) => (
                <WebRow key={w.url} groupValue={w.url} url={w.url} />
              ))}
            </CheckGroup>
          </>
        )}

        {activeTab === 'KEYWORDS' && (
          <>
            <View style={s.webInputRow}>
              <TextInput
                style={s.webInput}
                placeholder="ADD KEYWORD..."
                placeholderTextColor={colors.muted}
              />
              <View style={s.webAddBtn}>
                <Text style={s.webAddBtnText}>+</Text>
              </View>
            </View>
            <View style={s.kwHint}>
              <Text style={s.kwHintStrong}>// HOW KEYWORDS WORK</Text>
              <Text style={s.kwHintBody}>
                Any URL containing this word gets blocked. Add "politics" to
                block nytimes.com/politics. Add "reels" to block all reels
                pages.
              </Text>
            </View>
            <CheckGroup value={blockedKws} onChange={setBlockedKws} style={s.kwChipsWrap}>
              {KEYWORDS.map((kw) => (
                <KwChip key={kw.word} groupValue={kw.word} word={kw.word} />
              ))}
            </CheckGroup>
          </>
        )}
      </ScrollView>

      {/* Bottom bar */}
      <View style={s.blockerBottom}>
        <Text style={s.blockedCount}>
          {hasSelection
            ? `// ${checkedApps.length} APPS · ${blockedWebs.length} SITES · ${blockedKws.length} KEYWORDS`
            : '// SELECT AT LEAST ONE TARGET'}
        </Text>
        <Button
          variant="primary"
          disabled={!hasSelection}
          onPress={() => navigation.navigate('Motivation', { inFlow: true })}
        >
          <Text>SAVE & PROCEED →</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}

// ── Styles ────────────────────────────────────────────
const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },

  // ── Header ──
  header: {
    paddingTop: 2,
    paddingHorizontal: 24,
  },
  topbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  searchBtn: {
    fontSize: 16,
    color: colors.muted,
  },
  pageTitle: {
    fontFamily: fonts.bebas,
    fontSize: 52,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 52 * 0.95,
    marginBottom: 4,
  },
  pageSub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: 18,
  },

  // ── Tabs ──
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.grey,
    padding: 3,
    borderRadius: 4,
    gap: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 2,
  },
  tabActive: {
    backgroundColor: colors.acid,
  },
  tabText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  tabTextActive: {
    color: colors.black,
    fontFamily: fonts.monoBold,
  },

  // ── Nuclear ──
  nuclearBanner: {
    marginTop: 12,
    marginHorizontal: 24,
    backgroundColor: colors.redDim,
    borderWidth: 1,
    borderColor: 'rgba(255,43,43,0.35)',
    borderRadius: 4,
    padding: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nuclearIcon: {
    fontSize: 20,
  },
  nuclearText: {
    flex: 1,
  },
  nuclearTitle: {
    fontFamily: fonts.bebas,
    fontSize: 18,
    color: colors.red,
    letterSpacing: 2,
    lineHeight: 18,
    marginBottom: 2,
  },
  nuclearSub: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: 'rgba(255,43,43,0.6)',
    letterSpacing: 1,
  },
  nuclearToggle: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(255,43,43,0.4)',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nuclearBannerActive: {
    backgroundColor: 'rgba(255,43,43,0.15)',
    borderColor: 'rgba(255,43,43,0.5)',
  },
  nuclearToggleActive: {
    backgroundColor: colors.red,
    borderColor: colors.red,
  },
  nuclearCheckMark: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },

  // ── List area ──
  listArea: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
  },

  // ── Category ──
  category: {
    marginBottom: 8,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChecked: {
    borderColor: 'rgba(200,255,0,0.4)',
  },
  catRow: {
    backgroundColor: colors.grey,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  catHeaderPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  catRowChecked: {
    borderLeftColor: colors.acid,
    backgroundColor: colors.acidBg,
  },
  catChevron: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    width: 12,
    textAlign: 'center',
  },
  catChevronOpen: {
    transform: [{ rotate: '90deg' }],
  },
  catIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.mid,
  },
  catIconChecked: {
    borderColor: 'rgba(200,255,0,0.2)',
    backgroundColor: colors.acidBgLight,
  },
  catInfo: {
    flex: 1,
  },
  catName: {
    fontFamily: fonts.bebas,
    fontSize: 19,
    color: colors.white,
    letterSpacing: 1.5,
    lineHeight: 19,
    marginBottom: 2,
  },
  catCount: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
  },
  catCountChecked: {
    color: 'rgba(200,255,0,0.5)',
  },
  catCheck: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: colors.muted2,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCheckChecked: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  catCheckMark: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.black,
  },

  // ── App list (vertical) ──
  appList: {
    backgroundColor: colors.acidBgDark,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  appRowChecked: {
    backgroundColor: colors.acidBg,
  },
  appRowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.mid,
  },
  appRowIconChecked: {
    borderColor: 'rgba(200,255,0,0.2)',
    backgroundColor: colors.acidBgLight,
  },
  appRowName: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.3,
  },
  appRowNameChecked: {
    color: colors.acid,
  },
  appRowCheck: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: colors.muted2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appRowCheckChecked: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  appRowCheckMark: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.black,
  },

  // ── Web rows ──
  webInputRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  webInput: {
    flex: 1,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingVertical: 11,
    paddingHorizontal: 14,
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.white,
    letterSpacing: 0.5,
  },
  webAddBtn: {
    width: 40,
    height: 40,
    backgroundColor: colors.acid,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webAddBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.black,
  },
  webRow: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.muted2,
    borderRadius: 4,
    padding: 12,
    paddingHorizontal: 14,
    marginBottom: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  webRowBlocked: {
    borderLeftColor: colors.acid,
    backgroundColor: colors.acidBg,
  },
  webGlobe: {
    fontSize: 16,
  },
  webUrl: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.white,
    letterSpacing: 0.3,
    flex: 1,
  },
  webUrlBlocked: {
    color: colors.acid,
  },
  webCheck: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: colors.muted2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webCheckBlocked: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  webCheckMark: {
    fontSize: 11,
    color: colors.black,
  },
  webDel: {
    fontSize: 12,
    color: colors.muted2,
    padding: 4,
  },

  // ── Keywords ──
  kwHint: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.acid,
    borderRadius: 4,
    padding: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  kwHintStrong: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.acid,
    letterSpacing: 2,
    marginBottom: 3,
  },
  kwHintBody: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
    lineHeight: 13,
  },
  kwChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 14,
  },
  kwChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 3,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 5,
    marginBottom: 7,
  },
  kwChipBlocked: {
    backgroundColor: colors.acidDim,
    borderColor: 'rgba(200,255,0,0.3)',
  },
  kwChipText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 0.5,
  },
  kwChipTextBlocked: {
    color: colors.acid,
  },
  kwChipDot: {
    width: 5,
    height: 5,
    borderRadius: 1,
    borderWidth: 1,
    borderColor: colors.muted2,
  },
  kwChipDotBlocked: {
    backgroundColor: colors.acid,
    borderColor: colors.acid,
  },
  kwChipDel: {
    fontSize: 10,
    color: colors.muted2,
    marginLeft: 2,
  },
  kwChipDelBlocked: {
    color: 'rgba(200,255,0,0.4)',
  },

  // ── Bottom bar ──
  blockerBottom: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  blockedCount: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 2,
    textAlign: 'center',
    color: colors.muted,
    marginBottom: 10,
  },
});
