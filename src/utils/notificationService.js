import notifee, {
  TriggerType,
  RepeatFrequency,
  AndroidImportance,
} from '@notifee/react-native';

export async function createChannel() {
  await notifee.createChannel({
    id: 'habit-reminders',
    name: 'Habit Reminders',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
  });
}

export async function requestNotificationPermission() {
  await notifee.requestPermission();
}

export async function scheduleHabitNotification(habit, hour, minute) {
  try {
    await cancelHabitNotification(habit.id);
    const trigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: getNextTriggerTime(hour, minute),
      repeatFrequency: RepeatFrequency.DAILY,
      alarmManager: { allowWhileIdle: true },
    };
    await notifee.createTriggerNotification(
      {
        id: habit.id,
        title: `${habit.icon} Habit Reminder!`,
        body: `Time to: ${habit.name} 💪`,
        android: {
          channelId: 'habit-reminders',
          importance: AndroidImportance.HIGH,
          pressAction: { id: 'default' },
          smallIcon: 'ic_launcher',
        },
      },
      trigger
    );
  } catch (e) {
    console.log('Error scheduling notification:', e);
  }
}

export async function cancelHabitNotification(habitId) {
  try {
    await notifee.cancelNotification(habitId);
  } catch (e) {
    console.log('Error cancelling notification:', e);
  }
}

export async function showCompletionNotification(habit) {
  try {
    await notifee.displayNotification({
      title: '🎉 Habit Completed!',
      body: `Great job: ${habit.name} 🔥 Keep the streak going!`,
      android: {
        channelId: 'habit-reminders',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
        smallIcon: 'ic_launcher',
      },
    });
  } catch (e) {
    console.log('Error showing notification:', e);
  }
}

function getNextTriggerTime(hour, minute) {
  const now = new Date();
  const trigger = new Date();
  trigger.setHours(hour, minute, 0, 0);
  if (trigger.getTime() <= now.getTime()) {
    trigger.setDate(trigger.getDate() + 1);
  }
  return trigger.getTime();
}