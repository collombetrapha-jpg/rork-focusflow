import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { X, Check, Crown, Zap, Brain, Shield, Sparkles, ListChecks } from 'lucide-react-native';
import { useApp } from '@/lib/appContext';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery, useMutation } from '@tanstack/react-query';
import { fetchOfferings, purchasePackage, restorePurchases, isEntitledPro, MONTHLY_5_PACKAGE_KEY, type PurchasesPackage } from '@/lib/purchases';

const { width } = Dimensions.get('window');

type PlanId = 'weekly' | 'monthly' | 'annual';

function formatRCPrice(pkg: PurchasesPackage | undefined): string | null {
  if (!pkg) return null;
  return pkg.product.priceString ?? null;
}

interface Plan {
  id: PlanId;
  label: string;
  price: string;
  period: string;
  trialPrice: string;
  trialLabel: string;
  badge?: string;
  highlighted: boolean;
  savings?: string;
}

const PLANS: Plan[] = [
  {
    id: 'weekly',
    label: 'Hebdomadaire',
    price: '1,99 €/semaine',
    period: '/semaine',
    trialPrice: '1,99 €/semaine',
    trialLabel: 'Facturé chaque semaine',
    highlighted: false,
  },
  {
    id: 'annual',
    label: 'Annuel',
    price: '44,99 €/an',
    period: '/an',
    trialPrice: 'Gratuit pendant 7 jours',
    trialLabel: 'puis 44,99 €/an',
    badge: 'MEILLEURE OFFRE',
    highlighted: true,
    savings: '-57%',
  },
];

const FEATURES = [
  { icon: Brain, label: 'IA Task Splitter illimité' },
  { icon: Shield, label: 'Mode Focus Strict' },
  { icon: Sparkles, label: 'Thèmes et ambiances sonores' },
  { icon: Zap, label: 'Classement complet & badges' },
];

function ConfettiParticle({ delay, x }: { delay: number; x: number }) {
  const translateY = useRef(new Animated.Value(-20)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(translateY, { toValue: 400, duration: 1500, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 1500, useNativeDriver: true }),
        Animated.timing(rotate, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);
  const spin = rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '720deg'] });
  const colors = ['#2DD4BF', '#F59E0B', '#22C55E', '#3B82F6', '#818CF8'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  return (
    <Animated.View style={{ position: 'absolute', top: 0, left: x, width: 8, height: 8, borderRadius: 4, backgroundColor: color, opacity, transform: [{ translateY }, { rotate: spin }] }} />
  );
}

