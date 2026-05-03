import { useState, useCallback, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView, Platform,
  Animated, Modal, Dimensions,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from 'expo-router';
import { calcOvertime, timeToMinutes, roundDownHalf, formatMinutes } from '@/utils/overtime';
import { getRecord, upsertRecord, deleteRecord, ClockRecord } from '@/storage/records';
import { DEFAULT_CONFIG, getOvertimeConfig, OvertimeConfig } from '@/storage/settings';
import { useTheme } from '@/theme/ThemeContext';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const CHECKIN_MESSAGES = ['崭新的一天，加油！', '元气满满，出发！', '今天也要好好表现！', '新的一天，新的开始！'];
const CHECKOUT_MESSAGES = ['辛苦了，好好休息！', '今天也很努力，棒！', '下班快乐，放松一下！', '收工！今天辛苦了～'];

function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isWeekendDate(dateStr: string): boolean {
  const d = new Date(dateStr + 'T12:00:00');
  return d.getDay() === 0 || d.getDay() === 6;
}

function minutesToDate(minutes: number): Date {
  const d = new Date();
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}

// Floating emoji particle
function Particle({ emoji, startX, delay }: { emoji: string; startX: number; delay: number }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const timeout = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, { toValue: -SCREEN_H * 0.5, duration: 1800, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0, duration: 600, delay: 1000, useNativeDriver: true }),
        ]),
        Animated.spring(scale, { toValue: 1.2, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <Animated.Text
      style={{
        position: 'absolute',
        left: startX,
        bottom: SCREEN_H * 0.25,
        fontSize: 28,
        opacity,
        transform: [{ translateY }, { scale }],
      }}
    >
      {emoji}
    </Animated.Text>
  );
}

