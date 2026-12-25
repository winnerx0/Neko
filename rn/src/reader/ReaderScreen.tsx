import React, { useCallback, useEffect } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type GestureResponderEvent,
} from 'react-native';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';

import { useServices } from '../app/ServiceContext';
import { EmptyState, ErrorBanner, LoadingView } from '../components/StateViews';
import type { RootStackParamList } from '../navigation/types';
import { useTheme } from '../theme/ThemeContext';
import { Size } from '../theme/tokens';
import { getDimmingOverlayOpacity } from './colorFilter';
import { useReaderStore } from './readerStore';
import type { ReaderMode, ReaderUiItem } from './types';

const MODE_OPTIONS: readonly ReaderMode[] = [
  'ltr',
  'rtl',
  'vertical',
  'webtoon',
];

export function ReaderScreen() {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const { atHomeClient } = useServices();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'Reader'>>();
  const { chapterId, title } = route.params;

  const items = useReaderStore(state => state.items);
  const currentIndex = useReaderStore(state => state.currentIndex);
  const showOverlay = useReaderStore(state => state.showOverlay);
  const settings = useReaderStore(state => state.settings);
  const isLoading = useReaderStore(state => state.isLoading);
  const error = useReaderStore(state => state.error);
  const loadChapter = useReaderStore(state => state.loadChapter);
  const setCurrentIndex = useReaderStore(state => state.setCurrentIndex);
  const nextPage = useReaderStore(state => state.nextPage);
  const prevPage = useReaderStore(state => state.prevPage);
  const updateSettings = useReaderStore(state => state.updateSettings);
  const handleTap = useReaderStore(state => state.handleTap);
  const reset = useReaderStore(state => state.reset);

  useEffect(() => {
    loadChapter(atHomeClient, chapterId, title);
    return () => {
      reset();
    };
  }, [atHomeClient, chapterId, loadChapter, reset, title]);

  const onCanvasPress = useCallback(
    (event: GestureResponderEvent) => {
      const x = width > 0 ? event.nativeEvent.locationX / width : 0.5;
      const y = height > 0 ? event.nativeEvent.locationY / height : 0.5;
      handleTap(x, y);
    },
    [handleTap, height, width],
  );

  const pageCount = items.filter(i => i.type === 'page').length;
  const activeItem = items[currentIndex];
  const dimmingOpacity = getDimmingOverlayOpacity(settings.brightnessOffset);

  const renderWebtoonItem = ({ item }: { readonly item: ReaderUiItem }) => {
    if (item.type === 'transition') {
      return (
        <View style={[styles.transitionCard, { width }]}>
          <Text style={styles.transitionText}>{item.label}</Text>
        </View>
      );
    }
    return (
      <Image
        source={{ uri: item.page.imageUrl }}
        resizeMode="contain"
        style={{ width, height: height * 0.85 }}
      />
    );
  };

  return (
    <View style={styles.root}>
      {isLoading ? (
        <LoadingView label="Loading chapter pages..." />
      ) : error ? (
        <View style={styles.errorContainer}>
          <ErrorBanner
            message={error}
            onRetry={() => loadChapter(atHomeClient, chapterId, title)}
          />
        </View>
      ) : items.length === 0 ? (
        <EmptyState title="No pages available" />
      ) : settings.mode === 'webtoon' ? (
        <FlatList
          data={items}
          keyExtractor={item => item.key}
          renderItem={renderWebtoonItem}
          onViewableItemsChanged={({ viewableItems }) => {
            const first = viewableItems[0]?.index;
            if (typeof first === 'number') {
              setCurrentIndex(first);
            }
          }}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Reader canvas"
          onPress={onCanvasPress}
          style={styles.pagerCanvas}
        >
          {activeItem?.type === 'page' ? (
            <Image
              source={{ uri: activeItem.page.imageUrl }}
              resizeMode="contain"
              style={styles.pageImage}
            />
          ) : activeItem?.type === 'transition' ? (
            <Text style={styles.transitionText}>{activeItem.label}</Text>
          ) : null}
        </Pressable>
      )}

      {dimmingOpacity > 0 ? (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: `rgba(0,0,0,${dimmingOpacity})` },
          ]}
        />
      ) : null}

      {showOverlay ? (
        <>
          <View style={[styles.topBar, { backgroundColor: colors.surface }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              style={styles.barButton}
            >
              <Text style={[styles.barButtonText, { color: colors.primary }]}>
                Back
              </Text>
            </Pressable>
            <Text
              numberOfLines={1}
              style={[styles.barTitle, { color: colors.onSurface }]}
            >
              {title}
            </Text>
          </View>

          <View style={[styles.bottomBar, { backgroundColor: colors.surface }]}>
            <View style={styles.controlsRow}>
              <Pressable
                accessibilityRole="button"
                onPress={prevPage}
                style={[styles.chip, { borderColor: colors.outline }]}
              >
                <Text style={[styles.chipText, { color: colors.onSurface }]}>
                  Prev
                </Text>
              </Pressable>
              <Text style={[styles.counter, { color: colors.onSurface }]}>
                {pageCount > 0
                  ? `${Math.min(currentIndex + 1, pageCount)} / ${pageCount}`
                  : '0 / 0'}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={nextPage}
                style={[styles.chip, { borderColor: colors.outline }]}
              >
                <Text style={[styles.chipText, { color: colors.onSurface }]}>
                  Next
                </Text>
              </Pressable>
            </View>

            <View style={styles.controlsRow}>
              {MODE_OPTIONS.map(mode => {
                const active = settings.mode === mode;
                return (
                  <Pressable
                    key={mode}
                    accessibilityRole="button"
                    onPress={() => updateSettings({ mode })}
                    style={[
                      styles.chip,
                      {
                        borderColor: colors.outline,
                        backgroundColor: active
                          ? colors.primary
                          : colors.surface,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.onPrimary : colors.onSurface },
                      ]}
                    >
                      {mode.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  pagerCanvas: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageImage: {
    width: '100%',
    height: '100%',
  },
  transitionCard: {
    padding: Size.huge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transitionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Size.medium,
    paddingVertical: Size.smedium,
    gap: Size.small,
  },
  barButton: {
    padding: Size.extraSmall,
  },
  barButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  barTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Size.medium,
    gap: Size.small,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Size.small,
  },
  counter: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 64,
    textAlign: 'center',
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
});
