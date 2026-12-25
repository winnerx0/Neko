import React, { useCallback, useEffect } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { useServices } from '../../app/ServiceContext';
import { MangaCard } from '../../components/MangaCard';
import {
  EmptyState,
  ErrorBanner,
  LoadingView,
} from '../../components/StateViews';
import type { RootStackParamList } from '../../navigation/types';
import { getGridColumns, useTheme } from '../../theme/ThemeContext';
import { Size } from '../../theme/tokens';
import { type BrowseMode, useBrowseStore } from './browseStore';

const MODE_LABELS: Record<BrowseMode, string> = {
  popular: 'Popular',
  recent: 'Recent',
  search: 'Search',
};

export function BrowseScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const columns = getGridColumns(width);
  const { mangaDexClient } = useServices();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const mode = useBrowseStore(state => state.mode);
  const query = useBrowseStore(state => state.query);
  const results = useBrowseStore(state => state.results);
  const isLoading = useBrowseStore(state => state.isLoading);
  const error = useBrowseStore(state => state.error);
  const setQuery = useBrowseStore(state => state.setQuery);
  const load = useBrowseStore(state => state.load);

  const loadCurrent = useCallback(
    (nextMode?: BrowseMode, nextQuery?: string) => {
      load(mangaDexClient, nextMode, nextQuery);
    },
    [load, mangaDexClient],
  );

  useEffect(() => {
    loadCurrent('popular');
  }, [loadCurrent]);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => loadCurrent('search', query)}
          returnKeyType="search"
          placeholder={t('search', { defaultValue: 'Search MangaDex' })}
          placeholderTextColor={colors.onSurfaceVariant}
          style={[
            styles.searchInput,
            {
              color: colors.onSurface,
              borderColor: colors.outline,
              backgroundColor: colors.surfaceVariant,
            },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => loadCurrent('search', query)}
          style={[styles.searchButton, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.searchButtonText, { color: colors.onPrimary }]}>
            Go
          </Text>
        </Pressable>
      </View>

      <View style={styles.modeRow}>
        {(['popular', 'recent', 'search'] as const).map(item => {
          const active = mode === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              onPress={() => loadCurrent(item)}
              style={[
                styles.modeChip,
                {
                  borderColor: colors.outline,
                  backgroundColor: active ? colors.primary : colors.surface,
                },
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  { color: active ? colors.onPrimary : colors.onSurface },
                ]}
              >
                {MODE_LABELS[item]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <ErrorBanner message={error} onRetry={() => loadCurrent(mode, query)} />
      ) : null}

      {isLoading ? (
        <LoadingView label="Loading from MangaDex..." />
      ) : results.length === 0 ? (
        <EmptyState title="No results found" />
      ) : (
        <FlatList
          key={`browse-grid-${columns}`}
          data={results}
          numColumns={columns}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <MangaCard
              title={item.title}
              coverUrl={item.coverUrl}
              onPress={() =>
                navigation.navigate('MangaDetail', {
                  mangaId: item.id,
                  title: item.title,
                })
              }
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchRow: {
    flexDirection: 'row',
    padding: Size.small,
    gap: Size.small,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.small,
    fontSize: 14,
  },
  searchButton: {
    paddingHorizontal: Size.medium,
    paddingVertical: Size.small + 2,
    borderRadius: Size.small,
  },
  searchButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  modeRow: {
    flexDirection: 'row',
    paddingHorizontal: Size.small,
    paddingBottom: Size.small,
    gap: Size.small,
  },
  modeChip: {
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.extraSmall + 2,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    padding: Size.extraSmall,
  },
});
