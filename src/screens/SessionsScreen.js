import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import BottomNavBar from '../components/BottomNavBar';
import BackButton from '../components/ui/BackButton';

// ── Data ─────────────────────────────────────────────
const DAY_FULL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const INITIAL_SESSIONS = [
  { id: 1, name: 'MORNING GRIND', status: 'active', start: '7:00 AM', end: '9:00 AM', dur: '2H', days: [1, 2, 3, 4, 5], repeat: 'WEEKLY', nextIn: 'TODAY 7:00 AM' },
  { id: 2, name: 'DEEP WORK BLOCK', status: 'active', start: '2:00 PM', end: '5:00 PM', dur: '3H', days: [1, 2, 3, 4, 5], repeat: 'WEEKLY', nextIn: 'TODAY 2:00 PM' },
  { id: 3, name: 'NO SCROLL SUNDAY', status: 'active', start: '9:00 AM', end: '9:00 PM', dur: '12H', days: [0], repeat: 'WEEKLY', nextIn: 'SUN 9:00 AM' },
  { id: 4, name: 'NIGHT WIND DOWN', status: 'paused', start: '9:30 PM', end: '11:00 PM', dur: '1H 30M', days: [0, 1, 2, 3, 4, 5, 6], repeat: 'DAILY', nextIn: 'PAUSED' },
];

// ── Components ───────────────────────────────────────

function NextHero({ session }) {
  return (
    <View style={s.nextHero}>
      <View style={s.nextGlow} />
      <View style={s.nextBadgeRow}>
        <View style={s.nextDot} />
        <Text style={s.nextBadge}>// NEXT SESSION</Text>
      </View>
      <Text style={s.nextTime}>
        IN <Text style={s.nextTimeAccent}>{session.nextIn}</Text>
      </Text>
      <View style={s.nextMeta}>
        <Text style={s.nextTag}>⏱ {session.dur}</Text>
        <Text style={s.nextTag}>📅 {session.name}</Text>
      </View>
    </View>
  );
}

function SessionCard({ session, onToggle, onDelete }) {
  const isActive = session.status === 'active';
  const isPaused = session.status === 'paused';
  const icon = isActive ? '▶' : isPaused ? '⏸' : '○';
  const statusColor = isActive ? colors.acid : isPaused ? colors.orange : colors.muted2;

  return (
    <View
      style={[
        s.sessionCard,
        isActive && s.sessionCardActive,
        isPaused && s.sessionCardPaused,
        !isActive && !isPaused && s.sessionCardInactive,
      ]}
    >
      <View style={s.sessionMain}>
        <View style={[s.sessionStatusBar, { backgroundColor: statusColor }]} />
        <View style={s.sessionInfo}>
          <Text style={s.sessionName}>{session.name}</Text>
          <Text style={[s.sessionTime, { color: statusColor === colors.muted2 ? colors.muted : statusColor }]}>
            {session.start} — {session.end}
          </Text>
          <View style={s.sessionTags}>
            <Text style={[s.sessionTag, isActive && s.sessionTagActive]}>{session.dur}</Text>
            <Text style={[s.sessionTag, isActive && s.sessionTagActive]}>{session.repeat}</Text>
            <Text style={[s.sessionTag, isActive && s.sessionTagActive]}>
              {session.days.map((i) => DAY_FULL[i].slice(0, 3)).join(' · ')}
            </Text>
          </View>
        </View>
        <View style={s.sessionRight}>
          <Text style={s.sessionRepeat}>
            {isPaused ? '⏸ PAUSED' : session.nextIn}
          </Text>
          <View style={s.sessionActions}>
            <Pressable
              style={[s.sessionToggle, s.sessionDeleteBtn]}
              onPress={() => onDelete(session.id)}
            >
              <Text style={s.sessionDeleteIcon}>🗑</Text>
            </Pressable>
            <Pressable
              style={[
                s.sessionToggle,
                isActive && s.sessionToggleActive,
                isPaused && s.sessionTogglePaused,
              ]}
              onPress={() => onToggle(session.id)}
            >
              <Text style={s.sessionToggleIcon}>{icon}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

// ── Main screen ──────────────────────────────────────
export default function SessionsScreen({ navigation }) {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);

  const toggleSession = (id) => {
    setSessions((prev) =>
      prev.map((sess) =>
        sess.id === id
          ? { ...sess, status: sess.status === 'active' ? 'paused' : 'active' }
          : sess,
      ),
    );
  };

  const deleteSession = (id) => {
    setSessions((prev) => prev.filter((sess) => sess.id !== id));
  };

  const nextSession = sessions.find((sess) => sess.status === 'active');

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {/* Top wash */}
      <View style={s.topWash} pointerEvents="none" />
      {/* Grid overlay */}
      <View style={s.gridOverlay} pointerEvents="none" />

      {/* Header */}
      <View style={s.header}>
        <BackButton onPress={() => navigation.goBack()} style={{ marginBottom: 12 }} />
        <View>
          <Text style={s.title}>
            SCHEDU<Text style={s.titleAccent}>LED.</Text>
          </Text>
          <Text style={s.sub}>// YOUR UPCOMING LOCK-INS</Text>
        </View>
      </View>

      {/* Body */}
      <ScrollView style={s.body} contentContainerStyle={{ paddingBottom: 90 }} showsVerticalScrollIndicator={false}>
        {/* Next up */}
        {nextSession && (
          <>
            <View style={s.sectionLabelRow}>
              <Text style={s.sectionLabel}>NEXT UP</Text>
            </View>
            <NextHero session={nextSession} />
          </>
        )}

        {/* All sessions */}
        <View style={s.sectionLabelRow}>
          <Text style={s.sectionLabel}>ALL SESSIONS</Text>
          <Text style={s.sectionCount}>{sessions.length}</Text>
        </View>
        {sessions.map((sess) => (
          <SessionCard
            key={sess.id}
            session={sess}
            onToggle={toggleSession}
            onDelete={deleteSession}
          />
        ))}
        <View style={{ height: 20 }} />
      </ScrollView>

      <BottomNavBar active="Focus" />
    </SafeAreaView>
  );
}

