import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getRecordsByMonth, ClockRecord } from '@/storage/records';
import { roundDownHalf } from '@/utils/overtime';
import { useTheme } from '@/theme/ThemeContext';

function currentYearMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function prevMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

function nextMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

export default function StatsScreen() {
  const { colors } = useTheme();
  const [yearMonth, setYearMonth] = useState(currentYearMonth);
  const [records, setRecords] = useState<ClockRecord[]>([]);

  const load = useCallback(async () => {
    const data = await getRecordsByMonth(yearMonth);
    setRecords(data);
  }, [yearMonth]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const weekdayRecords = records.filter((r) => r.is_weekend === 0 && r.checkout != null);
  const weekendRecords = records.filter((r) => r.is_weekend === 1 && r.checkout != null);

  const totalOtMinutes = records.filter((r) => r.checkout != null).reduce((s, r) => s + r.overtime_minutes, 0);
  const weekdayOtMinutes = weekdayRecords.reduce((s, r) => s + r.overtime_minutes, 0);
  const weekendOtMinutes = weekendRecords.reduce((s, r) => s + r.overtime_minutes, 0);

  const totalOt = roundDownHalf(totalOtMinutes);
  const weekdayOt = roundDownHalf(weekdayOtMinutes);
  const weekendOt = roundDownHalf(weekendOtMinutes);

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.monthNav, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <TouchableOpacity onPress={() => setYearMonth(prevMonth(yearMonth))}>
          <Text style={[styles.navBtn, { color: colors.primary }]}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.monthText, { color: colors.textPrimary }]}>{yearMonth}</Text>
        <TouchableOpacity onPress={() => setYearMonth(nextMonth(yearMonth))}>
          <Text style={[styles.navBtn, { color: colors.primary }]}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.heroCard, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
        <Text style={styles.heroLabel}>本月可填报加班</Text>
        <Text style={styles.heroValue}>{totalOt}<Text style={styles.heroUnit}> 小时</Text></Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <StatRow label="工作日加班" value={`${weekdayOt} 小时`} />
        <StatRow label="周末加班" value={`${weekendOt} 小时`} />
        <StatRow label="有记录天数" value={`${records.filter((r) => r.checkout != null).length} 天`} />
        <StatRow label="工作日天数" value={`${weekdayRecords.length} 天`} />
        <StatRow label="周末天数" value={`${weekendRecords.length} 天`} />
      </View>

      {records.length === 0 && (
        <Text style={[styles.empty, { color: colors.textMuted }]}>本月暂无记录</Text>
      )}
    </ScrollView>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Text style={[styles.rowLabel, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.rowValue, { color: colors.textPrimary }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flexGrow: 1 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 20, padding: 12, marginBottom: 16, elevation: 2, shadowOpacity: 0.05, shadowRadius: 8 },
  navBtn: { fontSize: 28, paddingHorizontal: 12 },
  monthText: { fontSize: 18, fontWeight: '700' },
  heroCard: { borderRadius: 20, padding: 28, alignItems: 'center', marginBottom: 16, elevation: 4, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  heroLabel: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginBottom: 8, letterSpacing: 0.5 },
  heroValue: { fontSize: 56, fontWeight: '800', color: '#fff', lineHeight: 64 },
  heroUnit: { fontSize: 20, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  card: { borderRadius: 20, padding: 16, elevation: 2, shadowOpacity: 0.05, shadowRadius: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1 },
  rowLabel: { fontSize: 15 },
  rowValue: { fontSize: 15, fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 40, fontSize: 16 },
});
