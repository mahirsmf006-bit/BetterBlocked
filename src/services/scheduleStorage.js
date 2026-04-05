/**
 * Schedule persistence with AsyncStorage.
 *
 * Each schedule is an object:
 * {
 *   id:              string,
 *   selectionToken:  opaque FamilyActivitySelection,
 *   motivationQuote: string,
 *   startHour:       number (0-23),
 *   startMinute:     number (0-59),
 *   endHour:         number (0-23),
 *   endMinute:       number (0-59),
 *   activeDays:      number[] (0=Sun, 1=Mon, …, 6=Sat),
 *   repeat:          'weekly' | 'daily' | 'once',
 *   allDay:          boolean,
 *   isActive:        boolean,
 *   createdAt:       number (timestamp),
 * }
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@lockedin_schedules';

/** Get all saved schedules */
export async function getSchedules() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.warn('[ScheduleStorage] Failed to read schedules:', e);
    return [];
  }
}

/** Save a new schedule (returns the created object with generated id) */
export async function saveSchedule(schedule) {
  const schedules = await getSchedules();
  const newSchedule = {
    ...schedule,
    id: `sched_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    isActive: true,
  };
  schedules.push(newSchedule);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
  return newSchedule;
}

/** Update an existing schedule by id */
export async function updateSchedule(id, updates) {
  const schedules = await getSchedules();
  const idx = schedules.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  schedules[idx] = { ...schedules[idx], ...updates };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(schedules));
  return schedules[idx];
}

/** Delete a schedule by id */
export async function deleteSchedule(id) {
  const schedules = await getSchedules();
  const filtered = schedules.filter((s) => s.id !== id);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

/** Get only active schedules */
export async function getActiveSchedules() {
  const schedules = await getSchedules();
  return schedules.filter((s) => s.isActive);
}
