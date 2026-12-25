import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Size } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

export function LoadingView({ label }: { readonly label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={colors.primary} />
      {label ? (
        <Text style={[styles.message, { color: colors.onSurfaceVariant }]}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
}: {
  readonly title: string;
  readonly subtitle?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.centered}>
      <Text style={[styles.title, { color: colors.onSurface }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.message, { color: colors.onSurfaceVariant }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function ErrorBanner({
  message,
  onRetry,
  retryLabel = 'Retry',
}: {
  readonly message: string;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.banner, { borderColor: colors.primary }]}>
      <Text style={[styles.bannerText, { color: colors.onSurface }]}>
        {message}
      </Text>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={[styles.retryButton, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.retryText, { color: colors.onPrimary }]}>
            {retryLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Size.large,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: Size.small,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    marginTop: Size.small,
    textAlign: 'center',
  },
  banner: {
    margin: Size.small,
    padding: Size.smedium,
    borderWidth: 1,
    borderRadius: Size.small,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    marginRight: Size.small,
  },
  retryButton: {
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.extraSmall + 2,
    borderRadius: Size.extraSmall,
  },
  retryText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
