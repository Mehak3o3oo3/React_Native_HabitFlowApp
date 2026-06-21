import React, { useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions, TouchableWithoutFeedback,
  StatusBar
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');
const MENU_WIDTH = width * 0.78;

const MENU_ITEMS = [
  { icon: '🏠', label: 'Home', screen: 'Home', tab: true, color: '#1A6FE8' },
  { icon: '📊', label: 'Progress', screen: 'Progress', tab: true, color: '#00B4D8' },
  { icon: '😊', label: 'Mood Tracker', screen: 'Mood', tab: true, color: '#10B981' },
  { icon: '⏱️', label: 'Focus Timer', screen: 'Focus', tab: false, color: '#F59E0B' },
  { icon: '🏆', label: 'Achievements', screen: 'Achievements', tab: false, color: '#AB47BC' },
  { icon: '⚙️', label: 'Settings', screen: 'Settings', tab: true, color: '#6B7280' },
];

export default function SideMenu({ visible, onClose }) {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const slideAnim = useRef(new Animated.Value(-MENU_WIDTH)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -MENU_WIDTH,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleNavigate = (item) => {
    onClose();
    setTimeout(() => {
      if (item.tab) {
        navigation.navigate('Main', { screen: item.screen });
      } else {
        navigation.navigate(item.screen);
      }
    }, 300);
  };

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
      </TouchableWithoutFeedback>

      <Animated.View style={[
        styles.menuPanel,
        { backgroundColor: theme.card, transform: [{ translateX: slideAnim }] }
      ]}>

        {/* Header */}
        <View style={[styles.menuHeader, { backgroundColor: theme.primary }]}>
          <View style={styles.deco1} />
          <View style={styles.deco2} />
          <StatusBar barStyle="light-content" />
          <View style={styles.logoBox}>
            <Text style={styles.logoEmoji}>🌊</Text>
          </View>
          <Text style={styles.appName}>HabitFlow</Text>
          <Text style={styles.tagline}>Build better habits daily</Text>
        </View>

        {/* Menu Items */}
        <View style={styles.itemsContainer}>
          {MENU_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={() => handleNavigate(item)}
              activeOpacity={0.7}
            >
              <View style={[styles.itemIconBox, { backgroundColor: item.color + '18' }]}>
                <Text style={styles.itemEmoji}>{item.icon}</Text>
              </View>
              <Text style={[styles.itemLabel, { color: theme.text }]}>
                {item.label}
              </Text>
              <Text style={[styles.itemArrow, { color: theme.border }]}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <Text style={[styles.footerText, { color: theme.subText }]}>
            HabitFlow v1.0.0 · Made with ❤️
          </Text>
        </View>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    zIndex: 9999,
  },
  backdrop: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  menuPanel: {
    position: 'absolute',
    top: 0, left: 0, bottom: 0,
    width: MENU_WIDTH,
    elevation: 20,
  },

  // Header
  menuHeader: {
    paddingTop: 56, paddingBottom: 24,
    paddingHorizontal: 20,
    overflow: 'hidden',
  },
  deco1: {
    position: 'absolute', width: 160, height: 160,
    borderRadius: 80, backgroundColor: '#ffffff0D',
    top: -40, right: -30,
  },
  deco2: {
    position: 'absolute', width: 100, height: 100,
    borderRadius: 50, backgroundColor: '#ffffff08',
    bottom: -20, left: 10,
  },
  logoBox: {
    width: 52, height: 52, borderRadius: 16,
    backgroundColor: '#ffffff20',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  logoEmoji: { fontSize: 28 },
  appName: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
  tagline: { fontSize: 13, color: '#ffffffBB' },

  // Items
  itemsContainer: { flex: 1, paddingHorizontal: 12, paddingTop: 12 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    gap: 12, padding: 12, borderRadius: 14,
    marginBottom: 4,
  },
  itemIconBox: {
    width: 40, height: 40, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  itemEmoji: { fontSize: 20 },
  itemLabel: { flex: 1, fontSize: 15, fontWeight: '700' },
  itemArrow: { fontSize: 20 },

  // Footer
  footer: { padding: 20, borderTopWidth: 1, alignItems: 'center' },
  footerText: { fontSize: 12 },
});