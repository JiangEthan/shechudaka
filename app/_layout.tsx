import { useEffect, useRef } from 'react';
import { Tabs } from 'expo-router';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

const AnimatedG = Animated.createAnimatedComponent(G);

type TabIconProps = {
  focused: boolean;
  color: string;
  iconBgColor: string;
};

function useTabSpring(focused: boolean) {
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

  return { scale, translateY, bgOpacity };
}

function ClockTabIcon({ focused, color, iconBgColor }: TabIconProps) {
  const { scale, translateY, bgOpacity } = useTabSpring(focused);
  const minuteRot = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);
  const minuteRotation = minuteRot.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  useEffect(() => {
    if (focused) {
      loopRef.current?.stop();
      loopRef.current = Animated.loop(
        Animated.timing(minuteRot, {
          toValue: 360,
          duration: 6000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      loopRef.current = null;
    }

    return () => {
      loopRef.current?.stop();
    };
  }, [focused, minuteRot]);

  return (
    <View style={styles.iconWrap}>
      <Animated.View style={[styles.iconBg, { backgroundColor: iconBgColor, opacity: bgOpacity }]} />
      <Animated.View style={{ transform: [{ scale }, { translateY }] }}>
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} fill="none" />
          <Line x1={12} y1={12} x2={14.4} y2={7.5} stroke={color} strokeWidth={2} strokeLinecap="round" />
          <AnimatedG rotation={minuteRotation} originX={12} originY={12}>
            <Line x1={12} y1={12} x2={12} y2={5} stroke={color} strokeWidth={2} strokeLinecap="round" />
          </AnimatedG>
          <Circle cx={12} cy={12} r={1.5} fill={color} />
        </Svg>
      </Animated.View>
    </View>
  );
}

function CalendarTabIcon({ focused, color, iconBgColor }: TabIconProps) {
  const { scale, translateY, bgOpacity } = useTabSpring(focused);
  const flipAnim = useRef(new Animated.Value(1)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (focused) {
      loopRef.current?.stop();
      loopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(flipAnim, {
            toValue: 0.88,
            duration: 300,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(flipAnim, {
            toValue: 1,
            duration: 300,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(1200),
        ]),
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      loopRef.current = null;
      Animated.timing(flipAnim, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }

    return () => {
      loopRef.current?.stop();
    };
  }, [focused, flipAnim]);

  return (
    <View style={styles.iconWrap}>
      <Animated.View style={[styles.iconBg, { backgroundColor: iconBgColor, opacity: bgOpacity }]} />
      <Animated.View style={{ transform: [{ scale }, { translateY }, { scaleY: flipAnim }] }}>
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <Rect x={2} y={4} width={20} height={17} rx={2} stroke={color} strokeWidth={2} fill="none" />
          <Line x1={2} y1={9} x2={22} y2={9} stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Line x1={7} y1={2} x2={7} y2={6} stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Line x1={17} y1={2} x2={17} y2={6} stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Rect x={6} y={12} width={2.5} height={2.5} rx={0.6} fill={color} />
          <Rect x={10.75} y={12} width={2.5} height={2.5} rx={0.6} fill={color} />
          <Rect x={15.5} y={12} width={2.5} height={2.5} rx={0.6} fill={color} />
          <Rect x={6} y={16} width={2.5} height={2.5} rx={0.6} fill={color} />
          <Rect x={10.75} y={16} width={2.5} height={2.5} rx={0.6} fill={color} />
          <Rect x={15.5} y={16} width={2.5} height={2.5} rx={0.6} fill={color} />
        </Svg>
      </Animated.View>
    </View>
  );
}

function BarChartTabIcon({ focused, color, iconBgColor }: TabIconProps) {
  const { scale, translateY, bgOpacity } = useTabSpring(focused);
  const barAnims = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;

  useEffect(() => {
    const animations = barAnims.map((anim) =>
      Animated.spring(anim, {
        toValue: focused ? 1 : 0,
        tension: 180,
        friction: 7,
        useNativeDriver: true,
      }),
    );

    if (focused) {
      Animated.stagger(80, animations).start();
    } else {
      Animated.parallel(animations).start();
    }
  }, [barAnims, focused]);

  return (
    <View style={styles.iconWrap}>
      <Animated.View style={[styles.iconBg, { backgroundColor: iconBgColor, opacity: bgOpacity }]} />
      <Animated.View style={[styles.chartIcon, { transform: [{ scale }, { translateY }] }]}>
        <Svg width={24} height={24} viewBox="0 0 24 24" style={styles.chartSvg}>
          <Line x1={2} y1={20} x2={22} y2={20} stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
        {[
          { x: 3, height: 10 },
          { x: 9, height: 14 },
          { x: 15, height: 8 },
        ].map((bar, index) => (
          <Animated.View
            key={bar.x}
            style={[
              styles.chartBar,
              {
                left: bar.x,
                bottom: 4,
                height: bar.height,
                backgroundColor: color,
                transform: [
                  { scaleY: barAnims[index] },
                  { translateY: barAnims[index].interpolate({ inputRange: [0, 1], outputRange: [bar.height / 2, 0] }) },
                ],
              },
            ]}
          />
        ))}
      </Animated.View>
    </View>
  );
}

function GearTabIcon({ focused, color, iconBgColor }: TabIconProps) {
  const { scale, translateY, bgOpacity } = useTabSpring(focused);
  const gearRot = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);
  const gearRotation = gearRot.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  useEffect(() => {
    if (focused) {
      loopRef.current?.stop();
      loopRef.current = Animated.loop(
        Animated.timing(gearRot, {
          toValue: 360,
          duration: 7000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      loopRef.current = null;
    }

    return () => {
      loopRef.current?.stop();
    };
  }, [focused, gearRot]);

  return (
    <View style={styles.iconWrap}>
      <Animated.View style={[styles.iconBg, { backgroundColor: iconBgColor, opacity: bgOpacity }]} />
      <Animated.View style={{ transform: [{ scale }, { translateY }] }}>
        <Svg width={24} height={24} viewBox="0 0 24 24">
          <AnimatedG rotation={gearRotation} originX={12} originY={12}>
            <Path
              d="M12 2.5l1.2 2.4 2.7.4.6 2.6 2.2 1.6-1 2.5 1 2.5-2.2 1.6-.6 2.6-2.7.4L12 21.5l-1.2-2.4-2.7-.4-.6-2.6-2.2-1.6 1-2.5-1-2.5 2.2-1.6.6-2.6 2.7-.4L12 2.5z"
              stroke={color}
              strokeWidth={1.8}
              strokeLinejoin="round"
              fill="none"
            />
            <Circle cx={12} cy={12} r={3.2} stroke={color} strokeWidth={1.8} fill="none" />
          </AnimatedG>
        </Svg>
      </Animated.View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LayoutInner />
    </ThemeProvider>
  );
}

function LayoutInner() {
  const { colors } = useTheme();
  const getIconColor = (focused: boolean) => (focused ? colors.primary : colors.inactive);

  return (
    <>
      <StatusBar style={colors.statusBarStyle} />
      <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inactive,
        tabBarStyle: [styles.tabBar, { backgroundColor: colors.surface, shadowColor: colors.shadow }],
        tabBarLabelStyle: styles.tabLabel,
        headerStyle: [styles.header, { backgroundColor: colors.surface }],
        headerTitleStyle: [styles.headerTitle, { color: colors.textPrimary }],
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '今日打卡',
          tabBarIcon: ({ focused }) => <ClockTabIcon focused={focused} color={getIconColor(focused)} iconBgColor={colors.primaryLight} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: '历史记录',
          tabBarIcon: ({ focused }) => <CalendarTabIcon focused={focused} color={getIconColor(focused)} iconBgColor={colors.primaryLight} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '加班统计',
          tabBarIcon: ({ focused }) => <BarChartTabIcon focused={focused} color={getIconColor(focused)} iconBgColor={colors.primaryLight} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: '设置',
          tabBarIcon: ({ focused }) => <GearTabIcon focused={focused} color={getIconColor(focused)} iconBgColor={colors.primaryLight} />,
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
    borderTopWidth: 0,
    elevation: 12,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
  },
  tabLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  iconWrap: { width: 44, height: 32, alignItems: 'center', justifyContent: 'center' },
  iconBg: { position: 'absolute', width: 44, height: 32, borderRadius: 16 },
  chartIcon: { width: 24, height: 24 },
  chartSvg: { position: 'absolute', left: 0, top: 0 },
  chartBar: { position: 'absolute', width: 4, borderRadius: 1.5 },
  header: { elevation: 0, shadowOpacity: 0 },
  headerTitle: { fontSize: 18, fontWeight: '700' },
});
