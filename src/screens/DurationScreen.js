import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Button from '../components/ui/Button';
import BackButton from '../components/ui/BackButton';
import { SectionLabel } from '../components/ui/Typography';
import RadioGroup from '../components/ui/RadioGroup';
import Slider from '../components/ui/Slider';
import { useSession } from '../context/SessionContext';

// ── Data ──────────────────────────────────────────────
const PRESETS = [
  { id: '15min', val: '15', unit: 'MIN', tag: 'WARMUP' },
  { id: '25min', val: '25', unit: 'MIN', tag: 'POMODORO' },
  { id: '45min', val: '45', unit: 'MIN', tag: 'DEEP WORK' },
  { id: '1hr', val: '1', unit: 'HR', tag: 'GRIND' },
  { id: '1.5hr', val: '1.5', unit: 'HR', tag: 'BEAST' },
  { id: '2hr', val: '2', unit: 'HR', tag: 'WAR MODE' },
];

const SESSION_TYPES = [
  {
    id: 'timed',
    icon: '⏱️',
    name: 'TIMED SESSION',
    desc: 'Block ends when timer hits zero. Hard mode: no early exit.',
  },
  {
    id: 'open',
    icon: '∞',
    name: 'OPEN SESSION',
    desc: 'Runs until you manually end it. Soft mode only.',
  },
  {
    id: 'scheduled',
    icon: '🔁',
    name: 'SCHEDULED BLOCK',
    desc: 'Recurring — set a daily time slot. Runs automatically.',
  },
];

// ── Preset card ───────────────────────────────────────
function Preset({ val, unit, tag, selected, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper style={[s.preset, selected && s.presetSelected]} onPress={onPress}>
      {selected && <View style={s.presetOverlay} />}
      <Text style={[s.presetVal, selected && s.presetValSelected]}>{val}</Text>
      <Text style={s.presetUnit}>{unit}</Text>
      <Text style={[s.presetTag, selected && s.presetTagSelected]}>{tag}</Text>
    </Wrapper>
  );
}

// ── Type card ─────────────────────────────────────────
function TypeCard({ icon, name, desc, selected, onPress }) {
  const Wrapper = onPress ? Pressable : View;
  return (
    <Wrapper style={[s.typeCard, selected && s.typeCardSelected]} onPress={onPress}>
      <View style={[s.typeIcon, selected && s.typeIconSelected]}>
        <Text style={{ fontSize: 16 }}>{icon}</Text>
      </View>
      <View style={s.typeInfo}>
        <Text style={s.typeName}>{name}</Text>
        <Text style={s.typeDesc}>{desc}</Text>
      </View>
      <View style={[s.typeRadio, selected && s.typeRadioSelected]}>
        {selected && <View style={s.typeRadioDot} />}
      </View>
    </Wrapper>
  );
}

// ── Main screen ───────────────────────────────────────
// Map preset id → { hrs, mins }
const PRESET_MAP = {
  '15min': { hrs: 0, mins: 15 },
  '25min': { hrs: 0, mins: 25 },
  '45min': { hrs: 0, mins: 45 },
  '1hr': { hrs: 1, mins: 0 },
  '1.5hr': { hrs: 1, mins: 30 },
  '2hr': { hrs: 2, mins: 0 },
};

