import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { ThemeProvider, useTheme } from '../lib/ui';

function TabsShell() {
  const insets = useSafeAreaInsets();
  useTheme(); // re-render when the palette changes so the bar follows the theme

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneContainerStyle: { backgroundColor: theme.colors.cream },
        tabBarActiveTintColor: theme.colors.jade,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          height: 56 + Math.max(insets.bottom, 8),
          paddingTop: 5,
          paddingBottom: Math.max(insets.bottom, 8),
          backgroundColor: theme.colors.paper,
          borderTopColor: theme.colors.line,
        },
        tabBarItemStyle: { flex: 1, minWidth: 0 },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', paddingHorizontal: 0, flexShrink: 1 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Learn', tabBarLabel: 'Learn', tabBarIcon: () => <Text style={{ color: theme.colors.jade }}>学</Text> }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice', tabBarIcon: () => <Text style={{ color: theme.colors.jade }}>练</Text> }} />
      <Tabs.Screen name="test" options={{ title: 'Test', tabBarIcon: () => <Text style={{ color: theme.colors.jade }}>测</Text> }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: () => <Text style={{ color: theme.colors.jade }}>进</Text> }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: () => <Text style={{ color: theme.colors.jade }}>设</Text> }} />
      <Tabs.Screen name="vocabulary" options={{ href: null }} />
      <Tabs.Screen name="flashcards" options={{ href: null }} />
      <Tabs.Screen name="grammar" options={{ href: null }} />
      <Tabs.Screen name="reading" options={{ href: null }} />
      <Tabs.Screen name="listening" options={{ href: null }} />
      <Tabs.Screen name="writing" options={{ href: null }} />
    </Tabs>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <TabsShell />
    </ThemeProvider>
  );
}
