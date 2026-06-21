import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, SafeAreaView, Animated, StatusBar
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getHabits, saveHabits } from '../storage/habitStorage';
import { useTheme } from '../context/ThemeContext';
import { QUOTES } from '../data/quotes';

export default function HomeScreen({ onOpenMenu }) {
  const [habits, setHabits] = useState([]);
  const [quote, setQuote] = useState(QUOTES[0]);
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();
  const fade = useRef(new Animated.Value(0)).current;
  const today = new Date().toISOString().split('T')[0];

  useFocusEffect(
    useCallback(() => {
      load();
      setQuoteOfDay();
      animate();
    }, [])
  );

  const animate = () => {
    fade.setValue(0);
    Animated.timing(fade, {
      toValue: 1, duration: 400, useNativeDriver: true,
    }).start();
  };

  const load = async () => {
    const data = await getHabits();
    setHabits(data);
  };

  const setQuoteOfDay = () => {
    const index = new Date().getDate() % QUOTES.length;
    setQuote(QUOTES[index]);
  };

  const toggleHabit = async (id) => {
    const updated = habits.map((h) => {
      if (h.id !== id) return h;
      const done = h.completedDates?.includes(today);
      let dates = h.completedDates || [];
      let streak = h.streak || 0;
      if (done) {
        dates = dates.filter((d) => d !== today);
        streak = Math.max(0, streak - 1);
      } else {
        dates = [...dates, today];
        streak += 1;
      }
      return { ...h, completedDates: dates, streak };
    });
    setHabits(updated);
    await saveHabits(updated);
  };

  const completed = habits.filter(h => h.completedDates?.includes(today)).length;
  const total = habits.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning ☀️';
    if (h < 17) return 'Good Afternoon 🌤️';
    if (h < 21) return 'Good Evening 🌆';
    return 'Good Night 🌙';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#1A6FE8"
        translucent={false}
      />

      <Animated.View style={{ flex: 1, opacity: fade }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >

          {/* ── HEADER ── */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: theme.subText }]}>
                {getGreeting()}
              </Text>
              <Text style={[styles.title, { color: theme.text }]}>
                HabitFlow
              </Text>
            </View>
            <TouchableOpacity
              onPress={onOpenMenu}
              style={[styles.menuBtn, { backgroundColor: theme.card }]}
              activeOpacity={0.7}
            >
              <View style={styles.hamburger}>
                <View style={[styles.line, { backgroundColor: theme.text }]} />
                <View style={[styles.line, styles.lineShort, { backgroundColor: theme.text }]} />
                <View style={[styles.line, { backgroundColor: theme.text }]} />
              </View>
            </TouchableOpacity>
          </View>

          {/* ── PROGRESS CARD ── */}
          <View style={[styles.progressCard, { backgroundColor: theme.primary }]}>
            <View style={styles.progressDeco} />
            <View style={styles.progressDeco2} />
            <View style={styles.progressRow}>
              <View style={styles.progressLeft}>
                <Text style={styles.progressLabel}>Today's Progress</Text>
                <Text style={styles.progressCount}>
                  {completed}/{total} habits done
                </Text>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${progress}%` }]} />
                </View>
              </View>
              <View style={styles.progressCircle}>
                <Text style={styles.progressPct}>{progress}%</Text>
                <Text style={styles.progressDone}>done</Text>
              </View>
            </View>
            {/* Mini stats */}
            <View style={styles.miniStats}>
              <View style={styles.miniStat}>
                <Text style={styles.miniNum}>{completed}</Text>
                <Text style={styles.miniLabel}>Done</Text>
              </View>
              <View style={styles.miniLine} />
              <View style={styles.miniStat}>
                <Text style={styles.miniNum}>{total - completed}</Text>
                <Text style={styles.miniLabel}>Left</Text>
              </View>
              <View style={styles.miniLine} />
              <View style={styles.miniStat}>
                <Text style={styles.miniNum}>{total}</Text>
                <Text style={styles.miniLabel}>Total</Text>
              </View>
            </View>
          </View>

          {/* ── QUOTE CARD ── */}
          <View style={[styles.quoteCard, { backgroundColor: theme.card }]}>
            <View style={styles.quoteGlow} />
            <Text style={[styles.quoteBadge, { color: theme.primary }]}>
              ✦ Daily Inspiration
            </Text>
            <Text style={[styles.quoteMark, { color: theme.primary + '20' }]}>"</Text>
            <Text style={[styles.quoteText, { color: theme.text }]}>
              {quote.text}
            </Text>
            <Text style={[styles.quoteAuthor, { color: theme.primary }]}>
              — {quote.author}
            </Text>
          </View>

          {/* ── HABITS HEADER ── */}
          <View style={styles.sectionRow}>
            <View>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Your Habits
              </Text>
              <Text style={[styles.sectionSub, { color: theme.subText }]}>
                {new Date().toLocaleDateString('en', { weekday: 'long' })}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: theme.primary }]}
              onPress={() => navigation.navigate('AddHabitStack')}
              activeOpacity={0.85}
            >
              <Text style={styles.addBtnText}>+ Add</Text>
            </TouchableOpacity>
          </View>

          {/* ── EMPTY ── */}
          {habits.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
              <Text style={styles.emptyEmoji}>🌱</Text>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                Start Your Journey
              </Text>
              <Text style={[styles.emptySub, { color: theme.subText }]}>
                Create your first habit and build consistency
              </Text>
              <TouchableOpacity
                style={[styles.emptyBtn, { backgroundColor: theme.primary }]}
                onPress={() => navigation.navigate('AddHabitStack')}
                activeOpacity={0.85}
              >
                <Text style={styles.emptyBtnText}>✦ Create First Habit</Text>
              </TouchableOpacity>
            </View>
          ) : (
            habits.map((h) => (
              <TouchableOpacity
                key={h.id}
                onPress={() => navigation.navigate('Detail', { habitId: h.id })}
                style={[styles.habitCard, { backgroundColor: theme.card }]}
                activeOpacity={0.85}
              >
                {/* Color accent bar */}
                <View style={[styles.accentBar, { backgroundColor: h.color || theme.primary }]} />

                {/* Icon */}
                <View style={[styles.iconBox, { backgroundColor: (h.color || theme.primary) + '15' }]}>
                  <Text style={styles.iconEmoji}>{h.icon || '⭐'}</Text>
                </View>

                {/* Info */}
                <View style={styles.habitInfo}>
                  <Text style={[styles.habitName, { color: theme.text }]}>
                    {h.name}
                  </Text>
                  <View style={styles.habitMeta}>
                    <Text style={[styles.habitStreak, { color: theme.subText }]}>
                      🔥 {h.streak || 0} day streak
                    </Text>
                    {h.category && (
                      <View style={[styles.catTag, { backgroundColor: (h.color || theme.primary) + '15' }]}>
                        <Text style={[styles.catTagText, { color: h.color || theme.primary }]}>
                          {h.category}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Checkbox */}
                <TouchableOpacity
                  style={[
                    styles.checkbox,
                    { borderColor: h.color || theme.primary },
                    h.completedDates?.includes(today) && {
                      backgroundColor: h.color || theme.primary
                    }
                  ]}
                  onPress={() => toggleHabit(h.id)}
                  activeOpacity={0.7}
                >
                  {h.completedDates?.includes(today) && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}

        </ScrollView>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 30 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  greeting: { fontSize: 13, fontWeight: '500', marginBottom: 2 },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  menuBtn: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    elevation: 2,
  },
  hamburger: { gap: 5 },
  line: { width: 20, height: 2, borderRadius: 2 },
  lineShort: { width: 14 },

  // Progress Card
  progressCard: {
    marginHorizontal: 20, borderRadius: 22,
    padding: 18, marginBottom: 16,
    elevation: 5, overflow: 'hidden',
  },
  progressDeco: {
    position: 'absolute', width: 160, height: 160,
    borderRadius: 80, backgroundColor: '#ffffff0D',
    top: -50, right: -30,
  },
  progressDeco2: {
    position: 'absolute', width: 90, height: 90,
    borderRadius: 45, backgroundColor: '#ffffff08',
    bottom: -20, left: -10,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressLeft: { flex: 1, marginRight: 14 },
  progressLabel: {
    fontSize: 13, fontWeight: '700',
    color: '#ffffffCC', marginBottom: 4,
  },
  progressCount: {
    fontSize: 11, color: '#ffffff88', marginBottom: 12,
  },
  barBg: {
    height: 6, backgroundColor: '#ffffff25',
    borderRadius: 3, overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: '#fff', borderRadius: 3 },
  progressCircle: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: '#ffffff18',
    borderWidth: 2, borderColor: '#ffffff30',
    alignItems: 'center', justifyContent: 'center',
  },
  progressPct: { fontSize: 18, fontWeight: '800', color: '#fff' },
  progressDone: { fontSize: 10, color: '#ffffffAA' },

  // Mini Stats
  miniStats: {
    flexDirection: 'row',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#ffffff15',
  },
  miniStat: { flex: 1, alignItems: 'center' },
  miniNum: { fontSize: 16, fontWeight: '800', color: '#fff' },
  miniLabel: { fontSize: 10, color: '#ffffff77', marginTop: 2 },
  miniLine: { width: 1, backgroundColor: '#ffffff20' },

  // Quote Card
  quoteCard: {
    marginHorizontal: 20, borderRadius: 20,
    padding: 20, marginBottom: 22,
    elevation: 3, overflow: 'hidden',
  },
  quoteGlow: {
    position: 'absolute', top: -30, right: -30,
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#1A6FE812',
  },
  quoteBadge: { fontSize: 11, fontWeight: '700', marginBottom: 10 },
  quoteMark: {
    position: 'absolute', right: 16, top: 10,
    fontSize: 44, fontWeight: '800',
  },
  quoteText: {
    fontSize: 15, lineHeight: 24,
    fontWeight: '600', marginBottom: 10,
  },
  quoteAuthor: { fontSize: 13, fontWeight: '700' },

  // Section
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  sectionSub: { fontSize: 13, marginTop: 2 },
  addBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 12, elevation: 2,
  },
  addBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },

  // Empty
  emptyCard: {
    marginHorizontal: 20, borderRadius: 22,
    padding: 30, alignItems: 'center', elevation: 2,
  },
  emptyEmoji: { fontSize: 48, marginBottom: 14 },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginBottom: 8 },
  emptySub: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 22 },
  emptyBtn: { paddingHorizontal: 28, paddingVertical: 13, borderRadius: 14, elevation: 3 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  // Habit Card
  habitCard: {
    marginHorizontal: 20, borderRadius: 16,
    padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center',
    gap: 10, elevation: 2, overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute', left: 0,
    top: 0, bottom: 0, width: 4,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  iconBox: {
    width: 46, height: 46, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
    marginLeft: 8,
  },
  iconEmoji: { fontSize: 24 },
  habitInfo: { flex: 1 },
  habitName: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  habitMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  habitStreak: { fontSize: 12 },
  catTag: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  catTagText: { fontSize: 10, fontWeight: '700' },
  checkbox: {
    width: 28, height: 28, borderRadius: 8,
    borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  checkmark: { color: '#fff', fontWeight: '800', fontSize: 14 },
});