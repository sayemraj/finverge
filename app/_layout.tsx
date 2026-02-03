import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="transaction-logger" />
        <Stack.Screen name="client-details" />
        <Stack.Screen name="task-details" />
        <Stack.Screen name="ai-assistant" />
      </Stack>
    </SafeAreaProvider>
  );
}
