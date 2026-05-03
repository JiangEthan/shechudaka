# Task 004: 工时配置类型定义 + SQLite 存储层

## Context

当前 `utils/overtime.ts` 中的加班计算参数全部硬编码（午休 12:00-13:00、最早下班 19:00、下班上限 20:00、标准工时 10h）。需要将这些参数抽成可配置项，存入 SQLite，供后续任务使用。

## Files to Modify

- `storage/settings.ts`（新建）

## Do NOT Touch

- `utils/overtime.ts`
- `app/*.tsx`
- `storage/records.ts`

## Requirements

### 1. 定义 OvertimeConfig 接口

在 `storage/settings.ts` 中导出：

```typescript
export interface OvertimeConfig {
  lunchStartMin: number;      // 午休开始，分钟数，默认 720（12:00）
  lunchEndMin: number;        // 午休结束，分钟数，默认 780（13:00）
  checkoutMin: number;        // 最早下班时间，分钟数，默认 1140（19:00）
  standardEndCap: number;     // 下班时间上限，分钟数，默认 1200（20:00）
  standardWorkHours: number;  // 标准工时（不含午休），分钟数，默认 600（10h）
}
```

### 2. 导出默认配置常量

```typescript
export const DEFAULT_CONFIG: OvertimeConfig = {
  lunchStartMin: 720,
  lunchEndMin: 780,
  checkoutMin: 1140,
  standardEndCap: 1200,
  standardWorkHours: 600,
};
```

### 3. SQLite 存储

- 使用 `expo-sqlite`（与 `records.ts` 相同的方式）
- 创建 `settings` 表：`key TEXT PRIMARY KEY, value TEXT`
- 配置以 JSON 字符串存储，key 固定为 `'overtime_config'`
- 提供以下函数：
  - `getOvertimeConfig(): Promise<OvertimeConfig>` — 读取配置，不存在则返回 DEFAULT_CONFIG
  - `saveOvertimeConfig(config: OvertimeConfig): Promise<void>` — 保存配置

### 4. 数据库实例复用

`records.ts` 中已有 `getDb()` 函数打开 `clockin.db`。为避免多实例冲突，将 `getDb()` 提取为共享模块，或在 `settings.ts` 中打开同一个 `clockin.db` 并在其中创建 `settings` 表。推荐后者（更简单，SQLite 支持同库多表）。

## Acceptance Criteria

- [ ] `OvertimeConfig` 接口和 `DEFAULT_CONFIG` 正确导出
- [ ] `getOvertimeConfig()` 在无数据时返回默认值
- [ ] `saveOvertimeConfig()` 能正确写入和覆盖
- [ ] TypeScript 严格模式无报错，不使用 `any`
- [ ] 不影响现有 `records` 表

## Notes

- 时间统一用分钟整数表示，与项目现有约定一致
- 这是基础层，后续 task-005 会在 overtime.ts 中消费此配置，task-006 会在 UI 中读写
