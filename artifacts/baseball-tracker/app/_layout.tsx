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
import React, { useEffect, useState } from "react";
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
  // On web the iOS API key is invalid — this is expected in the web preview.
  // On device (iOS/Android), this alert would indicate a real configuration issue.
  if (Platform.OS !== "web") {
    Alert.alert("RevenueCat Unavailable", err?.message ?? "Unknown error");
  } else {
    console.warn("RevenueCat (web preview):", err?.message);
  }
}

function PaywallGate({ children }: { children: React.ReactNode }) {
  const { isSubscribed, isLoading, paywallVisible, showPaywall, hidePaywall } = useSubscription();
  const [initialCheckDone, setInitialCheckDone] = useState(false);

  useEffect(() => {
    if (!isLoading && !initialCheckDone) {
      setInitialCheckDone(true);
      if (!isSubscribed) {
        showPaywall();
      }
    }
  }, [isLoading, isSubscribed, initialCheckDone, showPaywall]);

  return (
    <>
      {children}
      <PaywallScreen visible={paywallVisible} onDismiss={hidePaywall} />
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
