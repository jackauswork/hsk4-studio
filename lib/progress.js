import { getJSON, setJSON, subscribe } from './store';
const KEY = 'hsk4.progress';
const dateKey = () => new Date().toISOString().slice(0, 10);
export const emptyProgress = () => ({ cardsSeen: 0, cardsKnown: 0, reviewedToday: 0, reviewedDate: dateKey(), studyDates: [], skills: {}, gradeCounts: {'1 day':0,'3 days':0,'7 days':0,'16 days':0} });
export async function getProgress() {
  const p = { ...emptyProgress(), ...(await getJSON(KEY, {})) };
  if (p.reviewedDate !== dateKey()) { p.reviewedToday = 0; p.reviewedDate = dateKey(); }
  return p;
}
export async function gradeCard(grade, interval) {
  const p = await getProgress();
  p.cardsSeen++; if (grade !== 'Again') p.cardsKnown++;
  p.reviewedToday++; p.reviewedDate = dateKey(); p.gradeCounts = { ...emptyProgress().gradeCounts, ...(p.gradeCounts || {}) }; p.gradeCounts[interval] = (p.gradeCounts[interval] || 0) + 1;
  if (!p.studyDates.includes(dateKey())) p.studyDates.push(dateKey());
  p.lastGrade = { grade, interval, at: Date.now() };
  await setJSON(KEY, p); return p;
}
export async function recordSkill(skill, correct) {
  const p = await getProgress(); const s = p.skills[skill] || { attempts: 0, correct: 0 };
  s.attempts++; if (correct) s.correct++; p.skills = { ...p.skills, [skill]: s };
  if (!p.studyDates.includes(dateKey())) p.studyDates.push(dateKey());
  await setJSON(KEY, p); return p;
}
export function streakFor(p) {
  const dates = new Set(p.studyDates || []); let n = 0; const d = new Date();
  if (!dates.has(dateKey())) d.setDate(d.getDate() - 1);
  while (dates.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const watchProgress = subscribe;
