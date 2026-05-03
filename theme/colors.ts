export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  orange: string;
  red: string;
  redLight: string;
  border: string;
  shadow: string;
  inactive: string;
  checkoutBtn: string;
  weekendText: string;
  deleteText: string;
  statusBarStyle: 'light' | 'dark';
}

export const LightColors: ThemeColors = {
  background: '#f4faf8',
  surface: '#fff',
  surfaceAlt: '#e6faf4',
  textPrimary: '#111827',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',
  primary: '#00C48C',
  primaryLight: '#e6faf4',
  orange: '#f97316',
  red: '#ef4444',
  redLight: '#fee2e2',
  border: '#f3f4f6',
  shadow: '#000',
  inactive: '#9ca3af',
  checkoutBtn: '#111827',
  weekendText: '#f97316',
  deleteText: '#d1d5db',
  statusBarStyle: 'dark',
};

export const DarkColors: ThemeColors = {
  background: '#0f1117',
  surface: '#1a1d27',
  surfaceAlt: '#1a2e28',
  textPrimary: '#e5e7eb',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  primary: '#00C48C',
  primaryLight: '#0d2e24',
  orange: '#fb923c',
  red: '#f87171',
  redLight: '#3b1c1c',
  border: '#2a2d37',
  shadow: '#000',
  inactive: '#6b7280',
  checkoutBtn: '#2a2d37',
  weekendText: '#fb923c',
  deleteText: '#4b5563',
  statusBarStyle: 'light',
};
