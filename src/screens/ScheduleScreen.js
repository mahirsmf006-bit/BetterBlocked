import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Button from '../components/ui/Button';
import BackButton from '../components/ui/BackButton';
import { DayButton } from '../components/ui/Chips';
import RadioGroup from '../components/ui/RadioGroup';
import CheckGroup from '../components/ui/CheckGroup';
import TimePickerSheet from '../components/ui/TimePickerSheet';
import { useSession } from '../context/SessionContext';

// ── Data ─────────────────────────────────────────────
const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const REPEAT_OPTIONS = [
  { key: 'weekly', name: 'WEEKLY', desc: 'SAME DAYS EVERY WEEK' },
  { key: 'daily', name: 'DAILY', desc: 'EVERY DAY' },
  { key: 'once', name: 'ONCE', desc: 'ONE-TIME ONLY' },
];

// ── Repeat option ────────────────────────────────────
function RepeatOption({ name, desc, selected, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper
      style={[s.repeatOpt, selected && s.repeatOptActive]}
      onPress={onPress}
    >
      <View style={[s.repeatDot, selected && s.repeatDotActive]}>
        {selected && <View style={s.repeatDotInner} />}
      </View>
      <Text style={s.repeatName}>{name}</Text>
      <Text style={s.repeatDesc}>{desc}</Text>
    </Wrapper>
  );
}

// ── Main screen ──────────────────────────────────────
// ── Duration calc ────────────────────────────────────
function calcDur(slot) {
  let startMin = (slot.start.h % 12) * 60 + slot.start.m + (slot.start.p === 'PM' ? 720 : 0);
  let endMin = (slot.end.h % 12) * 60 + slot.end.m + (slot.end.p === 'PM' ? 720 : 0);
  if (endMin <= startMin) endMin += 1440;
  const diff = endMin - startMin;
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs > 0 && mins > 0) return `${hrs} HR ${mins} MIN`;
  if (hrs > 0) return `${hrs} HRS`;
  return `${mins} MIN`;
}

const DEFAULT_SLOT = { start: { h: 8, m: 0, p: 'AM' }, end: { h: 5, m: 0, p: 'PM' } };

