import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, TouchableOpacity, TextInput,
  Modal, StatusBar
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const MOODS = [
  { emoji: '🤩', label: 'Amazing', value: 5, color: '#1A6FE8' },
  { emoji: '😄', label: 'Great', value: 4, color: '#00B4D8' },
  { emoji: '😊', label: 'Good', value: 3, color: '#10B981' },
  { emoji: '😐', label: 'Okay', value: 2, color: '#F59E0B' },
  { emoji: '😕', label: 'Bad', value: 1, color: '#EF4444' },
  { emoji: '😢', label: 'Awful', value: 0, color: '#7C3AED' },
];

const TAGS = [
  '💪 Energetic', '😴 Tired', '🧘 Calm',
  '😰 Stressed', '🎉 Excited', '😔 Sad',
  '❤️ Loved', '🌟 Motivated', '🤒 Sick',
  '😎 Confident', '🥱 Bored', '🍕 Indulging',
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MOOD_KEY = 'moods_v2';

export default function MoodScreen() {
  const { theme, isDark } = useTheme();
  const [moods, setMoods] = useState([]);
  const [selectedMood, setSelectedMood] = useState(-1);
  const [note, setNote] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [todayMood, setTodayMood] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const today = new Date().toISOString().split('T')[0];
  const moodSelected = selectedMood >= 0;
  const currentMood = MOODS.find(m => m.value === selectedMood);

  useFocusEffect(
    useCallback(() => {
      loadMoods();
    }, [])
  );

  const loadMoods = async () => {
    try {
      const data = await AsyncStorage.getItem(MOOD_KEY);
      const parsed = data ? JSON.parse(data) : [];
      setMoods(parsed);
      const todayEntry = parsed.find(m => m.date === today);
      if (todayEntry) {
        setTodayMood(todayEntry);
        setSelectedMood(todayEntry.value);
        setNote(todayEntry.note || '');
        setSelectedTags(todayEntry.tags || []);
      }
    } catch (e) { console.log(e); }
  };

  const saveMoodEntry = async (moodValue, newNote, newTags, dateStr) => {
    try {
      const mood = MOODS.find(m => m.value === moodValue);
      if (!mood) return;
      const entry = {
        date: dateStr || today,
        value: moodValue,
        note: newNote.trim(),
        tags: newTags,
        emoji: mood.emoji,
        label: mood.label,
        color: mood.color,
      };
      const existing = moods.filter(m => m.date !== (dateStr || today));
      const updated = [entry, ...existing];
      await AsyncStorage.setItem(MOOD_KEY, JSON.stringify(updated));
      setMoods(updated);
      if (!dateStr || dateStr === today) setTodayMood(entry);
    } catch (e) { console.log(e); }
  };

  const handleMoodSelect = async (val) => {
    setSelectedMood(val);
    await saveMoodEntry(val, note, selectedTags, selectedDate || today);
  };

  const handleTagToggle = async (tag) => {
    if (!moodSelected) return;
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    setSelectedTags(newTags);
    await saveMoodEntry(selectedMood, note, newTags, selectedDate || today);
  };

  const handleNoteChange = async (text) => {
    setNote(text);
    if (moodSelected) {
      await saveMoodEntry(selectedMood, text, selectedTags, selectedDate || today);
    }
  };

  const handleDayPress = (dateStr) => {
    const existing = moods.find(m => m.date === dateStr);
    setSelectedDate(dateStr);
    if (existing) {
      setSelectedMood(existing.value);
      setNote(existing.note || '');
      setSelectedTags(existing.tags || []);
    } else {
      setSelectedMood(-1);
      setNote('');
      setSelectedTags([]);
    }
    setShowModal(true);
  };

  const getDaysInMonth = (m, y) => new Date(y, m + 1, 0).getDate();
  const getFirstDay = (m, y) => new Date(y, m, 1).getDay();

  const getMonthMoods = () => moods.filter(m => {
    const d = new Date(m.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const monthMoods = getMonthMoods();
  const avgValue = moods.length > 0
    ? moods.reduce((s, m) => s + m.value, 0) / moods.length
    : 0;
  const avgEmoji = MOODS.find(m => m.value === Math.round(avgValue))?.emoji || '😐';

  const getDominant = () => {
    if (!monthMoods.length) return null;
    const counts = {};
    monthMoods.forEach(m => { counts[m.value] = (counts[m.value] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return MOODS.find(m => m.value === parseInt(top[0]));
  };
  const dominant = getDominant();
  const dominantPct = dominant && monthMoods.length
    ? Math.round((monthMoods.filter(m => m.value === dominant.value).length / monthMoods.length) * 100)
    : 0;

  const buildCalendar = () => {
    const days = getDaysInMonth(currentMonth, currentYear);
    const first = getFirstDay(currentMonth, currentYear);
    const cells = [];

    for (let i = 0; i < first; i++) {
      cells.push(<View key={`e-${i}`} style={styles.dayCell} />);
    }

    for (let d = 1; d <= days; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const entry = moods.find(m => m.date === dateStr);
      const isToday = dateStr === today;
      const isFuture = new Date(dateStr) > new Date();

      cells.push(
        <TouchableOpacity
          key={d}
          style={styles.dayCell}
          onPress={() => !isFuture && handleDayPress(dateStr)}
          activeOpacity={isFuture ? 1 : 0.7}
        >
          {entry ? (
            <View style={[
              styles.moodDay,
              { backgroundColor: entry.color + '20' },
              isToday && { borderWidth: 2, borderColor: entry.color }
            ]}>
              <Text style={styles.moodDayEmoji}>{entry.emoji}</Text>
              <Text style={[styles.moodDayNum, { color: entry.color }]}>{d}</Text>
            </View>
          ) : (
            <View style={[
              styles.emptyDay,
              {
                backgroundColor: isToday
                  ? theme.primary
                  : isFuture ? 'transparent' : theme.border + '80',
              }
            ]}>
              <Text style={[
                styles.emptyDayNum,
                {
                  color: isToday ? '#fff'
                    : isFuture ? theme.border
                    : theme.subText,
                  fontWeight: isToday ? '800' : '500',
                }
              ]}>{d}</Text>
            </View>
          )}
        </TouchableOpacity>
      );
    }
    return cells;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.bg}
      />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Mood Tracker</Text>
          <Text style={[styles.subtitle, { color: theme.subText }]}>How are you feeling?</Text>
        </View>

        {/* Stats Row */}
        <View style={[styles.statsRow, { backgroundColor: theme.card }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.primary }]}>{moods.length}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Logs</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={styles.statEmoji}>{avgEmoji}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Avg Mood</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={styles.statEmoji}>{todayMood ? todayMood.emoji : '—'}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Today</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#10B981' }]}>{monthMoods.length}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>This Month</Text>
          </View>
        </View>

        {/* Calendar */}
        <View style={[styles.calendarCard, { backgroundColor: theme.card }]}>
          {/* Month Nav */}
          <View style={styles.monthNav}>
            <TouchableOpacity
              style={[styles.navBtn, { backgroundColor: theme.bg }]}
              onPress={() => {
                if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
                else setCurrentMonth(m => m - 1);
              }}
            >
              <Text style={[styles.navArrow, { color: theme.primary }]}>‹</Text>
            </TouchableOpacity>
            <View style={styles.monthCenter}>
              <Text style={[styles.monthYear, { color: theme.subText }]}>{currentYear}</Text>
              <Text style={[styles.monthName, { color: theme.text }]}>{MONTHS[currentMonth]}</Text>
            </View>
            <TouchableOpacity
              style={[styles.navBtn, { backgroundColor: theme.bg }]}
              onPress={() => {
                if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
                else setCurrentMonth(m => m + 1);
              }}
            >
              <Text style={[styles.navArrow, { color: theme.primary }]}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Day Headers */}
          <View style={styles.dayHeaders}>
            {DAYS.map(d => (
              <Text key={d} style={[styles.dayHeader, { color: theme.subText }]}>{d}</Text>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {buildCalendar()}
          </View>

          {/* Log Today Button */}
          <TouchableOpacity
            style={[styles.logBtn, { backgroundColor: theme.primary }]}
            onPress={() => handleDayPress(today)}
            activeOpacity={0.85}
          >
            <Text style={styles.logBtnText}>
              {todayMood ? `${todayMood.emoji} ${todayMood.label} — Update` : '+ Log Today\'s Mood'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Dominant Mood */}
        {dominant && (
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>This Month</Text>
            <View style={[styles.dominantCard, { backgroundColor: theme.card }]}>
              <View style={[styles.dominantCircle, {
                borderColor: dominant.color,
                backgroundColor: dominant.color + '15',
              }]}>
                <Text style={styles.dominantEmoji}>{dominant.emoji}</Text>
              </View>
              <View style={styles.dominantInfo}>
                <Text style={[styles.dominantLabel, { color: theme.text }]}>
                  {dominant.label}
                </Text>
                <Text style={[styles.dominantSub, { color: theme.subText }]}>
                  Dominant mood this month
                </Text>
                <View style={[styles.dominantBarBg, { backgroundColor: theme.border }]}>
                  <View style={[styles.dominantBarFill, {
                    width: `${dominantPct}%`,
                    backgroundColor: dominant.color,
                  }]} />
                </View>
                <Text style={[styles.dominantPct, { color: dominant.color }]}>
                  {dominantPct}% of days
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Recent History */}
        {moods.length > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent History</Text>
            {moods.slice(0, 5).map((mood, i) => (
              <View key={i} style={[styles.historyRow, { backgroundColor: theme.card }]}>
                <View style={[styles.historyIconBox, { backgroundColor: mood.color + '15' }]}>
                  <Text style={styles.historyEmoji}>{mood.emoji}</Text>
                </View>
                <View style={styles.historyInfo}>
                  <Text style={[styles.historyLabel, { color: theme.text }]}>{mood.label}</Text>
                  {mood.tags?.length > 0 && (
                    <Text style={[styles.historyTags, { color: theme.subText }]}>
                      {mood.tags.slice(0, 2).join(' · ')}
                    </Text>
                  )}
                  {mood.note ? (
                    <Text style={[styles.historyNote, { color: theme.subText }]}>"{mood.note}"</Text>
                  ) : null}
                </View>
                <View>
                  <Text style={[styles.historyDate, { color: theme.subText }]}>
                    {new Date(mood.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                  </Text>
                  <View style={[styles.historyBadge, { backgroundColor: mood.color }]}>
                    <Text style={styles.historyBadgeText}>{mood.emoji}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {moods.length === 0 && (
          <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
            <Text style={styles.emptyEmoji}>😊</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No mood logs yet</Text>
            <Text style={[styles.emptySub, { color: theme.subText }]}>
              Tap any day on the calendar to start tracking
            </Text>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Mood Picker Modal */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>

            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {selectedDate === today ? "Today's Mood" : selectedDate}
                </Text>
                <Text style={[styles.modalSub, { color: theme.subText }]}>
                  How are you feeling?
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.closeBtn, { backgroundColor: theme.bg }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={[styles.closeText, { color: theme.text }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>

              {/* Mood Grid */}
              <View style={styles.moodGrid}>
                {MOODS.map(mood => (
                  <TouchableOpacity
                    key={mood.value}
                    style={[
                      styles.moodBtn,
                      { backgroundColor: theme.bg },
                      selectedMood === mood.value && {
                        backgroundColor: mood.color + '20',
                        borderColor: mood.color,
                        borderWidth: 2,
                      }
                    ]}
                    onPress={() => handleMoodSelect(mood.value)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.moodBtnEmoji}>{mood.emoji}</Text>
                    <Text style={[
                      styles.moodBtnLabel,
                      { color: selectedMood === mood.value ? mood.color : theme.subText }
                    ]}>
                      {mood.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Auto saved indicator */}
              {moodSelected && currentMood && (
                <View style={[styles.savedRow, { backgroundColor: currentMood.color + '15' }]}>
                  <Text style={styles.savedEmoji}>{currentMood.emoji}</Text>
                  <Text style={[styles.savedText, { color: currentMood.color }]}>
                    Feeling {currentMood.label} · Auto saved ✓
                  </Text>
                </View>
              )}

              {/* Tags */}
              {moodSelected && (
                <View style={styles.tagsSection}>
                  <Text style={[styles.tagsTitle, { color: theme.subText }]}>
                    What's affecting your mood?
                  </Text>
                  <View style={styles.tagsGrid}>
                    {TAGS.map(tag => (
                      <TouchableOpacity
                        key={tag}
                        style={[
                          styles.tagBtn,
                          { backgroundColor: theme.bg },
                          selectedTags.includes(tag) && {
                            backgroundColor: theme.primary + '15',
                            borderColor: theme.primary,
                            borderWidth: 1.5,
                          }
                        ]}
                        onPress={() => handleTagToggle(tag)}
                        activeOpacity={0.7}
                      >
                        <Text style={[
                          styles.tagText,
                          { color: selectedTags.includes(tag) ? theme.primary : theme.subText }
                        ]}>
                          {tag}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Note */}
              {moodSelected && (
                <View style={styles.noteSection}>
                  <Text style={[styles.tagsTitle, { color: theme.subText }]}>Add a Note</Text>
                  <TextInput
                    style={[styles.noteInput, {
                      backgroundColor: theme.bg,
                      color: theme.text,
                      borderColor: theme.border,
                    }]}
                    placeholder="Write about your day..."
                    placeholderTextColor={theme.subText}
                    value={note}
                    onChangeText={handleNoteChange}
                    multiline
                    maxLength={150}
                  />
                  <Text style={[styles.charCount, { color: theme.subText }]}>
                    {note.length}/150
                  </Text>
                </View>
              )}

              {/* Done Button */}
              <TouchableOpacity
                style={[styles.doneBtn, { backgroundColor: currentMood?.color || theme.primary }]}
                onPress={() => setShowModal(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.doneBtnText}>Done ✓</Text>
              </TouchableOpacity>

              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Header
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 26, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },

  // Stats Row
  statsRow: {
    marginHorizontal: 20, borderRadius: 18,
    padding: 14, marginBottom: 16,
    flexDirection: 'row', alignItems: 'center',
    elevation: 2,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800', marginBottom: 3 },
  statEmoji: { fontSize: 20, marginBottom: 3 },
  statLabel: { fontSize: 10, fontWeight: '600' },
  statDivider: { width: 1, height: 30, marginHorizontal: 4 },

  // Calendar
  calendarCard: {
    marginHorizontal: 20, borderRadius: 22,
    padding: 16, marginBottom: 20, elevation: 3,
  },
  monthNav: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 16,
  },
  navBtn: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  navArrow: { fontSize: 28, fontWeight: '800' },
  monthCenter: { alignItems: 'center' },
  monthYear: { fontSize: 12, fontWeight: '600' },
  monthName: { fontSize: 20, fontWeight: '800' },
  dayHeaders: { flexDirection: 'row', marginBottom: 8 },
  dayHeader: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  dayCell: { width: '14.28%', alignItems: 'center', paddingVertical: 3 },
  moodDay: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  moodDayEmoji: { fontSize: 18 },
  moodDayNum: { fontSize: 8, fontWeight: '700', marginTop: -2 },
  emptyDay: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyDayNum: { fontSize: 13 },
  logBtn: {
    borderRadius: 14, padding: 14,
    alignItems: 'center', elevation: 3,
  },
  logBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },

  // Section
  sectionTitle: {
    fontSize: 17, fontWeight: '800',
    paddingHorizontal: 20, marginBottom: 12,
  },

  // Dominant
  dominantCard: {
    marginHorizontal: 20, borderRadius: 18,
    padding: 16, marginBottom: 20,
    flexDirection: 'row', alignItems: 'center',
    gap: 14, elevation: 2,
  },
  dominantCircle: {
    width: 64, height: 64, borderRadius: 32,
    borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  dominantEmoji: { fontSize: 30 },
  dominantInfo: { flex: 1 },
  dominantLabel: { fontSize: 17, fontWeight: '800', marginBottom: 2 },
  dominantSub: { fontSize: 12, marginBottom: 8 },
  dominantBarBg: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  dominantBarFill: { height: '100%', borderRadius: 3 },
  dominantPct: { fontSize: 12, fontWeight: '700' },

  // History
  historyRow: {
    marginHorizontal: 20, borderRadius: 14,
    padding: 14, marginBottom: 8,
    flexDirection: 'row', alignItems: 'center',
    gap: 12, elevation: 2,
  },
  historyIconBox: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  historyEmoji: { fontSize: 22 },
  historyInfo: { flex: 1 },
  historyLabel: { fontSize: 14, fontWeight: '700' },
  historyTags: { fontSize: 11, marginTop: 2 },
  historyNote: { fontSize: 11, fontStyle: 'italic', marginTop: 2 },
  historyDate: { fontSize: 11, textAlign: 'right', marginBottom: 4 },
  historyBadge: {
    width: 28, height: 28, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  historyBadgeText: { fontSize: 16 },

  // Empty
  emptyCard: {
    marginHorizontal: 20, borderRadius: 20,
    padding: 30, alignItems: 'center', elevation: 2,
  },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  emptySub: { fontSize: 13, textAlign: 'center', lineHeight: 20 },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 20, maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  modalSub: { fontSize: 13, marginTop: 2 },
  closeBtn: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  closeText: { fontSize: 16, fontWeight: '700' },

  // Mood Grid
  moodGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 8, marginBottom: 14,
  },
  moodBtn: {
    width: '30%', paddingVertical: 12,
    borderRadius: 14, alignItems: 'center',
    flex: 1,
  },
  moodBtnEmoji: { fontSize: 28, marginBottom: 4 },
  moodBtnLabel: { fontSize: 11, fontWeight: '700' },

  // Saved Row
  savedRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, borderRadius: 12, padding: 10,
    marginBottom: 16,
  },
  savedEmoji: { fontSize: 18 },
  savedText: { fontSize: 13, fontWeight: '700' },

  // Tags
  tagsSection: { marginBottom: 16 },
  tagsTitle: { fontSize: 12, fontWeight: '700', marginBottom: 10, letterSpacing: 0.5 },
  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  tagText: { fontSize: 12, fontWeight: '600' },

  // Note
  noteSection: { marginBottom: 16 },
  noteInput: {
    borderRadius: 12, padding: 12,
    fontSize: 14, minHeight: 70,
    textAlignVertical: 'top', borderWidth: 1,
  },
  charCount: { fontSize: 11, textAlign: 'right', marginTop: 4 },

  // Done Button
  doneBtn: {
    borderRadius: 16, padding: 16,
    alignItems: 'center', elevation: 3,
  },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});