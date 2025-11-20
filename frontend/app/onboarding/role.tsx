import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/colors';
import { UserRole } from '../../types';

export default function Role() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [age, setAge] = useState('');

  const roles = [
    { value: 'parent' as UserRole, label: 'Parent / Guardian', icon: 'person' as const, needsAge: false },
    { value: 'teen' as UserRole, label: 'Teen (13-17)', icon: 'school' as const, needsAge: true },
    { value: 'kid' as UserRole, label: 'Kid (Under 13)', icon: 'happy' as const, needsAge: true },
  ];

  const handleContinue = async () => {
    if (!selectedRole) return;
    
    if (selectedRole !== 'parent' && !age) {
      alert('Please enter your age');
      return;
    }

    await AsyncStorage.setItem('onboarding_role', selectedRole);
    if (age) {
      await AsyncStorage.setItem('onboarding_age', age);
    }

    router.push('/onboarding/parent');
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Who are you?</Text>
        <Text style={styles.subtitle}>This helps us customize your experience</Text>

        <View style={styles.roles}>
          {roles.map((role) => (
            <TouchableOpacity
              key={role.value}
              style={[
                styles.roleCard,
                selectedRole === role.value && styles.roleCardSelected,
              ]}
              onPress={() => setSelectedRole(role.value)}
            >
              <Ionicons 
                name={role.icon} 
                size={40} 
                color={selectedRole === role.value ? Colors.primary : Colors.textSecondary} 
              />
              <Text style={[
                styles.roleLabel,
                selectedRole === role.value && styles.roleLabelSelected,
              ]}>
                {role.label}
              </Text>
              {selectedRole === role.value && (
                <Ionicons name="checkmark-circle" size={24} color={Colors.primary} style={styles.check} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {selectedRole && selectedRole !== 'parent' && (
          <View style={styles.ageInput}>
            <Text style={styles.label}>Your Age</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your age"
              placeholderTextColor={Colors.textMuted}
              keyboardType="number-pad"
              value={age}
              onChangeText={setAge}
              maxLength={2}
            />
          </View>
        )}

        <TouchableOpacity
          style={[styles.button, !selectedRole && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!selectedRole}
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
  roles: {
    gap: 16,
    marginBottom: 24,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  roleCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  roleLabel: {
    color: Colors.text,
    fontSize: 16,
    marginLeft: 16,
    flex: 1,
  },
  roleLabelSelected: {
    fontWeight: 'bold',
    color: Colors.primary,
  },
  check: {
    marginLeft: 8,
  },
  ageInput: {
    marginBottom: 24,
  },
  label: {
    color: Colors.text,
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '600',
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
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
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
