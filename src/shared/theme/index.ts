import { useColorScheme } from 'react-native';

const light = {
  background: '#FFFFFF',
  surface: '#F3F4F6',
  text: '#111827',
  textMuted: '#6B7280',
  primary: '#1D4ED8',
  danger: '#B91C1C',
  success: '#15803D',
};

const dark: typeof light = {
  background: '#0B0F19',
  surface: '#1F2937',
  text: '#F9FAFB',
  textMuted: '#9CA3AF',
  primary: '#60A5FA',
  danger: '#F87171',
  success: '#4ADE80',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24 } as const;
export const fontSize = { sm: 13, md: 16, lg: 22 } as const;
export const radius = { md: 10 } as const;
export const minTouchSize = 48;

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}
