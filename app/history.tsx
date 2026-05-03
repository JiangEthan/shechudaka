import { useState, useCallback } from 'react';
import { View, Text, SectionList, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from 'expo-router';
import { getRecordsByMonth, upsertRecord, deleteRecord, ClockRecord } from '@/storage/records';
import { formatMinutes, roundDownHalf, calcOvertime, timeToMinutes } from '@/utils/overtime';
import { DEFAULT_CONFIG, getOvertimeConfig, OvertimeConfig } from '@/storage/settings';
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

function minutesToDate(minutes: number): Date {
  const d = new Date();
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}

// Returns the Monday date string (YYYY-MM-DD) for the week containing dateStr
function weekMonday(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  const day = d.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function weekLabel(mondayStr: string): string {
  const mon = new Date(mondayStr + 'T12:00:00');
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  const fmt = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;
  return `${fmt(mon)} - ${fmt(sun)}`;
}

function todayWeekMonday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return weekMonday(`${y}-${m}-${day}`);
}

interface WeekSection {
  monday: string;
  totalOvertimeMinutes: number;
  data: ClockRecord[];
}

// Generate all dates in yearMonth up to today, fill missing ones with placeholder records
function buildFullMonth(yearMonth: string, records: ClockRecord[]): ClockRecord[] {
  const [y, m] = yearMonth.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const recordMap = new Map(records.map(r => [r.date, r]));
  const result: ClockRecord[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${yearMonth}-${String(d).padStart(2, '0')}`;
    if (dateStr > todayStr) break;
    const existing = recordMap.get(dateStr);
    if (existing) {
      result.push(existing);
    } else {
      const dow = new Date(dateStr + 'T12:00:00').getDay();
      const isWeekend = dow === 0 || dow === 6;
      // id = -1 signals "no record" (missing day)
      result.push({ id: -1, date: dateStr, checkin: -1, checkout: null, is_weekend: isWeekend ? 1 : 0, overtime_minutes: 0 });
    }
  }
  return result;
}

function groupByWeek(yearMonth: string, records: ClockRecord[]): WeekSection[] {
  const allEntries = buildFullMonth(yearMonth, records);
  const map = new Map<string, ClockRecord[]>();
  for (const entry of allEntries) {
    const key = weekMonday(entry.date);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(entry);
  }
  const sections: WeekSection[] = [];
  for (const [monday, entries] of map) {
    const totalOvertimeMinutes = entries.reduce((sum, r) => sum + r.overtime_minutes, 0);
    sections.push({ monday, totalOvertimeMinutes, data: entries });
  }
  sections.sort((a, b) => b.monday.localeCompare(a.monday));
  return sections;
}

const WEEKDAY = ['日', '一', '二', '三', '四', '五', '六'];

export default function HistoryScreen() {
  const { colors } = useTheme();
  const [yearMonth, setYearMonth] = useState(currentYearMonth);
  const [records, setRecords] = useState<ClockRecord[]>([]);
  const [config, setConfig] = useState<OvertimeConfig>(DEFAULT_CONFIG);
  const [editing, setEditing] = useState<{ record: ClockRecord; type: 'checkin' | 'checkout' } | null>(null);
  const [pickerTime, setPickerTime] = useState(new Date());
  // expandedWeeks: set of monday strings that are explicitly expanded
  // default: current week is expanded, others collapsed
  const thisWeek = todayWeekMonday();
  const [expandedWeeks, setExpandedWeeks] = useState<Set<string>>(new Set([thisWeek]));

  const load = useCallback(async () => {
    const [data, currentConfig] = await Promise.all([
      getRecordsByMonth(yearMonth),
      getOvertimeConfig(),
    ]);
    setRecords(data);
    setConfig(currentConfig);
  }, [yearMonth]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleDelete(date: string) {
    Alert.alert('删除', `确定删除 ${date} 的记录？`, [
      { text: '取消', style: 'cancel' },
      { text: '删除', style: 'destructive', onPress: async () => { await deleteRecord(date); load(); } },
    ]);
  }

  function openEdit(record: ClockRecord, type: 'checkin' | 'checkout') {
    const raw = type === 'checkin' ? record.checkin : record.checkout;
    const fallback = type === 'checkin' ? 9 * 60 : 19 * 60;
    setPickerTime(minutesToDate(raw != null && raw >= 0 ? raw : fallback));
    setEditing({ record, type });
  }

  async function onPickerChange(_: unknown, date?: Date) {
    if (Platform.OS === 'android') setEditing(null);
    if (!date || !editing) return;
    const minutes = timeToMinutes(date.getHours(), date.getMinutes());
    const { record, type } = editing;
    const checkin = type === 'checkin' ? minutes : (record.checkin >= 0 ? record.checkin : 9 * 60);
    const checkout = type === 'checkout' ? minutes : record.checkout ?? null;
    let overtime = 0;
    if (checkout !== null) {
      overtime = calcOvertime(checkin, checkout, record.is_weekend === 1, config).overtimeMinutes;
    }
    await upsertRecord({ date: record.date, checkin, checkout, is_weekend: record.is_weekend, overtime_minutes: overtime });
    if (Platform.OS === 'ios') setEditing(null);
    load();
  }

  function toggleWeek(monday: string) {
    setExpandedWeeks(prev => {
      const next = new Set(prev);
      if (next.has(monday)) next.delete(monday);
      else next.add(monday);
      return next;
    });
  }

  const sections = groupByWeek(yearMonth, records);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.monthNav, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <TouchableOpacity onPress={() => setYearMonth(prevMonth(yearMonth))}>
          <Text style={[styles.navBtn, { color: colors.primary }]}>‹</Text>
        </TouchableOpacity>
        <Text style={[styles.monthText, { color: colors.textPrimary }]}>{yearMonth}</Text>
        <TouchableOpacity onPress={() => setYearMonth(nextMonth(yearMonth))}>
          <Text style={[styles.navBtn, { color: colors.primary }]}>›</Text>
        </TouchableOpacity>
      </View>

      {sections.length === 0 ? (
        <Text style={[styles.empty, { color: colors.textMuted }]}>本月暂无记录</Text>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(r) => r.date}
          renderSectionHeader={({ section }) => {
            const expanded = expandedWeeks.has(section.monday);
            const ot = roundDownHalf(section.totalOvertimeMinutes);
            return (
              <TouchableOpacity style={[styles.weekHeader, { backgroundColor: colors.surfaceAlt }]} onPress={() => toggleWeek(section.monday)}>
                <View>
                  <Text style={[styles.weekRange, { color: colors.primary }]}>{weekLabel(section.monday)}</Text>
                  <Text style={[styles.weekOt, { color: colors.primary }]}>加班 {ot}h</Text>
                </View>
                <Text style={[styles.chevron, { color: colors.primary }]}>{expanded ? '⌄' : '›'}</Text>
              </TouchableOpacity>
            );
          }}
          renderItem={({ item, section }) => {
            if (!expandedWeeks.has(section.monday)) return null;
            const missing = item.id === -1;
            return <RecordItem record={item} missing={missing} onDelete={handleDelete} onEdit={openEdit} />;
          }}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {editing && (
        <DateTimePicker
          value={pickerTime}
          mode="time"
          is24Hour
          display="spinner"
          onChange={onPickerChange}
        />
      )}
    </View>
  );
}

function RecordItem({
  record, missing = false, onDelete, onEdit,
}: {
  record: ClockRecord;
  missing?: boolean;
  onDelete: (d: string) => void;
  onEdit: (record: ClockRecord, type: 'checkin' | 'checkout') => void;
}) {
  const { colors } = useTheme();
  const d = new Date(record.date + 'T12:00:00');
  const weekday = WEEKDAY[d.getDay()];
  const isWeekend = record.is_weekend === 1;
  const ot = roundDownHalf(record.overtime_minutes);

  return (
    <View
      style={[
        styles.item,
        { backgroundColor: colors.surface, shadowColor: colors.shadow },
        missing && [styles.itemMissing, { backgroundColor: colors.background, borderColor: colors.border }],
      ]}
    >
      <View style={styles.itemLeft}>
        <View style={styles.itemDateRow}>
          <Text style={[styles.itemDate, { color: colors.textPrimary }]}>
            {record.date.slice(5)} <Text style={{ color: isWeekend ? colors.weekendText : colors.textMuted }}>周{weekday}</Text>
          </Text>
          {missing && !isWeekend && (
            <View style={[styles.missingBadge, { backgroundColor: colors.redLight }]}>
              <Text style={[styles.missingText, { color: colors.red }]}>缺卡</Text>
            </View>
          )}
        </View>
        {missing ? (
          <View style={styles.timesRow}>
            <TouchableOpacity onPress={() => onEdit(record, 'checkin')}>
              <Text style={[styles.timeBtn, { color: colors.red }]}>补上班</Text>
            </TouchableOpacity>
            <Text style={[styles.arrow, { color: colors.deleteText }]}> → </Text>
            <TouchableOpacity onPress={() => onEdit(record, 'checkout')}>
              <Text style={[styles.timeBtn, { color: colors.red }]}>补下班</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.timesRow}>
            <TouchableOpacity onPress={() => onEdit(record, 'checkin')}>
              <Text style={[styles.timeBtn, { color: colors.primary }]}>{formatMinutes(record.checkin)}</Text>
            </TouchableOpacity>
            <Text style={[styles.arrow, { color: colors.deleteText }]}> → </Text>
            <TouchableOpacity onPress={() => onEdit(record, 'checkout')}>
              <Text style={[styles.timeBtn, { color: colors.primary }]}>
                {record.checkout != null ? formatMinutes(record.checkout) : '未打卡'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      <View style={styles.itemRight}>
        {!missing && <Text style={[styles.otText, { color: ot > 0 ? colors.orange : colors.deleteText }]}>{ot}h</Text>}
        {!missing && (
          <TouchableOpacity onPress={() => onDelete(record.date)}>
            <Text style={[styles.del, { color: colors.border }]}>删除</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 0, elevation: 2, shadowOpacity: 0.05, shadowRadius: 8 },
  navBtn: { fontSize: 28, paddingHorizontal: 12 },
  monthText: { fontSize: 18, fontWeight: '700' },
  empty: { textAlign: 'center', marginTop: 60, fontSize: 16 },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 12, marginTop: 12, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 },
  weekRange: { fontSize: 15, fontWeight: '700' },
  weekOt: { fontSize: 13, marginTop: 2, fontWeight: '600' },
  chevron: { fontSize: 22, fontWeight: '700' },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 12, marginTop: 6, borderRadius: 16, padding: 14, elevation: 1, shadowOpacity: 0.04, shadowRadius: 6 },
  itemMissing: { borderWidth: 1, elevation: 0 },
  itemLeft: { gap: 4 },
  itemDateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemDate: { fontSize: 15, fontWeight: '600' },
  missingBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  missingText: { fontSize: 11, fontWeight: '700' },
  timesRow: { flexDirection: 'row', alignItems: 'center' },
  timeBtn: { fontSize: 14, textDecorationLine: 'underline' },
  arrow: { fontSize: 14 },
  itemRight: { alignItems: 'flex-end', gap: 6 },
  otText: { fontSize: 18, fontWeight: '700' },
  del: { fontSize: 12 },
});
