import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import BlockHeader from '../components/block/BlockHeader';
import QuoteFeed from '../components/block/QuoteFeed';
import Button from '../components/ui/Button';
import { CONTENT_REGISTRY } from '../config/contentRegistry';
import defaultQuotes from '../data/quotes';

export default function BlockScreen({ navigation, route }) {
  const appName = route.params?.appName ?? 'THIS APP';
  const quotes = route.params?.quotes;
  const categoryName = route.params?.categoryName;

  const isBlockedView = !quotes && !categoryName;

  const randomQuote = useMemo(
    () => defaultQuotes[Math.floor(Math.random() * defaultQuotes.length)],
    [],
  );

  if (isBlockedView) {
    return (
      <SafeAreaView style={s.screen} edges={['top']}>
        <BlockHeader appName={appName} />

        <View style={s.blockedArea}>
          <Text style={s.quoteText}>"{randomQuote.text}"</Text>
          <Text style={s.author}>— {randomQuote.author}</Text>
          {randomQuote.source ? (
            <Text style={s.source}>{randomQuote.source}</Text>
          ) : null}
          <View style={s.tagChip}>
            <Text style={s.tagText}>{randomQuote.tag}</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const activeType = CONTENT_REGISTRY.find((t) => t.available);
  const FeedComponent = activeType.component;

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <BlockHeader
        appName={appName}
        badge={categoryName ? `// ${categoryName} QUOTES` : undefined}
        title={categoryName || undefined}
        titleAccent={categoryName ? 'QUOTES.' : undefined}
      />

      <View style={s.feedArea}>
        {quotes ? <QuoteFeed data={quotes} onSelect={() => navigation.goBack()} /> : <FeedComponent />}
      </View>

      {/* TODO: When CONTENT_REGISTRY has more than one available entry,
          render a tab bar here to let the user switch content types */}
      <View style={s.bottomBar}>
        <Button variant="acid-ghost" onPress={() => navigation.goBack()}>
          <Text>{categoryName ? '← BACK' : '← BACK TO SESSION'}</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  blockedArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingBottom: 80,
  },
  quoteText: {
    fontFamily: fonts.bebas,
    fontSize: 38,
    color: colors.acid,
    lineHeight: 38 * 1.3,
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
  feedArea: {
    flex: 1,
  },
  bottomBar: {
    paddingHorizontal: 28,
    paddingBottom: 32,
    paddingTop: 10,
  },
});
