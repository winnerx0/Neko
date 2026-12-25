import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useServices } from '../../app/ServiceContext';
import {
  EmptyState,
  ErrorBanner,
  LoadingView,
} from '../../components/StateViews';
import { useTheme } from '../../theme/ThemeContext';
import { Size } from '../../theme/tokens';
import { useCategoryStore } from './categoryStore';

export function CategoriesScreen() {
  const { colors } = useTheme();
  const { categoryRepository } = useServices();
  const [name, setName] = useState('');

  const categories = useCategoryStore(state => state.categories);
  const isLoading = useCategoryStore(state => state.isLoading);
  const error = useCategoryStore(state => state.error);
  const loadCategories = useCategoryStore(state => state.loadCategories);
  const addCategory = useCategoryStore(state => state.addCategory);
  const deleteCategory = useCategoryStore(state => state.deleteCategory);

  useEffect(() => {
    loadCategories(categoryRepository);
  }, [categoryRepository, loadCategories]);

  const handleAdd = async () => {
    const added = await addCategory(categoryRepository, name);
    if (added) {
      setName('');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.addRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="New category name"
          placeholderTextColor={colors.onSurfaceVariant}
          style={[
            styles.input,
            {
              color: colors.onSurface,
              borderColor: colors.outline,
              backgroundColor: colors.surfaceVariant,
            },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          onPress={handleAdd}
          style={[styles.addButton, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.addText, { color: colors.onPrimary }]}>Add</Text>
        </Pressable>
      </View>

      {error ? <ErrorBanner message={error} /> : null}

      {isLoading ? (
        <LoadingView />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          subtitle="Create a category to organize your library."
        />
      ) : (
        <FlatList
          data={categories}
          keyExtractor={item => String(item.id)}
          renderItem={({ item }) => (
            <View style={[styles.row, { borderBottomColor: colors.outline }]}>
              <Text style={[styles.name, { color: colors.onSurface }]}>
                {item.name}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => deleteCategory(categoryRepository, item.id)}
                style={[styles.deleteButton, { borderColor: colors.outline }]}
              >
                <Text
                  style={[
                    styles.deleteText,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  Delete
                </Text>
              </Pressable>
            </View>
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
  addRow: {
    flexDirection: 'row',
    padding: Size.medium,
    gap: Size.small,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.small,
    fontSize: 14,
  },
  addButton: {
    paddingHorizontal: Size.medium,
    paddingVertical: Size.small + 2,
    borderRadius: Size.small,
  },
  addText: {
    fontSize: 14,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Size.medium,
    paddingVertical: Size.smedium,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
  },
  deleteButton: {
    borderWidth: 1,
    borderRadius: Size.small,
    paddingHorizontal: Size.smedium,
    paddingVertical: Size.extraSmall,
  },
  deleteText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
