import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Platform, NativeModules } from 'react-native';
import { getActiveSchedules } from '../services/scheduleStorage';

const { AppBlockerModule } = NativeModules;

// Conditionally load the library (iOS only)
let DeviceActivity = null;
if (Platform.OS === 'ios') {
  try {
    DeviceActivity = require('react-native-device-activity');
  } catch (e) {
    // Library not available — graceful fallback
  }
}

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  // ── Authorization ──
  const [authStatus, setAuthStatus] = useState('notDetermined'); // 'notDetermined' | 'approved' | 'denied'

  // ── App selection (opaque token from Apple's DeviceActivitySelectionView) ──
  const [selectionToken, setSelectionToken] = useState(null);

  // ── Motivation quote (displayed on shield when apps are blocked) ──
  const [motivationQuote, setMotivationQuote] = useState('');

  // ── Duration & type ──
  const [durationSeconds, setDurationSeconds] = useState(45 * 60);
  const [sessionType, setSessionType] = useState('timed'); // 'timed' | 'open' | 'scheduled'

  // ── Active session ──
  const [activityName, setActivityName] = useState(null); // unique ID for DeviceActivityMonitor
  const [isBlocking, setIsBlocking] = useState(false);

  // ── Android-specific: selected package names ──
  const [blockedPackages, setBlockedPackages] = useState([]);

  // ── Restore saved schedules on launch ──
  useEffect(() => {
    if (Platform.OS !== 'ios' || !DeviceActivity) return;

    (async () => {
      try {
        const schedules = await getActiveSchedules();
        for (const sched of schedules) {
          if (!sched.selectionToken) continue;

          // Re-register each active schedule with DeviceActivityMonitor
          if (DeviceActivity.setFamilyActivitySelection) {
            await DeviceActivity.setFamilyActivitySelection({
              id: sched.id,
              familyActivitySelection: sched.selectionToken,
            });
          }
          if (DeviceActivity.startMonitoring) {
            await DeviceActivity.startMonitoring({
              activityName: sched.id,
              schedule: {
                intervalStart: { hour: sched.startHour, minute: sched.startMinute, second: 0 },
                intervalEnd: { hour: sched.endHour, minute: sched.endMinute, second: 0 },
                repeats: sched.repeat !== 'once',
              },
              events: [],
            });
          }
        }
      } catch (e) {
        console.warn('[SessionContext] Failed to restore schedules:', e);
      }
    })();
  }, []);

  // ── Request Screen Time authorization ──
  const requestAuthorization = useCallback(async () => {
    if (Platform.OS === 'android' && AppBlockerModule) {
      try {
        const perms = await AppBlockerModule.checkPermissions();
        if (perms.usageStats && perms.overlay) {
          setAuthStatus('approved');
        } else {
          setAuthStatus('needsPermissions');
        }
      } catch (err) {
        console.warn('Android permission check failed:', err);
        setAuthStatus('needsPermissions');
      }
      return;
    }
    if (Platform.OS !== 'ios' || !DeviceActivity) {
      setAuthStatus('denied');
      return;
    }
    try {
      await DeviceActivity.requestAuthorization();
      setAuthStatus('approved');
    } catch (err) {
      console.warn('Screen Time authorization denied:', err);
      setAuthStatus('denied');
    }
  }, []);

  // ── Android permission requests ──
  const requestAndroidPermissions = useCallback(async (type) => {
    if (Platform.OS !== 'android' || !AppBlockerModule) return;
    try {
      if (type === 'usageStats') {
        await AppBlockerModule.requestUsageStatsPermission();
      } else if (type === 'overlay') {
        await AppBlockerModule.requestOverlayPermission();
      }
    } catch (err) {
      console.warn('Android permission request failed:', err);
    }
  }, []);

  const value = {
    // Auth
    authStatus,
    setAuthStatus,
    requestAuthorization,

    // Selection
    selectionToken,
    setSelectionToken,

    // Quote
    motivationQuote,
    setMotivationQuote,

    // Duration
    durationSeconds,
    setDurationSeconds,
    sessionType,
    setSessionType,

    // Active session
    activityName,
    setActivityName,
    isBlocking,
    setIsBlocking,

    // Android
    blockedPackages,
    setBlockedPackages,
    requestAndroidPermissions,
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within <SessionProvider>');
  return ctx;
}

export default SessionContext;
