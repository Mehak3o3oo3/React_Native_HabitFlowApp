import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, TouchableOpacity, Vibration,
  Alert, StatusBar
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const MODES = [
  { label: 'Focus', duration: 25 * 60, emoji: '🎯', color: '#1A6FE8' },
  { label: 'Short Break', duration: 5 * 60, emoji: '☕', color: '#10B981' },
  { label: 'Long Break', duration: 15 * 60, emoji: '🌿', color: '#00B4D8' },
  { label: 'Custom', duration: 10 * 60, emoji: '⚙️', color: '#F59E0B' },
];

const TIPS = [
  "📵 Put your phone face down",
  "🎵 Try lo-fi music for focus",
  "💧 Stay hydrated while working",
  "✍️ Write your goal before starting",
  "🎯 Focus on one task at a time",
  "⏰ Avoid checking notifications",
  "🧘 Take deep breaths between sessions",
  "🪟 Work near natural light",
];

const SESSIONS_KEY = 'focus_sessions';

export default function FocusScreen() {
  const { theme, isDark } = useTheme();
  const [mode, setMode] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MODES[0].duration);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [customMinutes, setCustomMinutes] = useState(10);
  const [tip, setTip] = useState(TIPS[0]);
  const intervalRef = useRef(null);

  useFocusEffect(
    useCallback(() => {
      loadSessions();
      setTip(TIPS[Math.floor(Math.random() * TIPS.length)]);
      return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    }, [])
  );

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            onComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const loadSessions = async () => {
    try {
      const data = await AsyncStorage.getItem(SESSIONS_KEY);
      setSessions(data ? JSON.parse(data) : []);
    } catch (e) { console.log(e); }
  };

  const onComplete = async () => {
    Vibration.vibrate([400, 200, 400]);
    const current = MODES[mode];
    const session = {
      id: Date.now().toString(),
      mode: current.label,
      duration: current.duration,
      emoji: current.emoji,
      completedAt: new Date().toISOString(),
    };
    try {
      const existing = await AsyncStorage.getItem(SESSIONS_KEY);
      const all = existing ? JSON.parse(existing) : [];
      const updated = [session, ...all];
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
      setSessions(updated);
    } catch (e) { console.log(e); }
    Alert.alert(
      `${current.emoji} ${current.label} Complete!`,
      current.label === 'Focus' ? 'Great work! Take a break 🎉' : 'Break over! Ready to focus? 💪',
      [{ text: 'OK' }]
    );
  };

  const handleModeSelect = (index) => {
    if (running) return;
    setMode(index);
    setTimeLeft(index === 3 ? customMinutes * 60 : MODES[index].duration);
  };

  const handleStartStop = () => {
    if (timeLeft === 0) { resetTimer(); return; }
    setRunning(!running);
  };

  const resetTimer = () => {
    setRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTimeLeft(mode === 3 ? customMinutes * 60 : MODES[mode].duration);
  };

  const adjustCustom = (delta) => {
    if (running) return;
    const val = Math.max(1, Math.min(120, customMinutes + delta));
    setCustomMinutes(val);
    if (mode === 3) setTimeLeft(val * 60);
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const currentMode = MODES[mode];
  const totalTime = mode === 3 ? customMinutes * 60 : currentMode.duration;
  const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;

  const todaySessions = sessions.filter(s => {
    const d = new Date(s.completedAt).toISOString().split('T')[0];
    return d === new Date().toISOString().split('T')[0];
  });
  const focusMinutes = todaySessions
    .filter(s => s.mode === 'Focus')
    .reduce((sum, s) => sum + Math.floor(s.duration / 60), 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={theme.bg} />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Focus Timer</Text>
          <Text style={[styles.subtitle, { color: theme.subText }]}>Stay in the zone</Text>
        </View>

        {/* Stats Row */}
        <View style={[styles.statsRow, { backgroundColor: theme.card }]}>
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: theme.primary }]}>{todaySessions.filter(s => s.mode === 'Focus').length}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Sessions</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#10B981' }]}>{focusMinutes}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Minutes</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNum, { color: '#F59E0B' }]}>{todaySessions.length}</Text>
            <Text style={[styles.statLabel, { color: theme.subText }]}>Total</Text>
          </View>
        </View>

        {/* Mode Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modeScroll} contentContainerStyle={styles.modeContainer}>
          {MODES.map((m, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.modeBtn,
                { backgroundColor: theme.card },
                mode === i && { backgroundColor: m.color },
              ]}
              onPress={() => handleModeSelect(i)}
              activeOpacity={0.7}
              disabled={running}
            >
              <Text style={styles.modeBtnEmoji}>{m.emoji}</Text>
              <Text style={[styles.modeBtnLabel, { color: theme.subText }, mode === i && { color: '#fff' }]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Custom Duration */}
        {mode === 3 && (
          <View style={[styles.customCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.customLabel, { color: theme.subText }]}>Custom Duration</Text>
            <View style={styles.customRow}>
              <TouchableOpacity style={[styles.customBtn, { backgroundColor: theme.bg }]} onPress={() => adjustCustom(-5)} disabled={running}>
                <Text style={[styles.customBtnText, { color: theme.text }]}>−5</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.customBtn, { backgroundColor: theme.bg }]} onPress={() => adjustCustom(-1)} disabled={running}>
                <Text style={[styles.customBtnText, { color: theme.text }]}>−1</Text>
              </TouchableOpacity>
              <Text style={[styles.customValue, { color: theme.text }]}>{customMinutes} min</Text>
              <TouchableOpacity style={[styles.customBtn, { backgroundColor: theme.bg }]} onPress={() => adjustCustom(1)} disabled={running}>
                <Text style={[styles.customBtnText, { color: theme.text }]}>+1</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.customBtn, { backgroundColor: theme.bg }]} onPress={() => adjustCustom(5)} disabled={running}>
                <Text style={[styles.customBtnText, { color: theme.text }]}>+5</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Timer */}
        <View style={styles.timerSection}>
          <View style={[styles.timerCard, { backgroundColor: theme.card }]}>
            <View style={[styles.timerRing, { borderColor: currentMode.color + '30' }]}>
              <View style={[styles.timerRingInner, { borderColor: currentMode.color }]}>
                <Text style={styles.timerEmoji}>{currentMode.emoji}</Text>
                <Text style={[styles.timerText, { color: theme.text }]}>{formatTime(timeLeft)}</Text>
                <Text style={[styles.timerMode, { color: currentMode.color }]}>{currentMode.label}</Text>
                {running && (
                  <View style={[styles.runningBadge, { backgroundColor: currentMode.color + '20' }]}>
                    <View style={[styles.runningDot, { backgroundColor: currentMode.color }]} />
                    <Text style={[styles.runningText, { color: currentMode.color }]}>Running</Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Progress Bar */}
          <View style={[styles.progressBg, { backgroundColor: theme.border }]}>
            <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: currentMode.color }]} />
          </View>
          <Text style={[styles.progressText, { color: theme.subText }]}>{Math.round(progress)}% complete</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.resetBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={resetTimer}
            activeOpacity={0.7}
          >
            <Text style={[styles.resetText, { color: theme.subText }]}>↺ Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.startBtn, { backgroundColor: currentMode.color }]}
            onPress={handleStartStop}
            activeOpacity={0.85}
          >
            <Text style={styles.startText}>
              {timeLeft === 0 ? '↺ Restart' : running ? '⏸ Pause' : '▶ Start'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.resetBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setTip(TIPS[Math.floor(Math.random() * TIPS.length)])}
            activeOpacity={0.7}
          >
            <Text style={[styles.resetText, { color: theme.subText }]}>💡 Tip</Text>
          </TouchableOpacity>
        </View>

        {/* Tip Card */}
        <View style={[styles.tipCard, { backgroundColor: currentMode.color + '12', borderColor: currentMode.color + '30' }]}>
          <Text style={[styles.tipText, { color: theme.text }]}>{tip}</Text>
        </View>

        {/* Recent Sessions */}
        {sessions.length > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Sessions</Text>
            {sessions.slice(0, 5).map((s, i) => (
              <View key={i} style={[styles.sessionRow, { backgroundColor: theme.card }]}>
                <View style={[styles.sessionIcon, { backgroundColor: '#1A6FE815' }]}>
                  <Text style={styles.sessionEmoji}>{s.emoji}</Text>
                </View>
                <View style={styles.sessionInfo}>
                  <Text style={[styles.sessionMode, { color: theme.text }]}>{s.mode}</Text>
                  <Text style={[styles.sessionTime, { color: theme.subText }]}>
                    {Math.floor(s.duration / 60)} min · {new Date(s.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <View style={[styles.sessionBadge, { backgroundColor: '#10B98115' }]}>
                  <Text style={[styles.sessionBadgeText, { color: '#10B981' }]}>✓ Done</Text>
                </View>
              </View>
            ))}
          </View>
        )}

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
  statsRow: { marginHorizontal: 20, borderRadius: 18, padding: 14, marginBottom: 16, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800', marginBottom: 3 },
  statLabel: { fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, height: 30 },
  modeScroll: { marginBottom: 16 },
  modeContainer: { paddingHorizontal: 20, gap: 10 },
  modeBtn: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, alignItems: 'center', minWidth: 90, elevation: 2 },
  modeBtnEmoji: { fontSize: 22, marginBottom: 4 },
  modeBtnLabel: { fontSize: 12, fontWeight: '600' },
  customCard: { marginHorizontal: 20, borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2 },
  customLabel: { fontSize: 12, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  customRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  customBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  customBtnText: { fontSize: 14, fontWeight: '700' },
  customValue: { fontSize: 18, fontWeight: '800', minWidth: 80, textAlign: 'center' },
  timerSection: { alignItems: 'center', marginBottom: 20, paddingHorizontal: 20 },
  timerCard: { borderRadius: 24, padding: 20, marginBottom: 16, elevation: 3, width: '100%', alignItems: 'center' },
  timerRing: { width: 200, height: 200, borderRadius: 100, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  timerRingInner: { width: 176, height: 176, borderRadius: 88, borderWidth: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  timerEmoji: { fontSize: 32, marginBottom: 6 },
  timerText: { fontSize: 46, fontWeight: '800', letterSpacing: 2 },
  timerMode: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  runningBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginTop: 8 },
  runningDot: { width: 7, height: 7, borderRadius: 4 },
  runningText: { fontSize: 12, fontWeight: '600' },
  progressBg: { width: '80%', height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  progressText: { fontSize: 12, marginTop: 6 },
  controls: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 20, paddingHorizontal: 20 },
  resetBtn: { paddingHorizontal: 20, paddingVertical: 14, borderRadius: 16, borderWidth: 1, elevation: 1 },
  resetText: { fontSize: 14, fontWeight: '600' },
  startBtn: { paddingHorizontal: 40, paddingVertical: 14, borderRadius: 16, elevation: 4 },
  startText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  tipCard: { marginHorizontal: 20, borderRadius: 16, padding: 16, marginBottom: 24, borderWidth: 1 },
  tipText: { fontSize: 14, lineHeight: 22, textAlign: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', paddingHorizontal: 20, marginBottom: 12 },
  sessionRow: { marginHorizontal: 20, borderRadius: 14, padding: 14, marginBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12, elevation: 2 },
  sessionIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sessionEmoji: { fontSize: 22 },
  sessionInfo: { flex: 1 },
  sessionMode: { fontSize: 14, fontWeight: '700' },
  sessionTime: { fontSize: 12, marginTop: 2 },
  sessionBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  sessionBadgeText: { fontSize: 12, fontWeight: '700' },
});