export default function PaywallScreen() {
  const insets = useSafeAreaInsets();
  const { activatePremium, isPremium } = useApp();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('monthly');
  const [trialEnabled, setTrialEnabled] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 2000, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const offeringQuery = useQuery({
    queryKey: ['rc', 'current-offering'],
    queryFn: async () => await fetchOfferings(),
    staleTime: 1000 * 60 * 5,
  });

  const monthlyPkg = useMemo(() => {
    const offering = offeringQuery.data;
    if (!offering) return undefined;
    return (
      offering.availablePackages.find((p) => p.identifier === MONTHLY_5_PACKAGE_KEY) ??
      offering.availablePackages.find((p) => p.packageType === 'MONTHLY')
    );
  }, [offeringQuery.data]);

  const purchaseMutation = useMutation({
    mutationFn: async () => {
      if (!monthlyPkg) throw new Error('Abonnement indisponible');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 0.95, duration: 100, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
      ]).start();
      const info = await purchasePackage(monthlyPkg);
      if (!isEntitledPro(info)) throw new Error('Achat non activé');
      return info;
    },
    onSuccess: async () => {
      await activatePremium();
      setShowConfetti(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        router.replace('/');
      }, 1200);
    },
    onError: (err: unknown) => {
      const e = err as { userCancelled?: boolean; message?: string };
      if (e?.userCancelled) return;
      console.log('[Paywall] purchase error:', err);
      Alert.alert('Achat impossible', e?.message ?? 'Une erreur est survenue.');
    },
  });

  const restoreMutation = useMutation({
    mutationFn: async () => {
      const info = await restorePurchases();
      return info;
    },
    onSuccess: async (info) => {
      if (isEntitledPro(info)) {
        await activatePremium();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Restauration', 'Votre abonnement Pro a été restauré.');
        router.replace('/');
      } else {
        Alert.alert('Restauration', 'Aucun achat actif à restaurer.');
      }
    },
    onError: (err: unknown) => {
      const e = err as { message?: string };
      Alert.alert('Restauration', e?.message ?? 'Impossible de restaurer les achats.');
    },
  });

  const purchasing = purchaseMutation.isPending;

  const handlePurchase = () => {
    if (!monthlyPkg) {
      Alert.alert('Indisponible', 'L\'abonnement mensuel est temporairement indisponible.');
      return;
    }
    purchaseMutation.mutate();
  };

  const handleSkip = () => {
    router.replace('/');
  };

  const handleRestore = () => {
    restoreMutation.mutate();
  };

  if (isPremium && !showConfetti) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar style="light" />
        <View style={styles.alreadyPremium}>
          <Crown size={64} color="#F59E0B" />
          <Text style={styles.alreadyTitle}>Vous êtes Pro !</Text>
          <Text style={styles.alreadySubtitle}>Toutes les fonctionnalités sont débloquées.</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const confettiParticles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    delay: Math.random() * 500,
    x: Math.random() * width,
  }));

  const showTrialToggle = selectedPlan === 'annual';
  const rcMonthlyPrice = formatRCPrice(monthlyPkg);
  const monthlyPriceLabel = rcMonthlyPrice ? `${rcMonthlyPrice}/mois` : '5,99 €/mois';

  const displayPlans: Plan[] = useMemo(() => [
    PLANS[0],
    {
      id: 'monthly',
      label: 'Mensuel',
      price: monthlyPriceLabel,
      period: '/mois',
      trialPrice: monthlyPriceLabel,
      trialLabel: 'Facturé chaque mois',
      badge: 'POPULAIRE',
      highlighted: true,
    },
    PLANS[1],
  ], [monthlyPriceLabel]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {showConfetti && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {confettiParticles.map((p) => (
            <ConfettiParticle key={p.id} delay={p.delay} x={p.x} />
          ))}
        </View>
      )}

      <View style={styles.topBar}>
        <TouchableOpacity style={styles.closeBtn} onPress={handleSkip}>
          <X size={22} color="rgba(255,255,255,0.6)" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleRestore} disabled={restoreMutation.isPending}>
          <Text style={styles.restoreLink}>{restoreMutation.isPending ? 'Restauration...' : 'Restaurer'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroSection}>
          <Animated.View style={[styles.heroIcon, { transform: [{ translateY: floatAnim }] }]}>
            <View style={styles.heroIconBg}>
              <Crown size={36} color="#F59E0B" />
            </View>
            <View style={[styles.floatingShape, { top: -15, left: -25 }]}>
              <View style={[styles.triangle, { borderBottomColor: '#3B82F6' }]} />
            </View>
            <View style={[styles.floatingShape, { top: -10, right: -20 }]}>
              <View style={[styles.diamond, { backgroundColor: '#F59E0B' }]} />
            </View>
            <View style={[styles.floatingShape, { bottom: -5, left: -15 }]}>
              <View style={[styles.triangle, { borderBottomColor: '#2DD4BF', transform: [{ rotate: '180deg' }] }]} />
            </View>
            <View style={[styles.floatingShape, { bottom: 10, right: -25 }]}>
              <View style={[styles.smallTriangle, { borderBottomColor: 'rgba(255,255,255,0.3)' }]} />
            </View>
            <View style={[styles.floatingDot, { top: 5, left: -30, backgroundColor: 'rgba(255,255,255,0.2)' }]} />
            <View style={[styles.floatingDot, { bottom: 20, right: -30, backgroundColor: 'rgba(255,255,255,0.15)' }]} />
          </Animated.View>

          <Text style={styles.heroTitle}>Passez à FocusFlow{'\n'}Pro sans limites</Text>
          <Text style={styles.heroSubtitle}>
            Débloquez tout le potentiel de l'IA, des thèmes exclusifs et un classement complet.
          </Text>
        </View>

        <View style={styles.featuresGrid}>
          {FEATURES.map((feat, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={styles.featureIconWrap}>
                <feat.icon size={16} color="#2DD4BF" />
              </View>
              <Text style={styles.featureLabel}>{feat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.plans}>
          {displayPlans.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <TouchableOpacity
                key={plan.id}
                style={[
                  styles.planCard,
                  isSelected && styles.planCardSelected,
                  plan.highlighted && isSelected && styles.planCardHighlighted,
                ]}
                onPress={() => {
                  setSelectedPlan(plan.id);
                  if (plan.id !== 'annual') setTrialEnabled(false);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                activeOpacity={0.7}
              >
                {plan.badge && (
                  <View style={[styles.planBadge, plan.highlighted ? styles.planBadgeHighlighted : {}]}>
                    <Text style={styles.planBadgeText}>{plan.badge}</Text>
                  </View>
                )}
                <View style={styles.planRow}>
                  <View style={styles.planLeft}>
                    <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                    <View>
                      <Text style={styles.planLabel}>{plan.label}</Text>
                      {plan.savings && (
                        <Text style={styles.planSavings}>{plan.savings}</Text>
                      )}
                    </View>
                  </View>
                  {trialEnabled && plan.id === 'annual' ? (
                    <View style={styles.planPriceCol}>
                      <Text style={styles.planTrialPrice}>{plan.trialPrice}</Text>
                      <Text style={styles.planTrialAfter}>{plan.trialLabel}</Text>
                    </View>
                  ) : (
                    <Text style={styles.planPrice}>{plan.price}</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {showTrialToggle && (
          <TouchableOpacity
            style={[styles.trialToggle, trialEnabled && styles.trialToggleActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setTrialEnabled(!trialEnabled);
            }}
            activeOpacity={0.8}
          >
            <View style={styles.trialToggleContent}>
              <Text style={styles.trialToggleTitle}>
                {trialEnabled ? 'Essai gratuit activé (7 jours)' : 'Activer l\'essai gratuit'}
              </Text>
              {!trialEnabled && (
                <Text style={styles.trialToggleSub}>3 jours d'essai gratuit sur l'offre Annuelle</Text>
              )}
            </View>
            <View style={[styles.toggleCircle, trialEnabled && styles.toggleCircleActive]}>
              {trialEnabled && <Check size={18} color="#FFFFFF" />}
            </View>
          </TouchableOpacity>
        )}

        {trialEnabled && selectedPlan === 'annual' && (
          <View style={styles.trialInfo}>
            <Text style={styles.trialPrice}>0,00 € dû aujourd'hui</Text>
            <Text style={styles.trialDays}>7 jours gratuits</Text>
          </View>
        )}

        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity
            style={styles.purchaseBtn}
            onPress={handlePurchase}
            disabled={purchasing}
            activeOpacity={0.8}
          >
            <Text style={styles.purchaseBtnText}>
              {purchasing ? 'Activation...' : trialEnabled && selectedPlan === 'annual' ? 'Commencer l\'essai gratuit' : 'Continuer'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.legalText}>
          Annulez à tout moment. Le renouvellement est automatique.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050B14' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)', justifyContent: 'center', alignItems: 'center' },
  restoreLink: { fontSize: 14, color: 'rgba(255,255,255,0.5)' },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40 },

  heroSection: { alignItems: 'center', marginBottom: 24 },
  heroIcon: { width: 120, height: 120, marginBottom: 24, justifyContent: 'center', alignItems: 'center' },
  heroIconBg: { width: 72, height: 72, borderRadius: 20, backgroundColor: '#0D1421', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.25)' },
  floatingShape: { position: 'absolute' },
  triangle: { width: 0, height: 0, borderLeftWidth: 10, borderRightWidth: 10, borderBottomWidth: 18, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  smallTriangle: { width: 0, height: 0, borderLeftWidth: 6, borderRightWidth: 6, borderBottomWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  diamond: { width: 12, height: 12, borderRadius: 2, transform: [{ rotate: '45deg' }] },
  floatingDot: { position: 'absolute', width: 6, height: 6, borderRadius: 3 },
  heroTitle: { fontSize: 26, fontWeight: '800' as const, color: '#FFFFFF', textAlign: 'center', lineHeight: 34, marginBottom: 12 },
  heroSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.55)', textAlign: 'center', lineHeight: 22, paddingHorizontal: 10 },

  featuresGrid: { gap: 12, marginBottom: 24, backgroundColor: '#0D1421', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIconWrap: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(45, 212, 191, 0.1)', justifyContent: 'center', alignItems: 'center' },
  featureLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '500' as const },

  plans: { gap: 12, marginBottom: 16 },
  planCard: { borderRadius: 16, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.08)', padding: 18, backgroundColor: '#0D1421' },
  planCardSelected: { borderColor: '#2DD4BF', backgroundColor: 'rgba(45, 212, 191, 0.04)' },
  planCardHighlighted: { borderColor: '#2DD4BF', borderWidth: 2, shadowColor: '#2DD4BF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 12 },
  planBadge: { position: 'absolute', top: -10, left: 16, backgroundColor: '#818CF8', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  planBadgeHighlighted: { backgroundColor: '#2DD4BF' },
  planBadgeText: { fontSize: 10, fontWeight: '700' as const, color: '#000000', letterSpacing: 0.5 },
  planRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  radioOuterActive: { borderColor: '#2DD4BF' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#2DD4BF' },
  planLabel: { fontSize: 16, fontWeight: '600' as const, color: '#FFFFFF' },
  planSavings: { fontSize: 12, fontWeight: '700' as const, color: '#2DD4BF', marginTop: 2 },
  planPrice: { fontSize: 15, fontWeight: '500' as const, color: 'rgba(255,255,255,0.7)' },
  planPriceCol: { alignItems: 'flex-end' },
  planTrialPrice: { fontSize: 14, fontWeight: '600' as const, color: '#22C55E' },
  planTrialAfter: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 2 },

  trialToggle: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 16, borderWidth: 1.5, borderColor: 'rgba(45, 212, 191, 0.2)', backgroundColor: '#0D1421', marginBottom: 8 },
  trialToggleActive: { borderColor: '#2DD4BF', backgroundColor: 'rgba(45, 212, 191, 0.06)' },
  trialToggleContent: { flex: 1 },
  trialToggleTitle: { fontSize: 15, fontWeight: '600' as const, color: '#FFFFFF' },
  trialToggleSub: { fontSize: 13, color: 'rgba(255,255,255,0.45)', marginTop: 2 },
  toggleCircle: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  toggleCircleActive: { backgroundColor: '#2DD4BF', borderColor: '#2DD4BF' },

  trialInfo: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 16 },
  trialPrice: { fontSize: 14, fontWeight: '600' as const, color: '#FFFFFF' },
  trialDays: { fontSize: 14, fontWeight: '600' as const, color: '#22C55E' },

  purchaseBtn: { paddingVertical: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F59E0B' },
  purchaseBtnText: { fontSize: 17, fontWeight: '700' as const, color: '#000000' },

  legalText: { fontSize: 12, color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: 16, lineHeight: 18 },

  alreadyPremium: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  alreadyTitle: { fontSize: 28, fontWeight: '700' as const, color: '#FFFFFF', marginTop: 20 },
  alreadySubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 8, textAlign: 'center' },
  backBtn: { marginTop: 32, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 14, backgroundColor: '#2DD4BF' },
  backBtnText: { fontSize: 16, fontWeight: '600' as const, color: '#000000' },
});
