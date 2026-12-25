import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

function tabIcon(name: ComponentProps<typeof Ionicons>['name']) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    // The icon prop type is narrower than ColorValue; the navigator never passes null.
    return <Ionicons name={name} color={color as string} size={size} />;
  };
}

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{ title: 'ژورنال', tabBarIcon: tabIcon('book-outline') }}
      />
      <Tabs.Screen
        name="calculator"
        options={{ title: 'محاسبه حجم', tabBarIcon: tabIcon('calculator-outline') }}
      />
    </Tabs>
  );
}