export default function DurationScreen({ navigation }) {
  const { setDurationSeconds, setSessionType } = useSession();
  const [selectedPreset, setSelectedPreset] = useState('45min');
  const [selectedType, setSelectedType] = useState('timed');
  const [hrs, setHrs] = useState(0);
  const [mins, setMins] = useState(45);

  const handlePreset = useCallback((id) => {
    setSelectedPreset(id);
    const pm = PRESET_MAP[id];
    if (pm) { setHrs(pm.hrs); setMins(pm.mins); }
  }, []);

  const handleHrs = useCallback((v) => { setHrs(v); setSelectedPreset(null); }, []);
  const handleMins = useCallback((v) => { setMins(v); setSelectedPreset(null); }, []);

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.topbar}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={s.stepBadge}>
            <Text style={s.stepBadgeText}>
              STEP <Text style={s.stepBadgeAccent}>2</Text> / 2
            </Text>
          </View>
        </View>
        <Text style={s.durTitle}>
          SET YOUR{'\n'}<Text style={s.durTitleAccent}>TIME.</Text>
        </Text>
        <Text style={s.durSub}>// HOW LONG ARE YOU LOCKED IN?</Text>

        {/* Progress track */}
        <View style={s.progressTrack}>
          <View style={s.progressFill} />
        </View>
        <View style={s.progressLabels}>
          <Text style={[s.progStep, s.progStepDone]}>BLOCK</Text>
          <Text style={[s.progStep, s.progStepCurrent]}>DURATION</Text>
        </View>
      </View>

      {/* Body */}
      <ScrollView style={s.body} contentContainerStyle={{ paddingBottom: 90 }} showsVerticalScrollIndicator={false}>
        {/* Quick presets */}
        <SectionLabel label="QUICK PRESETS" />
        <RadioGroup value={selectedPreset} onChange={handlePreset} style={s.presetGrid}>
          {PRESETS.map((p) => (
            <Preset key={p.id} groupValue={p.id} {...p} />
          ))}
        </RadioGroup>

        {/* Custom duration */}
        <SectionLabel label="CUSTOM DURATION" />
        <View style={s.dialWrap}>
          <View style={s.dialDisplay}>
            <Text style={s.dialNum}>{pad(hrs)}</Text>
            <Text style={s.dialSep}>:</Text>
            <Text style={s.dialNum}>{pad(mins)}</Text>
          </View>
          <Text style={s.dialUnit}>HRS{'  '}·{'  '}MINS</Text>

          {/* HRS slider */}
          <View style={s.sliderRow}>
            <Text style={s.sliderLbl}>HRS</Text>
            <Slider
              value={hrs}
              onValueChange={handleHrs}
              minimumValue={0}
              maximumValue={4}
              step={1}
              style={s.sliderFlex}
            />
            <Text style={s.sliderLbl}>{hrs}</Text>
          </View>

          {/* MIN slider */}
          <View style={s.sliderRow}>
            <Text style={s.sliderLbl}>MIN</Text>
            <Slider
              value={mins}
              onValueChange={handleMins}
              minimumValue={0}
              maximumValue={59}
              step={5}
              style={s.sliderFlex}
            />
            <Text style={s.sliderLbl}>{mins}</Text>
          </View>

          {/* Tick row */}
          <View style={s.tickRow}>
            {[0, 15, 30, 45, 60].map((t) => (
              <View key={t} style={s.tick}>
                <View style={s.tickMark} />
                <Text style={s.tickVal}>{t}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Session type */}
        <SectionLabel label="SESSION TYPE" />
        <RadioGroup value={selectedType} onChange={setSelectedType} style={s.typeCards}>
          {SESSION_TYPES.map((t) => (
            <TypeCard key={t.id} groupValue={t.id} {...t} />
          ))}
        </RadioGroup>
        <View style={{ height: 10 }} />
      </ScrollView>

      {/* Bottom */}
      <View style={s.durBottom}>
        <Text style={s.sessionSummary}>
          ⚡ {hrs > 0 ? `${hrs}H ` : ''}{mins > 0 ? `${mins} MIN` : hrs > 0 ? '' : '0 MIN'} · {selectedPreset ? PRESETS.find((p) => p.id === selectedPreset)?.tag || 'CUSTOM' : 'CUSTOM'} · {selectedType.toUpperCase()}
        </Text>
        <Button variant="primary" onPress={() => {
          const seconds = hrs * 3600 + mins * 60;
          setDurationSeconds(seconds);
          setSessionType(selectedType);
          navigation.navigate('LockInTransition', { durationSeconds: seconds });
        }}>
          <Text>LOCK IN 🔒</Text>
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
    marginBottom: 22,
  },
  stepBadge: {
    backgroundColor: colors.grey,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepBadgeText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
  },
  stepBadgeAccent: {
    color: colors.acid,
  },
  durTitle: {
    fontFamily: fonts.bebas,
    fontSize: 52,
    color: colors.white,
    letterSpacing: 3,
    lineHeight: 52 * 0.92,
    marginBottom: 4,
  },
  durTitleAccent: {
    color: colors.acid,
  },
  durSub: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    marginBottom: 20,
  },

  // ── Progress ──
  progressTrack: {
    height: 2,
    backgroundColor: colors.border,
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    width: '100%',
    backgroundColor: colors.acid,
    borderRadius: 1,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 2,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 4,
  },
  progStep: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  progStepDone: {
    color: colors.acid,
  },
  progStepCurrent: {
    color: colors.white,
  },

  // ── Body ──
  body: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 18,
  },

  // ── Presets ──
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  preset: {
    width: '31%',
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    overflow: 'hidden',
  },
  presetSelected: {
    backgroundColor: '#1a1f00',
    borderColor: colors.acid,
    borderLeftColor: colors.acid,
  },
  presetOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.acidDim,
  },
  presetVal: {
    fontFamily: fonts.bebas,
    fontSize: 28,
    color: colors.white,
    letterSpacing: 1,
    lineHeight: 28,
    marginBottom: 2,
  },
  presetValSelected: {
    color: colors.acid,
  },
  presetUnit: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  presetTag: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 0.5,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    paddingVertical: 2,
    paddingHorizontal: 5,
  },
  presetTagSelected: {
    color: colors.acid,
    borderColor: 'rgba(200,255,0,0.3)',
    backgroundColor: 'rgba(200,255,0,0.05)',
  },

  // ── Dial ──
  dialWrap: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 20,
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  dialDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dialNum: {
    fontFamily: fonts.bebas,
    fontSize: 64,
    color: colors.acid,
    letterSpacing: 4,
    lineHeight: 64,
    minWidth: 80,
    textAlign: 'center',
    textShadowColor: colors.acidGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  dialSep: {
    fontFamily: fonts.bebas,
    fontSize: 40,
    color: colors.muted,
    lineHeight: 40,
    marginBottom: 8,
  },
  dialUnit: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 2,
    textAlign: 'center',
  },

  // ── Sliders ──
  sliderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sliderLbl: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
    width: 22,
    textAlign: 'center',
  },
  sliderFlex: {
    flex: 1,
  },

  // ── Ticks ──
  tickRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  tick: {
    alignItems: 'center',
    gap: 3,
  },
  tickMark: {
    width: 1,
    height: 6,
    backgroundColor: colors.border,
  },
  tickVal: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
  },

  // ── Type cards ──
  typeCards: {
    gap: 7,
    marginBottom: 18,
  },
  typeCard: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    padding: 13,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  typeCardSelected: {
    backgroundColor: '#1a1f00',
    borderColor: 'rgba(200,255,0,0.35)',
    borderLeftColor: colors.acid,
  },
  typeIcon: {
    width: 36,
    height: 36,
    backgroundColor: colors.mid,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeIconSelected: {
    backgroundColor: colors.acidDim,
    borderColor: 'rgba(200,255,0,0.25)',
  },
  typeInfo: {
    flex: 1,
  },
  typeName: {
    fontFamily: fonts.bebas,
    fontSize: 17,
    color: colors.white,
    letterSpacing: 1.5,
    lineHeight: 17,
    marginBottom: 2,
  },
  typeDesc: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 0.5,
    lineHeight: 11,
  },
  typeRadio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeRadioSelected: {
    borderColor: colors.acid,
    backgroundColor: colors.acid,
    shadowColor: colors.acid,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  typeRadioDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.black,
  },

  // ── Bottom ──
  durBottom: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  sessionSummary: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.acid,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 10,
  },
});