export default function ScheduleScreen({ navigation }) {
  const { familyActivitySelection } = useSession();
  const [allDay, setAllDay] = useState(false);
  const [activeDays, setActiveDays] = useState([2, 3]); // Tue, Wed
  const [repeat, setRepeat] = useState('weekly');
  const [slots, setSlots] = useState([{ ...DEFAULT_SLOT }]);

  // Picker state
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState({ slotIdx: 0, which: 'start' });

  const openPicker = useCallback((slotIdx, which) => {
    setPickerTarget({ slotIdx, which });
    setPickerVisible(true);
  }, []);

  const confirmPicker = useCallback((val) => {
    setSlots((prev) => {
      const next = [...prev];
      next[pickerTarget.slotIdx] = {
        ...next[pickerTarget.slotIdx],
        [pickerTarget.which]: val,
      };
      return next;
    });
    setPickerVisible(false);
  }, [pickerTarget]);

  const addSlot = useCallback(() => {
    setSlots((prev) => [...prev, { start: { h: 9, m: 0, p: 'AM' }, end: { h: 6, m: 0, p: 'PM' } }]);
  }, []);

  const removeSlot = useCallback((idx) => {
    setSlots((prev) => prev.filter((_, i) => i !== idx));
  }, []);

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
          <Text style={s.pageTitle}>
            SCHED<Text style={s.pageTitleAccent}>ULE.</Text>
          </Text>
          <Text style={s.pageSub}>// SET YOUR BLOCK WINDOW</Text>
        </View>
      </View>

      {/* Body */}
      <ScrollView style={s.body} contentContainerStyle={{ paddingBottom: 90 }} showsVerticalScrollIndicator={false}>

        {/* ACTIVE TIMES */}
        <Text style={s.secLabel}>ACTIVE TIMES</Text>
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Text style={s.cardTitle}>TIMES</Text>
            <View style={s.toggleWrap}>
              <Text style={s.toggleLabel}>ALL DAY</Text>
              <Pressable
                style={[s.toggle, allDay && s.toggleActive]}
                onPress={() => setAllDay(!allDay)}
              >
                <View style={[s.toggleKnob, allDay && s.toggleKnobActive]} />
              </Pressable>
            </View>
          </View>

          <View style={[s.timeRows, allDay && s.timeRowsDisabled]}>
            {slots.map((slot, i) => (
              <View key={i}>
                <View style={s.timeRow}>
                  <Pressable style={s.timeBtn} onPress={() => openPicker(i, 'start')} disabled={allDay}>
                    <Text style={s.timeVal}>{slot.start.h}:{String(slot.start.m).padStart(2, '0')}</Text>
                    <Text style={s.timePeriod}>{slot.start.p}</Text>
                  </Pressable>
                  <Text style={s.timeSep}>—</Text>
                  <Pressable style={s.timeBtn} onPress={() => openPicker(i, 'end')} disabled={allDay}>
                    <Text style={s.timeVal}>{slot.end.h}:{String(slot.end.m).padStart(2, '0')}</Text>
                    <Text style={s.timePeriod}>{slot.end.p}</Text>
                  </Pressable>
                  {slots.length > 1 && (
                    <Pressable onPress={() => removeSlot(i)} style={s.removeSlot} hitSlop={8}>
                      <Text style={s.removeSlotText}>✕</Text>
                    </Pressable>
                  )}
                </View>
                <Text style={s.durationBadge}>{calcDur(slot)}</Text>
              </View>
            ))}
          </View>

          <Pressable style={s.addTimeBtn} onPress={addSlot}>
            <Text style={s.addTimeBtnText}>
              <Text style={s.addTimePlus}>+</Text> ADD TIME SLOT
            </Text>
          </Pressable>
        </View>

        {/* ACTIVE DAYS */}
        <Text style={[s.secLabel, { marginTop: 6 }]}>ACTIVE DAYS</Text>
        <View style={s.card}>
          <View style={s.cardHeader}>
            <Text style={s.cardTitle}>DAYS</Text>
            <Text style={s.daysShortLabel}>
              {activeDays.length
                ? 'EVERY ' + [...activeDays].sort((a, b) => a - b).map((i) => DAY_NAMES[i].toUpperCase().slice(0, 2)).join(', ')
                : 'NONE'}
            </Text>
          </View>
          <CheckGroup
            value={activeDays}
            onChange={setActiveDays}
            checkedProp="active"
            toggleProp="onPress"
            style={s.daysRow}
          >
            {DAY_LABELS.map((label, i) => (
              <DayButton key={i} groupValue={i} label={label} />
            ))}
          </CheckGroup>
          <Text style={s.daysSummary}>
            {activeDays.length ? 'Every ' : 'No days selected'}
            {activeDays.length > 0 && (
              <Text style={s.daysSummaryAccent}>
                {[...activeDays].sort((a, b) => a - b).map((i) => DAY_NAMES[i]).join(', ')}
              </Text>
            )}
          </Text>
        </View>

        {/* REPEAT */}
        <Text style={[s.secLabel, { marginTop: 6 }]}>REPEAT</Text>
        <View style={s.card}>
          <RadioGroup value={repeat} onChange={setRepeat} style={s.repeatOptions}>
            {REPEAT_OPTIONS.map((opt) => (
              <RepeatOption key={opt.key} groupValue={opt.key} name={opt.name} desc={opt.desc} />
            ))}
          </RadioGroup>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Save bar */}
      <View style={s.saveBar}>
        <Button variant="primary" onPress={() => {
          if (Platform.OS === 'ios' && familyActivitySelection) {
            import('react-native-device-activity')
              .then(({ startMonitoring }) => {
                slots.forEach((slot, i) => {
                  const startHour = (slot.start.h % 12) + (slot.start.p === 'PM' ? 12 : 0);
                  const endHour = (slot.end.h % 12) + (slot.end.p === 'PM' ? 12 : 0);
                  const activityName = `lockedin-schedule-${i}-${Date.now()}`;

                  startMonitoring(
                    activityName,
                    {
                      intervalStart: { hour: startHour, minute: slot.start.m, second: 0 },
                      intervalEnd: { hour: endHour, minute: slot.end.m, second: 0 },
                      repeats: repeat !== 'once',
                    },
                    [
                      {
                        eventName: `${activityName}-block`,
                        familyActivitySelection,
                        threshold: { minute: 0 },
                      },
                    ],
                  );
                });
              })
              .catch((err) => console.warn('Failed to start scheduled monitoring:', err));
          } else if (Platform.OS === 'ios' && !familyActivitySelection) {
            Alert.alert('No apps selected', 'Go to Block screen first to select which apps to block.');
            return;
          }
          navigation.goBack();
        }}>
          <Text>SAVE SCHEDULE →</Text>
        </Button>
      </View>

      {/* Time picker bottom sheet */}
      <TimePickerSheet
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onConfirm={confirmPicker}
        value={slots[pickerTarget.slotIdx]?.[pickerTarget.which] ?? { h: 8, m: 0, p: 'AM' }}
        which={pickerTarget.which}
        slotIndex={pickerTarget.slotIdx}
        otherEnd={slots[pickerTarget.slotIdx]?.[pickerTarget.which === 'start' ? 'end' : 'start']}
      />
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
    height: 200,
    backgroundColor: '#0f1a00',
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
  pageTitle: {
    fontFamily: fonts.bebas,
    fontSize: 48,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 48 * 0.95,
    marginBottom: 4,
  },
  pageTitleAccent: {
    color: colors.acid,
  },
  pageSub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: 16,
  },

  // ── Body ──
  body: {
    flex: 1,
    paddingHorizontal: 28,
    zIndex: 2,
  },

  // ── Section label ──
  secLabel: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 8,
  },

  // ── Card ──
  card: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    paddingBottom: 0,
  },
  cardTitle: {
    fontFamily: fonts.bebas,
    fontSize: 18,
    color: colors.white,
    letterSpacing: 2,
  },

  // ── Toggle ──
  toggleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleLabel: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
  },
  toggle: {
    width: 38,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#252525',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: colors.acid,
  },
  toggleKnob: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#555',
  },
  toggleKnobActive: {
    backgroundColor: colors.black,
    alignSelf: 'flex-end',
  },

  // ── Time rows ──
  timeRows: {
    padding: 12,
    paddingHorizontal: 16,
    gap: 10,
  },
  timeRowsDisabled: {
    opacity: 0.35,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#151515',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  timeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  timeVal: {
    fontFamily: fonts.bebas,
    fontSize: 26,
    color: colors.white,
    letterSpacing: 2,
    lineHeight: 26,
  },
  timePeriod: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1,
    marginLeft: 4,
    alignSelf: 'flex-end',
    marginBottom: 2,
  },
  timeSep: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.muted2,
  },
  durationBadge: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: 'rgba(200,255,0,0.5)',
    letterSpacing: 1,
    textAlign: 'center',
    paddingVertical: 4,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  removeSlot: {
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  removeSlotText: {
    fontSize: 16,
    color: colors.muted,
  },
  addTimeBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  addTimeBtnText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: 'rgba(200,255,0,0.5)',
    letterSpacing: 2,
  },
  addTimePlus: {
    fontSize: 16,
    lineHeight: 16,
  },

  // ── Days ──
  daysShortLabel: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: 'rgba(200,255,0,0.4)',
    letterSpacing: 1,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 6,
    padding: 14,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  daysSummary: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
    textAlign: 'right',
    paddingHorizontal: 16,
    paddingBottom: 12,
    minHeight: 18,
  },
  daysSummaryAccent: {
    color: 'rgba(200,255,0,0.5)',
  },

  // ── Repeat ──
  repeatOptions: {
    padding: 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 8,
  },
  repeatOpt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    paddingHorizontal: 12,
    backgroundColor: '#151515',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 4,
  },
  repeatOptActive: {
    borderColor: colors.acid,
    backgroundColor: '#1a2200',
  },
  repeatDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatDotActive: {
    borderColor: colors.acid,
    backgroundColor: colors.acid,
  },
  repeatDotInner: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.black,
  },
  repeatName: {
    fontFamily: fonts.bebas,
    fontSize: 15,
    color: colors.white,
    letterSpacing: 1,
  },
  repeatDesc: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 0.5,
    marginLeft: 'auto',
  },

  // ── Save bar ──
  saveBar: {
    position: 'relative',
    zIndex: 2,
    paddingHorizontal: 28,
    paddingVertical: 14,
    paddingBottom: 28,
    backgroundColor: colors.black,
    borderTopWidth: 1,
    borderTopColor: '#181818',
  },
});
