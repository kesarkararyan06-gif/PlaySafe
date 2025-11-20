import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';

export default function Welcome() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Ionicons name="shield-checkmark" size={120} color={Colors.primary} />
      
      <Text style={styles.title}>Welcome to PlayShield</Text>
      <Text style={styles.subtitle}>We help keep your game chats safer.</Text>
      
      <View style={styles.features}>
        <View style={styles.feature}>
          <Ionicons name="eye" size={32} color={Colors.secondary} />
          <Text style={styles.featureText}>Monitor chats in real-time</Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="warning" size={32} color={Colors.suspicious} />
          <Text style={styles.featureText}>Detect unsafe conversations</Text>
        </View>
        <View style={styles.feature}>
          <Ionicons name="people" size={32} color={Colors.primaryLight} />
          <Text style={styles.featureText}>Alert parents instantly</Text>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.button} 
        onPress={() => router.push('/onboarding/role')}
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 32,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 48,
  },
  features: {
    width: '100%',
    marginBottom: 48,
    gap: 24,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    padding: 20,
    borderRadius: 12,
  },
  featureText: {
    color: Colors.text,
    fontSize: 16,
    marginLeft: 16,
    flex: 1,
  },
  button: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
