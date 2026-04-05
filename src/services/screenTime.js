/**
 * Screen Time blocking service.
 *
 * Wraps react-native-device-activity into two clean functions:
 *   startBlocking()  — shields selected apps + starts a DeviceActivityMonitor schedule
 *   stopBlocking()   — unshields apps + stops the monitor
 *
 * Both are no-ops on Android.
 */
import { Platform, NativeModules } from 'react-native';

const { AppBlockerModule } = NativeModules;

let DeviceActivity = null;
if (Platform.OS === 'ios') {
  try {
    DeviceActivity = require('react-native-device-activity');
  } catch (e) {
    // Library not available
  }
}

/**
 * Start blocking the user's selected apps.
 *
 * @param {object} opts
 * @param {*}      opts.selectionToken   — opaque FamilyActivitySelection from Apple picker
 * @param {number} opts.durationSeconds  — how long to block
 * @param {string} opts.motivationQuote  — displayed on the shield overlay
 * @param {string} opts.activityName     — unique ID for this monitoring session
 */
export async function startBlocking({ selectionToken, durationSeconds, motivationQuote, activityName, blockedPackages }) {
  // Android path
  if (Platform.OS === 'android' && AppBlockerModule && blockedPackages?.length > 0) {
    try {
      await AppBlockerModule.startBlocking(
        blockedPackages,
        durationSeconds * 1000,
        motivationQuote || 'Stay focused. You got this.',
      );
    } catch (err) {
      console.warn('[ScreenTime] Android startBlocking failed:', err);
    }
    return;
  }

  if (Platform.OS !== 'ios' || !DeviceActivity || !selectionToken) return;

  try {
    // 1. Save the family activity selection so extensions can reference it
    if (DeviceActivity.setFamilyActivitySelection) {
      await DeviceActivity.setFamilyActivitySelection({
        id: activityName,
        familyActivitySelection: selectionToken,
      });
    }

    // 2. Configure the shield appearance (read by ShieldConfigurationExtension)
    if (DeviceActivity.setShieldConfiguration) {
      await DeviceActivity.setShieldConfiguration({
        id: 'default',
        shieldConfiguration: {
          backgroundColor: { red: 0.04, green: 0.04, blue: 0.04 },     // #0A0A0A
          title: 'LOCKED IN',
          titleColor: { red: 0.78, green: 1.0, blue: 0.0 },            // #C8FF00 (acid)
          subtitle: motivationQuote || 'Stay focused. You got this.',
          subtitleColor: { red: 0.94, green: 0.93, blue: 0.90 },       // #F0EDE6 (white)
          primaryButtonLabel: 'GO BACK',
          primaryButtonLabelColor: { red: 0.04, green: 0.04, blue: 0.04 },
          primaryButtonBackgroundColor: { red: 0.78, green: 1.0, blue: 0.0 },
        },
      });
    }

    // 3. Block selected apps immediately via ManagedSettingsStore
    if (DeviceActivity.blockSelection) {
      await DeviceActivity.blockSelection({ id: activityName });
    }

    // 4. Start monitoring schedule — DeviceActivityMonitor extension will
    //    automatically unblock at intervalEnd even if the app is killed
    const now = new Date();
    const end = new Date(now.getTime() + durationSeconds * 1000);

    if (DeviceActivity.startMonitoring) {
      await DeviceActivity.startMonitoring({
        activityName,
        schedule: {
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
        events: [],
      });
    }
  } catch (err) {
    console.warn('[ScreenTime] Failed to start blocking:', err);
  }
}

/**
 * Stop blocking — unshield apps and stop the monitor.
 *
 * @param {object} opts
 * @param {string} opts.activityName — the same ID passed to startBlocking
 */
export async function stopBlocking({ activityName }) {
  // Android path
  if (Platform.OS === 'android' && AppBlockerModule) {
    try {
      await AppBlockerModule.stopBlocking();
    } catch (err) {
      console.warn('[ScreenTime] Android stopBlocking failed:', err);
    }
    return;
  }

  if (Platform.OS !== 'ios' || !DeviceActivity || !activityName) return;

  try {
    // Unblock immediately
    if (DeviceActivity.unblockSelection) {
      await DeviceActivity.unblockSelection({ id: activityName });
    }

    // Stop monitoring
    if (DeviceActivity.stopMonitoring) {
      await DeviceActivity.stopMonitoring({ activityName });
    }
  } catch (err) {
    console.warn('[ScreenTime] Failed to stop blocking:', err);
  }
}
