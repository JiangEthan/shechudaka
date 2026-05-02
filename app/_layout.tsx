import { useRef, useEffect } from 'react';
import { Tabs } from 'expo-router';
import { Animated, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

const PRIMARY = '#00C48C';

function TabIcon({ name, focused }: { name: React.ComponentProps<typeof Ionicons>['name']; focused: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: focused ? 1.25 : 1, useNativeDriver: true, tension: 120, friction: 8 }),
      Animated.spring(translateY, { toValue: focused ? -4 : 0, useNativeDriver: true, tension: 120, friction: 8 }),
      Animated.timing(bgOpacity, { toValue: focused ? 1 : 0, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [focused]);

  return (
    <View style={styles.iconWrap}>
      <Animated.View style={[styles.iconBg, { opacity: bgOpacity }]} />
      <Animated.View style={{ transform: [{ scale }, { translateY }] }}>
        <Ionicons name={name} size={24} color={focused ? PRIMARY : '#9ca3af'} />
      </Animated.View>
    </View>
  );
}

export default function Layout() {
  return (
    <>
      <StatusBar style="dark" />
      <Tabs
      screenOptions={{
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '今日打卡',
          tabBarIcon: ({ focused }) => <TabIcon name="time-outline" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: '历史记录',
          tabBarIcon: ({ focused }) => <TabIcon name="calendar-outline" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '加班统计',
          tabBarIcon: ({ focused }) => <TabIcon name="bar-chart-outline" focused={focused} />,
        }}
      />
    </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 64,
    paddingBottom: 8,
    paddingTop: 4,
    backgroundColor: '#fff',
    borderTopWidth: 0,
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
  },
  tabLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  iconWrap: { width: 44, height: 32, alignItems: 'center', justifyContent: 'center' },
  iconBg: { position: 'absolute', width: 44, height: 32, borderRadius: 16, backgroundColor: '#e6faf4' },
  header: { backgroundColor: '#fff', elevation: 0, shadowOpacity: 0 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
});
