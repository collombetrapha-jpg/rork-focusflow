import { Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesOffering, type PurchasesPackage } from 'react-native-purchases';

function getRCToken(): string | undefined {
  // The native SDK requires the platform-specific (iOS/Android) API key,
  // even in development. The TEST/Web Billing key is only valid for web.
  if (Platform.OS === 'ios') {
    return process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY;
  }
  if (Platform.OS === 'android') {
    return process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY;
  }
  return process.env.EXPO_PUBLIC_REVENUECAT_TEST_API_KEY;
}

let configured = false;

export function configurePurchases(): void {
  if (configured) return;
  const apiKey = getRCToken();
  if (!apiKey) {
    console.log('[RC] no API key configured');
    return;
  }
  try {
    Purchases.configure({ apiKey });
    configured = true;
    console.log('[RC] configured');
  } catch (e) {
    console.log('[RC] configure error:', e);
  }
}

configurePurchases();

export const PRO_ENTITLEMENT_ID = 'pro';
export const MONTHLY_5_PACKAGE_KEY = 'monthly_5';

export async function fetchOfferings(): Promise<PurchasesOffering | null> {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current ?? null;
  } catch (e) {
    console.log('[RC] fetchOfferings error:', e);
    return null;
  }
}

export async function purchasePackage(pkg: PurchasesPackage): Promise<CustomerInfo> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  return customerInfo;
}

export async function restorePurchases(): Promise<CustomerInfo> {
  return await Purchases.restorePurchases();
}

export function isEntitledPro(info: CustomerInfo | null | undefined): boolean {
  if (!info) return false;
  return info.entitlements.active[PRO_ENTITLEMENT_ID] !== undefined;
}

export { Purchases };
export type { PurchasesOffering, PurchasesPackage, CustomerInfo };
