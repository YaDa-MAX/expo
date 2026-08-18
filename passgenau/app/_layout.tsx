import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { InventoryProvider } from '../src/store/inventory';
import { useTheme } from '../src/ui/theme';

export default function RootLayout() {
  const theme = useTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <InventoryProvider>
          <StatusBar style={theme.dark ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: theme.bg },
              headerTintColor: theme.text,
              headerShadowVisible: false,
              contentStyle: { backgroundColor: theme.bg },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="add"
              options={{ presentation: 'modal', title: 'Equipment hinzufügen' }}
            />
            <Stack.Screen name="item/[id]" options={{ title: 'Mein Teil' }} />
            <Stack.Screen name="market/[id]" options={{ title: 'Aus dem Markt' }} />
            <Stack.Screen name="news/[id]" options={{ title: 'Neuheiten' }} />
          </Stack>
        </InventoryProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
