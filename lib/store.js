import AsyncStorage from '@react-native-async-storage/async-storage';
const listeners = new Set();
export async function getJSON(key, fallback = null) {
  try { const raw = await AsyncStorage.getItem(key); return raw == null ? fallback : JSON.parse(raw); } catch { return fallback; }
}
export async function setJSON(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
  listeners.forEach(fn => fn(key, value));
  return value;
}
export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
