import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { BookOpen, ClipboardCheck, Gamepad2, Home, User } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { SAAS_THEME } from '@/theme/tiers';
import { Navbar } from '@/components/Navbar';
import { CustomTabBar } from '@/components/CustomTabBar';

export default function TeacherTabsLayout() {
  const { session } = useAuth();

  useEffect(() => {
    if (!session || session.role !== 'TEACHER') {
      router.replace('/(auth)/welcome' as never);
    }
  }, [session]);

  return (
    <View style={{ flex: 1, backgroundColor: SAAS_THEME.bg }}>
      <Navbar />
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <CustomTabBar {...props} activeColor={SAAS_THEME.primary} />}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="attendance"
          options={{
            title: 'Attendance',
            tabBarIcon: ({ color, size }) => <ClipboardCheck size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="contests"
          options={{
            title: 'Contests',
            tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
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
