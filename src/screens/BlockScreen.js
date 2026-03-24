import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import BlockHeader from '../components/block/BlockHeader';
import QuoteFeed from '../components/block/QuoteFeed';
import Button from '../components/ui/Button';
import { CONTENT_REGISTRY } from '../config/contentRegistry';

export default function BlockScreen({ navigation, route }) {
  const appName = route.params?.appName ?? 'THIS APP';
  const quotes = route.params?.quotes;
  const categoryName = route.params?.categoryName;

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
        {quotes ? <QuoteFeed data={quotes} /> : <FeedComponent />}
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
  feedArea: {
    flex: 1,
  },
  bottomBar: {
    paddingHorizontal: 28,
    paddingBottom: 32,
    paddingTop: 10,
  },
});
