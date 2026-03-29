import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, Platform, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { colors, fonts } from '../../theme';

const HEADER_HEIGHT = 160;
const CARD_HEIGHT = Dimensions.get('window').height - HEADER_HEIGHT;

const serifFont = Platform.select({
  ios: 'Georgia',
  android: 'Georgia',
  default: 'Georgia',
});

function BouncingArrow() {
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(10, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 600, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={s.arrowWrap}>
      <Animated.Text style={[s.arrow, animStyle]}>↓</Animated.Text>
      <Text style={s.scrollHint}>// SCROLL FOR MORE</Text>
    </View>
  );
}

export default function QuoteCard({ item, index, total, onSelect }) {
  const counter = String(index + 1).padStart(2, '0');
  const totalStr = String(total).padStart(2, '0');

  return (
    <View style={[s.card, { height: CARD_HEIGHT }]}>
      <Text style={s.counter}>// {counter} OF {totalStr}</Text>

      <Text style={s.quoteText}>"{item.text}"</Text>

      <Text style={s.author}>— {item.author}</Text>

      {item.source ? (
        <Text style={s.source}>{item.source}</Text>
      ) : null}

      <View style={s.tagChip}>
        <Text style={s.tagText}>{item.tag}</Text>
      </View>

      <Pressable style={s.selectBtn} onPress={() => onSelect?.(item)} hitSlop={8}>
        <Text style={s.selectText}>SELECT →</Text>
      </Pressable>

      {index === 0 && <BouncingArrow />}
    </View>
  );
}

export { CARD_HEIGHT };

const s = StyleSheet.create({
  card: {
    paddingHorizontal: 28,
    paddingTop: 5,
    paddingBottom: 100,
    justifyContent: 'center',
  },
  counter: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted2,
    letterSpacing: 3,
    marginBottom: 24,
    textTransform: 'uppercase',
  },
  quoteText: {
    fontFamily: fonts.bebas,
    fontSize: 40,
   
    color: colors.acid,
  
    lineHeight: 30 * 1.3,
    marginBottom: 28,
  },
  author: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  source: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted2,
    letterSpacing: 1,
    marginBottom: 4,
  },
  tagChip: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 2,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginTop: 12,
  },
  tagText: {
    fontFamily: fonts.mono,
    fontSize: 7,
    color: colors.muted,
    letterSpacing: 2,
  },
  selectBtn: {
    alignSelf: 'flex-start',
    marginTop: 16,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(200,255,0,0.15)',
    borderRadius: 3,
    backgroundColor: 'rgba(200,255,0,0.05)',
  },
  selectText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.acid,
    letterSpacing: 2,
  },
  arrowWrap: {
    alignItems: 'center',
    marginTop: 28,
  },
  arrow: {
    fontFamily: fonts.bebas,
    fontSize: 28,
    color: colors.muted,
    marginBottom: 4,
  },
  scrollHint: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted2,
    letterSpacing: 2,
  },
});
