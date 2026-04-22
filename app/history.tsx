import { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getRecordsByMonth, deleteRecord, ClockRecord } from '@/storage/records';
import { formatMinutes, roundDownHalf } from '@/utils/overtime';

function currentYearMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

function prevMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

function nextMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`;
}

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];

export default function HistoryScreen() {
  const [yearMonth, setYearMonth] = useState(currentYearMonth);
  const [records, setRecords] = useState<ClockRecord[]>([]);

  const load = useCallback(async () => {
    const data = await getRecordsByMonth(yearMonth);
    setRecords(data);
  }, [yearMonth]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleDelete(date: string) {
    Alert.alert('删除', `确定删除 ${date} 的记录？`, [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: async () => { await deleteRecord(date); load(); } },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={() => setYearMonth(prevMonth(yearMonth))}>
          <Text style={styles.navBtn}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthText}>{yearMonth}</Text>
        <TouchableOpacity onPress={() => setYearMonth(nextMonth(yearMonth))}>
          <Text style={styles.navBtn}>›</Text>
        </TouchableOpacity>
      </View>

      {records.length === 0 ? (
        <Text style={styles.empty}>本月暂无记录</Text>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(r) => r.date}
          renderItem={({ item }) => <RecordItem record={item} onDelete={handleDelete} />}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

function RecordItem({ record, onDelete }: { record: ClockRecord; onDelete: (d: string) => void }) {
  const d = new Date(record.date + 'T12:00:00');
  const weekday = WEEKDAY[d.getDay()];
  const isWeekend = record.is_weekend === 1;
  const ot = roundDownHalf(record.overtime_minutes);

  return (
    <View style={styles.item}>
      <View style={styles.itemLeft}>
        <Text style={styles.itemDate}>
          {record.date.slice(5)} <Text style={[styles.weekday, isWeekend && styles.weekend]}>周{weekday}</Text>
        </Text>
        <Text style={styles.itemTimes}>
          {formatMinutes(record.checkin)} → {record.checkout != null ? formatMinutes(record.checkout) : '未打卡'}
        </Text>
      </View>
      <View style={styles.itemRight}>
        <Text style={[styles.otText, ot > 0 && styles.otPositive]}>{ot}h</Text>
        <TouchableOpacity onPress={() => onDelete(record.date)}>
          <Text style={styles.del}>删除</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  navBtn: { fontSize: 28, color: '#2563eb', paddingHorizontal: 12 },
  monthText: { fontSize: 18, fontWeight: '700', color: '#111827' },
  empty: { textAlign: 'center', marginTop: 60, color: '#9ca3af', fontSize: 16 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 12, marginTop: 10, borderRadius: 10, padding: 14, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4 },
  itemLeft: { gap: 4 },
  itemDate: { fontSize: 15, fontWeight: '600', color: '#111827' },
  weekday: { color: '#6b7280' },
  weekend: { color: '#dc2626' },
  itemTimes: { fontSize: 14, color: '#6b7280' },
  itemRight: { alignItems: 'flex-end', gap: 6 },
  otText: { fontSize: 18, fontWeight: '700', color: '#9ca3af' },
  otPositive: { color: '#dc2626' },
  del: { fontSize: 12, color: '#d1d5db' },
});
