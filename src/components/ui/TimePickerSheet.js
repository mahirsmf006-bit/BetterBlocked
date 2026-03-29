import React, { useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
} from 'react-native';
import { colors, fonts } from '../../theme';

const ITEM_H = 44;
const VISIBLE = 5;
const LIST_H = ITEM_H * VISIBLE;
const PAD = ITEM_H * Math.floor(VISIBLE / 2); // padding so first/last item can center

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
const PERIODS = ['AM', 'PM'];

// ── Drum column ──────────────────────────────────────
function Drum({ data, selectedIndex, onSelect, wide }) {
  const ref = useRef(null);
  const scrolling = useRef(false);

  useEffect(() => {
    // Scroll to initial position after mount
    setTimeout(() => {
      ref.current?.scrollToOffset({ offset: selectedIndex * ITEM_H, animated: false });
    }, 50);
  }, []);

  const onMomentumEnd = useCallback((e) => {
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.round(y / ITEM_H);
    const clamped = Math.max(0, Math.min(idx, data.length - 1));
    onSelect(clamped);
    scrolling.current = false;
  }, [data.length, onSelect]);

  const renderItem = useCallback(({ item, index }) => {
    return (
      <View style={[ds.item, { height: ITEM_H }]}>
        <Text style={[
          ds.itemText,
          wide && ds.itemTextWide,
          index === selectedIndex && ds.itemTextSelected,
        ]}>
          {item}
        </Text>
      </View>
    );
  }, [selectedIndex, wide]);

  const getItemLayout = useCallback((_, index) => ({
    length: ITEM_H,
    offset: ITEM_H * index,
    index,
  }), []);

  return (
    <View style={[ds.drumWrap, { height: LIST_H }]}>
      {/* Selection highlight */}
      <View style={ds.highlight} pointerEvents="none" />
      <FlatList
        ref={ref}
        data={data}
        keyExtractor={(item, i) => `${item}-${i}`}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_H}
        decelerationRate="fast"
        onMomentumScrollEnd={onMomentumEnd}
        contentContainerStyle={{ paddingVertical: PAD }}
        bounces={false}
      />
    </View>
  );
}

const ds = StyleSheet.create({
  drumWrap: {
    flex: 1,
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    top: PAD,
    left: 0,
    right: 0,
    height: ITEM_H,
    backgroundColor: 'rgba(200,255,0,0.06)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(200,255,0,0.15)',
    zIndex: 1,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    fontFamily: fonts.bebas,
    fontSize: 28,
    color: '#333',
    letterSpacing: 2,
  },
  itemTextWide: {
    fontSize: 22,
    fontFamily: fonts.mono,
    letterSpacing: 1,
  },
  itemTextSelected: {
    color: colors.white,
  },
});

// ── Duration calc ────────────────────────────────────
function calcDuration(start, end) {
  let startMin = (start.h % 12) * 60 + start.m + (start.p === 'PM' ? 720 : 0);
  let endMin = (end.h % 12) * 60 + end.m + (end.p === 'PM' ? 720 : 0);
  if (endMin <= startMin) endMin += 1440;
  const diff = endMin - startMin;
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hrs > 0 && mins > 0) return `${hrs} HR ${mins} MIN`;
  if (hrs > 0) return `${hrs} HRS`;
  return `${mins} MIN`;
}

// ── Main sheet ───────────────────────────────────────
/**
 * @param {boolean} visible
 * @param {function} onClose
 * @param {function} onConfirm - (pickerVal) => void
 * @param {{ h: number, m: number, p: string }} value - current time
 * @param {'start'|'end'} which - which end is being edited
 * @param {number} slotIndex
 * @param {{ h: number, m: number, p: string }} otherEnd - the other time for duration display
 */
export default function TimePickerSheet({
  visible,
  onClose,
  onConfirm,
  value,
  which = 'start',
  slotIndex = 0,
  otherEnd,
}) {
  const [pickerVal, setPickerVal] = React.useState(value);

  // Sync when value changes (different slot opened)
  useEffect(() => {
    if (visible) setPickerVal(value);
  }, [visible, value?.h, value?.m, value?.p]);

  const setH = useCallback((idx) => {
    setPickerVal((prev) => ({ ...prev, h: idx + 1 }));
  }, []);

  const setM = useCallback((idx) => {
    setPickerVal((prev) => ({ ...prev, m: idx }));
  }, []);

  const setP = useCallback((idx) => {
    setPickerVal((prev) => ({ ...prev, p: idx === 0 ? 'AM' : 'PM' }));
  }, []);

  const duration = otherEnd
    ? which === 'start'
      ? calcDuration(pickerVal, otherEnd)
      : calcDuration(otherEnd, pickerVal)
    : null;

  const label = which === 'start' ? 'START TIME' : 'END TIME';

  return (
    <Modal visible={visible} transparent animationType="slide">
      {/* Overlay */}
      <Pressable style={sh.overlay} onPress={onClose} />

      {/* Sheet */}
      <View style={sh.sheet}>
        {/* Handle */}
        <View style={sh.handle} />

        {/* Title */}
        <View style={sh.titleRow}>
          <Text style={sh.title}>
            {label} — <Text style={sh.titleAccent}>SLOT {slotIndex + 1}</Text>
          </Text>
          {duration && <Text style={sh.duration}>{duration}</Text>}
        </View>

        {/* Drums */}
        <View style={sh.drums}>
          <Drum
            data={HOURS}
            selectedIndex={pickerVal.h - 1}
            onSelect={setH}
          />
          <Text style={sh.colon}>:</Text>
          <Drum
            data={MINUTES}
            selectedIndex={pickerVal.m}
            onSelect={setM}
          />
          <Drum
            data={PERIODS}
            selectedIndex={pickerVal.p === 'AM' ? 0 : 1}
            onSelect={setP}
            wide
          />
        </View>

        {/* Actions */}
        <View style={sh.actions}>
          <Pressable style={sh.cancelBtn} onPress={onClose}>
            <Text style={sh.cancelText}>CANCEL</Text>
          </Pressable>
          <Pressable
            style={sh.confirmBtn}
            onPress={() => onConfirm(pickerVal)}
          >
            <Text style={sh.confirmText}>CONFIRM</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const sh = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: '#111',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#333',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 14,
  },
  titleRow: {
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  titleAccent: {
    color: colors.acid,
  },
  duration: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: 'rgba(200,255,0,0.5)',
    letterSpacing: 2,
    marginTop: 4,
  },
  drums: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 4,
  },
  colon: {
    fontFamily: fonts.bebas,
    fontSize: 32,
    color: colors.muted,
    marginHorizontal: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 24,
    marginTop: 16,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 2,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 4,
    backgroundColor: colors.acid,
    alignItems: 'center',
  },
  confirmText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.black,
    letterSpacing: 2,
    fontWeight: '700',
  },
});
