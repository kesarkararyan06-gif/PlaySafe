import axios from 'axios';
import Constants from 'expo-constants';
import { User, GameMonitoringSettings, ChatAnalysisResponse, Alert, BlockedUser } from '../types';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // User management
  createUser: async (userData: {
    role: string;
    age?: number;
    parent_name: string;
    parent_phone: string;
    parent_pin: string;
  }): Promise<User> => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  getUser: async (userId: string): Promise<User> => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  // PIN management
  verifyPIN: async (userId: string, pin: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/pin/verify', { user_id: userId, pin });
    return response.data;
  },

  changePIN: async (userId: string, currentPin: string, newPin: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/pin/change', {
      user_id: userId,
      current_pin: currentPin,
      new_pin: newPin,
    });
    return response.data;
  },

  // Game monitoring settings
  getSettings: async (userId: string): Promise<GameMonitoringSettings> => {
    const response = await api.get(`/settings/${userId}`);
    return response.data;
  },

  updateSettings: async (userId: string, settings: { monitor_roblox?: boolean; monitor_minecraft?: boolean }): Promise<GameMonitoringSettings> => {
    const response = await api.put(`/settings/${userId}`, settings);
    return response.data;
  },

  // Chat analysis
  analyzeChat: async (data: {
    user_id: string;
    game: string;
    messages: Array<{ sender: 'child' | 'other'; text: string; timestamp?: string }>;
  }): Promise<ChatAnalysisResponse> => {
    const response = await api.post('/analyze', data);
    return response.data;
  },

  // Alerts
  getAlerts: async (userId: string): Promise<Alert[]> => {
    const response = await api.get(`/alerts/${userId}`);
    return response.data;
  },

  markAlertRead: async (alertId: string): Promise<{ success: boolean }> => {
    const response = await api.put(`/alerts/${alertId}/read`);
    return response.data;
  },

  // Blocked users
  blockUser: async (userId: string, data: { game: string; blocked_username: string; reason: string }): Promise<BlockedUser> => {
    const response = await api.post(`/blocked/${userId}`, data);
    return response.data;
  },

  getBlockedUsers: async (userId: string): Promise<BlockedUser[]> => {
    const response = await api.get(`/blocked/${userId}`);
    return response.data;
  },

  // App reset
  resetApp: async (userId: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/reset/${userId}`);
    return response.data;
  },
};
