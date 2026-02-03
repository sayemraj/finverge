import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '../context/AppContext';

export default function RootLayout() {
  return (
    <AppProvider>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="transaction-logger" />
          <Stack.Screen name="client-details" />
          <Stack.Screen name="task-details" />
          <Stack.Screen name="add-client" options={{ presentation: 'modal' }} />
          <Stack.Screen name="add-task" options={{ presentation: 'modal' }} />
          <Stack.Screen name="ai-assistant" />
        </Stack>
      </SafeAreaProvider>
    </AppProvider>
  );
}
