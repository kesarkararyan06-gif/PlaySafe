import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAppStore } from '../../store/appStore';
import { apiService } from '../../services/api';
import { GameMonitoringSettings } from '../../types';

export default function Home() {
  const router = useRouter();
  const user = useAppStore((state) => state.user);
  const [settings, setSettings] = useState<GameMonitoringSettings | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadSettings = async () => {
    if (!user) return;
    try {
      const data = await apiService.getSettings(user.id);
      setSettings(data);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  useEffect(() => {
    loadSettings();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSettings();
    setRefreshing(false);
  };

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
      }
    >
      <View style={styles.header}>
        <Ionicons name="shield-checkmark" size={60} color={Colors.primary} />
        <Text style={styles.title}>PlayShield</Text>
        <Text style={styles.subtitle}>Your child safety guardian</Text>
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.cardTitle}>Monitoring Status</Text>
        
        <View style={styles.statusRow}>
          <View style={styles.statusItem}>
            <Ionicons 
              name={settings?.monitor_roblox ? "checkmark-circle" : "close-circle"} 
              size={24} 
              color={settings?.monitor_roblox ? Colors.safe : Colors.textMuted} 
            />
            <Text style={styles.statusLabel}>Roblox</Text>
            <Text style={[
              styles.statusValue,
              { color: settings?.monitor_roblox ? Colors.safe : Colors.textMuted }
            ]}>
              {settings?.monitor_roblox ? 'ON' : 'OFF'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.statusItem}>
            <Ionicons 
              name={settings?.monitor_minecraft ? "checkmark-circle" : "close-circle"} 
              size={24} 
              color={settings?.monitor_minecraft ? Colors.safe : Colors.textMuted} 
            />
            <Text style={styles.statusLabel}>Minecraft</Text>
            <Text style={[
              styles.statusValue,
              { color: settings?.monitor_minecraft ? Colors.safe : Colors.textMuted }
            ]}>
              {settings?.monitor_minecraft ? 'ON' : 'OFF'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/(tabs)/notifications')}
        >
          <Ionicons name="notifications" size={32} color={Colors.primary} />
          <Text style={styles.actionText}>View Alerts</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => router.push('/(tabs)/simulator')}
        >
          <Ionicons name="flask" size={32} color={Colors.secondary} />
          <Text style={styles.actionText}>Test Chat Simulator</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.info}>
        <Ionicons name="information-circle" size={24} color={Colors.primary} />
        <Text style={styles.infoText}>
          PlayShield is actively monitoring your selected games. 
          Any suspicious or dangerous messages will trigger instant warnings.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statusCard: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusItem: {
    flex: 1,
    alignItems: 'center',
  },
  statusLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 8,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 60,
    backgroundColor: Colors.divider,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  actionButton: {
    flex: 1,
    backgroundColor: Colors.backgroundCard,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  actionText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
  info: {
    flexDirection: 'row',
    backgroundColor: Colors.primary + '20',
    padding: 16,
    borderRadius: 12,
  },
  infoText: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    marginLeft: 12,
    lineHeight: 20,
  },
});
