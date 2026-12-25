import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme, type ThemeMode } from '../../theme/ThemeContext';
import { Size } from '../../theme/tokens';
import { filterSettingsSections } from './settingsRegistry';

const THEME_MODES: readonly ThemeMode[] = ['system', 'light', 'dark', 'amoled'];

export function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const [query, setQuery] = useState('');

  const sections = useMemo(() => filterSettingsSections(query), [query]);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search settings"
        placeholderTextColor={colors.onSurfaceVariant}
        style={[
          styles.search,
          {
            color: colors.onSurface,
            borderColor: colors.outline,
            backgroundColor: colors.surfaceVariant,
          },
        ]}
      />

      <View style={styles.themeRow}>
        <Text style={[styles.label, { color: colors.onSurface }]}>Theme:</Text>
        {THEME_MODES.map(item => {
          const active = mode === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              onPress={() => setMode(item)}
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
      </View>

      <FlatList
        data={sections}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderBottomColor: colors.outline }]}>
            <Text style={[styles.title, { color: colors.onSurface }]}>
              {item.title}
            </Text>
            <Text
              style={[styles.description, { color: colors.onSurfaceVariant }]}
            >
              {item.description}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  search: {
    margin: Size.medium,
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.small,
    fontSize: 14,
  },
  themeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: Size.medium,
    paddingBottom: Size.small,
    gap: Size.small,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  chip: {
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.small,
    paddingVertical: Size.extraSmall,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  row: {
    paddingHorizontal: Size.medium,
    paddingVertical: Size.smedium,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
  },
  description: {
    fontSize: 12,
    marginTop: Size.tiny,
  },
});
