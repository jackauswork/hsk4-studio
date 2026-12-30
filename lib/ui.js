import React from 'react';
import { View, ScrollView, Text, Animated, Pressable, TextInput, Alert, Platform } from 'react-native';
import { theme, palettes } from '../theme/theme';
import { Card, PrimaryButton, Chip, ScreenHeader, ProgressRing, StatBar, WordCard } from '../components';

const ThemeContext = React.createContext({ mode: 'light', setMode: () => {} });

function applyPalette(mode) {
  Object.assign(theme.colors, palettes[mode] || palettes.light);
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.body.style.backgroundColor = theme.colors.cream;
  }
}

export function ThemeProvider({ children }) {
  const [mode, setModeState] = React.useState('light');
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    import('./store')
      .then(({ getJSON }) => getJSON('hsk4.theme', 'light'))
      .then((v) => {
        const m = v === 'dark' ? 'dark' : 'light';
        if (!alive) return;
        applyPalette(m);
        setModeState(m);
        setReady(true);
      })
      .catch(() => setReady(true));
    return () => { alive = false; };
  }, []);

  const setMode = React.useCallback(async (v) => {
    const m = v === 'dark' ? 'dark' : 'light';
    applyPalette(m);
    setModeState(m);
    const { setJSON } = await import('./store');
    await setJSON('hsk4.theme', m);
  }, []);

  const value = React.useMemo(() => ({ mode, setMode }), [mode, setMode]);

  // The key forces a remount on a palette change, so every screen repaints with the new colours
  // instead of keeping colours it captured on its first render.
  return (
    <ThemeContext.Provider value={value}>
      <View key={mode} style={{ flex: 1, backgroundColor: theme.colors.cream }}>
        {ready ? children : null}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() { return React.useContext(ThemeContext); }

export function Shell({ children }) {
  useTheme();
  const v = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => { Animated.timing(v, { toValue: 1, duration: 320, useNativeDriver: true }).start(); }, []);
  return (
    <Animated.View style={{ flex: 1, opacity: v, backgroundColor: theme.colors.cream }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 36, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
        {children}
      </ScrollView>
    </Animated.View>
  );
}

export function Txt({ children, style }) {
  return <Text style={[{ color: theme.colors.ink, fontSize: 15, lineHeight: 23 }, style]}>{children}</Text>;
}

export { Card, PrimaryButton, Chip, ScreenHeader, ProgressRing, StatBar, WordCard, theme, View, Text, TextInput, Pressable, Alert };
