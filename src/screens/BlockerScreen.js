import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Button from '../components/ui/Button';
import BackButton from '../components/ui/BackButton';
import RadioGroup from '../components/ui/RadioGroup';
import { useSession } from '../context/SessionContext';

// Conditionally import the native picker (iOS only)
let DeviceActivitySelectionView = null;
let requestAuthorization = null;
if (Platform.OS === 'ios') {
  try {
    const mod = require('react-native-device-activity');
    DeviceActivitySelectionView = mod.DeviceActivitySelectionView;
    requestAuthorization = mod.requestAuthorization;
  } catch (e) {
    // Library not available — will show fallback UI
  }
}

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

// ── No-auth fallback ─────────────────────────────────
function NoAuthFallback({ onGrant }) {
  return (
    <View style={s.noAuth}>
      <Text style={s.noAuthIcon}>🔒</Text>
      <Text style={s.noAuthTitle}>SCREEN TIME ACCESS REQUIRED</Text>
      <Text style={s.noAuthDesc}>
        Allow Screen Time access to select which apps to block during focus sessions.
      </Text>
      <Button variant="acid-ghost" onPress={onGrant}>
        <Text>GRANT ACCESS</Text>
      </Button>
    </View>
  );
}

// ── Platform fallback (Android / no library) ─────────
function PlatformFallback() {
  return (
    <View style={s.noAuth}>
      <Text style={s.noAuthIcon}>📱</Text>
      <Text style={s.noAuthTitle}>iOS ONLY</Text>
      <Text style={s.noAuthDesc}>
        App blocking uses Apple's Screen Time API and is only available on iOS 16+.
      </Text>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────
export default function BlockerScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('APPS');
  const {
    familyActivitySelection,
    setFamilyActivitySelection,
    isAuthorized,
    setAuthorized,
  } = useSession();

  const handleGrantAccess = useCallback(async () => {
    if (requestAuthorization) {
      try {
        await requestAuthorization();
        setAuthorized(true);
      } catch (err) {
        console.warn('Screen Time authorization denied:', err);
      }
    }
  }, [setAuthorized]);

  const hasSelection = familyActivitySelection !== null;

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
          <TabItem key="APPS" groupValue="APPS" label="APPS" />
          <TabItem key="WEBS" groupValue="WEBS" label="WEBS" />
        </RadioGroup>
      </View>

      {/* Content panels */}
      <View style={s.listArea}>
        {activeTab === 'APPS' && (
          Platform.OS !== 'ios' || !DeviceActivitySelectionView ? (
            <PlatformFallback />
          ) : !isAuthorized ? (
            <NoAuthFallback onGrant={handleGrantAccess} />
          ) : (
            <View style={s.pickerWrap}>
              <Text style={s.pickerHint}>
                // TAP APPS & CATEGORIES TO BLOCK DURING FOCUS
              </Text>
              <DeviceActivitySelectionView
                style={s.picker}
                familyActivitySelection={familyActivitySelection}
                onSelectionChange={(event) => {
                  setFamilyActivitySelection(
                    event.nativeEvent.familyActivitySelection,
                  );
                }}
              />
            </View>
          )
        )}

        {activeTab === 'WEBS' && (
          <View style={s.webInfo}>
            <Text style={s.webInfoIcon}>🌐</Text>
            <Text style={s.webInfoTitle}>WEB DOMAIN BLOCKING</Text>
            <Text style={s.webInfoDesc}>
              Websites can be selected in the APPS tab — Apple's picker includes
              a "Web Domains" section where you can choose sites to block.
            </Text>
            <Text style={s.webInfoHint}>
              // SWITCH TO THE APPS TAB AND SCROLL DOWN TO "WEBSITES"
            </Text>
          </View>
        )}
      </View>

      {/* Bottom bar */}
      <View style={s.blockerBottom}>
        <Text style={s.blockedCount}>
          {hasSelection
            ? '// SELECTION MADE ✓'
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

  // ── List / picker area ──
  listArea: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
  },

  // ── Apple picker ──
  pickerWrap: {
    flex: 1,
  },
  pickerHint: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: 10,
  },
  picker: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },

  // ── No auth ──
  noAuth: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  noAuthIcon: {
    fontSize: 36,
    marginBottom: 4,
  },
  noAuthTitle: {
    fontFamily: fonts.bebas,
    fontSize: 22,
    color: colors.white,
    letterSpacing: 2,
    textAlign: 'center',
  },
  noAuthDesc: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 8,
  },

  // ── Web info ──
  webInfo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  webInfoIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  webInfoTitle: {
    fontFamily: fonts.bebas,
    fontSize: 22,
    color: colors.white,
    letterSpacing: 2,
  },
  webInfoDesc: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 16,
  },
  webInfoHint: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.acid,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 4,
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
