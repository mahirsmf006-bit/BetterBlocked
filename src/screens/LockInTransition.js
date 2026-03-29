import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import IdleRing from '../components/rings/IdleRing';
import FlickerRing from '../components/rings/FlickerRing';
import Animated from 'react-native-reanimated';
import { useSession } from '../context/SessionContext';

/**
 * Cinematic transition shown after tapping "LOCK IN".
 *
 * 1. Mounts with IdleRing + triggers flicker animation immediately
 * 2. After flicker completes, brief pause, then auto-navigate to Active
 *
 * Route params forwarded: { durationSeconds }
 */
export default function LockInTransition({ navigation, route }) {
  const durationSeconds = route.params?.durationSeconds ?? 45 * 60;
  const [flickerActive, setFlickerActive] = useState(false);
  const { familyActivitySelection, startSession } = useSession();

  // Trigger flicker immediately on mount
  useEffect(() => {
    // Small delay so the screen is fully rendered before the flash
    const t = setTimeout(() => setFlickerActive(true), 150);
    return () => clearTimeout(t);
  }, []);

  const handleFlickerComplete = () => {
    setFlickerActive(false);

    // Start app blocking on iOS if a selection was made
    if (Platform.OS === 'ios' && familyActivitySelection) {
      const activityName = `lockedin-${Date.now()}`;
      const now = new Date();
      const end = new Date(now.getTime() + durationSeconds * 1000);

      import('react-native-device-activity')
        .then(({ startMonitoring }) => {
          startMonitoring(
            activityName,
            {
              intervalStart: {
                hour: now.getHours(),
                minute: now.getMinutes(),
                second: now.getSeconds(),
              },
              intervalEnd: {
                hour: end.getHours(),
                minute: end.getMinutes(),
                second: end.getSeconds(),
              },
              repeats: false,
            },
            [
              {
                eventName: `${activityName}-block`,
                familyActivitySelection,
                threshold: { minute: 0 },
              },
            ],
          );
          startSession(activityName);
        })
        .catch((err) => console.warn('Failed to start monitoring:', err));
    }

    // Brief pause after flicker, then navigate to Active
    setTimeout(() => {
      navigation.replace('Active', { durationSeconds });
    }, 400);
  };

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={s.content}>
        {/* Ring */}
        <View style={s.ringWrap}>
          <IdleRing>
            <Text style={s.dashes}>--:--</Text>
          </IdleRing>
          <FlickerRing
            active={flickerActive}
            onComplete={handleFlickerComplete}
          >
            {(flickerStyle) => (
              <View style={s.dashOverlay} pointerEvents="none">
                <Animated.Text style={[s.dashes, flickerStyle]}>
                  --:--
                </Animated.Text>
              </View>
            )}
          </FlickerRing>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.black,
  },
  content: {
    alignItems: 'center',
    paddingTop: 200,
  },
  ringWrap: {
    width: 292,
    height: 292,
  },
  dashes: {
    fontFamily: fonts.bebas,
    fontSize: 34,
    color: '#222222',
    letterSpacing: 5,
    lineHeight: 44,
  },
  dashOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
