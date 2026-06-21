import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, TouchableOpacity, StatusBar
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getHabits } from '../storage/habitStorage';
import { useTheme } from '../context/ThemeContext';

const ACHIEVEMENTS = [
  { id: 'first', title: 'First Step', desc: 'Create your first habit', emoji: '👶', color: '#1A6FE8', req: { type: 'habitCount', value: 1 } },
  { id: 'trio', title: 'Trio', desc: 'Create 3 habits', emoji: '🎯', color: '#00B4D8', req: { type: 'habitCount', value: 3 } },
  { id: 'five', title: 'High Five', desc: 'Create 5 habits', emoji: '🖐️', color: '#10B981', req: { type: 'habitCount', value: 5 } },
  { id: 'streak3', title: 'Getting Started', desc: '3 day streak', emoji: '🌱', color: '#43B89C', req: { type: 'streak', value: 3 } },
  { id: 'streak7', title: 'Week Warrior', desc: '7 day streak', emoji: '⚡', color: '#F59E0B', req: { type: 'streak', value: 7 } },
  { id: 'streak14', title: 'Two Week Hero', desc: '14 day streak', emoji: '🔥', color: '#FF7043', req: { type: 'streak', value: 14 } },
  { id: 'streak21', title: 'Habit Former', desc: '21 day streak', emoji: '💪', color: '#EF4444', req: { type: 'streak', value: 21 } },
  { id: 'streak30', title: 'Month Master', desc: '30 day streak', emoji: '👑', color: '#AB47BC', req: { type: 'streak', value: 30 } },
  { id: 'done10', title: 'Consistent', desc: '10 total completions', emoji: '✅', color: '#10B981', req: { type: 'total', value: 10 } },
  { id: 'done50', title: 'Dedicated', desc: '50 total completions', emoji: '🌟', color: '#F59E0B', req: { type: 'total', value: 50 } },
  { id: 'done100', title: 'Centurion', desc: '100 total completions', emoji: '💯', color: '#FF7043', req: { type: 'total', value: 100 } },
  { id: 'done365', title: 'Year Round', desc: '365 total completions', emoji: '🏆', color: '#FFD700', req: { type: 'total', value: 365 } },
];

const LEVELS = [
  { min: 0, title: 'Beginner', emoji: '👶', color: '#1A6FE8' },
  { min: 10, title: 'Starter', emoji: '🌱', color: '#00B4D8' },
  { min: 20, title: 'Growing', emoji: '🌿', color: '#10B981' },
  { min: 50, title: 'Skilled', emoji: '🔥', color: '#F59E0B' },
  { min: 100, title: 'Advanced', emoji: '🚀', color: '#AB47BC' },
  { min: 200, title: 'Master', emoji: '🏆', color: '#FF7043' },
  { min: 365, title: 'Legendary', emoji: '👑', color: '#FFD700' },
];

export default function AchievementsScreen() {
  const { theme, isDark } = useTheme();
  const [habits, setHabits] = useState([]);
  const [earnedIds, setEarnedIds] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await getHabits();
    setHabits(data);
    const earned = checkAchievements(data);
    setEarnedIds(earned);
  };

  const checkAchievements = (habits) => {
    const total = habits.reduce((s, h) => s + (h.completedDates?.length || 0), 0);
    const maxStreak = habits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
    const count = habits.length;
    return ACHIEVEMENTS
      .filter(a => {
        if (a.req.type === 'habitCount') return count >= a.req.value;
        if (a.req.type === 'streak') return maxStreak >= a.req.value;
        if (a.req.type === 'total') return total >= a.req.value;
        return false;
      })
      .map(a => a.id);
  };

  const totalCompletions = habits.reduce((s, h) => s + (h.completedDates?.length || 0), 0);
  const level = [...LEVELS].reverse().find(l => totalCompletions >= l.min) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.min > totalCompletions);
  const nextAt = nextLevel?.min || 365;
  const levelProgress = Math.min((totalCompletions / nextAt) * 100, 100);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Achievements</Text>
          <Text style={[styles.subtitle, { color: theme.subText }]}>Your progress & badges</Text>
        </View>

        {/* Level Card */}
        <View style={[styles.levelCard, { backgroundColor: level.color + '18', borderColor: level.color + '40' }]}>
          <Text style={styles.levelEmoji}>{level.emoji}</Text>
          <View style={styles.levelInfo}>
            <Text style={[styles.levelTitle, { color: theme.text }]}>{level.title}</Text>
            <Text style={[styles.levelSub, { color: theme.subText }]}>
              {totalCompletions} XP · {nextAt - totalCompletions} to next
            </Text>
            <View style={[styles.levelBarBg, { backgroundColor: theme.border }]}>
              <View style={[styles.levelBarFill, { width: `${levelProgress}%`, backgroundColor: level.color }]} />
            </View>
          </View>
          <View style={[styles.xpBadge, { backgroundColor: level.color }]}>
            <Text style={styles.xpText}>{totalCompletions} XP</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={[styles.statsRow, { backgroundColor: theme.card }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.primary }]}>{earnedIds.length}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Earned</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#F59E0B' }]}>{ACHIEVEMENTS.length - earnedIds.length}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Locked</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#10B981' }]}>{totalCompletions}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Total XP</Text>
          </View>
        </View>

        {/* Badges Grid */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>All Badges</Text>
        <View style={styles.grid}>
          {ACHIEVEMENTS.map(a => {
            const earned = earnedIds.includes(a.id);
            return (
              <View
                key={a.id}
                style={[
                  styles.badge,
                  { backgroundColor: theme.card },
                  earned && { borderColor: a.color, borderWidth: 2 }
                ]}
              >
                {earned && (
                  <View style={[styles.earnedCheck, { backgroundColor: a.color }]}>
                    <Text style={styles.earnedCheckText}>✓</Text>
                  </View>
                )}
                <View style={[styles.badgeIconBox, { backgroundColor: earned ? a.color + '20' : theme.border }]}>
                  <Text style={[styles.badgeEmoji, { opacity: earned ? 1 : 0.3 }]}>{a.emoji}</Text>
                  {!earned && <Text style={styles.lockIcon}>🔒</Text>}
                </View>
                <Text style={[styles.badgeTitle, { color: earned ? theme.text : theme.subText }]}>
                  {a.title}
                </Text>
                <Text style={[styles.badgeDesc, { color: theme.subText }]}>{a.desc}</Text>
              </View>
            );
          })}
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  levelCard: { marginHorizontal: 20, borderRadius: 20, padding: 16, marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, elevation: 2 },
  levelEmoji: { fontSize: 40 },
  levelInfo: { flex: 1 },
  levelTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  levelSub: { fontSize: 12, marginBottom: 8 },
  levelBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  levelBarFill: { height: '100%', borderRadius: 3 },
  xpBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  xpText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  statsRow: { marginHorizontal: 20, borderRadius: 18, padding: 14, marginBottom: 24, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', marginBottom: 3 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, height: 30 },
  sectionTitle: { fontSize: 17, fontWeight: '800', paddingHorizontal: 20, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20, gap: 10 },
  badge: { width: '47%', borderRadius: 16, padding: 14, alignItems: 'center', elevation: 2, position: 'relative' },
  earnedCheck: { position: 'absolute', top: 8, right: 8, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  earnedCheckText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  badgeIconBox: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 10, position: 'relative' },
  badgeEmoji: { fontSize: 30 },
  lockIcon: { position: 'absolute', bottom: -2, right: -2, fontSize: 14 },
  badgeTitle: { fontSize: 13, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  badgeDesc: { fontSize: 11, textAlign: 'center', lineHeight: 15 },
});