// Full-screen toast overlay
function ClockToast({
  visible, type, message, onDone,
}: {
  visible: boolean;
  type: 'checkin' | 'checkout';
  message: string;
  onDone: () => void;
}) {
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.7)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  const isCheckin = type === 'checkin';
  const bgColor = isCheckin ? '#2563eb' : '#16a34a';
  const emoji = isCheckin ? '☀️' : '🌙';
  const particles = isCheckin
    ? ['🌟', '✨', '🎉', '💪', '🌈', '⚡']
    : ['🌙', '⭐', '🎊', '💤', '🍵', '❤️'];

  useEffect(() => {
    if (!visible) return;
    Animated.parallel([
      Animated.timing(bgOpacity, { toValue: 0.92, duration: 300, useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(bgOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start(() => onDone());
    }, 2200);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  const particlePositions = particles.map((_, i) => ({
    x: (SCREEN_W / particles.length) * i + Math.random() * 40,
    delay: i * 120,
  }));

  return (
    <Modal transparent animationType="none" visible={visible}>
      <Animated.View style={[styles.toastBg, { backgroundColor: bgColor, opacity: bgOpacity }]} />
      <View style={styles.toastCenter} pointerEvents="none">
        {particles.map((p, i) => (
          <Particle key={i} emoji={p} startX={particlePositions[i].x} delay={particlePositions[i].delay} />
        ))}
        <Animated.View style={[styles.toastCard, { opacity: cardOpacity, transform: [{ scale: cardScale }] }]}>
          <Text style={styles.toastEmoji}>{emoji}</Text>
          <Text style={styles.toastMsg}>{message}</Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

export default function TodayScreen() {
  const { colors } = useTheme();
  const today = todayStr();
  const isWeekend = isWeekendDate(today);

  const [record, setRecord] = useState<ClockRecord | null>(null);
  const [config, setConfig] = useState<OvertimeConfig>(DEFAULT_CONFIG);
  const [showPicker, setShowPicker] = useState<'checkin' | 'checkout' | null>(null);
  const [pickerTime, setPickerTime] = useState(new Date());
  const [toast, setToast] = useState<{ visible: boolean; type: 'checkin' | 'checkout'; message: string }>({
    visible: false, type: 'checkin', message: '',
  });

  // Button press scale animation
  const checkinScale = useRef(new Animated.Value(1)).current;
  const checkoutScale = useRef(new Animated.Value(1)).current;

  const load = useCallback(async () => {
    const [r, currentConfig] = await Promise.all([
      getRecord(today),
      getOvertimeConfig(),
    ]);
    setRecord(r);
    setConfig(currentConfig);
  }, [today]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  function animatePress(anim: Animated.Value, cb: () => void) {
    Animated.sequence([
      Animated.spring(anim, { toValue: 0.92, useNativeDriver: true }),
      Animated.spring(anim, { toValue: 1, useNativeDriver: true }),
    ]).start();
    cb();
  }

  async function handleClock(type: 'checkin' | 'checkout') {
    const now = new Date();
    const minutes = timeToMinutes(now.getHours(), now.getMinutes());
    await save(type, minutes);
    const msg = type === 'checkin' ? randomPick(CHECKIN_MESSAGES) : randomPick(CHECKOUT_MESSAGES);
    setToast({ visible: true, type, message: msg });
  }

  async function save(type: 'checkin' | 'checkout', minutes: number) {
    const current = record ?? { date: today, checkin: 0, checkout: null, is_weekend: isWeekend ? 1 : 0, overtime_minutes: 0 };
    const checkin = type === 'checkin' ? minutes : current.checkin;
    const checkout = type === 'checkout' ? minutes : current.checkout ?? null;

    let overtime = 0;
    if (checkout !== null) {
      const result = calcOvertime(checkin, checkout, isWeekend, config);
      overtime = result.overtimeMinutes;
    }

    await upsertRecord({ date: today, checkin, checkout, is_weekend: isWeekend ? 1 : 0, overtime_minutes: overtime });
    load();
  }

  function openEdit(type: 'checkin' | 'checkout') {
    const minutes = type === 'checkin' ? record?.checkin : record?.checkout;
    setPickerTime(minutes != null ? minutesToDate(minutes) : new Date());
    setShowPicker(type);
  }

  function onPickerChange(_: unknown, date?: Date) {
    if (Platform.OS === 'android') setShowPicker(null);
    if (!date || !showPicker) return;
    const minutes = timeToMinutes(date.getHours(), date.getMinutes());
    save(showPicker, minutes);
    if (Platform.OS === 'ios') setShowPicker(null);
  }

  async function handleDelete() {
    Alert.alert('删除记录', '确定删除今日打卡记录？', [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: async () => { await deleteRecord(today); load(); } },
    ]);
  }

  const overtimeHours = record?.checkout != null ? roundDownHalf(record.overtime_minutes) : null;
  const dayLabel = isWeekend ? '（周末）' : '';

  return (
    <>
      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.dateText, { color: colors.textSecondary }]}>{today} {dayLabel}</Text>

        <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.primary }]}>
          <Row label="上班打卡" value={record ? formatMinutes(record.checkin) : '—'} onEdit={() => openEdit('checkin')} />
          <Row label="下班打卡" value={record?.checkout != null ? formatMinutes(record.checkout) : '—'} onEdit={() => openEdit('checkout')} />
          {overtimeHours !== null && (
            <Text style={[styles.overtime, { color: colors.textSecondary }]}>
              可填报加班：<Text style={[styles.overtimeNum, { color: colors.orange }]}>{overtimeHours} 小时</Text>
            </Text>
          )}
        </View>

        <View style={styles.btnRow}>
          <Animated.View style={{ flex: 1, transform: [{ scale: checkinScale }] }}>
            <TouchableOpacity
              style={[styles.bigBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
              onPress={() => animatePress(checkinScale, () => handleClock('checkin'))}
              activeOpacity={0.85}
            >
              <Text style={styles.bigBtnIcon}>☀️</Text>
              <Text style={styles.bigBtnText}>上班打卡</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={{ flex: 1, transform: [{ scale: checkoutScale }] }}>
            <TouchableOpacity
              style={[styles.bigBtn, { backgroundColor: colors.checkoutBtn, shadowColor: colors.checkoutBtn }]}
              onPress={() => animatePress(checkoutScale, () => handleClock('checkout'))}
              activeOpacity={0.85}
            >
              <Text style={styles.bigBtnIcon}>🌙</Text>
              <Text style={styles.bigBtnText}>下班打卡</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {record && (
          <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
            <Text style={[styles.deleteText, { color: colors.deleteText }]}>删除今日记录</Text>
          </TouchableOpacity>
        )}

        {showPicker && (
          <DateTimePicker
            value={pickerTime}
            mode="time"
            is24Hour
            display="spinner"
            onChange={onPickerChange}
          />
        )}
      </ScrollView>

      <ClockToast
        visible={toast.visible}
        type={toast.type}
        message={toast.message}
        onDone={() => setToast(t => ({ ...t, visible: false }))}
      />
    </>
  );
}

function Row({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text style={[styles.rowLabel, { color: colors.textMuted }]}>{label}</Text>
      <TouchableOpacity onPress={onEdit}>
        <Text style={[styles.rowValue, { color: colors.primary }]}>{value}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center', flexGrow: 1 },
  dateText: { fontSize: 17, fontWeight: '600', marginBottom: 20, letterSpacing: 0.5 },
  card: { width: '100%', borderRadius: 20, padding: 20, marginBottom: 24, elevation: 3, shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1 },
  rowLabel: { fontSize: 15 },
  rowValue: { fontSize: 22, fontWeight: '700' },
  overtime: { marginTop: 16, fontSize: 15, textAlign: 'center' },
  overtimeNum: { fontWeight: '800', fontSize: 20 },
  btnRow: { flexDirection: 'row', gap: 14, width: '100%' },
  bigBtn: { paddingVertical: 24, borderRadius: 20, alignItems: 'center', elevation: 4, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  bigBtnIcon: { fontSize: 30, marginBottom: 6 },
  bigBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  deleteBtn: { marginTop: 28 },
  deleteText: { fontSize: 13 },
  // Toast
  toastBg: { ...StyleSheet.absoluteFillObject },
  toastCenter: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center' },
  toastCard: { alignItems: 'center', padding: 32 },
  toastEmoji: { fontSize: 72, marginBottom: 16 },
  toastMsg: { fontSize: 26, fontWeight: '800', color: '#fff', textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
});
