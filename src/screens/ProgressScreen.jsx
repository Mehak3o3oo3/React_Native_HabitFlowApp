import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, StatusBar
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getHabits } from '../storage/habitStorage';
import { useTheme } from '../context/ThemeContext';

export default function ProgressScreen() {
  const [habits, setHabits] = useState([]);
  const { theme, isDark } = useTheme();
  const today = new Date().toISOString().split('T')[0];

  useFocusEffect(
    useCallback(() => {
      loadHabits();
    }, [])
  );

  const loadHabits = async () => {
    const data = await getHabits();
    setHabits(data);
  };

  const totalHabits = habits.length;
  const completedToday = habits.filter(h => h.completedDates?.includes(today)).length;
  const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0);
  const totalCompletions = habits.reduce((sum, h) => sum + (h.completedDates?.length || 0), 0);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split('T')[0];
    const completed = habits.filter(h => h.completedDates?.includes(dateStr)).length;
    const label = date.toLocaleDateString('en', { weekday: 'short' });
    const isToday = dateStr === today;
    return { dateStr, completed, label, isToday };
  });

  const maxCompleted = Math.max(...last7Days.map(d => d.completed), 1);

  const getLevel = () => {
    if (totalCompletions >= 365) return { level: 10, title: 'Legendary', emoji: '👑', color: '#FFD700' };
    if (totalCompletions >= 200) return { level: 9, title: 'Master', emoji: '🏆', color: '#FF7043' };
    if (totalCompletions >= 100) return { level: 7, title: 'Advanced', emoji: '🚀', color: '#AB47BC' };
    if (totalCompletions >= 50) return { level: 5, title: 'Skilled', emoji: '🔥', color: '#F59E0B' };
    if (totalCompletions >= 20) return { level: 3, title: 'Growing', emoji: '🌿', color: '#10B981' };
    if (totalCompletions >= 10) return { level: 2, title: 'Starter', emoji: '🌱', color: '#00B4D8' };
    return { level: 1, title: 'Beginner', emoji: '👶', color: '#1A6FE8' };
  };

  const level = getLevel();
  const nextLevelAt = [10, 20, 50, 100, 200, 365, 999].find(t => t > totalCompletions) || 999;
  const levelProgress = Math.min((totalCompletions / nextLevelAt) * 100, 100);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Progress</Text>
          <Text style={[styles.subtitle, { color: theme.subText }]}>
            {new Date().toLocaleDateString('en', { month: 'long', year: 'numeric' })}
          </Text>
        </View>

        {/* Level Card */}
        <View style={[styles.levelCard, { backgroundColor: theme.primary }]}>
          <View style={styles.levelDeco1} />
          <View style={styles.levelDeco2} />
          <View style={styles.levelTop}>
            <Text style={styles.levelEmoji}>{level.emoji}</Text>
            <View style={styles.levelInfo}>
              <Text style={styles.levelTitle}>Level {level.level} · {level.title}</Text>
              <Text style={styles.levelSub}>{totalCompletions} XP · {nextLevelAt - totalCompletions} XP to next</Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelBadgeText}>Lv.{level.level}</Text>
            </View>
          </View>
          <View style={styles.levelBarBg}>
            <View style={[styles.levelBarFill, { width: `${levelProgress}%` }]} />
          </View>
        </View>

        {/* Stats Row — all 4 in one line */}
        <View style={[styles.statsRow, { backgroundColor: theme.card }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.primary }]}>{completedToday}/{totalHabits}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Today</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#00B4D8' }]}>{completionRate}%</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Rate</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#F59E0B' }]}>{bestStreak}🔥</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Streak</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#10B981' }]}>{totalCompletions}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Total</Text>
          </View>
        </View>

        {/* Weekly Chart */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Weekly Activity</Text>
        <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
          {habits.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📊</Text>
              <Text style={[styles.emptyText, { color: theme.subText }]}>Add habits to see activity</Text>
            </View>
          ) : (
            <View style={styles.chartInner}>
              {last7Days.map((day, i) => (
                <View key={i} style={styles.barCol}>
                  <Text style={[styles.barCount, { color: theme.subText }]}>
                    {day.completed > 0 ? day.completed : ''}
                  </Text>
                  <View style={styles.barBg}>
                    <View style={[
                      styles.barFill,
                      {
                        height: `${Math.max((day.completed / maxCompleted) * 100, 3)}%`,
                        backgroundColor: day.isToday ? theme.primary : theme.primary + '50',
                      }
                    ]} />
                  </View>
                  <Text style={[
                    styles.barDay,
                    { color: day.isToday ? theme.primary : theme.subText },
                    day.isToday && styles.barDayActive,
                  ]}>
                    {day.label}
                  </Text>
                  {day.isToday && <View style={[styles.activeDot, { backgroundColor: theme.primary }]} />}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Habit Performance */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Habit Performance</Text>
        {habits.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={[styles.emptyText, { color: theme.subText }]}>No habits yet!</Text>
          </View>
        ) : (
          habits.map((habit) => {
            const total = habit.completedDates?.length || 0;
            const days = Math.max(Math.ceil((new Date() - new Date(habit.createdAt)) / 86400000), 1);
            const rate = Math.min(Math.round((total / days) * 100), 100);
            const done = habit.completedDates?.includes(today);
            return (
              <View key={habit.id} style={[styles.habitCard, { backgroundColor: theme.card }]}>
                <View style={[styles.accentBar, { backgroundColor: habit.color || theme.primary }]} />
                <View style={styles.habitRow}>
                  <View style={[styles.habitIcon, { backgroundColor: (habit.color || theme.primary) + '15' }]}>
                    <Text style={styles.habitEmoji}>{habit.icon}</Text>
                  </View>
                  <View style={styles.habitMid}>
                    <Text style={[styles.habitName, { color: theme.text }]}>{habit.name}</Text>
                    <Text style={[styles.habitMeta, { color: theme.subText }]}>
                      {total} done · 🔥 {habit.streak || 0} streak
                    </Text>
                    <View style={[styles.perfBarBg, { backgroundColor: theme.border }]}>
                      <View style={[styles.perfBarFill, {
                        width: `${rate}%`,
                        backgroundColor: habit.color || theme.primary,
                      }]} />
                    </View>
                  </View>
                  <View style={styles.habitRight}>
                    <View style={[styles.doneBadge, {
                      backgroundColor: done ? '#10B98115' : theme.border,
                    }]}>
                      <Text style={[styles.doneText, { color: done ? '#10B981' : theme.subText }]}>
                        {done ? '✓' : '—'}
                      </Text>
                    </View>
                    <Text style={[styles.rateNum, { color: habit.color || theme.primary }]}>
                      {rate}%
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 20 },

  // Header
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },

  // Level Card
  levelCard: {
    marginHorizontal: 20, borderRadius: 22,
    padding: 18, marginBottom: 14,
    elevation: 5, overflow: 'hidden',
  },
  levelDeco1: {
    position: 'absolute', width: 160, height: 160,
    borderRadius: 80, backgroundColor: '#ffffff0D',
    top: -50, right: -30,
  },
  levelDeco2: {
    position: 'absolute', width: 100, height: 100,
    borderRadius: 50, backgroundColor: '#ffffff08',
    bottom: -20, left: -20,
  },
  levelTop: {
    flexDirection: 'row', alignItems: 'center',
    gap: 12, marginBottom: 14,
  },
  levelEmoji: { fontSize: 36 },
  levelInfo: { flex: 1 },
  levelTitle: { fontSize: 16, fontWeight: '800', color: '#fff' },
  levelSub: { fontSize: 12, color: '#ffffffAA', marginTop: 2 },
  levelBadge: {
    backgroundColor: '#ffffff25',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 10,
  },
  levelBadgeText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  levelBarBg: {
    height: 6, backgroundColor: '#ffffff25',
    borderRadius: 3, overflow: 'hidden',
  },
  levelBarFill: {
    height: '100%', backgroundColor: '#fff',
    borderRadius: 3,
  },

  // Stats Row — single line
  statsRow: {
    marginHorizontal: 20, borderRadius: 18,
    padding: 16, marginBottom: 24,
    flexDirection: 'row', alignItems: 'center',
    elevation: 2,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, height: 32, marginHorizontal: 4 },

  // Chart
  sectionTitle: {
    fontSize: 17, fontWeight: '800',
    paddingHorizontal: 20, marginBottom: 12,
  },
  chartCard: {
    marginHorizontal: 20, borderRadius: 20,
    padding: 18, marginBottom: 24, elevation: 2,
  },
  chartInner: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 130,
  },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  barCount: { fontSize: 10, fontWeight: '700', marginBottom: 4, height: 14 },
  barBg: {
    width: 26, height: 90,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  barFill: { width: '100%', borderRadius: 6 },
  barDay: { fontSize: 11, marginTop: 6 },
  barDayActive: { fontWeight: '800' },
  activeDot: {
    width: 4, height: 4,
    borderRadius: 2, marginTop: 2,
  },

  // Empty
  emptyBox: { alignItems: 'center', paddingVertical: 24 },
  emptyCard: {
    marginHorizontal: 20, borderRadius: 18,
    padding: 24, alignItems: 'center', elevation: 2,
  },
  emptyEmoji: { fontSize: 36, marginBottom: 8 },
  emptyText: { fontSize: 14 },

  // Habit Card
  habitCard: {
    marginHorizontal: 20, borderRadius: 16,
    marginBottom: 10, elevation: 2,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute', left: 0,
    top: 0, bottom: 0, width: 4,
  },
  habitRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, padding: 14, paddingLeft: 18,
  },
  habitIcon: {
    width: 42, height: 42, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  habitEmoji: { fontSize: 22 },
  habitMid: { flex: 1 },
  habitName: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  habitMeta: { fontSize: 11, marginBottom: 8 },
  perfBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  perfBarFill: { height: '100%', borderRadius: 3 },
  habitRight: { alignItems: 'center', gap: 4 },
  doneBadge: {
    width: 28, height: 28, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  doneText: { fontSize: 14, fontWeight: '800' },
  rateNum: { fontSize: 12, fontWeight: '800' },
});