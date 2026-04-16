import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from '@/lib/themeContext';
import { AppProvider, useApp } from '@/lib/appContext';
import { HabitsProvider } from '@/lib/habitsContext';
import { SocialContext } from '@/lib/social/SocialContext';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function NavigationGuard({ children }: { children: React.ReactNode }) {
  const { hasSeenOnboarding, isLoaded } = useApp();
  const { isLoaded: themeLoaded } = useTheme();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!isLoaded || !themeLoaded) return;
    SplashScreen.hideAsync();

    const inOnboarding = segments[0] === 'onboarding';
    const inPaywall = segments[0] === 'paywall';

    if (!hasSeenOnboarding && !inOnboarding) {
      router.replace('/onboarding');
    }
  }, [isLoaded, themeLoaded, hasSeenOnboarding, segments]);

  if (!isLoaded || !themeLoaded) return null;

  return <>{children}</>;
}

function RootLayoutNav() {
  const { colors } = useTheme();

  return (
    <NavigationGuard>
      <Stack
        screenOptions={{
          headerBackTitle: 'Retour',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="onboarding"
          options={{ headerShown: false, gestureEnabled: false }}
        />
        <Stack.Screen
          name="paywall"
          options={{ headerShown: false, presentation: 'modal', gestureEnabled: true }}
        />
      </Stack>
    </NavigationGuard>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <AppProvider>
            <HabitsProvider>
              <SocialContext>
                <RootLayoutNav />
              </SocialContext>
            </HabitsProvider>
          </AppProvider>
        </ThemeProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
