import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, TouchableOpacity, Alert, StatusBar
} from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { getHabits, saveHabits } from '../storage/habitStorage';
import { useTheme } from '../context/ThemeContext';
import { cancelHabitNotification } from '../utils/notificationService';

export default function DetailScreen() {
  const [habit, setHabit] = useState(null);
  const navigation = useNavigation();
  const route = useRoute();
  const { habitId } = route.params;
  const { theme, isDark } = useTheme();

  useFocusEffect(
    useCallback(() => {
      loadHabit();
    }, [])
  );

  const loadHabit = async () => {
    const habits = await getHabits();
    const found = habits.find(h => h.id === habitId);
    setHabit(found);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${habit?.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await cancelHabitNotification(habitId);
            const habits = await getHabits();
            const updated = habits.filter(h => h.id !== habitId);
            await saveHabits(updated);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const getLast30Days = () => {
    return Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      const dateStr = date.toISOString().split('T')[0];
      const completed = habit?.completedDates?.includes(dateStr);
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      return { dateStr, completed, isToday };
    });
  };

  if (!habit) return null;

  const totalCompleted = habit.completedDates?.length || 0;
  const daysSinceCreated = Math.max(
    Math.ceil((new Date() - new Date(habit.createdAt)) / (1000 * 60 * 60 * 24)), 1
  );
  const successRate = Math.min(Math.round((totalCompleted / daysSinceCreated) * 100), 100);
  const last30 = getLast30Days();
  const last30Completed = last30.filter(d => d.completed).length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: theme.card }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={[styles.backIcon, { color: theme.text }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Habit Detail</Text>
          <TouchableOpacity
            style={[styles.deleteBtn, { backgroundColor: '#EF444415' }]}
            onPress={handleDelete}
            activeOpacity={0.7}
          >
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>

        {/* Hero Info Card */}
        <View style={[styles.heroCard, { backgroundColor: habit.color || theme.primary }]}>
          <View style={styles.heroDeco1} />
          <View style={styles.heroDeco2} />
          <View style={styles.heroTop}>
            <View style={[styles.heroIconBox, { backgroundColor: '#ffffff20' }]}>
              <Text style={styles.heroIcon}>{habit.icon}</Text>
            </View>
            <View style={styles.heroInfo}>
              <Text style={styles.heroName}>{habit.name}</Text>
              <Text style={styles.heroCategory}>{habit.category || 'General'}</Text>
              <Text style={styles.heroStarted}>
                Started {new Date(habit.createdAt).toLocaleDateString('en', {
                  month: 'long', day: 'numeric', year: 'numeric'
                })}
              </Text>
            </View>
          </View>
          {habit.reminder && (
            <View style={styles.reminderBadge}>
              <Text style={styles.reminderBadgeText}>
                🔔 Reminder at {String(habit.reminder.hour).padStart(2, '0')}:{String(habit.reminder.minute).padStart(2, '0')}
              </Text>
            </View>
          )}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: habit.color || theme.primary }]}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statNum}>{habit.streak || 0}</Text>
            <Text style={styles.statLabel}>Current Streak</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <Text style={styles.statEmoji}>✅</Text>
            <Text style={[styles.statNum, { color: theme.text }]}>{totalCompleted}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Total Done</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <Text style={styles.statEmoji}>📈</Text>
            <Text style={[styles.statNum, { color: theme.text }]}>{successRate}%</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Success Rate</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.card }]}>
            <Text style={styles.statEmoji}>📅</Text>
            <Text style={[styles.statNum, { color: theme.text }]}>{last30Completed}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Last 30 Days</Text>
          </View>
        </View>

        {/* Success Rate Bar */}
        <View style={[styles.rateCard, { backgroundColor: theme.card }]}>
          <View style={styles.rateTop}>
            <Text style={[styles.rateTitle, { color: theme.text }]}>Overall Progress</Text>
            <Text style={[styles.ratePercent, { color: habit.color || theme.primary }]}>
              {successRate}%
            </Text>
          </View>
          <View style={[styles.rateBarBg, { backgroundColor: theme.border }]}>
            <View style={[styles.rateBarFill, {
              width: `${successRate}%`,
              backgroundColor: habit.color || theme.primary,
            }]} />
          </View>
          <Text style={[styles.rateSub, { color: theme.subText }]}>
            {totalCompleted} completions over {daysSinceCreated} days
          </Text>
        </View>

        {/* 30 Day Heatmap */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Last 30 Days</Text>
        <View style={[styles.heatmapCard, { backgroundColor: theme.card }]}>
          <View style={styles.heatmap}>
            {last30.map((day, index) => (
              <View
                key={index}
                style={[
                  styles.heatBox,
                  {
                    backgroundColor: day.completed
                      ? habit.color || theme.primary
                      : theme.border,
                    borderWidth: day.isToday ? 2 : 0,
                    borderColor: habit.color || theme.primary,
                  }
                ]}
              />
            ))}
          </View>
          <View style={styles.heatLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: theme.border }]} />
              <Text style={[styles.legendText, { color: theme.subText }]}>Missed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: habit.color || theme.primary }]} />
              <Text style={[styles.legendText, { color: theme.subText }]}>Completed</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, {
                backgroundColor: 'transparent',
                borderWidth: 2,
                borderColor: habit.color || theme.primary,
              }]} />
              <Text style={[styles.legendText, { color: theme.subText }]}>Today</Text>
            </View>
          </View>
        </View>

        {/* Recent History */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent History</Text>
        {habit.completedDates?.length === 0 ? (
          <View style={[styles.emptyHistory, { backgroundColor: theme.card }]}>
            <Text style={styles.emptyHistoryEmoji}>💪</Text>
            <Text style={[styles.emptyHistoryText, { color: theme.subText }]}>
              No completions yet. Start today!
            </Text>
          </View>
        ) : (
          [...habit.completedDates]
            .sort((a, b) => new Date(b) - new Date(a))
            .slice(0, 10)
            .map((date, index) => (
              <View key={index} style={[styles.historyRow, { backgroundColor: theme.card }]}>
                <View style={[styles.historyDot, { backgroundColor: (habit.color || theme.primary) + '20' }]}>
                  <Text style={styles.historyDotText}>✅</Text>
                </View>
                <View style={styles.historyInfo}>
                  <Text style={[styles.historyDate, { color: theme.text }]}>
                    {new Date(date).toLocaleDateString('en', {
                      weekday: 'long', month: 'long', day: 'numeric'
                    })}
                  </Text>
                  <Text style={[styles.historyDay, { color: theme.subText }]}>
                    Day {habit.completedDates.indexOf(date) + 1} completed
                  </Text>
                </View>
                <View style={[styles.historyBadge, { backgroundColor: (habit.color || theme.primary) + '15' }]}>
                  <Text style={[styles.historyBadgeText, { color: habit.color || theme.primary }]}>
                    ✓
                  </Text>
                </View>
              </View>
            ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', elevation: 2,
  },
  backIcon: { fontSize: 20 },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  deleteBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  deleteIcon: { fontSize: 18 },

  // Hero Card
  heroCard: {
    marginHorizontal: 20, borderRadius: 24,
    padding: 20, marginBottom: 16,
    elevation: 6, overflow: 'hidden',
  },
  heroDeco1: {
    position: 'absolute', width: 150, height: 150,
    borderRadius: 75, backgroundColor: '#ffffff0D',
    top: -40, right: -30,
  },
  heroDeco2: {
    position: 'absolute', width: 100, height: 100,
    borderRadius: 50, backgroundColor: '#ffffff08',
    bottom: -20, left: -20,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroIconBox: {
    width: 60, height: 60, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  heroIcon: { fontSize: 30 },
  heroInfo: { flex: 1 },
  heroName: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 4 },
  heroCategory: { fontSize: 13, color: '#ffffffBB', marginBottom: 4 },
  heroStarted: { fontSize: 12, color: '#ffffff88' },
  reminderBadge: {
    marginTop: 14, paddingVertical: 6,
    paddingHorizontal: 12, backgroundColor: '#ffffff20',
    borderRadius: 10, alignSelf: 'flex-start',
  },
  reminderBadgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 10, paddingHorizontal: 20, marginBottom: 16,
  },
  statCard: {
    flex: 1, minWidth: '45%', borderRadius: 18,
    padding: 16, alignItems: 'center', elevation: 2,
  },
  statEmoji: { fontSize: 24, marginBottom: 8 },
  statNum: { fontSize: 22, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: 11, color: '#ffffffBB', marginTop: 4, textAlign: 'center' },

  // Rate Card
  rateCard: {
    marginHorizontal: 20, borderRadius: 18,
    padding: 16, marginBottom: 24, elevation: 2,
  },
  rateTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  rateTitle: { fontSize: 15, fontWeight: '700' },
  ratePercent: { fontSize: 18, fontWeight: '800' },
  rateBarBg: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  rateBarFill: { height: '100%', borderRadius: 4 },
  rateSub: { fontSize: 12 },

  // Section Title
  sectionTitle: {
    fontSize: 18, fontWeight: '800',
    paddingHorizontal: 20, marginBottom: 12,
  },

  // Heatmap
  heatmapCard: {
    marginHorizontal: 20, borderRadius: 18,
    padding: 16, marginBottom: 24, elevation: 2,
  },
  heatmap: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 12 },
  heatBox: { width: 28, height: 28, borderRadius: 6 },
  heatLegend: { flexDirection: 'row', gap: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendBox: { width: 12, height: 12, borderRadius: 3 },
  legendText: { fontSize: 11 },

  // History
  historyRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 12, marginHorizontal: 20, borderRadius: 14,
    padding: 14, marginBottom: 8, elevation: 2,
  },
  historyDot: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  historyDotText: { fontSize: 18 },
  historyInfo: { flex: 1 },
  historyDate: { fontSize: 14, fontWeight: '600' },
  historyDay: { fontSize: 12, marginTop: 2 },
  historyBadge: {
    width: 30, height: 30, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  historyBadgeText: { fontSize: 16, fontWeight: 'bold' },

  // Empty History
  emptyHistory: {
    marginHorizontal: 20, borderRadius: 18,
    padding: 24, alignItems: 'center', elevation: 2,
  },
  emptyHistoryEmoji: { fontSize: 36, marginBottom: 8 },
  emptyHistoryText: { fontSize: 14 },
});
