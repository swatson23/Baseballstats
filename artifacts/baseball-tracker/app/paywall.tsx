import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSubscription } from "@/lib/revenuecat";
import { useColors } from "@/hooks/useColors";

const FEATURES = [
  { icon: "target", label: "Unlimited at-bat tracking" },
  { icon: "bar-chart-2", label: "Advanced stats — AVG, OBP & SLG" },
  { icon: "shield", label: "Per-game & opponent tracking" },
  { icon: "edit-3", label: "Full history editing" },
];

function ConfirmPurchaseModal({
  visible,
  price,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  price: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={confirmStyles.overlay}>
        <View
          style={[
            confirmStyles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[confirmStyles.title, { color: colors.foreground }]}>
            Start Free Trial
          </Text>
          <Text style={[confirmStyles.body, { color: colors.mutedForeground }]}>
            You're about to start a 5-day free trial, then {price}/month via Apple In-App Purchase.
            Cancel anytime in your Apple ID settings.
          </Text>
          <Pressable
            onPress={onConfirm}
            style={[confirmStyles.btn, { backgroundColor: "#3b82f6" }]}
          >
            <Text style={confirmStyles.btnText}>Confirm</Text>
          </Pressable>
          <Pressable onPress={onCancel} style={confirmStyles.cancelLink}>
            <Text style={[confirmStyles.cancelText, { color: colors.mutedForeground }]}>
              Cancel
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const confirmStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    width: "100%",
    maxWidth: 380,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    marginBottom: 12,
    textAlign: "center",
  },
  body: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 20,
  },
  btn: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    marginBottom: 12,
  },
  btnText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: "#fff" },
  cancelLink: { alignItems: "center", paddingVertical: 8 },
  cancelText: { fontFamily: "Inter_500Medium", fontSize: 15 },
});

interface PaywallProps {
  visible: boolean;
  onDismiss: () => void;
}

