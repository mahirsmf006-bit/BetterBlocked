import React, { useCallback } from 'react';
import { FlatList } from 'react-native';
import defaultQuotes from '../../data/quotes';
import QuoteCard, { CARD_HEIGHT } from './QuoteCard';

export default function QuoteFeed({ data, onSelect }) {
  const items = data || defaultQuotes;

  const renderItem = useCallback(
    ({ item, index }) => (
      <QuoteCard item={item} index={index} total={items.length} onSelect={onSelect} />
    ),
    [items.length, onSelect],
  );

  return (
    <FlatList
      data={items}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      pagingEnabled
      snapToInterval={CARD_HEIGHT}
      decelerationRate="fast"
      showsVerticalScrollIndicator={false}
    />
  );
}
