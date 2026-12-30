import React, { useState, useEffect } from 'react';
import { Shell, ScreenHeader, Card, Txt, PrimaryButton, ProgressRing, theme, Text, View, useTheme } from '../lib/ui';
import { vocabulary } from '../data/vocabulary';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { getJSON, setJSON } from '../lib/store';
import { gradeCard } from '../lib/progress';

const buzz = async () => { try { await Haptics.selectionAsync(); } catch { /* haptics do not exist on web; a missing vibration must never block grading */ } };

const GRADES = [
  ['Again', '1 day', 'clay'],
  ['Good', '3 days', 'jade'],
  ['Good', '7 days', 'goldText'],
  ['Easy', '16 days', 'jade'],
];

export default function Flashcards() {
  useTheme();
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(0);
  const [size, setSize] = useState('Medium');
  const [ready, setReady] = useState(false);
  const [sessionStart, setSessionStart] = useState(0);

  useEffect(() => {
    (async () => {
      const saved = Number(await getJSON('hsk4.flashcardIndex', 0)) || 0;
      const s = await getJSON('hsk4.settings', {});
      const start = Math.max(0, Math.min(saved, vocabulary.length - 1));
      // A session is twelve cards. If the stored session has room left, resume its counter
      // instead of pretending the learner is back at card one.
      const storedStart = Number(await getJSON('hsk4.sessionStart', saved)) ;
      const sessionBase = Number.isFinite(storedStart) && storedStart <= start && start - storedStart < 12 ? storedStart : start;
      setI(start);
      setSessionStart(sessionBase);
      setSize(s.hanziSize || 'Medium');
      setReady(true);
    })();
  }, []);

  const w = vocabulary[i % vocabulary.length];
  const SESSION = 12;
  const inSession = Math.min(SESSION, Math.max(1, i - sessionStart + 1));
  const fontFor = { Small: 46, Medium: 66, Large: 82 }[size] || 66;

  const next = async (grade, interval) => {
    await buzz();
    await gradeCard(grade, interval);
    const ni = i + 1;
    setI(ni);
    setDone(done + 1);
    setShow(false);
    await setJSON('hsk4.flashcardIndex', ni);
    await setJSON('hsk4.sessionStart', sessionStart);
  };

  return (
    <Shell>
      <ScreenHeader eyebrow="Spaced repetition · intervals 1 / 3 / 7 / 16 days" title="Word review" sub="Recall first, reveal, then choose how well it stuck." />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
        <Text style={{ color: theme.colors.muted }}>Card {inSession} of {SESSION}</Text>
        <Text style={{ color: theme.colors.jade, fontWeight: '700' }}>Next review adapts to you</Text>
      </View>
      <View style={{ height: 8, backgroundColor: theme.colors.line, borderRadius: 8, marginBottom: 20 }}>
        <View style={{ height: 8, width: `${Math.min(100, (inSession / SESSION) * 100)}%`, backgroundColor: theme.colors.jade, borderRadius: 8 }} />
      </View>

      <Card onPress={() => setShow(!show)} style={{ height: 330, justifyContent: 'center', alignItems: 'center', marginBottom: 18 }}>
        <Text style={{ color: theme.colors.jade, fontWeight: '800', letterSpacing: 1 }}>HSK 4 · {w.pos}</Text>
        <Text style={{ fontSize: fontFor, fontWeight: '700', color: theme.colors.ink, marginVertical: 20 }}>{w.hanzi}</Text>
        {show ? (
          <>
            <Text style={{ fontSize: 22, color: theme.colors.jade }}>{w.pinyin}</Text>
            <Text style={{ fontSize: 18, color: theme.colors.ink, marginTop: 8 }}>{w.en}</Text>
            <Txt style={{ textAlign: 'center', marginTop: 18 }}>{w.example.zh}</Txt>
            <Text style={{ color: theme.colors.muted, marginTop: 5 }}>{w.example.vi}</Text>
            <Text style={{ color: theme.colors.muted, marginTop: 2, fontSize: 12 }}>{w.example.en}</Text>
          </>
        ) : (
          <Txt style={{ color: theme.colors.muted }}>Tap to reveal · then say it aloud</Txt>
        )}
      </Card>

      <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 16 }}>
        <PrimaryButton title="🔊 Listen" secondary onPress={() => Speech.speak(w.hanzi, { language: 'zh-CN' })} />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {GRADES.map(([grade, interval, colorName]) => (
          <PrimaryButton
            key={grade + interval}
            accessibilityLabel={`${grade} · ${interval}`}
            title={`${grade}\n${interval}`}
            onPress={() => next(grade, interval)}
            containerStyle={{ flexGrow: 1, minWidth: 88 }}
            style={{ flexGrow: 1, backgroundColor: theme.colors[colorName], paddingHorizontal: 5 }}
            textStyle={{ textAlign: 'center' }}
          />
        ))}
      </View>

      {inSession >= SESSION && (
        <Card style={{ marginTop: 15 }}>
          <Txt>Session complete — 12 cards graded. Your next review set is ready whenever you are.</Txt>
        </Card>
      )}
      {!ready && <Text style={{ opacity: 0 }}>loading</Text>}
    </Shell>
  );
}