export function PaywallScreen({ visible, onDismiss }: PaywallProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { offerings, purchase, restore, isPurchasing, isRestoring, isSubscribed } =
    useSubscription();
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);

  const currentOffering = offerings?.current;
  const pkg = currentOffering?.availablePackages?.[0];
  const priceString = pkg?.product?.priceString ?? "$2.99";
  const trialText = pkg?.product?.introPrice
    ? `${pkg.product.introPrice.periodNumberOfUnits}-day free trial, then ${priceString}/month`
    : `5-day free trial, then ${priceString}/month`;

  const handlePurchase = async () => {
    if (!pkg) return;
    setErrorMsg(null);
    try {
      await purchase(pkg);
    } catch (e: any) {
      if (!e?.userCancelled) {
        setErrorMsg(e?.message ?? "Purchase failed. Please try again.");
      }
    }
    setShowConfirm(false);
  };

  const handleRestore = async () => {
    setRestoreMsg(null);
    setErrorMsg(null);
    try {
      await restore();
      setRestoreMsg("Purchases restored successfully!");
    } catch (e: any) {
      setErrorMsg(e?.message ?? "Restore failed. Please try again.");
    }
  };

  return (
    <>
      <ConfirmPurchaseModal
        visible={showConfirm}
        price={priceString}
        onConfirm={handlePurchase}
        onCancel={() => setShowConfirm(false)}
      />
      <Modal
        visible={visible && !isSubscribed}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onDismiss}
      >
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          {/* X close button */}
          <Pressable
            onPress={onDismiss}
            hitSlop={16}
            style={[
              styles.closeBtn,
              {
                top: insets.top + 12,
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Feather name="x" size={18} color={colors.mutedForeground} />
          </Pressable>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + 56, paddingBottom: insets.bottom + 24 },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconBadge, { backgroundColor: "#3b82f6" }]}>
              <Text style={styles.iconEmoji}>⚾</Text>
            </View>
            <Text style={[styles.appName, { color: colors.foreground }]}>
              Baseball Stat Tracker
            </Text>
            <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
              Track performance and improve your game
            </Text>
          </View>

          {/* Features */}
          <View
            style={[
              styles.featureCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {FEATURES.map((f, i) => (
              <View
                key={f.label}
                style={[
                  styles.featureRow,
                  i < FEATURES.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={[styles.featureIcon, { backgroundColor: "#3b82f620" }]}>
                  <Feather name={f.icon as any} size={18} color="#3b82f6" />
                </View>
                <Text style={[styles.featureLabel, { color: colors.foreground }]}>
                  {f.label}
                </Text>
                <Feather name="check" size={16} color="#16a34a" />
              </View>
            ))}
          </View>

          {/* Pricing card */}
          <View style={[styles.pricingCard, { borderColor: "#3b82f6" }]}>
            <View style={styles.pricingTop}>
              <Text style={[styles.planName, { color: colors.foreground }]}>
                Monthly Premium
              </Text>
              <Text style={[styles.price, { color: "#3b82f6" }]}>{priceString}</Text>
              <Text style={[styles.pricePer, { color: colors.mutedForeground }]}>/month</Text>
            </View>
            <View style={[styles.trialBadge, { backgroundColor: "#16a34a22" }]}>
              <Feather name="gift" size={14} color="#16a34a" />
              <Text style={[styles.trialText, { color: "#16a34a" }]}>{trialText}</Text>
            </View>
          </View>

          {/* Error / restore feedback */}
          {errorMsg && (
            <View style={[styles.errorBanner, { backgroundColor: "#dc262622" }]}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}
          {restoreMsg && (
            <View style={[styles.successBanner, { backgroundColor: "#16a34a22" }]}>
              <Text style={styles.successText}>{restoreMsg}</Text>
            </View>
          )}

          {/* CTA Buttons */}
          <Pressable
            onPress={() => {
              if (!pkg) return;
              if (Platform.OS === "web") {
                handlePurchase();
              } else {
                setShowConfirm(true);
              }
            }}
            disabled={isPurchasing || !pkg}
            style={({ pressed }) => [
              styles.ctaBtn,
              {
                backgroundColor: "#3b82f6",
                opacity: isPurchasing || !pkg ? 0.7 : pressed ? 0.85 : 1,
              },
            ]}
          >
            {isPurchasing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.ctaBtnText}>Start Free Trial</Text>
            )}
          </Pressable>

          <Pressable
            onPress={handleRestore}
            disabled={isRestoring}
            style={({ pressed }) => [
              styles.restoreBtn,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: isRestoring ? 0.6 : pressed ? 0.7 : 1,
              },
            ]}
          >
            {isRestoring ? (
              <ActivityIndicator color={colors.mutedForeground} size="small" />
            ) : (
              <Text style={[styles.restoreBtnText, { color: colors.mutedForeground }]}>
                Restore Purchases
              </Text>
            )}
          </Pressable>

          {/* Legal */}
          <View style={styles.legal}>
            <Text style={[styles.legalText, { color: colors.mutedForeground }]}>
              Subscription automatically renews monthly at {priceString} unless canceled at least 24 hours before the end of the current period. Cancel anytime in your Apple ID subscription settings.
            </Text>
            <View style={styles.legalLinks}>
              <Pressable
                onPress={() =>
                  Linking.openURL("https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")
                }
              >
                <Text style={[styles.legalLink, { color: "#3b82f6" }]}>Terms of Service</Text>
              </Pressable>
              <Text style={[styles.legalSep, { color: colors.mutedForeground }]}>·</Text>
              <Pressable
                onPress={() =>
                  Linking.openURL("https://www.apple.com/legal/privacy/")
                }
              >
                <Text style={[styles.legalLink, { color: "#3b82f6" }]}>Privacy Policy</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  closeBtn: {
    position: "absolute",
    right: 16,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  header: { alignItems: "center", gap: 10, paddingVertical: 8 },
  iconBadge: {
    width: 80,
    height: 80,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  iconEmoji: { fontSize: 40 },
  appName: { fontFamily: "Inter_700Bold", fontSize: 24, letterSpacing: -0.5 },
  tagline: { fontFamily: "Inter_400Regular", fontSize: 15, textAlign: "center" },

  featureCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  featureLabel: { flex: 1, fontFamily: "Inter_500Medium", fontSize: 15 },

  pricingCard: {
    borderRadius: 16,
    borderWidth: 2,
    padding: 16,
    gap: 10,
  },
  pricingTop: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  planName: { flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 16 },
  price: { fontFamily: "Inter_700Bold", fontSize: 26, letterSpacing: -0.5 },
  pricePer: { fontFamily: "Inter_400Regular", fontSize: 13 },
  trialBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  trialText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },

  errorBanner: { borderRadius: 10, padding: 12 },
  errorText: { fontFamily: "Inter_400Regular", fontSize: 13, color: "#dc2626", textAlign: "center" },
  successBanner: { borderRadius: 10, padding: 12 },
  successText: { fontFamily: "Inter_400Regular", fontSize: 13, color: "#16a34a", textAlign: "center" },

  ctaBtn: {
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  ctaBtnText: { fontFamily: "Inter_700Bold", fontSize: 17, color: "#fff", letterSpacing: 0.2 },

  restoreBtn: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
    borderWidth: 1,
  },
  restoreBtnText: { fontFamily: "Inter_500Medium", fontSize: 15 },

  legal: { gap: 8, paddingTop: 4 },
  legalText: { fontFamily: "Inter_400Regular", fontSize: 11, lineHeight: 17, textAlign: "center" },
  legalLinks: { flexDirection: "row", justifyContent: "center", gap: 8, alignItems: "center" },
  legalLink: { fontFamily: "Inter_500Medium", fontSize: 12 },
  legalSep: { fontSize: 12 },
});
