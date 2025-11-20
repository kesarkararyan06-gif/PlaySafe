import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/colors';

export default function Parent() {
  const router = useRouter();
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleContinue = async () => {
    if (!parentName || !parentPhone || !pin || !confirmPin) {
      Alert.alert('Missing Information', 'Please fill in all fields');
      return;
    }

    if (pin.length < 4) {
      Alert.alert('Invalid PIN', 'PIN must be at least 4 digits');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('PIN Mismatch', 'PINs do not match');
      return;
    }

    await AsyncStorage.setItem('onboarding_parent_name', parentName);
    await AsyncStorage.setItem('onboarding_parent_phone', parentPhone);
    await AsyncStorage.setItem('onboarding_pin', pin);

    router.push('/onboarding/permissions');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Parent Contact</Text>
        <Text style={styles.subtitle}>We need this to send alerts</Text>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Parent Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter parent's name"
              placeholderTextColor={Colors.textMuted}
              value={parentName}
              onChangeText={setParentName}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Parent Phone Number</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter phone number"
              placeholderTextColor={Colors.textMuted}
              value={parentPhone}
              onChangeText={setParentPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.separator} />

          <View style={styles.field}>
            <Text style={styles.label}>Create Parent PIN (4-6 digits)</Text>
            <Text style={styles.hint}>This PIN protects settings changes</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter PIN"
              placeholderTextColor={Colors.textMuted}
              value={pin}
              onChangeText={setPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Confirm PIN</Text>
            <TextInput
              style={styles.input}
              placeholder="Re-enter PIN"
              placeholderTextColor={Colors.textMuted}
              value={confirmPin}
              onChangeText={setConfirmPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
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
    marginBottom: 32,
  },
  form: {
    gap: 20,
    marginBottom: 32,
  },
  field: {
    gap: 8,
  },
  label: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  input: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 12,
    padding: 16,
    color: Colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: 8,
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
