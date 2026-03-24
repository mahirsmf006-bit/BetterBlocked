import QuoteFeed from '../components/block/QuoteFeed';

export const CONTENT_REGISTRY = [
  {
    id: 'quotes',
    label: 'QUOTES',
    icon: '💬',
    component: QuoteFeed,
    available: true,
  },
];

// To add a new content type in future:
// 1. Create the component in src/components/block/
// 2. Import it here
// 3. Add a new entry to this array with available: true
// 4. No other files need to change
