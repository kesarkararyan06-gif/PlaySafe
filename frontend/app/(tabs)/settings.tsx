import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, TextInput, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/colors';
import { useAppStore } from '../../store/appStore';
import { apiService } from '../../services/api';
import GameToggle from '../../components/GameToggle';
import { GameMonitoringSettings } from '../../types';

export default function Settings() {
  const router = useRouter();
  const { user, clearUserData } = useAppStore();
  const [settings, setSettings] = useState<GameMonitoringSettings | null>(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);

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

  const handleToggleRoblox = async (value: boolean) => {
    if (!user) return;
    try {
      await apiService.updateSettings(user.id, { monitor_roblox: value });
      await loadSettings();
    } catch (error) {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleToggleMinecraft = async (value: boolean) => {
    if (!user) return;
    try {
      await apiService.updateSettings(user.id, { monitor_minecraft: value });
      await loadSettings();
    } catch (error) {
      Alert.alert('Error', 'Failed to update settings');
    }
  };

  const handleChangePIN = async () => {
    if (!user) return;
    
    if (newPin.length < 4) {
      Alert.alert('Error', 'PIN must be at least 4 digits');
      return;
    }

    if (newPin !== confirmPin) {
      Alert.alert('Error', 'New PINs do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.changePIN(user.id, currentPin, newPin);
      if (response.success) {
        Alert.alert('Success', 'PIN updated successfully');
        setShowPinModal(false);
        setCurrentPin('');
        setNewPin('');
        setConfirmPin('');
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to change PIN');
    } finally {
      setLoading(false);
    }
  };

  const handleResetApp = () => {
    Alert.alert(
      'Reset App',
      'This will delete all your data and return to setup. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            try {
              await apiService.resetApp(user.id);
              await clearUserData();
              router.replace('/onboarding/welcome');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset app');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Parent Name</Text>
          <Text style={styles.infoValue}>{user?.parent_name}</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Parent Phone</Text>
          <Text style={styles.infoValue}>{user?.parent_phone}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security</Text>
        <TouchableOpacity 
          style={styles.settingItem}
          onPress={() => setShowPinModal(true)}
        >
          <Ionicons name="lock-closed" size={24} color={Colors.primary} />
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Change Parent PIN</Text>
            <Text style={styles.settingDescription}>Update your security PIN</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game Monitoring</Text>
        <GameToggle 
          game="Roblox" 
          enabled={settings?.monitor_roblox ?? true} 
          onToggle={handleToggleRoblox} 
        />
        <GameToggle 
          game="Minecraft" 
          enabled={settings?.monitor_minecraft ?? true} 
          onToggle={handleToggleMinecraft} 
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: Colors.danger }]}>Danger Zone</Text>
        <TouchableOpacity 
          style={[styles.settingItem, { backgroundColor: Colors.danger + '20' }]}
          onPress={handleResetApp}
        >
          <Ionicons name="warning" size={24} color={Colors.danger} />
          <View style={styles.settingContent}>
            <Text style={[styles.settingTitle, { color: Colors.danger }]}>Reset App</Text>
            <Text style={styles.settingDescription}>Delete all data and start over</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={Colors.danger} />
        </TouchableOpacity>
      </View>

      <Modal visible={showPinModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Parent PIN</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Current PIN"
              placeholderTextColor={Colors.textMuted}
              value={currentPin}
              onChangeText={setCurrentPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
            
            <TextInput
              style={styles.input}
              placeholder="New PIN"
              placeholderTextColor={Colors.textMuted}
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Confirm New PIN"
              placeholderTextColor={Colors.textMuted}
              value={confirmPin}
              onChangeText={setConfirmPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowPinModal(false);
                  setCurrentPin('');
                  setNewPin('');
                  setConfirmPin('');
                }}
              >
                <Text style={[styles.modalButtonText, { color: Colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleChangePIN}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.modalButtonText}>Update PIN</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: Colors.backgroundCard,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: Colors.textMuted,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '600',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  settingContent: {
    flex: 1,
    marginLeft: 16,
  },
  settingTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 20,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    color: Colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: Colors.primary,
  },
  modalButtonSecondary: {
    backgroundColor: Colors.border,
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
