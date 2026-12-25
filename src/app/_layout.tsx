import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { DATABASE_NAME, migrate } from '@/platform/storage/migrations';

export default function RootLayout() {
  const scheme = useColorScheme();
  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="trade/new" options={{ title: 'معامله جدید' }} />
          <Stack.Screen name="trade/[id]" options={{ title: 'ویرایش معامله' }} />
        </Stack>
      </SQLiteProvider>
    </ThemeProvider>
  );
}
