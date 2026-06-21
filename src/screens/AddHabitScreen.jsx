import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, ScrollView,
  Alert, Switch, StatusBar
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getHabits, saveHabits } from '../storage/habitStorage';
import { useTheme } from '../context/ThemeContext';
import { scheduleHabitNotification } from '../utils/notificationService';

const ICONS = [
  '⭐', '💪', '📚', '🏃', '💧', '🧘', '🎯', '🍎',
  '😴', '✍️', '🎵', '🏋️', '🚴', '🧠', '💊', '🥗',
  '🏊', '🎨', '📝', '🌅', '🚶', '🧹', '💰', '🙏',
  '🐕', '🌿', '☕', '📵', '🎮', '❤️', '🦷', '🌙',
];

const COLORS = [
  '#1A6FE8', '#00B4D8', '#0077B6', '#023E8A',
  '#10B981', '#059669', '#F59E0B', '#EF4444',
  '#8B5CF6', '#EC4899', '#F97316', '#14B8A6',
  '#6366F1', '#84CC16', '#06B6D4', '#A855F7',
];

const CATEGORIES = ['Health', 'Fitness', 'Learning', 'Mindfulness', 'Productivity', 'Other'];

export default function AddHabitScreen() {
  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('⭐');
  const [selectedColor, setSelectedColor] = useState('#1A6FE8');
  const [selectedCategory, setSelectedCategory] = useState('Health');
  const [enableReminder, setEnableReminder] = useState(false);
  const [reminderHour, setReminderHour] = useState(8);
  const [reminderMinute, setReminderMinute] = useState(0);
  const navigation = useNavigation();
  const { theme, isDark } = useTheme();

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Oops!', 'Please enter a habit name');
      return;
    }

    const newHabit = {
      id: Date.now().toString(),
      name: name.trim(),
      icon: selectedIcon,
      color: selectedColor,
      category: selectedCategory,
      streak: 0,
      completedDates: [],
      createdAt: new Date().toISOString(),
      reminder: enableReminder
        ? { hour: reminderHour, minute: reminderMinute }
        : null,
    };

    const existing = await getHabits();
    await saveHabits([...existing, newHabit]);

    if (enableReminder) {
      await scheduleHabitNotification(newHabit, reminderHour, reminderMinute);
    }

    navigation.goBack();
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
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: theme.card }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Text style={[styles.backIcon, { color: theme.text }]}>←</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.text }]}>New Habit</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Name Input */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.subText }]}>HABIT NAME</Text>
          <View style={[styles.inputWrapper, { backgroundColor: theme.card, borderColor: name ? selectedColor : theme.border }]}>
            <Text style={styles.inputIcon}>{selectedIcon}</Text>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="e.g. Drink 8 glasses of water"
              placeholderTextColor={theme.subText}
              value={name}
              onChangeText={setName}
              maxLength={40}
            />
          </View>
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.subText }]}>CATEGORY</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoryRow}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catBtn,
                    { backgroundColor: theme.card, borderColor: theme.border },
                    selectedCategory === cat && {
                      backgroundColor: selectedColor,
                      borderColor: selectedColor,
                    }
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.catText,
                    { color: theme.subText },
                    selectedCategory === cat && { color: '#fff' }
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Icon Picker */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.subText }]}>CHOOSE ICON</Text>
          <View style={[styles.pickerCard, { backgroundColor: theme.card }]}>
            <View style={styles.iconGrid}>
              {ICONS.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.bg },
                    selectedIcon === icon && {
                      backgroundColor: selectedColor + '20',
                      borderColor: selectedColor,
                      borderWidth: 2,
                    }
                  ]}
                  onPress={() => setSelectedIcon(icon)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.iconText}>{icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Color Picker */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.subText }]}>CHOOSE COLOR</Text>
          <View style={[styles.pickerCard, { backgroundColor: theme.card }]}>
            <View style={styles.colorGrid}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorBox,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                  activeOpacity={0.7}
                >
                  {selectedColor === color && (
                    <Text style={styles.colorCheck}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Preview */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.subText }]}>PREVIEW</Text>
          <View style={[styles.previewCard, {
            backgroundColor: theme.card,
            borderLeftColor: selectedColor,
          }]}>
            <View style={[styles.previewIconBox, { backgroundColor: selectedColor + '15' }]}>
              <Text style={styles.previewIcon}>{selectedIcon}</Text>
            </View>
            <View>
              <Text style={[styles.previewName, { color: theme.text }]}>
                {name || 'Your Habit Name'}
              </Text>
              <Text style={[styles.previewMeta, { color: theme.subText }]}>
                {selectedCategory} · 🔥 0 day streak
              </Text>
            </View>
          </View>
        </View>

        {/* Reminder */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.subText }]}>DAILY REMINDER</Text>
          <View style={[styles.pickerCard, { backgroundColor: theme.card }]}>
            <View style={styles.reminderRow}>
              <View style={styles.reminderLeft}>
                <View style={[styles.reminderIconBox, { backgroundColor: selectedColor + '15' }]}>
                  <Text style={styles.reminderIcon}>🔔</Text>
                </View>
                <View>
                  <Text style={[styles.reminderTitle, { color: theme.text }]}>
                    Daily Reminder
                  </Text>
                  <Text style={[styles.reminderSub, { color: theme.subText }]}>
                    Get notified every day
                  </Text>
                </View>
              </View>
              <Switch
                value={enableReminder}
                onValueChange={setEnableReminder}
                trackColor={{ false: theme.border, true: selectedColor }}
                thumbColor={'#fff'}
              />
            </View>

            {enableReminder && (
              <View style={[styles.timePicker, { borderTopColor: theme.border }]}>
                <Text style={[styles.timePickerLabel, { color: theme.subText }]}>
                  Reminder Time
                </Text>
                <View style={styles.timeRow}>
                  {/* Hour */}
                  <TouchableOpacity
                    style={[styles.timeBtn, { backgroundColor: theme.bg }]}
                    onPress={() => setReminderHour(h => (h - 1 + 24) % 24)}
                  >
                    <Text style={[styles.timeBtnText, { color: theme.text }]}>−</Text>
                  </TouchableOpacity>
                  <View style={[styles.timeDisplay, { backgroundColor: selectedColor + '15' }]}>
                    <Text style={[styles.timeValue, { color: selectedColor }]}>
                      {String(reminderHour).padStart(2, '0')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.timeBtn, { backgroundColor: theme.bg }]}
                    onPress={() => setReminderHour(h => (h + 1) % 24)}
                  >
                    <Text style={[styles.timeBtnText, { color: theme.text }]}>+</Text>
                  </TouchableOpacity>

                  <Text style={[styles.timeSep, { color: theme.text }]}>:</Text>

                  {/* Minute */}
                  <TouchableOpacity
                    style={[styles.timeBtn, { backgroundColor: theme.bg }]}
                    onPress={() => setReminderMinute(m => (m - 5 + 60) % 60)}
                  >
                    <Text style={[styles.timeBtnText, { color: theme.text }]}>−</Text>
                  </TouchableOpacity>
                  <View style={[styles.timeDisplay, { backgroundColor: selectedColor + '15' }]}>
                    <Text style={[styles.timeValue, { color: selectedColor }]}>
                      {String(reminderMinute).padStart(2, '0')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.timeBtn, { backgroundColor: theme.bg }]}
                    onPress={() => setReminderMinute(m => (m + 5) % 60)}
                  >
                    <Text style={[styles.timeBtnText, { color: theme.text }]}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: selectedColor }]}
          onPress={handleSave}
          activeOpacity={0.85}
        >
          <Text style={styles.saveBtnText}>✦ Save Habit</Text>
        </TouchableOpacity>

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
    paddingBottom: 20,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    elevation: 2,
  },
  backIcon: { fontSize: 20 },
  title: { fontSize: 20, fontWeight: '800' },

  // Section
  section: { paddingHorizontal: 20, marginBottom: 20 },
  label: {
    fontSize: 11, fontWeight: '700',
    letterSpacing: 1, marginBottom: 10,
  },

  // Input
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, borderWidth: 1.5,
    paddingHorizontal: 14, paddingVertical: 4,
    elevation: 2,
  },
  inputIcon: { fontSize: 22, marginRight: 10 },
  input: { flex: 1, fontSize: 16, paddingVertical: 12 },

  // Category
  categoryRow: { flexDirection: 'row', gap: 8 },
  catBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5,
  },
  catText: { fontSize: 13, fontWeight: '600' },

  // Picker Card
  pickerCard: { borderRadius: 18, padding: 14, elevation: 2 },

  // Icon Grid
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconBox: {
    width: 48, height: 48, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  iconText: { fontSize: 24 },

  // Color Grid
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  colorBox: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center',
    elevation: 2,
  },
  colorSelected: { borderWidth: 3, borderColor: '#fff' },
  colorCheck: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  // Preview
  previewCard: {
    borderRadius: 16, padding: 16,
    flexDirection: 'row', alignItems: 'center',
    gap: 12, borderLeftWidth: 4, elevation: 2,
  },
  previewIconBox: {
    width: 46, height: 46, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  previewIcon: { fontSize: 24 },
  previewName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  previewMeta: { fontSize: 12 },

  // Reminder
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reminderLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  reminderIconBox: {
    width: 40, height: 40, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  reminderIcon: { fontSize: 20 },
  reminderTitle: { fontSize: 15, fontWeight: '600' },
  reminderSub: { fontSize: 12, marginTop: 2 },
  timePicker: { marginTop: 16, paddingTop: 16, borderTopWidth: 1 },
  timePickerLabel: { fontSize: 12, fontWeight: '600', marginBottom: 12, textAlign: 'center' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  timeBtn: {
    width: 38, height: 38, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  timeBtnText: { fontSize: 20, fontWeight: '700' },
  timeDisplay: {
    minWidth: 52, height: 42, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 8,
  },
  timeValue: { fontSize: 22, fontWeight: 'bold' },
  timeSep: { fontSize: 22, fontWeight: 'bold', marginHorizontal: 2 },

  // Save Button
  saveBtn: {
    marginHorizontal: 20, borderRadius: 16,
    padding: 16, alignItems: 'center',
    elevation: 4,
  },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});