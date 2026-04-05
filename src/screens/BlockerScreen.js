import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  FlatList,
  TextInput,
  Image,
  NativeModules,
  AppState,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Button from '../components/ui/Button';
import BackButton from '../components/ui/BackButton';
import RadioGroup from '../components/ui/RadioGroup';
import { useSession } from '../context/SessionContext';

const { AppBlockerModule } = NativeModules;

// Conditionally import native picker (iOS only)
let DeviceActivitySelectionView = null;
if (Platform.OS === 'ios') {
  try {
    const mod = require('react-native-device-activity');
    DeviceActivitySelectionView = mod.DeviceActivitySelectionView;
  } catch (e) {
    // Library not available
  }
}

// ── Tab item ─────────────────────────────────────────
function TabItem({ label, selected, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper style={[s.tab, selected && s.tabActive]} onPress={onPress}>
      <Text style={[s.tabText, selected && s.tabTextActive]}>{label}</Text>
    </Wrapper>
  );
}

// ── Fallback: no auth ────────────────────────────────
function NoAuthFallback({ onGrant }) {
  return (
    <View style={s.fallback}>
      <Text style={s.fallbackIcon}>🔒</Text>
      <Text style={s.fallbackTitle}>SCREEN TIME ACCESS REQUIRED</Text>
      <Text style={s.fallbackDesc}>
        Allow Screen Time access to select which apps to block during focus sessions.
      </Text>
      <Button variant="acid-ghost" onPress={onGrant}>
        <Text>GRANT ACCESS</Text>
      </Button>
    </View>
  );
}

// ── Android: permission fallback ─────────────────────
function AndroidPermissionFallback({ authStatus, requestAuthorization, requestAndroidPermissions }) {
  // Re-check permissions when app returns from Settings
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') requestAuthorization();
    });
    return () => sub.remove();
  }, [requestAuthorization]);

  return (
    <View style={s.fallback}>
      <Text style={s.fallbackIcon}>🔒</Text>
      <Text style={s.fallbackTitle}>PERMISSIONS REQUIRED</Text>
      <Text style={s.fallbackDesc}>
        LockedIn needs two permissions to block apps during focus sessions.
      </Text>
      <View style={{ gap: 10, width: '100%', paddingHorizontal: 16, marginTop: 8 }}>
        <Button variant="acid-ghost" onPress={() => requestAndroidPermissions('usageStats')}>
          <Text>GRANT USAGE ACCESS</Text>
        </Button>
        <Button variant="acid-ghost" onPress={() => requestAndroidPermissions('overlay')}>
          <Text>GRANT OVERLAY PERMISSION</Text>
        </Button>
      </View>
    </View>
  );
}

// ── Android: app row ─────────────────────────────────
const AppRow = React.memo(function AppRow({ item, selected, onToggle }) {
  return (
    <Pressable
      style={[s.appRow, selected && s.appRowSelected]}
      onPress={() => onToggle(item.packageName)}
    >
      {item.icon ? (
        <Image
          source={{ uri: `data:image/png;base64,${item.icon}` }}
          style={s.appIcon}
        />
      ) : (
        <View style={[s.appIcon, { backgroundColor: colors.mid }]} />
      )}
      <View style={s.appInfo}>
        <Text style={[s.appName, selected && s.appNameSelected]}>{item.appName}</Text>
        <Text style={s.appPkg}>{item.packageName}</Text>
      </View>
      <View style={[s.appCheck, selected && s.appCheckSelected]}>
        {selected && <Text style={s.appCheckMark}>✓</Text>}
      </View>
    </Pressable>
  );
});

