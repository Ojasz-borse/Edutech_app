import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { BarChart3, Gamepad2, Home, Trophy, User } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { getTierTheme } from '@/theme/tiers';
import { Navbar } from '@/components/Navbar';
import { CustomTabBar } from '@/components/CustomTabBar';

export default function StudentTabsLayout() {
  const { session } = useAuth();
  const theme = getTierTheme(session?.class_grade);

  useEffect(() => {
    if (!session || session.role !== 'STUDENT') {
      router.replace('/(auth)/welcome' as never);
    }
  }, [session]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <Navbar />
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => (
          <CustomTabBar
            {...props}
            activeColor={theme.primary}
            bgColor={theme.surface}
            borderColor={theme.border}
            inactiveColor={theme.muted}
          />
        )}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="contests"
          options={{
            title: 'Contests',
            tabBarIcon: ({ color, size }) => <Trophy size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="games"
          options={{
            title: 'Games',
            tabBarIcon: ({ color, size }) => <Gamepad2 size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="reports"
          options={{
            title: 'Reports',
            tabBarIcon: ({ color, size }) => <BarChart3 size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
          }}
        />
      </Tabs>
    </View>
  );
}
