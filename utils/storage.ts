import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, Client, Task, UserProfile } from '../types';

const KEYS = {
  TRANSACTIONS: '@finverge:transactions',
  CLIENTS: '@finverge:clients',
  TASKS: '@finverge:tasks',
  USER_PROFILE: '@finverge:user_profile',
  BUDGETS: '@finverge:budgets',
};

// Transaction Storage
export const saveTransactions = async (transactions: Transaction[]) => {
  await AsyncStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
};

export const loadTransactions = async (): Promise<Transaction[]> => {
  const data = await AsyncStorage.getItem(KEYS.TRANSACTIONS);
  return data ? JSON.parse(data) : [];
};

// Client Storage
export const saveClients = async (clients: Client[]) => {
  await AsyncStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients));
};

export const loadClients = async (): Promise<Client[]> => {
  const data = await AsyncStorage.getItem(KEYS.CLIENTS);
  return data ? JSON.parse(data) : [];
};

// Task Storage
export const saveTasks = async (tasks: Task[]) => {
  await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
};

export const loadTasks = async (): Promise<Task[]> => {
  const data = await AsyncStorage.getItem(KEYS.TASKS);
  return data ? JSON.parse(data) : [];
};

// User Profile Storage
export const saveUserProfile = async (profile: UserProfile) => {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
};

export const loadUserProfile = async (): Promise<UserProfile | null> => {
  const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
  return data ? JSON.parse(data) : null;
};

// Initialize default user profile
export const initializeUserProfile = async (): Promise<UserProfile> => {
  const existing = await loadUserProfile();
  if (existing) return existing;

  const defaultProfile: UserProfile = {
    name: 'Alex Johnson',
    level: 5,
    xp: 4500,
    totalSaved: 12450,
    tasksCompleted: 87,
    avatar: 'default',
    achievements: [
      {
        id: '1',
        title: 'Saving Sensei',
        description: 'Saved $10,000',
        icon: '💰',
        color: '#FFD700',
        unlocked: true,
        unlockedAt: new Date(),
      },
      {
        id: '2',
        title: 'Productivity Pro',
        description: 'Completed 50 tasks',
        icon: '✅',
        color: '#E76F51',
        unlocked: true,
        unlockedAt: new Date(),
      },
      {
        id: '3',
        title: 'Budget Master',
        description: 'Stay under budget for 3 months',
        icon: '🎯',
        color: '#52B788',
        unlocked: false,
      },
    ],
  };

  await saveUserProfile(defaultProfile);
  return defaultProfile;
};
