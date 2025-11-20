import { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/appStore';
import { Colors } from '../constants/colors';

export default function Index() {
  const router = useRouter();
  const { isOnboarded } = useAppStore();

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (isOnboarded) {
        router.replace('/(tabs)/home');
      } else {
        router.replace('/onboarding/welcome');
      }
    }, 1000);

    return () => clearTimeout(timeout);
  }, [isOnboarded]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PlayShield</Text>
      <Text style={styles.subtitle}>Protecting Young Gamers</Text>
      <ActivityIndicator size="large" color={Colors.primary} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textSecondary,
    marginBottom: 32,
  },
  loader: {
    marginTop: 24,
  },
});
