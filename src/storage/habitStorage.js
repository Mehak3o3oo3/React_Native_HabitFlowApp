import AsyncStorage from '@react-native-async-storage/async-storage';

const HABITS_KEY = 'habits';

export const getHabits = async () => {
  try {
    const data = await AsyncStorage.getItem(HABITS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const saveHabits = async (habits) => {
  try {
    await AsyncStorage.setItem(HABITS_KEY, JSON.stringify(habits));
  } catch (e) {
    console.log('Error saving habits:', e);
  }
};