# Task 005: 重构 overtime.ts 接受配置参数 + 更新所有调用方

## Context

Task 004 完成后，`storage/settings.ts` 提供了 `OvertimeConfig` 接口和存储函数。本任务将 `utils/overtime.ts` 中的硬编码常量替换为配置参数，并更新所有调用 `calcOvertime` 的页面。

## Files to Modify

- `utils/overtime.ts`
- `app/index.tsx`
- `app/history.tsx`

## Do NOT Touch

- `storage/settings.ts`（task-004 产出，只读引用）
- `storage/records.ts`
- `app/stats.tsx`
- `app/_layout.tsx`

## Requirements

### 1. 重构 `utils/overtime.ts`

**移除所有硬编码常量**（LUNCH_START、LUNCH_END、CHECKOUT_MIN、ELEVEN_HOURS、20*60）。

**修改 `calcOvertime` 签名**，增加 `config` 参数：

```typescript
import { OvertimeConfig, DEFAULT_CONFIG } from '@/storage/settings';

export function calcOvertime(
  checkinMin: number,
  checkoutMin: number,
  isWeekend: boolean,
  config: OvertimeConfig = DEFAULT_CONFIG
): OvertimeResult
```

**工作日公式改为**：
```
totalSpan = config.standardWorkHours + (config.lunchEndMin - config.lunchStartMin)
standardEnd = clamp(checkin + totalSpan, config.checkoutMin, config.standardEndCap)
overtime = max(0, checkout - standardEnd)
```

**午休扣除改为**：
```
lunchDeduction(checkin, checkout, config.lunchStartMin, config.lunchEndMin)
```

**周末公式**：同样使用 config 中的午休参数计算扣除。

### 2. 更新 `app/index.tsx`

- 导入 `getOvertimeConfig` 和 `OvertimeConfig`
- 在组件中加载配置（useFocusEffect 或 useEffect）
- 将配置传入 `calcOvertime` 调用（`save` 函数中）

### 3. 更新 `app/history.tsx`

- 同样导入并加载配置
- `onPickerChange` 中的 `calcOvertime` 调用传入配置

### 4. 导出批量重算函数

在 `utils/overtime.ts` 中新增：

```typescript
export async function recalcAllRecords(config: OvertimeConfig): Promise<void>
```

- 读取所有记录（可从 records.ts 导入查询函数）
- 对每条有 checkout 的记录，用新 config 重算 overtime_minutes 并更新
- 此函数供 task-006 设置页面保存时调用

## Acceptance Criteria

- [ ] `calcOvertime` 使用 config 参数，不再有硬编码常量
- [ ] 默认参数 `DEFAULT_CONFIG` 保证不传 config 时行为与原来一致
- [ ] `app/index.tsx` 和 `app/history.tsx` 正确加载并传入配置
- [ ] `recalcAllRecords` 能批量重算所有记录
- [ ] CLAUDE.md 中的测试用例表仍然通过（用默认配置验证）：
  - 周一 08:00→21:00 = 2h
  - 周二 10:00→21:00 = 1h
  - 周六 09:00→20:00 = 10h
  - 周日 14:00→20:00 = 6h
- [ ] TypeScript 严格模式无报错

## Notes

- `recalcAllRecords` 需要访问 records 表，可以在 `storage/records.ts` 中新增一个 `getAllRecords()` 函数，或直接在 overtime.ts 中导入现有查询函数
- 如果需要在 `storage/records.ts` 中新增函数，允许修改该文件（仅新增导出函数，不改现有函数）
