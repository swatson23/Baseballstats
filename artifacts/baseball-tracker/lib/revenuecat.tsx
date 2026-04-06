import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import Purchases from "react-native-purchases";
import { useMutation, useQuery } from "@tanstack/react-query";
import Constants from "expo-constants";

const REVENUECAT_TEST_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_TEST_API_KEY;
const REVENUECAT_IOS_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY;
const REVENUECAT_ANDROID_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;

export const REVENUECAT_ENTITLEMENT_IDENTIFIER = "premium";
export const FREE_AT_BAT_LIMIT = 10;

const SEEN_PAYWALL_KEY = "@baseball_has_seen_paywall";
const HIT_LIMIT_KEY = "@baseball_has_hit_limit";

function getRevenueCatApiKey() {
  if (!REVENUECAT_TEST_API_KEY || !REVENUECAT_IOS_API_KEY || !REVENUECAT_ANDROID_API_KEY) {
    throw new Error("RevenueCat Public API Keys not found");
  }

  if (
    __DEV__ ||
    Platform.OS === "web" ||
    Constants.executionEnvironment === "storeClient"
  ) {
    return REVENUECAT_TEST_API_KEY;
  }

  if (Platform.OS === "ios") return REVENUECAT_IOS_API_KEY;
  if (Platform.OS === "android") return REVENUECAT_ANDROID_API_KEY;

  return REVENUECAT_TEST_API_KEY;
}

export function initializeRevenueCat() {
  const apiKey = getRevenueCatApiKey();
  if (!apiKey) throw new Error("RevenueCat Public API Key not found");
  Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
  Purchases.configure({ apiKey });
  console.log("Configured RevenueCat");
}

export type PaywallReason = "first_launch" | "limit_reached" | "feature_gate";

function useSubscriptionContext() {
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [paywallReason, setPaywallReason] = useState<PaywallReason>("feature_gate");

  const [hasSeenPaywall, setHasSeenPaywallState] = useState(false);
  const [hasHitLimit, setHasHitLimitState] = useState(false);
  const [flagsLoaded, setFlagsLoaded] = useState(false);

  useEffect(() => {
    async function loadFlags() {
      try {
        const [seen, hitLimit] = await Promise.all([
          AsyncStorage.getItem(SEEN_PAYWALL_KEY),
          AsyncStorage.getItem(HIT_LIMIT_KEY),
        ]);
        setHasSeenPaywallState(seen === "true");
        setHasHitLimitState(hitLimit === "true");
      } catch (_) {}
      setFlagsLoaded(true);
    }
    loadFlags();
  }, []);

  const customerInfoQuery = useQuery({
    queryKey: ["revenuecat", "customer-info"],
    queryFn: async () => {
      const info = await Purchases.getCustomerInfo();
      return info;
    },
    staleTime: 60 * 1000,
  });

  const offeringsQuery = useQuery({
    queryKey: ["revenuecat", "offerings"],
    queryFn: async () => {
      const offerings = await Purchases.getOfferings();
      return offerings;
    },
    staleTime: 300 * 1000,
  });

  const purchaseMutation = useMutation({
    mutationFn: async (packageToPurchase: any) => {
      const { customerInfo } = await Purchases.purchasePackage(packageToPurchase);
      return customerInfo;
    },
    onSuccess: () => {
      customerInfoQuery.refetch();
      setPaywallVisible(false);
    },
  });

  const restoreMutation = useMutation({
    mutationFn: async () => {
      return Purchases.restorePurchases();
    },
    onSuccess: () => {
      customerInfoQuery.refetch();
    },
  });

  const isSubscribed =
    customerInfoQuery.data?.entitlements.active?.[REVENUECAT_ENTITLEMENT_IDENTIFIER] !==
    undefined;

  const showPaywall = useCallback((reason: PaywallReason = "feature_gate") => {
    setPaywallReason(reason);
    setPaywallVisible(true);
  }, []);

  const hidePaywall = useCallback(() => {
    setPaywallVisible(false);
  }, []);

  const markPaywallSeen = useCallback(async () => {
    setHasSeenPaywallState(true);
    try {
      await AsyncStorage.setItem(SEEN_PAYWALL_KEY, "true");
    } catch (_) {}
  }, []);

  const markLimitHit = useCallback(async () => {
    setHasHitLimitState(true);
    try {
      await AsyncStorage.setItem(HIT_LIMIT_KEY, "true");
    } catch (_) {}
    setPaywallReason("limit_reached");
    setPaywallVisible(true);
  }, []);

  const resetLimitFlag = useCallback(async () => {
    setHasHitLimitState(false);
    try {
      await AsyncStorage.removeItem(HIT_LIMIT_KEY);
    } catch (_) {}
  }, []);

  return {
    customerInfo: customerInfoQuery.data,
    offerings: offeringsQuery.data,
    isSubscribed,
    isLoading: customerInfoQuery.isLoading || offeringsQuery.isLoading || !flagsLoaded,
    purchase: purchaseMutation.mutateAsync,
    restore: restoreMutation.mutateAsync,
    isPurchasing: purchaseMutation.isPending,
    isRestoring: restoreMutation.isPending,
    purchaseError: purchaseMutation.error,
    paywallVisible,
    paywallReason,
    showPaywall,
    hidePaywall,
    hasSeenPaywall,
    hasHitLimit,
    markPaywallSeen,
    markLimitHit,
    resetLimitFlag,
  };
}

type SubscriptionContextValue = ReturnType<typeof useSubscriptionContext>;
const Context = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const value = useSubscriptionContext();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useSubscription() {
  const ctx = useContext(Context);
  if (!ctx) {
    throw new Error("useSubscription must be used within a SubscriptionProvider");
  }
  return ctx;
}
