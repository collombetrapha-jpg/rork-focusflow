export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceLight: string;
  surfaceElevated: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDim: string;
  accent: string;
  success: string;
  error: string;
  warning: string;
  cardBorder: string;
  glassBorder: string;
  statusBar: 'light' | 'dark';
  tabBar: string;
  tabBarBorder: string;
  inputBg: string;
  overlayBg: string;
}

const dark: ThemeColors = {
  background: '#050B14',
  surface: '#0D1421',
  surfaceLight: '#141E2E',
  surfaceElevated: '#111B2A',
  text: '#FFFFFF',
  textSecondary: 'rgba(255,255,255,0.7)',
  textMuted: 'rgba(255,255,255,0.4)',
  primary: '#2DD4BF',
  primaryDim: 'rgba(45, 212, 191, 0.15)',
  accent: '#F59E0B',
  success: '#22C55E',
  error: '#EF4444',
  warning: '#F59E0B',
  cardBorder: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.10)',
  statusBar: 'light',
  tabBar: '#080F1A',
  tabBarBorder: 'rgba(255,255,255,0.06)',
  inputBg: '#141E2E',
  overlayBg: 'rgba(5,11,20,0.92)',
};

const light: ThemeColors = {
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceLight: 'rgba(0,0,0,0.04)',
  surfaceElevated: '#FFFFFF',
  text: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  primary: '#0D9488',
  primaryDim: 'rgba(13, 148, 136, 0.1)',
  accent: '#D97706',
  success: '#16A34A',
  error: '#DC2626',
  warning: '#D97706',
  cardBorder: 'rgba(0,0,0,0.06)',
  glassBorder: 'rgba(0,0,0,0.08)',
  statusBar: 'dark',
  tabBar: '#FFFFFF',
  tabBarBorder: 'rgba(0,0,0,0.06)',
  inputBg: 'rgba(0,0,0,0.04)',
  overlayBg: 'rgba(0,0,0,0.5)',
};

export const Colors: Record<ThemeMode, ThemeColors> = { dark, light };

export default { light: { text: '#000', background: '#fff', tint: '#0D9488', tabIconDefault: '#ccc', tabIconSelected: '#0D9488' } };
