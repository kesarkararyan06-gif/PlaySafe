import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, GameMonitoringSettings, Alert } from '../types';

interface AppState {
  user: User | null;
  settings: GameMonitoringSettings | null;
  alerts: Alert[];
  isOnboarded: boolean;
  
  setUser: (user: User | null) => void;
  setSettings: (settings: GameMonitoringSettings | null) => void;
  setAlerts: (alerts: Alert[]) => void;
  setIsOnboarded: (value: boolean) => void;
  
  loadUserData: () => Promise<void>;
  saveUserData: (user: User) => Promise<void>;
  clearUserData: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  settings: null,
  alerts: [],
  isOnboarded: false,

  setUser: (user) => set({ user }),
  setSettings: (settings) => set({ settings }),
  setAlerts: (alerts) => set({ alerts }),
  setIsOnboarded: (value) => set({ isOnboarded: value }),

  loadUserData: async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const isOnboarded = await AsyncStorage.getItem('isOnboarded');
      
      if (userData) {
        set({ user: JSON.parse(userData) });
      }
      if (isOnboarded) {
        set({ isOnboarded: JSON.parse(isOnboarded) });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  },

  saveUserData: async (user) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(user));
      await AsyncStorage.setItem('isOnboarded', JSON.stringify(true));
      set({ user, isOnboarded: true });
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  },

  clearUserData: async () => {
    try {
      await AsyncStorage.multiRemove(['user', 'isOnboarded']);
      set({ user: null, settings: null, alerts: [], isOnboarded: false });
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  },
}));
