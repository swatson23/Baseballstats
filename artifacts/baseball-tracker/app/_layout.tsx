import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AtBatProvider } from "@/context/AtBatContext";
import {
  SubscriptionProvider,
  initializeRevenueCat,
  useSubscription,
} from "@/lib/revenuecat";
import { PaywallScreen } from "@/components/PaywallScreen";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

try {
  initializeRevenueCat();
} catch (err: any) {
  if (Platform.OS !== "web") {
    Alert.alert("RevenueCat Unavailable", err?.message ?? "Unknown error");
  } else {
    console.warn("RevenueCat (web preview):", err?.message);
  }
}

function PaywallGate({ children }: { children: React.ReactNode }) {
  const {
    isSubscribed,
    isLoading,
    paywallVisible,
    paywallReason,
    showPaywall,
    hidePaywall,
    hasSeenPaywall,
    markPaywallSeen,
  } = useSubscription();
  const [initialCheckDone, setInitialCheckDone] = useState(false);

  useEffect(() => {
    if (!isLoading && !initialCheckDone) {
      setInitialCheckDone(true);
      if (!isSubscribed && !hasSeenPaywall) {
        showPaywall("first_launch");
      }
    }
  }, [isLoading, isSubscribed, initialCheckDone, showPaywall, hasSeenPaywall]);

  const handleDismiss = useCallback(async () => {
    await markPaywallSeen();
    hidePaywall();
  }, [markPaywallSeen, hidePaywall]);

  return (
    <>
      {children}
      <PaywallScreen
        visible={paywallVisible}
        reason={paywallReason}
        onDismiss={handleDismiss}
      />
    </>
  );
}

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <SubscriptionProvider>
            <AtBatProvider>
              <GestureHandlerRootView>
                <KeyboardProvider>
                  <PaywallGate>
                    <RootLayoutNav />
                  </PaywallGate>
                </KeyboardProvider>
              </GestureHandlerRootView>
            </AtBatProvider>
          </SubscriptionProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
