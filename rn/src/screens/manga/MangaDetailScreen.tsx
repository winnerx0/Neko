import React, { useEffect } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useServices } from '../../app/ServiceContext';
import {
  EmptyState,
  ErrorBanner,
  LoadingView,
} from '../../components/StateViews';
import type { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { Size } from '../../theme/tokens';
import { useMangaDetailStore } from './mangaStore';

export function MangaDetailScreen() {
  const { colors } = useTheme();
  const { mangaDexClient } = useServices();
  const route = useRoute<RouteProp<RootStackParamList, 'MangaDetail'>>();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { mangaId } = route.params;

  const manga = useMangaDetailStore(state => state.manga);
  const chapters = useMangaDetailStore(state => state.chapters);
  const readChapterIds = useMangaDetailStore(state => state.readChapterIds);
  const isFavorite = useMangaDetailStore(state => state.isFavorite);
  const isLoading = useMangaDetailStore(state => state.isLoading);
  const error = useMangaDetailStore(state => state.error);
  const loadManga = useMangaDetailStore(state => state.loadManga);
  const toggleFavorite = useMangaDetailStore(state => state.toggleFavorite);
  const toggleChapterRead = useMangaDetailStore(
    state => state.toggleChapterRead,
  );

  useEffect(() => {
    loadManga(mangaDexClient, mangaId);
  }, [loadManga, mangaDexClient, mangaId]);

  if (isLoading && !manga) {
    return <LoadingView label="Loading manga details..." />;
  }

  if (error && !manga) {
    return (
      <View style={[styles.container, { backgroundColor: colors.surface }]}>
        <ErrorBanner
          message={error}
          onRetry={() => loadManga(mangaDexClient, mangaId)}
        />
      </View>
    );
  }

  if (!manga) {
    return <EmptyState title="Manga unavailable" />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <FlatList
        data={chapters}
        keyExtractor={item => item.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.topRow}>
              <Image
                source={{ uri: manga.coverUrl }}
                style={styles.cover}
                resizeMode="cover"
              />
              <View style={styles.meta}>
                <Text style={[styles.title, { color: colors.onSurface }]}>
                  {manga.title}
                </Text>
                {manga.authors.length > 0 ? (
                  <Text
                    style={[
                      styles.subtitle,
                      { color: colors.onSurfaceVariant },
                    ]}
                  >
                    {manga.authors.join(', ')}
                  </Text>
                ) : null}
                <Text
                  style={[styles.subtitle, { color: colors.onSurfaceVariant }]}
                >
                  {manga.status}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={toggleFavorite}
                  style={[
                    styles.favButton,
                    {
                      backgroundColor: isFavorite
                        ? colors.primary
                        : colors.surfaceVariant,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.favText,
                      {
                        color: isFavorite ? colors.onPrimary : colors.onSurface,
                      },
                    ]}
                  >
                    {isFavorite ? 'In Library' : 'Add to Library'}
                  </Text>
                </Pressable>
              </View>
            </View>
            {manga.description ? (
              <Text
                style={[styles.description, { color: colors.onSurfaceVariant }]}
              >
                {manga.description}
              </Text>
            ) : null}
            <Text style={[styles.sectionTitle, { color: colors.onSurface }]}>
              Chapters ({chapters.length})
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isRead = readChapterIds.includes(item.id);
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate('Reader', {
                  mangaId: manga.id,
                  chapterId: item.id,
                  title: item.title,
                })
              }
              style={[styles.chapterRow, { borderBottomColor: colors.outline }]}
            >
              <View style={styles.chapterInfo}>
                <Text
                  style={[
                    styles.chapterTitle,
                    {
                      color: isRead
                        ? colors.onSurfaceVariant
                        : colors.onSurface,
                    },
                  ]}
                >
                  {item.title}
                </Text>
                <Text
                  style={[
                    styles.chapterMeta,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  {item.scanlator}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => toggleChapterRead(item.id)}
                style={[styles.readChip, { borderColor: colors.outline }]}
              >
                <Text
                  style={[
                    styles.readChipText,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  {isRead ? 'Read' : 'Mark'}
                </Text>
              </Pressable>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: Size.medium,
  },
  topRow: {
    flexDirection: 'row',
    gap: Size.medium,
  },
  cover: {
    width: 112,
    height: 168,
    borderRadius: Size.small,
  },
  meta: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    marginTop: Size.extraSmall,
  },
  favButton: {
    marginTop: Size.small,
    paddingHorizontal: Size.medium,
    paddingVertical: Size.small,
    borderRadius: Size.small,
    alignSelf: 'flex-start',
  },
  favText: {
    fontSize: 13,
    fontWeight: '700',
  },
  description: {
    fontSize: 14,
    marginTop: Size.medium,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: Size.large,
    marginBottom: Size.small,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Size.medium,
    paddingVertical: Size.smedium,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chapterInfo: {
    flex: 1,
    marginRight: Size.small,
  },
  chapterTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  chapterMeta: {
    fontSize: 12,
    marginTop: Size.tiny,
  },
  readChip: {
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.extraSmall,
  },
  readChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
