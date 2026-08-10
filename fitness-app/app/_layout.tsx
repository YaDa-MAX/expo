import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors, fonts, typography } from '@/ui/theme';

// Keep the generated splash mark up until Inter is ready, so no screen ever
// renders once in the system font and then reflows.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.regular]: require('../assets/fonts/Inter-Regular.ttf'),
    [fonts.semibold]: require('../assets/fonts/Inter-SemiBold.ttf'),
    [fonts.bold]: require('../assets/fonts/Inter-Bold.ttf'),
    [fonts.extrabold]: require('../assets/fonts/Inter-ExtraBold.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);

  // A missing font file must not cost the athlete their session — the app then
  // simply falls back to the system font.
  if (!fontsLoaded && !fontError) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.text,
            headerTitleStyle: typography.heading,
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="session/run"
            options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }}
          />
          <Stack.Screen name="log/add" options={{ title: 'Training nachtragen', presentation: 'modal' }} />
          <Stack.Screen name="builder/index" options={{ title: 'Eigener Plan' }} />
          <Stack.Screen name="exercise/[id]" options={{ title: 'Übung' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