// ── Android: app picker ──────────────────────────────
function AndroidAppPicker({ blockedPackages, setBlockedPackages }) {
  const [apps, setApps] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!AppBlockerModule) return;
    AppBlockerModule.getInstalledApps()
      .then((list) => {
        const sorted = list.sort((a, b) => a.appName.localeCompare(b.appName));
        setApps(sorted);
      })
      .catch((e) => console.warn('Failed to get apps:', e))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return apps;
    const q = search.toLowerCase();
    return apps.filter(
      (a) => a.appName.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q),
    );
  }, [apps, search]);

  const selectedSet = useMemo(() => new Set(blockedPackages), [blockedPackages]);

  const toggleApp = useCallback(
    (pkg) => {
      setBlockedPackages((prev) =>
        prev.includes(pkg) ? prev.filter((p) => p !== pkg) : [...prev, pkg],
      );
    },
    [setBlockedPackages],
  );

  const renderItem = useCallback(
    ({ item }) => (
      <AppRow item={item} selected={selectedSet.has(item.packageName)} onToggle={toggleApp} />
    ),
    [selectedSet, toggleApp],
  );

  if (loading) {
    return (
      <View style={s.fallback}>
        <Text style={s.fallbackTitle}>LOADING APPS...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        style={s.searchInput}
        placeholder="Search apps..."
        placeholderTextColor={colors.muted}
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
      />
      <Text style={s.pickerHint}>
        // {blockedPackages.length} APP{blockedPackages.length !== 1 ? 'S' : ''} SELECTED
      </Text>
      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.packageName}
        getItemLayout={(_, index) => ({ length: 60, offset: 60 * index, index })}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

// ── Main screen ───────────────────────────────────────
export default function BlockerScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('APPS');
  const {
    selectionToken,
    setSelectionToken,
    authStatus,
    requestAuthorization,
    blockedPackages,
    setBlockedPackages,
    requestAndroidPermissions,
  } = useSession();

  const isAndroid = Platform.OS === 'android';
  const hasSelection = isAndroid ? blockedPackages.length > 0 : !!selectionToken;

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
          {!isAndroid && <TabItem key="WEBS" groupValue="WEBS" label="WEBS" />}
        </RadioGroup>
      </View>

      {/* Content */}
      <View style={s.listArea}>
        {activeTab === 'APPS' && isAndroid && (
          authStatus !== 'approved' ? (
            <AndroidPermissionFallback
              authStatus={authStatus}
              requestAuthorization={requestAuthorization}
              requestAndroidPermissions={requestAndroidPermissions}
            />
          ) : (
            <AndroidAppPicker
              blockedPackages={blockedPackages}
              setBlockedPackages={setBlockedPackages}
            />
          )
        )}

        {activeTab === 'APPS' && !isAndroid && (
          !DeviceActivitySelectionView ? (
            <View style={s.fallback}>
              <Text style={s.fallbackIcon}>📱</Text>
              <Text style={s.fallbackTitle}>NOT SUPPORTED</Text>
              <Text style={s.fallbackDesc}>
                App blocking requires the Screen Time API (iOS 16+).
              </Text>
            </View>
          ) : authStatus !== 'approved' ? (
            <NoAuthFallback onGrant={requestAuthorization} />
          ) : (
            <View style={s.pickerWrap}>
              <Text style={s.pickerHint}>
                // TAP APPS & CATEGORIES TO BLOCK DURING FOCUS
              </Text>
              <DeviceActivitySelectionView
                style={s.picker}
                familyActivitySelection={selectionToken}
                onSelectionChange={(selection) => {
                  setSelectionToken(selection);
                }}
              />
            </View>
          )
        )}

        {activeTab === 'WEBS' && (
          <View style={s.fallback}>
            <Text style={s.fallbackIcon}>🌐</Text>
            <Text style={s.fallbackTitle}>WEB DOMAIN BLOCKING</Text>
            <Text style={s.fallbackDesc}>
              Websites can be selected in the APPS tab — Apple's picker includes a
              "Web Domains" section where you can choose sites to block.
            </Text>
            <Text style={s.webHint}>
              // SWITCH TO APPS TAB AND SCROLL TO "WEBSITES"
            </Text>
          </View>
        )}
      </View>

      {/* Bottom bar */}
      <View style={s.blockerBottom}>
        <Text style={s.blockedCount}>
          {hasSelection ? '// SELECTION MADE ✓' : '// SELECT AT LEAST ONE TARGET'}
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

  // ── Content ──
  listArea: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
  },

  // ── Native picker ──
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

  // ── Fallbacks ──
  fallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  fallbackIcon: {
    fontSize: 36,
    marginBottom: 4,
  },
  fallbackTitle: {
    fontFamily: fonts.bebas,
    fontSize: 22,
    color: colors.white,
    letterSpacing: 2,
    textAlign: 'center',
  },
  fallbackDesc: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 1,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 8,
  },
  webHint: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.acid,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 4,
  },

  // ── Android app picker ──
  searchInput: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.white,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 8,
    letterSpacing: 1,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  appRowSelected: {
    backgroundColor: 'rgba(200, 255, 0, 0.06)',
  },
  appIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.white,
    letterSpacing: 0.5,
  },
  appNameSelected: {
    color: colors.acid,
  },
  appPkg: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  appCheck: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appCheckSelected: {
    borderColor: colors.acid,
    backgroundColor: colors.acid,
  },
  appCheckMark: {
    fontSize: 13,
    color: colors.black,
    fontWeight: '700',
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
