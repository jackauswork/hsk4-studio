import React from 'react';
import { Shell, ScreenHeader, Card, Txt, ProgressRing, StatBar, theme, Text, View, useTheme } from '../lib/ui';
import { vocabulary } from '../data/vocabulary';
import { getProgress, watchProgress, streakFor, emptyProgress } from '../lib/progress';

const DAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function Progress() {
  useTheme();
  const [p, setP] = React.useState(null);

  React.useEffect(() => {
    let alive = true;
    const load = () => getProgress().then((v) => { if (alive) setP(v); });
    load();
    const off = watchProgress(load);
    return () => { alive = false; off && off(); };
  }, []);

  const state = p || emptyProgress();
  const streak = streakFor(state);
  const known = state.cardsKnown || 0;
  const accuracy = Object.entries(state.skills || {}).filter(([, v]) => v && v.attempts > 0);
  const studiedDates = new Set(state.studyDates || []);
  const graded = state.cardsSeen || 0;

  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return (
    <Shell>
      <ScreenHeader eyebrow="Your learning record" title="Progress" sub="Small, regular sessions add up. Everything here is measured from your own study, not estimated." />

      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 }}>
        <View>
          <Text style={{ fontSize: 15, color: theme.colors.muted }}>Words known</Text>
          <Text style={{ fontSize: 29, fontWeight: '800', color: theme.colors.ink, marginTop: 6 }}>
            {known} <Text style={{ fontSize: 16, color: theme.colors.muted }}>/ {vocabulary.length}</Text>
          </Text>
          <Text style={{ color: theme.colors.jade, marginTop: 6 }}>
            {streak ? `${streak}-day streak · keep it going` : 'No streak yet — one card starts it'}
          </Text>
        </View>
        <ProgressRing progress={known / vocabulary.length} size={98} />
      </Card>

      <Card style={{ marginBottom: 13 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink, marginBottom: 8 }}>This week</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {DAY.map((d, i) => {
            const dt = new Date(monday);
            dt.setDate(monday.getDate() + i);
            const hit = studiedDates.has(dt.toISOString().slice(0, 10));
            return (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <View style={{ height: 34, width: 34, borderRadius: 99, backgroundColor: hit ? theme.colors.mint : theme.colors.line, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: hit ? theme.colors.jade : theme.colors.muted }}>{hit ? '✓' : '·'}</Text>
                </View>
                <Text style={{ fontSize: 11, color: theme.colors.muted }}>{d}</Text>
              </View>
            );
          })}
        </View>
        <Txt style={{ color: theme.colors.muted, marginTop: 10, fontSize: 13 }}>
          {graded ? `${graded} cards graded · ${state.reviewedToday || 0} today` : 'No sessions yet'}
        </Txt>
      </Card>

      <Card style={{ marginBottom: 13 }}>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>Skill accuracy</Text>
        {accuracy.length ? (
          accuracy.map(([name, v]) => (
            <StatBar key={name} label={name} value={Math.round((v.correct / v.attempts) * 100)} detail={`${v.correct}/${v.attempts} · ${Math.round((v.correct / v.attempts) * 100)}%`} />
          ))
        ) : (
          <Txt style={{ color: theme.colors.muted, marginTop: 8 }}>
            No sessions yet. Answer practice or test questions and accuracy appears here.
          </Txt>
        )}
      </Card>

      <Card>
        <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.ink }}>Words to revisit</Text>
        <Txt style={{ color: theme.colors.muted, marginBottom: 8 }}>
          {state.lastGrade ? `Last graded ${state.lastGrade.grade} · next in ${state.lastGrade.interval}` : 'Grade a card “Again” and it lands here first.'}
        </Txt>
        {vocabulary.slice(5, 15).map((w) => (
          <View key={w.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: theme.colors.line }}>
            <Text style={{ fontWeight: '700', color: theme.colors.ink }}>
              {w.hanzi} <Text style={{ color: theme.colors.muted, fontWeight: '400' }}>{w.pinyin}</Text>
            </Text>
            <Text style={{ color: theme.colors.muted }}>{w.en}</Text>
          </View>
        ))}
      </Card>
    </Shell>
  );
}
