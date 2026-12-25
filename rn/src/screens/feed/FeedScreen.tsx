import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { EmptyState } from '../../components/StateViews';
import type { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { Size } from '../../theme/tokens';

type FeedTab = 'summary' | 'updates' | 'history';

export function FeedScreen() {
  const { colors } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [tab, setTab] = useState<FeedTab>('summary');

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.tabRow}>
        {(['summary', 'updates', 'history'] as const).map(item => {
          const active = tab === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => setTab(item)}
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
                {item.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('Settings')}
          style={[styles.chip, { borderColor: colors.outline }]}
        >
          <Text style={[styles.chipText, { color: colors.onSurface }]}>
            SETTINGS
          </Text>
        </Pressable>
      </View>

      <EmptyState
        title={
          tab === 'summary'
            ? 'Feed Summary'
            : tab === 'updates'
            ? 'Chapter Updates'
            : 'Reading History'
        }
        subtitle="Connect MangaDex auth and local history to populate this feed."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: Size.small,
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
});
