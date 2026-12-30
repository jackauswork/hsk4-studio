import React, { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import { Shell, ScreenHeader, Card, Txt, Chip, PrimaryButton, theme, Text, View, Alert, useTheme } from '../lib/ui';
import { getJSON, setJSON } from '../lib/store';

const HOURS = [8, 12, 19, 21];

export default function Settings() {
  const { mode, setMode } = useTheme();
  const [goal, setGoal] = useState(20);
  const [size, setSize] = useState('Medium');
  const [tones, setTones] = useState(true);
  const [reminder, setReminder] = useState(false);
  const [hour, setHour] = useState(19);

  useEffect(() => {
    getJSON('hsk4.settings', {}).then((s) => {
      setGoal(s.goal || 20);
      setSize(s.hanziSize || 'Medium');
      setTones(s.tones !== false);
      setReminder(!!s.reminder);
      setHour(s.hour || 19);
    });
  }, []);

  const save = (patch) => setJSON('hsk4.settings', { goal, hanziSize: size, tones, reminder, hour, ...patch });

  const schedule = async (h) => {
    if (Platform.OS === 'web') return;
    try {
      const n = await import('expo-notifications');
      await n.cancelAllScheduledNotificationsAsync();
      await n.scheduleNotificationAsync({
        content: { title: 'HSK 4 Studio', body: 'A little Chinese practice is ready when you are.' },
        trigger: { hour: h, minute: 0, repeats: true },
      });
    } catch { /* the toggle still persists; scheduling is a native-only nicety */ }
  };

  const toggleReminder = async () => {
    const next = !reminder;
    setReminder(next);
    save({ reminder: next });
    if (!next) {
      if (Platform.OS !== 'web') {
        try { const n = await import('expo-notifications'); await n.cancelAllScheduledNotificationsAsync(); } catch { /* ignore */ }
      }
      return;
    }
    if (Platform.OS === 'web') return; // explained in the UI, never silent
    try {
      const n = await import('expo-notifications');
      const permission = await n.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Allow notifications to receive your daily reminder.');
        setReminder(false);
        save({ reminder: false });
        return;
      }
      await schedule(hour);
    } catch {
      Alert.alert('Reminder unavailable', 'Could not schedule the daily reminder on this device.');
    }
  };

  const chooseHour = async (h) => {
    setHour(h);
    save({ hour: h });
    if (reminder) await schedule(h);
  };

  const chooseSize = (x) => { setSize(x); save({ hanziSize: x }); };

  return (
    <Shell>
      <ScreenHeader eyebrow="Make the studio yours" title="Settings" sub="A few simple preferences for a comfortable study routine." />

      <Card style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>Daily goal</Text>
        <Txt style={{ marginBottom: 12 }}>Choose a realistic amount of focused study.</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[10, 20, 30].map((x) => (
            <Chip key={x} selected={goal === x} onPress={() => { setGoal(x); save({ goal: x }); }}>{x} min</Chip>
          ))}
        </View>
      </Card>

      <Card style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>Hanzi size</Text>
        <Txt style={{ marginBottom: 12 }}>Choose a comfortable reading size.</Txt>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['Small', 'Medium', 'Large'].map((x) => (
            <Chip key={x} selected={size === x} onPress={() => chooseSize(x)}>{x}</Chip>
          ))}
        </View>
        <Text style={{ fontSize: { Small: 24, Medium: 34, Large: 46 }[size], color: theme.colors.ink, marginTop: 14, fontWeight: '700' }}>安全 安排</Text>
        <Txt style={{ color: theme.colors.muted, fontSize: 12 }}>Preview at your chosen size</Txt>
      </Card>

      <Card style={{ marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>Dark mode</Text>
          <Txt>Use a darker study palette.</Txt>
        </View>
        <Chip selected={mode === 'dark'} onPress={() => setMode(mode === 'dark' ? 'light' : 'dark')}>{mode === 'dark' ? 'On' : 'Off'}</Chip>
      </Card>

      <Card style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>Daily reminder</Text>
            <Txt>Get a local notification each day.</Txt>
          </View>
          <Chip selected={reminder} onPress={toggleReminder}>{reminder ? 'On' : 'Off'}</Chip>
        </View>
        {Platform.OS === 'web' && (
          <Txt style={{ color: theme.colors.muted, marginTop: 8 }}>
            Reminders fire in the installed app; the choice is saved here either way.
          </Txt>
        )}
        <Text style={{ color: theme.colors.muted, marginTop: 12 }}>Reminder time</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {HOURS.map((h) => (
            <Chip key={h} selected={hour === h} onPress={() => chooseHour(h)}>{String(h).padStart(2, '0')}:00</Chip>
          ))}
        </View>
      </Card>

      <Card style={{ marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>Tone colors</Text>
          <Txt>Show color cues in pinyin practice.</Txt>
        </View>
        <Chip selected={tones} onPress={() => { setTones(!tones); save({ tones: !tones }); }}>{tones ? 'On' : 'Off'}</Chip>
      </Card>

      <Card style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>About HSK 4 Studio</Text>
        <Txt>All four skills, one calm app. Offline lessons, Mandarin speech playback, and practical exam preparation.</Txt>
      </Card>

      <PrimaryButton
        title="Reset learning progress"
        secondary
        onPress={() => Alert.alert('Reset progress?', 'This will clear local study history.', [
          { text: 'Cancel' },
          { text: 'Reset', style: 'destructive', onPress: async () => { await setJSON('hsk4.progress', null); await setJSON('hsk4.flashcardIndex', 0); } },
        ])}
      />
    </Shell>
  );
}
