import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { getHabits, saveHabits } from '../storage/habitStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MoreScreen() {
  const { theme, isDark, toggleTheme } = useTheme();

  const [habitCount, setHabitCount] = useState(0);
  const [totalCompletions, setTotalCompletions] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    const habits = await getHabits();

    setHabitCount(habits.length);

    setTotalCompletions(
      habits.reduce(
        (sum, habit) => sum + (habit.completedDates?.length || 0),
        0
      )
    );
  };

  const handleClearData = () => {
    Alert.alert(
      '🗑️ Clear All Data',
      'This will permanently delete all habits, moods and progress.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await saveHabits([]);

            await AsyncStorage.removeItem('moods_v2');
            await AsyncStorage.removeItem('focus_sessions');

            setHabitCount(0);
            setTotalCompletions(0);

            Alert.alert('Done', 'All data cleared successfully.');
          },
        },
      ]
    );
  };

  const getLevel = () => {
    if (totalCompletions >= 365)
      return {
        title: 'Legendary',
        emoji: '👑',
        color: '#FFD700',
      };

    if (totalCompletions >= 200)
      return {
        title: 'Master',
        emoji: '🏆',
        color: '#FF7043',
      };

    if (totalCompletions >= 100)
      return {
        title: 'Advanced',
        emoji: '🚀',
        color: '#AB47BC',
      };

    if (totalCompletions >= 50)
      return {
        title: 'Skilled',
        emoji: '🔥',
        color: '#F59E0B',
      };

    if (totalCompletions >= 20)
      return {
        title: 'Growing',
        emoji: '🌿',
        color: '#10B981',
      };

    if (totalCompletions >= 10)
      return {
        title: 'Starter',
        emoji: '🌱',
        color: '#00B4D8',
      };

    return {
      title: 'Beginner',
      emoji: '👶',
      color: '#1A6FE8',
    };
  };

  const level = getLevel();

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: theme.bg,
        },
      ]}
    >
      <StatusBar
        backgroundColor={theme.bg}
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <Text
            style={[
              styles.title,
              {
                color: theme.text,
              },
            ]}
          >
            More
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: theme.subText,
              },
            ]}
          >
            Organize your journey ✨
          </Text>
        </View>

        {/* PROFILE CARD */}

        <View
          style={[
            styles.profileCard,
            {
              backgroundColor: theme.primary,
            },
          ]}
        >
          <View style={styles.profileCircle1} />
          <View style={styles.profileCircle2} />

          <View style={styles.profileTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarEmoji}>
                {level.emoji}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>
                HabitLog User
              </Text>

              <Text style={styles.profileLevel}>
                {level.title} • Keep Growing
              </Text>
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {habitCount}
              </Text>

              <Text style={styles.statLabel}>
                Habits
              </Text>
            </View>

            <View style={styles.line} />

            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {totalCompletions}
              </Text>

              <Text style={styles.statLabel}>
                Completions
              </Text>
            </View>

            <View style={styles.line} />

            <View style={styles.statBox}>
              <Text style={styles.statNumber}>
                {level.emoji}
              </Text>

              <Text style={styles.statLabel}>
                {level.title}
              </Text>
            </View>
          </View>
        </View>

        {/* APPEARANCE */}

        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.text,
            },
          ]}
        >
          Appearance
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
            },
          ]}
        >
          <View style={styles.row}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: '#1A6FE815',
                },
              ]}
            >
              <Text style={styles.icon}>
                {isDark ? '🌙' : '☀️'}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.label,
                  {
                    color: theme.text,
                  },
                ]}
              >
                Dark Mode
              </Text>

              <Text
                style={[
                  styles.subLabel,
                  {
                    color: theme.subText,
                  },
                ]}
              >
                {isDark
                  ? 'Currently dark'
                  : 'Currently light'}
              </Text>
            </View>

            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{
                false: theme.border,
                true: theme.primary,
              }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* YOUR STATS */}

        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.text,
            },
          ]}
        >
          Your Stats
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
            },
          ]}
        >
          <View style={styles.row}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: '#10B98115',
                },
              ]}
            >
              <Text style={styles.icon}>📋</Text>
            </View>

            <Text
              style={[
                styles.label,
                {
                  color: theme.text,
                  flex: 1,
                },
              ]}
            >
              Total Habits
            </Text>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.primary,
                },
              ]}
            >
              <Text style={styles.badgeText}>
                {habitCount}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.divider,
              {
                backgroundColor: theme.border,
              },
            ]}
          />

          <View style={styles.row}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: '#00B4D815',
                },
              ]}
            >
              <Text style={styles.icon}>✅</Text>
            </View>

            <Text
              style={[
                styles.label,
                {
                  color: theme.text,
                  flex: 1,
                },
              ]}
            >
              Total Completions
            </Text>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: '#10B981',
                },
              ]}
            >
              <Text style={styles.badgeText}>
                {totalCompletions}
              </Text>
            </View>
          </View>
        </View>

        {/* DATA */}

        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.text,
            },
          ]}
        >
          Data
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.row}
            onPress={() =>
              Alert.alert(
                'Export',
                'Export feature coming soon!'
              )
            }
          >
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: '#00B4D815',
                },
              ]}
            >
              <Text style={styles.icon}>📤</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.label,
                  {
                    color: theme.text,
                  },
                ]}
              >
                Export Data
              </Text>

              <Text
                style={[
                  styles.subLabel,
                  {
                    color: theme.subText,
                  },
                ]}
              >
                Save your progress
              </Text>
            </View>

            <Text
              style={[
                styles.arrow,
                {
                  color: theme.subText,
                },
              ]}
            >
              ›
            </Text>
          </TouchableOpacity>

          <View
            style={[
              styles.divider,
              {
                backgroundColor: theme.border,
              },
            ]}
          />

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.row}
            onPress={handleClearData}
          >
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: '#EF444415',
                },
              ]}
            >
              <Text style={styles.icon}>🗑️</Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.label,
                  {
                    color: '#EF4444',
                  },
                ]}
              >
                Clear All Data
              </Text>

              <Text
                style={[
                  styles.subLabel,
                  {
                    color: theme.subText,
                  },
                ]}
              >
                Delete everything permanently
              </Text>
            </View>

            <Text
              style={[
                styles.arrow,
                {
                  color: theme.subText,
                },
              ]}
            >
              ›
            </Text>
          </TouchableOpacity>
        </View>

        {/* ABOUT */}

        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.text,
            },
          ]}
        >
          About
        </Text>

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
            },
          ]}
        >
          <View style={styles.row}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: '#1A6FE815',
                },
              ]}
            >
              <Text style={styles.icon}>🌊</Text>
            </View>

            <View>
              <Text
                style={[
                  styles.label,
                  {
                    color: theme.text,
                  },
                ]}
              >
                HabitFlow
              </Text>

              <Text
                style={[
                  styles.subLabel,
                  {
                    color: theme.subText,
                  },
                ]}
              >
                Version 1.0.0
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.divider,
              {
                backgroundColor: theme.border,
              },
            ]}
          />

          <View style={styles.row}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: '#EF444415',
                },
              ]}
            >
              <Text style={styles.icon}>❤️</Text>
            </View>

            <View>
              <Text
                style={[
                  styles.label,
                  {
                    color: theme.text,
                  },
                ]}
              >
                Made with Love
              </Text>

              <Text
                style={[
                  styles.subLabel,
                  {
                    color: theme.subText,
                  },
                ]}
              >
                Built with React Native
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // HEADER

  header: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 14,
  },

  title: {
    fontSize: 34,
    fontWeight: '900',
  },

  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },

  // PROFILE CARD

  profileCard: {
    marginHorizontal: 20,
    borderRadius: 28,
    padding: 22,
    marginBottom: 28,
    elevation: 8,
    overflow: 'hidden',
  },

  profileCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#ffffff10',
    top: -60,
    right: -30,
  },

  profileCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#ffffff08',
    bottom: -30,
    left: -20,
  },

  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 22,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#ffffff20',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarEmoji: {
    fontSize: 34,
  },

  profileName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },

  profileLevel: {
    fontSize: 13,
    color: '#ffffffCC',
    marginTop: 4,
  },

  statsContainer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#ffffff15',
    paddingTop: 18,
  },

  statBox: {
    flex: 1,
    alignItems: 'center',
  },

  statNumber: {
    fontSize: 20,
    fontWeight: '900',
    color: '#fff',
  },

  statLabel: {
    fontSize: 12,
    color: '#ffffff99',
    marginTop: 4,
  },

  line: {
    width: 1,
    backgroundColor: '#ffffff20',
  },

  // SECTION TITLE

  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    paddingHorizontal: 22,
    marginBottom: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // CARDS

  card: {
    marginHorizontal: 20,
    borderRadius: 24,
    marginBottom: 22,
    paddingVertical: 4,

    elevation: 4,

    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,

    shadowOffset: {
      width: 0,
      height: 4,
    },

    overflow: 'hidden',
  },

  // ROWS

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
    gap: 14,
  },

  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  icon: {
    fontSize: 22,
  },

  label: {
    fontSize: 16,
    fontWeight: '700',
  },

  subLabel: {
    fontSize: 13,
    marginTop: 3,
  },

  arrow: {
    fontSize: 24,
    fontWeight: '600',
  },

  divider: {
    height: 1,
    marginHorizontal: 16,
  },

  // BADGE

  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },

  badgeText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
  },
});