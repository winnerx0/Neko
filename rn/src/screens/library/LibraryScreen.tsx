import React, { useCallback, useEffect, useMemo } from 'react';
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
import { filterAndSortLibrary, useLibraryStore } from './libraryStore';

export function LibraryScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const columns = getGridColumns(width);
  const { mangaRepository, categoryRepository } = useServices();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const items = useLibraryStore(state => state.items);
  const categories = useLibraryStore(state => state.categories);
  const selectedCategoryId = useLibraryStore(state => state.selectedCategoryId);
  const searchQuery = useLibraryStore(state => state.searchQuery);
  const sortMode = useLibraryStore(state => state.sortMode);
  const isLoading = useLibraryStore(state => state.isLoading);
  const error = useLibraryStore(state => state.error);
  const setSearchQuery = useLibraryStore(state => state.setSearchQuery);
  const setSelectedCategoryId = useLibraryStore(
    state => state.setSelectedCategoryId,
  );
  const setSortMode = useLibraryStore(state => state.setSortMode);
  const loadLibrary = useLibraryStore(state => state.loadLibrary);

  const refresh = useCallback(() => {
    loadLibrary(mangaRepository, categoryRepository);
  }, [categoryRepository, loadLibrary, mangaRepository]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const visibleItems = useMemo(
    () => filterAndSortLibrary(items, searchQuery, sortMode),
    [items, searchQuery, sortMode],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.toolbar}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t('search', { defaultValue: 'Search library' })}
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
          onPress={() => setSortMode(sortMode === 'title' ? 'recent' : 'title')}
          style={[styles.chip, { borderColor: colors.outline }]}
        >
          <Text style={[styles.chipText, { color: colors.onSurface }]}>
            {sortMode === 'title' ? 'A-Z' : 'Recent'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Categories')}
          style={[styles.chip, { borderColor: colors.outline }]}
        >
          <Text style={[styles.chipText, { color: colors.onSurface }]}>
            Categories
          </Text>
        </Pressable>
      </View>

      {categories.length > 0 ? (
        <View style={styles.categoryRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedCategoryId(null)}
            style={[
              styles.chip,
              {
                borderColor: colors.outline,
                backgroundColor:
                  selectedCategoryId === null ? colors.primary : colors.surface,
              },
            ]}
          >
            <Text
              style={[
                styles.chipText,
                {
                  color:
                    selectedCategoryId === null
                      ? colors.onPrimary
                      : colors.onSurface,
                },
              ]}
            >
              All
            </Text>
          </Pressable>
          {categories.map(category => {
            const active = selectedCategoryId === category.id;
            return (
              <Pressable
                key={category.id}
                accessibilityRole="button"
                onPress={() => setSelectedCategoryId(category.id)}
                style={[
                  styles.chip,
                  {
                    borderColor: colors.outline,
                    backgroundColor: active ? colors.primary : colors.surface,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.onPrimary : colors.onSurface },
                  ]}
                >
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {error ? <ErrorBanner message={error} onRetry={refresh} /> : null}

      {isLoading ? (
        <LoadingView />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          title={t('library_is_empty', {
            defaultValue: 'Your library is empty',
          })}
          subtitle="Browse MangaDex to add titles to your library."
        />
      ) : (
        <FlatList
          key={`library-grid-${columns}`}
          data={visibleItems}
          numColumns={columns}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.grid}
          renderItem={({ item }) => (
            <MangaCard
              title={item.userTitle || item.title}
              coverUrl={item.userCover || item.thumbnailUrl}
              onPress={() =>
                navigation.navigate('MangaDetail', {
                  mangaId: item.url.replace('/title/', ''),
                  title: item.userTitle || item.title,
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
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Size.small,
    gap: Size.small,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.small,
    fontSize: 14,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Size.small,
    paddingBottom: Size.small,
    gap: Size.small,
  },
  chip: {
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.extraSmall + 2,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  grid: {
    padding: Size.extraSmall,
  },
});
