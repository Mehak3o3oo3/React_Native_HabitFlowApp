import React from 'react';
import { Text, View, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ProgressScreen from '../screens/ProgressScreen';
import MoodScreen from '../screens/MoodScreen';
import MoreScreen from '../screens/MoreScreen';
import AddHabitScreen from '../screens/AddHabitScreen';
import DetailScreen from '../screens/DetailScreen';
import FocusScreen from '../screens/FocusScreen';
import AchievementsScreen from '../screens/AchievementsScreen';
import { useTheme } from '../context/ThemeContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ emoji, label, focused, color }) {
  return (
    <View style={styles.tabIconContainer}>
      <View style={[
        styles.tabIconBox,
        focused && { backgroundColor: color + '18' }
      ]}>
        <Text style={[styles.tabEmoji, { opacity: focused ? 1 : 0.5 }]}>
          {emoji}
        </Text>
      </View>
    </View>
  );
}

function CenterAddButton({ onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={styles.centerBtnWrapper}
    >
      <View style={styles.centerBtnOuter}>
        <View style={styles.centerBtnInner}>
          <Text style={styles.centerBtnText}>+</Text>
        </View>
      </View>
      <View style={styles.centerBtnGlow} />
    </TouchableOpacity>
  );
}

function HomeTabs({ onOpenMenu }) {
  const { theme, isDark } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1A6FE8',
        tabBarInactiveTintColor: isDark ? '#5B7A99' : '#9BB5D0',
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 8,
          paddingTop: 6,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          marginTop: 2,
        },
        tabBarIcon: ({ focused }) => {
          const icons = {
            Home: '🏠',
            Progress: '📊',
            Mood: '😊',
            Settings: '⚙️',
          };
          return (
            <TabIcon
              emoji={icons[route.name]}
              label={route.name}
              focused={focused}
              color="#1A6FE8"
            />
          );
        },
      })}
    >
      {/* Home */}
      <Tab.Screen
        name="Home"
        options={{ tabBarLabel: 'Home' }}
      >
        {() => <HomeScreen onOpenMenu={onOpenMenu} />}
      </Tab.Screen>

      {/* Progress */}
      <Tab.Screen
        name="Progress"
        component={ProgressScreen}
        options={{ tabBarLabel: 'Progress' }}
      />

      {/* Center Add Button */}
      <Tab.Screen
        name="AddHabit"
        component={AddHabitScreen}
        options={({ navigation }) => ({
          tabBarLabel: '',
          tabBarIcon: () => (
            <CenterAddButton
              onPress={() => navigation.navigate('AddHabitStack')}
            />
          ),
        })}
      />

      {/* Mood */}
      <Tab.Screen
        name="Mood"
        component={MoodScreen}
        options={{ tabBarLabel: 'Mood' }}
      />

      {/* Settings */}
      <Tab.Screen
        name="Settings"
        component={MoreScreen}
        options={{ tabBarLabel: 'Settings' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ onOpenMenu }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main">
        {() => <HomeTabs onOpenMenu={onOpenMenu} />}
      </Stack.Screen>
      <Stack.Screen
        name="AddHabitStack"
        component={AddHabitScreen}
        options={{ animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="Detail"
        component={DetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Focus"
        component={FocusScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="Achievements"
        component={AchievementsScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  // Tab Icon
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 2,
  },
  tabIconBox: {
    width: 40, height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabEmoji: { fontSize: 22 },

  // Center Add Button
  centerBtnWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
  },
  centerBtnOuter: {
    width: 62, height: 62,
    borderRadius: 31,
    backgroundColor: '#1A6FE8',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#1A6FE8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    borderWidth: 3,
    borderColor: '#fff',
  },
  centerBtnInner: {
    width: 52, height: 52,
    borderRadius: 26,
    backgroundColor: '#1A6FE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBtnText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 36,
    marginTop: -2,
  },
  centerBtnGlow: {
    position: 'absolute',
    width: 70, height: 70,
    borderRadius: 35,
    backgroundColor: '#1A6FE8',
    opacity: 0.1,
    zIndex: -1,
  },
});