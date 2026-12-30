import React from 'react';
import { Link } from 'expo-router';
import { Shell, Txt, Card, PrimaryButton, ScreenHeader, ProgressRing, theme, View, Text, useTheme } from '../lib/ui';
import { vocabulary } from '../data/vocabulary';
import { getProgress, watchProgress, streakFor } from '../lib/progress';

export default function Home() {
  useTheme();
  const [p, setP] = React.useState(null);

  React.useEffect(() => {
    let alive = true;
    const load = () => getProgress().then((v) => { if (alive) setP(v); });
    load();
    const off = watchProgress(load);
    return () => { alive = false; off && off(); };
  }, []);

  const seen = p?.cardsKnown || 0;
  const pct = Math.round((seen / vocabulary.length) * 100);
  const streak = p ? streakFor(p) : 0;
  const todayLeft = Math.max(0, 12 - (p?.reviewedToday || 0));
  // The ring shows how much of this session's twelve cards is done, so it starts at 0 on a fresh install.
  const sessionPct = Math.min(100, Math.round(((12 - todayLeft) / 12) * 100));

  return (
    <Shell>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <View>
          <Text style={{ fontSize: 13, color: theme.colors.jade, fontWeight: '800', letterSpacing: 1 }}>HSK 4 STUDIO</Text>
          <Text style={{ fontSize: 16, color: theme.colors.muted, marginTop: 5 }}>Good morning, learner</Text>
        </View>
        <Text style={{ fontSize: 28, color: theme.colors.goldText }}>☀︎</Text>
      </View>

      <Text style={{ fontSize: 32, fontWeight: '800', lineHeight: 39, color: theme.colors.ink }}>
        A little Chinese,{'\n'}a stronger you.
      </Text>
      <Txt style={{ color: theme.colors.muted, marginTop: 8, marginBottom: 22 }}>All four skills, one calm app.</Txt>

      <Card style={{ backgroundColor: theme.colors.jade, borderColor: theme.colors.jade, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={{ color: theme.colors.onJade, fontWeight: '700', opacity: 0.85 }}>YOUR NEXT STEP</Text>
          <Text style={{ color: theme.colors.onJade, fontSize: 20, fontWeight: '800', marginTop: 7 }}>
            {todayLeft > 0 ? `Review ${todayLeft} words` : 'Session done'}
          </Text>
          <Text style={{ color: theme.colors.onJade, opacity: 0.85, marginTop: 4 }}>
            {todayLeft > 0 ? '6 minutes · Vocabulary' : `${seen} of ${vocabulary.length} words known`}
          </Text>
          <Link href="/flashcards" asChild>
            <PrimaryButton title="Continue →" style={{ alignSelf: 'flex-start', marginTop: 16, backgroundColor: theme.colors.gold }} />
          </Link>
        </View>
        <ProgressRing progress={sessionPct / 100} size={86} textColor={theme.colors.onJade} trackColor='rgba(255,255,255,0.28)' />
      </Card>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
        {[['🔥', String(streak), 'day streak'], ['学', `${vocabulary.length}`, 'words loaded']].map((x) => (
          <Card key={x[2]} style={{ flex: 1, padding: 15 }}>
            <Text style={{ fontSize: 21 }}>
              {x[0]} <Text style={{ fontWeight: '800', color: theme.colors.ink }}>{x[1]}</Text>
            </Text>
            <Text style={{ fontSize: 12, color: theme.colors.muted, marginTop: 4 }}>{x[2]}</Text>
          </Card>
        ))}
      </View>

      <ScreenHeader eyebrow="Made for today" title="Your daily plan" sub={`A balanced 20-minute session keeps progress steady. ${seen ? `You know ${seen} of ${vocabulary.length} words (${pct}%).` : 'Nothing measured yet — your first card starts the record.'}`} />

      {[
        ['01', 'Word review', `${Math.min(12, todayLeft || 12)} cards · 6 min`, '/flashcards'],
        ['02', 'Grammar focus', '把 and result complements · 7 min', '/grammar'],
        ['03', 'Reading break', 'A community book room · 7 min', '/reading'],
      ].map(([n, t, s, h]) => (
        <Link key={n} href={h} asChild>
          <Card style={{ marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 15 }}>
            <Text style={{ color: theme.colors.goldText, fontWeight: '800' }}>{n}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: theme.colors.ink }}>{t}</Text>
              <Text style={{ fontSize: 13, color: theme.colors.muted, marginTop: 2 }}>{s}</Text>
            </View>
            <Text style={{ color: theme.colors.jade, fontSize: 20 }}>›</Text>
          </Card>
        </Link>
      ))}
    </Shell>
  );
}
