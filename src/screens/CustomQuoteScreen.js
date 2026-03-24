import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import Button from '../components/ui/Button';
import BackButton from '../components/ui/BackButton';
import { SectionLabel } from '../components/ui/Typography';

// In-memory store — shared via module scope
let _customQuotes = [];
export function getCustomQuotes() { return _customQuotes; }
export function setCustomQuotes(q) { _customQuotes = q; }

export default function CustomQuoteScreen({ navigation }) {
  const [quoteText, setQuoteText] = useState('');
  const [author, setAuthor] = useState('');
  const [source, setSource] = useState('');
  const [saved, setSaved] = useState([..._customQuotes]);

  const addQuote = useCallback(() => {
    const trimmed = quoteText.trim();
    if (!trimmed) return;
    const newQuote = {
      id: `custom-${Date.now()}`,
      text: `"${trimmed}"`,
      author: (author.trim() || 'ANONYMOUS').toUpperCase(),
      source: source.trim(),
      tag: 'CUSTOM',
    };
    _customQuotes = [..._customQuotes, newQuote];
    setSaved([..._customQuotes]);
    setQuoteText('');
    setAuthor('');
    setSource('');
  }, [quoteText, author, source]);

  const deleteQuote = useCallback((index) => {
    _customQuotes = _customQuotes.filter((_, i) => i !== index);
    setSaved([..._customQuotes]);
  }, []);

  const readCustom = useCallback(() => {
    if (saved.length === 0) return;
    navigation.navigate('Flow', {
      screen: 'BlockScreen',
      params: { quotes: [...saved], categoryName: 'CUSTOM' },
    });
  }, [saved, navigation]);

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.black} />
      <View style={s.gridOverlay} pointerEvents="none" />

      {/* Header */}
      <View style={s.header}>
        <BackButton onPress={() => navigation.goBack()} style={{ marginBottom: 12 }} />
        <Text style={s.title}>
          CUSTOM<Text style={s.titleAccent}>.</Text>
        </Text>
        <Text style={s.sub}>// YOUR OWN QUOTES</Text>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ height: 12 }} />

        {/* Quote text input */}
        <View style={s.inputWrap}>
          <Text style={s.inputLbl}>QUOTE TEXT</Text>
          <TextInput
            style={s.textarea}
            value={quoteText}
            onChangeText={setQuoteText}
            placeholder={'"Type your quote here..."'}
            placeholderTextColor="#252525"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Author + Source row */}
        <View style={s.fieldRow}>
          <TextInput
            style={s.field}
            value={author}
            onChangeText={setAuthor}
            placeholder="AUTHOR"
            placeholderTextColor="#2a2a2a"
          />
          <TextInput
            style={s.field}
            value={source}
            onChangeText={setSource}
            placeholder="SOURCE (optional)"
            placeholderTextColor="#2a2a2a"
          />
        </View>

        {/* Add button */}
        <View style={s.ctaRow}>
          <Button variant="primary" onPress={addQuote} disabled={!quoteText.trim()}>
            <Text>+ ADD QUOTE</Text>
          </Button>
        </View>

        {/* Section label */}
        <SectionLabel label="SAVED" count={saved.length} style={{ marginTop: 18 }} />

        {/* Empty state or saved items */}
        {saved.length === 0 ? (
          <Text style={s.emptyState}>// NO CUSTOM QUOTES YET</Text>
        ) : (
          <View style={s.savedList}>
            {saved.map((q, i) => (
              <View key={q.id} style={s.savedCard}>
                <Text style={s.savedText}>{q.text}</Text>
                <Text style={s.savedAttr}>
                  {q.author}{q.source ? ` · ${q.source}` : ''}
                </Text>
                <Pressable
                  style={s.delBtn}
                  onPress={() => deleteQuote(i)}
                  hitSlop={10}
                >
                  <Text style={s.delBtnText}>✕</Text>
                </Pressable>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 14 }} />

        {/* Read my quotes button */}
        <Button variant="primary" onPress={readCustom} disabled={saved.length === 0}>
          <Text>READ MY QUOTES →</Text>
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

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

  // Header
  header: {
    paddingTop: 18,
    paddingHorizontal: 28,
    paddingBottom: 4,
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

  // Scroll
  scroll: {
    flex: 1,
    paddingHorizontal: 28,
  },

  // Input area
  inputWrap: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  inputLbl: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 2,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 4,
  },
  textarea: {
    fontFamily: 'Georgia',
    fontSize: 18,
    fontStyle: 'italic',
    color: colors.acid,
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 14,
    minHeight: 90,
    lineHeight: 25,
    textAlignVertical: 'top',
  },

  // Fields
  fieldRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  field: {
    flex: 1,
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingVertical: 11,
    paddingHorizontal: 13,
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.white,
    letterSpacing: 1,
  },

  // CTA
  ctaRow: {
    paddingTop: 0,
    paddingBottom: 4,
  },

  // Empty state
  emptyState: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.grey,
    letterSpacing: 2,
    textAlign: 'center',
    paddingVertical: 28,
  },

  // Saved items
  savedList: {
    gap: 8,
  },
  savedCard: {
    backgroundColor: colors.grey,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    padding: 12,
    paddingHorizontal: 14,
    paddingRight: 36,
  },
  savedText: {
    fontFamily: 'Georgia',
    fontSize: 14,
    fontStyle: 'italic',
    color: colors.acid,
    lineHeight: 20,
    marginBottom: 4,
  },
  savedAttr: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
    letterSpacing: 1,
  },
  delBtn: {
    position: 'absolute',
    top: 10,
    right: 12,
  },
  delBtnText: {
    fontSize: 14,
    color: colors.dimLight,
    lineHeight: 16,
  },
});