// ── Styles ───────────────────────────────────────────
const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  topWash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
    backgroundColor: colors.acidWash,
    opacity: 0.5,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.45,
    backgroundColor: 'transparent',
  },

  // ── Header ──
  header: {
    position: 'relative',
    zIndex: 2,
    paddingTop: 12,
    paddingHorizontal: 28,
  },
  title: {
    fontFamily: fonts.bebas,
    fontSize: 44,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 44 * 0.95,
  },
  titleAccent: {
    color: colors.acid,
  },
  sub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    marginTop: 4,
    marginBottom: 12,
  },

  // ── Body ──
  body: {
    flex: 1,
    paddingHorizontal: 28,
    zIndex: 2,
  },

  // ── Section label ──
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
    marginTop: 4,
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
    fontSize: 8,
    color: 'rgba(200,255,0,0.4)',
  },

  // ── Next hero ──
  nextHero: {
    backgroundColor: colors.acidBgDark,
    borderWidth: 1,
    borderColor: 'rgba(200,255,0,0.2)',
    borderLeftWidth: 3,
    borderLeftColor: colors.acid,
    borderRadius: 4,
    padding: 16,
    paddingHorizontal: 18,
    marginBottom: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  nextGlow: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(200,255,0,0.08)',
  },
  nextBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  nextDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 2,
  },
  nextBadge: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.acid,
    letterSpacing: 2,
  },
  nextTime: {
    fontFamily: fonts.bebas,
    fontSize: 38,
    color: colors.white,
    letterSpacing: 2,
    lineHeight: 38,
  },
  nextTimeAccent: {
    color: colors.acid,
  },
  nextMeta: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  nextTag: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: 'rgba(200,255,0,0.5)',
    letterSpacing: 1,
  },

  // ── Session card ──
  sessionCard: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  sessionCardActive: {
    borderColor: 'rgba(200,255,0,0.25)',
    backgroundColor: colors.acidBgDark,
  },
  sessionCardPaused: {
    borderColor: colors.orangeBorder,
    backgroundColor: colors.orangeBg,
  },
  sessionCardInactive: {
    opacity: 0.6,
  },
  sessionMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    paddingHorizontal: 16,
  },
  sessionStatusBar: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionName: {
    fontFamily: fonts.bebas,
    fontSize: 17,
    color: colors.white,
    letterSpacing: 1,
    lineHeight: 17,
    marginBottom: 4,
  },
  sessionTime: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1,
  },
  sessionTags: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 5,
    flexWrap: 'wrap',
  },
  sessionTag: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    backgroundColor: colors.darkCard,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 2,
  },
  sessionTagActive: {
    backgroundColor: 'rgba(200,255,0,0.06)',
    color: 'rgba(200,255,0,0.4)',
  },
  sessionRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  sessionRepeat: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted2,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sessionActions: {
    flexDirection: 'row',
    gap: 6,
  },
  sessionToggle: {
    width: 28,
    height: 28,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.darkCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sessionToggleActive: {
    backgroundColor: 'rgba(200,255,0,0.1)',
    borderColor: 'rgba(200,255,0,0.2)',
  },
  sessionTogglePaused: {
    backgroundColor: 'rgba(255,149,0,0.1)',
    borderColor: 'rgba(255,149,0,0.2)',
  },
  sessionToggleIcon: {
    fontSize: 13,
  },
  sessionDeleteBtn: {
    backgroundColor: colors.redBg,
    borderColor: colors.redBorder,
  },
  sessionDeleteIcon: {
    fontSize: 13,
  },
});
