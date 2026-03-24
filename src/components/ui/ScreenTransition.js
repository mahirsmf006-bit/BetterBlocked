import { Easing, Dimensions } from 'react-native';

/**
 * Screen transition presets for @react-navigation/stack.
 *
 * Usage:
 *   import { fadeTransition, slideRightTransition } from '../components/ui/ScreenTransition';
 *   <Stack.Navigator screenOptions={fadeTransition}>
 *   <Stack.Screen options={slideRightTransition} ... />
 */

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DURATION = 280;

// ── Shared timing specs ──────────────────────────────
const fadeSpec = {
  open: {
    animation: 'timing',
    config: { duration: DURATION, easing: Easing.out(Easing.ease) },
  },
  close: {
    animation: 'timing',
    config: { duration: DURATION, easing: Easing.in(Easing.ease) },
  },
};

const slideSpec = {
  open: {
    animation: 'timing',
    config: { duration: 320, easing: Easing.out(Easing.cubic) },
  },
  close: {
    animation: 'timing',
    config: { duration: 280, easing: Easing.in(Easing.cubic) },
  },
};

// ── Interpolators ────────────────────────────────────
function forFade({ current }) {
  return {
    cardStyle: {
      opacity: current.progress,
    },
  };
}

function forSlideRight({ current, layouts }) {
  return {
    cardStyle: {
      transform: [
        {
          translateX: current.progress.interpolate({
            inputRange: [0, 1],
            outputRange: [layouts.screen.width, 0],
          }),
        },
      ],
    },
  };
}

// ── Exported presets ─────────────────────────────────
export const fadeTransition = {
  headerShown: false,
  cardStyleInterpolator: forFade,
  transitionSpec: fadeSpec,
  cardStyle: { backgroundColor: 'transparent' },
  gestureEnabled: false,
};

export const slideRightTransition = {
  headerShown: false,
  cardStyleInterpolator: forSlideRight,
  transitionSpec: slideSpec,
  gestureEnabled: true,
  gestureDirection: 'horizontal',
};
