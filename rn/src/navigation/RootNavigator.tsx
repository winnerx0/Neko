import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ReaderScreen } from '../reader/ReaderScreen';
import { BrowseScreen } from '../screens/browse/BrowseScreen';
import { CategoriesScreen } from '../screens/category/CategoriesScreen';
import { FeedScreen } from '../screens/feed/FeedScreen';
import { LibraryScreen } from '../screens/library/LibraryScreen';
import { MangaDetailScreen } from '../screens/manga/MangaDetailScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { TABLET_BREAKPOINT_WIDTH, useTheme } from '../theme/ThemeContext';
import { Size } from '../theme/tokens';
import type { MainTabParamList, RootStackParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function SideRailTabBar({ state, navigation }: BottomTabBarProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.rail,
        {
          backgroundColor: colors.surface,
          borderRightColor: colors.outline,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onPress={() => navigation.navigate(route.name)}
            style={[
              styles.railItem,
              focused && { backgroundColor: colors.surfaceVariant },
            ]}
          >
            <Text
              style={[
                styles.railText,
                {
                  color: focused ? colors.primary : colors.onSurfaceVariant,
                },
              ]}
            >
              {route.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function renderSideRail(props: BottomTabBarProps) {
  return <SideRailTabBar {...props} />;
}

function MainTabs() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isTablet = width >= TABLET_BREAKPOINT_WIDTH;

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.onSurface,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        sceneStyle: isTablet ? { paddingLeft: 80 } : undefined,
        tabBarStyle: isTablet
          ? { display: 'none' }
          : {
              backgroundColor: colors.surface,
              borderTopColor: colors.outline,
            },
      }}
      tabBar={isTablet ? renderSideRail : undefined}
    >
      <Tab.Screen name="Library" component={LibraryScreen} />
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Browse" component={BrowseScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.onSurface,
        contentStyle: { backgroundColor: colors.surface },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MangaDetail"
        component={MangaDetailScreen}
        options={({ route }) => ({ title: route.params.title })}
      />
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{ title: 'Categories' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen
        name="Reader"
        component={ReaderScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  rail: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 80,
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingTop: Size.large,
    alignItems: 'center',
    gap: Size.small,
  },
  railItem: {
    paddingVertical: Size.small,
    paddingHorizontal: Size.extraSmall,
    borderRadius: Size.small,
    width: 68,
    alignItems: 'center',
  },
  railText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
