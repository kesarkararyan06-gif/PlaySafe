import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/colors';
import GameToggle from '../../components/GameToggle';

export default function Permissions() {
  const router = useRouter();
  const [monitorRoblox, setMonitorRoblox] = useState(true);
  const [monitorMinecraft, setMonitorMinecraft] = useState(true);

  const handleContinue = async () => {
    await AsyncStorage.setItem('onboarding_roblox', JSON.stringify(monitorRoblox));
    await AsyncStorage.setItem('onboarding_minecraft', JSON.stringify(monitorMinecraft));
    router.push('/onboarding/confirm');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>What should we monitor?</Text>
        <Text style={styles.subtitle}>Choose which games to monitor for safety</Text>

        <View style={styles.info}>
          <Ionicons name="information-circle" size={24} color={Colors.primary} />
          <Text style={styles.infoText}>
            PlayShield monitors chat messages in your games to detect unsafe conversations.
            You can change these settings anytime.
          </Text>
        </View>

        <View style={styles.toggles}>
          <GameToggle 
            game="Roblox" 
            enabled={monitorRoblox} 
            onToggle={setMonitorRoblox} 
          />
          <GameToggle 
            game="Minecraft" 
            enabled={monitorMinecraft} 
            onToggle={setMonitorMinecraft} 
          />
        </View>

        <View style={styles.permissions}>
          <Text style={styles.sectionTitle}>Permissions Needed:</Text>
          
          <View style={styles.permission}>
            <Ionicons name="notifications" size={24} color={Colors.secondary} />
            <View style={styles.permissionContent}>
              <Text style={styles.permissionTitle}>Notifications</Text>
              <Text style={styles.permissionText}>To alert you of dangerous chats</Text>
            </View>
          </View>

          <View style={styles.permission}>
            <Ionicons name="eye" size={24} color={Colors.secondary} />
            <View style={styles.permissionContent}>
              <Text style={styles.permissionTitle}>App Usage (Future)</Text>
              <Text style={styles.permissionText}>To monitor game chats automatically</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  info: {
    flexDirection: 'row',
    backgroundColor: Colors.primary + '20',
    padding: 16,
    borderRadius: 12,
    marginBottom: 32,
  },
  infoText: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    marginLeft: 12,
    lineHeight: 20,
  },
  toggles: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  permissions: {
    gap: 16,
  },
  permission: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    padding: 16,
    borderRadius: 12,
  },
  permissionContent: {
    flex: 1,
    marginLeft: 12,
  },
  permissionTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  permissionText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
