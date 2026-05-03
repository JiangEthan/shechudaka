# Task 004 — 黑夜模式：三个内容页适配

## Context

Task 002 创建了主题基础设施，Task 003 将 ThemeProvider 接入布局层并在设置页添加了开关。
本任务将剩余三个页面（今日打卡、历史记录、加班统计）的硬编码颜色替换为主题色。

**依赖**: Task 002 + Task 003 必须先完成。

## Files to Modify

- `app/index.tsx` — 今日打卡页
- `app/history.tsx` — 历史记录页
- `app/stats.tsx` — 加班统计页

## Do NOT Touch

- `app/_layout.tsx`（Task 003 已处理）
- `app/settings.tsx`（Task 003 已处理）
- `theme/` 目录
- `storage/` 目录
- `utils/` 目录

## Requirements

### 通用规则

每个页面：
1. 在组件顶部调用 `const { colors } = useTheme();`
2. 将所有硬编码颜色替换为 `colors.xxx` 对应值
3. 保留 StyleSheet 用于布局属性，颜色通过 style 数组覆盖
4. 不改变任何业务逻辑

### `app/index.tsx` 颜色映射

| 原值 | 替换为 |
|------|--------|
| `backgroundColor: '#f4faf8'` (container) | `colors.background` |
| `color: '#6b7280'` (dateText) | `colors.textSecondary` |
| `backgroundColor: '#fff'` (card) | `colors.surface` |
| `shadowColor: '#00C48C'` (card) | `colors.primary` |
| `borderBottomColor: '#f3f4f6'` (row) | `colors.border` |
| `color: '#9ca3af'` (rowLabel) | `colors.textMuted` |
| `color: '#00C48C'` (rowValue) | `colors.primary` |
| `color: '#6b7280'` (overtime) | `colors.textSecondary` |
| `color: '#f97316'` (overtimeNum) | `colors.orange` |
| `backgroundColor: '#00C48C'` (上班按钮) | `colors.primary` |
| `shadowColor: '#00C48C'` (上班按钮) | `colors.primary` |
| `backgroundColor: '#111827'` (下班按钮) | `colors.checkoutBtn` |
| `shadowColor: '#111827'` (下班按钮) | `colors.checkoutBtn` |
| `color: '#d1d5db'` (deleteText) | `colors.deleteText` |

注意：Toast 组件（ClockToast）的颜色保持不变，因为它是全屏覆盖层，有自己的背景色（蓝/绿），不受主题影响。

### `app/history.tsx` 颜色映射

| 原值 | 替换为 |
|------|--------|
| `backgroundColor: '#f4faf8'` (container) | `colors.background` |
| `backgroundColor: '#fff'` (monthNav) | `colors.surface` |
| `color: '#00C48C'` (navBtn) | `colors.primary` |
| `color: '#111827'` (monthText) | `colors.textPrimary` |
| `color: '#9ca3af'` (empty) | `colors.textMuted` |
| `backgroundColor: '#e6faf4'` (weekHeader) | `colors.surfaceAlt` |
| `color: '#065f46'` (weekRange) | 暗色模式需要更亮 → 用 `colors.primary` |
| `color: '#00C48C'` (weekOt, chevron) | `colors.primary` |
| `backgroundColor: '#fff'` (item) | `colors.surface` |
| `backgroundColor: '#fafafa'` (itemMissing) | `colors.background` |
| `borderColor: '#f3f4f6'` (itemMissing) | `colors.border` |
| `color: '#111827'` (itemDate) | `colors.textPrimary` |
| `backgroundColor: '#fee2e2'` (missingBadge) | `colors.redLight` |
| `color: '#ef4444'` (missingText, timeBtnMissing) | `colors.red` |
| `color: '#9ca3af'` (weekday) | `colors.textMuted` |
| `color: '#f97316'` (weekend) | `colors.weekendText` |
| `color: '#00C48C'` (timeBtn) | `colors.primary` |
| `color: '#d1d5db'` (arrow, otText) | `colors.deleteText` |
| `color: '#f97316'` (otPositive) | `colors.orange` |
| `color: '#e5e7eb'` (del) | `colors.border` |
| `shadowColor: '#000'` | `colors.shadow` |

### `app/stats.tsx` 颜色映射

| 原值 | 替换为 |
|------|--------|
| `backgroundColor: '#f4faf8'` (container) | `colors.background` |
| `backgroundColor: '#fff'` (monthNav, card) | `colors.surface` |
| `color: '#00C48C'` (navBtn) | `colors.primary` |
| `color: '#111827'` (monthText) | `colors.textPrimary` |
| `backgroundColor: '#00C48C'` (heroCard) | `colors.primary` |
| `shadowColor: '#00C48C'` (heroCard) | `colors.primary` |
| `borderBottomColor: '#f3f4f6'` (row) | `colors.border` |
| `color: '#9ca3af'` (rowLabel, empty) | `colors.textMuted` |
| `color: '#374151'` (rowValue) | `colors.textPrimary` |
| `shadowColor: '#000'` | `colors.shadow` |

heroCard 的文字颜色（白色、半透明白色）保持不变，因为 heroCard 背景始终是 primary 绿色。

## Acceptance Criteria

- [ ] 三个页面在亮色模式下外观与改动前完全一致
- [ ] 切换到暗色模式后，三个页面背景、卡片、文字、边框全部正确变色
- [ ] 加班数字保持橙色高亮，在暗色背景上清晰可读
- [ ] 历史页的缺卡 badge 在暗色模式下可见
- [ ] Toast 动画不受主题切换影响
- [ ] TypeScript 严格模式无报错
- [ ] 不引入新依赖

## Notes

- 子组件（如 `Row`、`RecordItem`、`StatRow`）如果需要 colors，通过 props 传入或在子组件内部调用 `useTheme()`，推荐后者更简洁
- history.tsx 的 `weekRange` 颜色 `#065f46` 是深绿色，暗色模式下不可见，改用 `colors.primary`

## Execution Notes

- Updated today, history, and stats pages to read theme colors while leaving business logic unchanged.
- Kept toast and primary-card white text colors intentionally static per task requirements.
- Verified with `npx tsc --noEmit`.
