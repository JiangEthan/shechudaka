import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from 'expo-router';
import { formatMinutes, recalcAllRecords, timeToMinutes } from '@/utils/overtime';
import {
  DEFAULT_CONFIG,
  getOvertimeConfig,
  OvertimeConfig,
  saveOvertimeConfig,
} from '@/storage/settings';

type TimeField = 'lunchStartMin' | 'lunchEndMin' | 'checkoutMin' | 'standardEndCap';

const WORK_HOUR_OPTIONS = [420, 450, 480, 510, 540, 570, 600];

function minutesToDate(minutes: number): Date {
  const date = new Date();
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return date;
}

function formatHours(minutes: number): string {
  const hours = minutes / 60;
  return Number.isInteger(hours) ? `${hours} 小时` : `${hours.toFixed(1)} 小时`;
}

function validateConfig(config: OvertimeConfig): string | null {
  if (config.lunchEndMin <= config.lunchStartMin) {
    return '午休结束时间必须晚于午休开始时间';
  }
  if (config.standardEndCap <= config.checkoutMin) {
    return '下班上限必须晚于最早下班时间';
  }
  if (config.standardWorkHours < 420 || config.standardWorkHours > 720) {
    return '标准工时必须在 7 到 12 小时之间';
  }
  return null;
}

function showSavedToast(): void {
  if (Platform.OS === 'android') {
    ToastAndroid.show('设置已保存，历史记录已重算', ToastAndroid.SHORT);
    return;
  }
  Alert.alert('已保存', '历史记录已重算');
}

export default function SettingsScreen() {
  const [config, setConfig] = useState<OvertimeConfig>(DEFAULT_CONFIG);
  const [pickerField, setPickerField] = useState<TimeField | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const currentConfig = await getOvertimeConfig();
    setConfig(currentConfig);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function applyConfig(nextConfig: OvertimeConfig) {
    const error = validateConfig(nextConfig);
    if (error) {
      Alert.alert('设置无效', error);
      return;
    }

    setConfig(nextConfig);
    setSaving(true);
    try {
      await saveOvertimeConfig(nextConfig);
      await recalcAllRecords(nextConfig);
      showSavedToast();
    } catch {
      Alert.alert('保存失败', '请稍后再试');
    } finally {
      setSaving(false);
    }
  }

  function updateTime(field: TimeField, date: Date) {
    const minutes = timeToMinutes(date.getHours(), date.getMinutes());
    applyConfig({ ...config, [field]: minutes });
  }

  function onPickerChange(_: unknown, date?: Date) {
    const field = pickerField;
    if (Platform.OS === 'android') setPickerField(null);
    if (!field || !date) return;
    updateTime(field, date);
    if (Platform.OS === 'ios') setPickerField(null);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <SettingRow label="午休开始" value={formatMinutes(config.lunchStartMin)} onPress={() => setPickerField('lunchStartMin')} />
        <SettingRow label="午休结束" value={formatMinutes(config.lunchEndMin)} onPress={() => setPickerField('lunchEndMin')} />
        <SettingRow label="最早下班" value={formatMinutes(config.checkoutMin)} onPress={() => setPickerField('checkoutMin')} />
        <SettingRow label="下班上限" value={formatMinutes(config.standardEndCap)} onPress={() => setPickerField('standardEndCap')} last />
      </View>

      <View style={styles.card}>
        <View style={styles.workHeader}>
          <Text style={styles.rowLabel}>标准工时</Text>
          <Text style={styles.rowValue}>{formatHours(config.standardWorkHours)}</Text>
        </View>
        <View style={styles.optionGrid}>
          {WORK_HOUR_OPTIONS.map((minutes) => {
            const selected = config.standardWorkHours === minutes;
            return (
              <TouchableOpacity
                key={minutes}
                style={[styles.option, selected && styles.optionSelected]}
                onPress={() => applyConfig({ ...config, standardWorkHours: minutes })}
                activeOpacity={0.85}
              >
                <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                  {formatHours(minutes)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {saving && (
        <View style={styles.savingRow}>
          <ActivityIndicator size="small" color="#00C48C" />
          <Text style={styles.savingText}>保存中</Text>
        </View>
      )}

      {pickerField && (
        <DateTimePicker
          value={minutesToDate(config[pickerField])}
          mode="time"
          is24Hour
          display="spinner"
          onChange={onPickerChange}
        />
      )}
    </ScrollView>
  );
}

function SettingRow({
  label,
  value,
  onPress,
  last = false,
}: {
  label: string;
  value: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
        <Text style={styles.rowValue}>{value}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f4faf8',
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    fontSize: 15,
    color: '#9ca3af',
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#00C48C',
  },
  workHeader: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  option: {
    minWidth: 82,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  optionSelected: {
    backgroundColor: '#00C48C',
    borderColor: '#00C48C',
  },
  optionText: {
    color: '#6b7280',
    fontSize: 13,
    fontWeight: '700',
  },
  optionTextSelected: {
    color: '#fff',
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  savingText: {
    color: '#00C48C',
    fontSize: 13,
    fontWeight: '600',
  },
});
