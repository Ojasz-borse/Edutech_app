import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SAAS_THEME } from '@/theme/tiers';

export interface CustomTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string }[];
  };
  descriptors: Record<
    string,
    {
      options: {
        title?: string;
        tabBarLabel?: unknown;
        tabBarIcon?: (props: { focused: boolean; color: string; size: number }) => React.ReactNode;
      };
    }
  >;
  navigateToTab?: (routeKey: string) => void;
  navigation?: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: boolean }) => { defaultPrevented: boolean };
    navigate: (name: string) => void;
  };
}

export function CustomTabBar({
  state,
  descriptors,
  navigateToTab,
  navigation,
  activeColor = SAAS_THEME.primary,
  bgColor = '#FFFFFF',
  borderColor = SAAS_THEME.border,
  inactiveColor = '#64748B',
}: CustomTabBarProps & {
  activeColor?: string;
  bgColor?: string;
  borderColor?: string;
  inactiveColor?: string;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingBottom: Math.max(insets.bottom, 10),
        paddingTop: 8,
        paddingHorizontal: 14,
        backgroundColor: bgColor,
        borderTopWidth: 1,
        borderTopColor: borderColor,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        gap: 6,
        shadowColor: '#0F172A',
        shadowOpacity: 0.08,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: -4 },
        elevation: 8,
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options.title ?? route.name;
        const isFocused = state.index === index;

        const onPress = () => {
          if (navigateToTab) {
            navigateToTab(route.key);
            return;
          }
          if (navigation) {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          }
        };

        const icon = options.tabBarIcon?.({
          focused: isFocused,
          color: isFocused ? activeColor : inactiveColor,
          size: 20,
        });

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            style={({ pressed }) => ({
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 6,
              borderRadius: 14,
              backgroundColor: isFocused ? `${activeColor}18` : 'transparent',
              transform: [{ scale: pressed ? 0.94 : 1 }],
            })}
          >
            {icon}
            <Text
              numberOfLines={1}
              style={{
                fontSize: 11,
                fontWeight: isFocused ? '800' : '600',
                color: isFocused ? activeColor : inactiveColor,
                marginTop: 3,
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
