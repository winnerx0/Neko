import React, { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from 'react-i18next';

import { ServiceProvider } from './src/app/ServiceContext';
import { createServiceContainer } from './src/core/di';
import { initI18n } from './src/i18n';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

function ThemedNavigation() {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  const i18n = useMemo(() => initI18n(), []);
  const container = useMemo(() => createServiceContainer(), []);

  return (
    <I18nextProvider i18n={i18n}>
      <SafeAreaProvider>
        <ServiceProvider container={container}>
          <ThemeProvider>
            <ThemedNavigation />
          </ThemeProvider>
        </ServiceProvider>
      </SafeAreaProvider>
    </I18nextProvider>
  );
}
