import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAppStore } from '../store/appStore';
import { Colors } from '../constants/colors';

export default function RootLayout() {
  const loadUserData = useAppStore((state) => state.loadUserData);

  useEffect(() => {
    loadUserData();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.background },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/welcome" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding/role" options={{ title: 'Who are you?' }} />
        <Stack.Screen name="onboarding/parent" options={{ title: 'Parent Contact' }} />
        <Stack.Screen name="onboarding/permissions" options={{ title: 'Permissions' }} />
        <Stack.Screen name="onboarding/confirm" options={{ title: 'Confirm Setup' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
