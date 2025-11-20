import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/colors';
import { apiService } from '../../services/api';
import { useAppStore } from '../../store/appStore';

export default function Confirm() {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const saveUserData = useAppStore((state) => state.saveUserData);

  const handleFinish = async () => {
    if (!agreed) {
      Alert.alert('Agreement Required', 'Please confirm you understand and agree');
      return;
    }

    setLoading(true);

    try {
      // Get onboarding data
      const role = await AsyncStorage.getItem('onboarding_role');
      const age = await AsyncStorage.getItem('onboarding_age');
      const parentName = await AsyncStorage.getItem('onboarding_parent_name');
      const parentPhone = await AsyncStorage.getItem('onboarding_parent_phone');
      const pin = await AsyncStorage.getItem('onboarding_pin');
      const roblox = await AsyncStorage.getItem('onboarding_roblox');
      const minecraft = await AsyncStorage.getItem('onboarding_minecraft');

      if (!role || !parentName || !parentPhone || !pin) {
        throw new Error('Missing onboarding data');
      }

      // Create user
      const user = await apiService.createUser({
        role: role as any,
        age: age ? parseInt(age) : undefined,
        parent_name: parentName,
        parent_phone: parentPhone,
        parent_pin: pin,
      });

      // Update settings
      await apiService.updateSettings(user.id, {
        monitor_roblox: roblox ? JSON.parse(roblox) : true,
        monitor_minecraft: minecraft ? JSON.parse(minecraft) : true,
      });

      // Save to app store
      await saveUserData(user);

      // Clean up onboarding data
      await AsyncStorage.multiRemove([
        'onboarding_role',
        'onboarding_age',
        'onboarding_parent_name',
        'onboarding_parent_phone',
        'onboarding_pin',
        'onboarding_roblox',
        'onboarding_minecraft',
      ]);

      // Navigate to main app
      router.replace('/(tabs)/home');
    } catch (error) {
      console.error('Setup error:', error);
      Alert.alert('Setup Error', 'Failed to complete setup. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.safe} />
        
        <Text style={styles.title}>Almost Done!</Text>
        <Text style={styles.subtitle}>Review what PlayShield will do</Text>

        <View style={styles.features}>
          <View style={styles.feature}>
            <Ionicons name="eye" size={24} color={Colors.primary} />
            <Text style={styles.featureText}>
              Monitor chats in selected games for unsafe messages
            </Text>
          </View>

          <View style={styles.feature}>
            <Ionicons name="warning" size={24} color={Colors.suspicious} />
            <Text style={styles.featureText}>
              Show warnings when suspicious content is detected
            </Text>
          </View>

          <View style={styles.feature}>
            <Ionicons name="shield-off" size={24} color={Colors.danger} />
            <Text style={styles.featureText}>
              Alert parent immediately for dangerous conversations
            </Text>
          </View>

          <View style={styles.feature}>
            <Ionicons name="notifications" size={24} color={Colors.secondary} />
            <Text style={styles.featureText}>
              Send push notifications for critical alerts
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => setAgreed(!agreed)}
        >
          <View style={[styles.checkboxBox, agreed && styles.checkboxBoxChecked]}>
            {agreed && <Ionicons name="checkmark" size={20} color="white" />}
          </View>
          <Text style={styles.checkboxText}>
            I understand and agree to monitoring
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, (!agreed || loading) && styles.buttonDisabled]}
          onPress={handleFinish}
          disabled={!agreed || loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Finish Setup</Text>
          )}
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
    alignItems: 'center',
    paddingBottom: 120,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 32,
    textAlign: 'center',
  },
  features: {
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    padding: 16,
    borderRadius: 12,
  },
  featureText: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    marginLeft: 16,
    lineHeight: 22,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: Colors.backgroundCard,
    borderRadius: 12,
    width: '100%',
  },
  checkboxBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxText: {
    flex: 1,
    color: Colors.text,
    fontSize: 16,
    marginLeft: 12,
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
  buttonDisabled: {
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
