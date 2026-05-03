import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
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
import { useTheme } from '@/theme/ThemeContext';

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
  const { colors, mode, toggleTheme } = useTheme();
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
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <View style={[styles.row, styles.rowLast]}>
          <Text style={[styles.rowLabel, { color: colors.textMuted }]}>深色模式</Text>
          <Switch
            value={mode === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <SettingRow label="午休开始" value={formatMinutes(config.lunchStartMin)} onPress={() => setPickerField('lunchStartMin')} />
        <SettingRow label="午休结束" value={formatMinutes(config.lunchEndMin)} onPress={() => setPickerField('lunchEndMin')} />
        <SettingRow label="最早下班" value={formatMinutes(config.checkoutMin)} onPress={() => setPickerField('checkoutMin')} />
        <SettingRow label="下班上限" value={formatMinutes(config.standardEndCap)} onPress={() => setPickerField('standardEndCap')} last />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
        <View style={styles.workHeader}>
          <Text style={[styles.rowLabel, { color: colors.textMuted }]}>标准工时</Text>
          <Text style={[styles.rowValue, { color: colors.primary }]}>{formatHours(config.standardWorkHours)}</Text>
        </View>
        <View style={styles.optionGrid}>
          {WORK_HOUR_OPTIONS.map((minutes) => {
            const selected = config.standardWorkHours === minutes;
            return (
              <TouchableOpacity
                key={minutes}
                style={[
                  styles.option,
                  { borderColor: selected ? colors.primary : colors.border },
                  selected && { backgroundColor: colors.primary },
                ]}
                onPress={() => applyConfig({ ...config, standardWorkHours: minutes })}
                activeOpacity={0.85}
              >
                <Text style={[styles.optionText, { color: selected ? '#fff' : colors.textSecondary }]}>
                  {formatHours(minutes)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {saving && (
        <View style={styles.savingRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[styles.savingText, { color: colors.primary }]}>保存中</Text>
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
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }, last && styles.rowLast]}>
      <Text style={[styles.rowLabel, { color: colors.textMuted }]}>{label}</Text>
      <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
        <Text style={[styles.rowValue, { color: colors.primary }]}>{value}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flexGrow: 1,
  },
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  rowLabel: {
    fontSize: 15,
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '700',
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
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  savingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  savingText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
