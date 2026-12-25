import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Size } from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';

export interface MangaCardProps {
  readonly title: string;
  readonly coverUrl?: string | null;
  readonly badge?: string;
  readonly onPress: () => void;
}

export function MangaCard({ title, coverUrl, badge, onPress }: MangaCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { opacity: pressed ? 0.8 : 1, backgroundColor: colors.surfaceVariant },
      ]}
    >
      <View style={styles.imageWrapper}>
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            resizeMode="cover"
            style={styles.cover}
          />
        ) : (
          <View
            style={[
              styles.placeholder,
              { backgroundColor: colors.surfaceVariant },
            ]}
          />
        )}
        {badge ? (
          <View style={[styles.badge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.badgeText, { color: colors.onPrimary }]}>
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
      <Text
        numberOfLines={2}
        style={[styles.title, { color: colors.onSurface }]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Size.small,
    overflow: 'hidden',
    margin: Size.extraSmall,
  },
  imageWrapper: {
    aspectRatio: 2 / 3,
    width: '100%',
    position: 'relative',
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: Size.extraSmall,
    left: Size.extraSmall,
    paddingHorizontal: Size.extraSmall + 2,
    paddingVertical: Size.tiny,
    borderRadius: Size.extraSmall,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    padding: Size.small,
  },
});
