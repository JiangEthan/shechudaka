# Task 006: 设置页面 UI + 导航 Tab + 保存时重算历史

## Context

Task 004 提供了配置存储层，Task 005 重构了计算逻辑并提供了 `recalcAllRecords`。本任务创建用户可操作的设置界面，让用户调整工时计算参数。

## Files to Modify

- `app/settings.tsx`（新建）
- `app/_layout.tsx`

## Do NOT Touch

- `utils/overtime.ts`（task-005 产出，只读调用）
- `storage/settings.ts`（task-004 产出，只读调用）
- `storage/records.ts`
- `app/index.tsx`
- `app/history.tsx`
- `app/stats.tsx`

## Requirements

### 1. 新建 `app/settings.tsx`

**页面布局**：ScrollView，与现有页面风格一致（背景 #f4faf8，白色圆角卡片）。

**可配置项**（每项一行，左侧标签 + 右侧可点击值）：

| 标签 | 配置字段 | 交互方式 | 显示格式 |
|------|----------|----------|----------|
| 午休开始 | lunchStartMin | 时间选择器 | HH:MM |
| 午休结束 | lunchEndMin | 时间选择器 | HH:MM |
| 最早下班 | checkoutMin | 时间选择器 | HH:MM |
| 下班上限 | standardEndCap | 时间选择器 | HH:MM |
| 标准工时 | standardWorkHours | 滚动选择或预设按钮 | X 小时 |

**标准工时选择**：提供常见选项 7h / 7.5h / 8h / 8.5h / 9h / 9.5h / 10h，用横向按钮组或 Picker。

**时间选择器**：使用 `@react-native-community/datetimepicker`（项目已安装），mode="time"，与 index.tsx 中的用法一致。

**保存逻辑**：
- 页面加载时调用 `getOvertimeConfig()` 填充表单
- 用户修改任意值后自动保存（调用 `saveOvertimeConfig`）
- 保存后调用 `recalcAllRecords(newConfig)` 重算所有历史记录
- 保存成功后显示简短提示（如 Toast 或 Alert）

**输入校验**：
- 午休结束 > 午休开始
- 下班上限 > 最早下班
- 标准工时 >= 420（7h）且 <= 720（12h）
- 校验不通过时提示用户，不保存

### 2. 修改 `app/_layout.tsx`

- 新增第 4 个 Tab：设置
- Tab 名称：`设置`
- Tab 图标：齿轮图标（用 SVG 绘制，与现有图标风格一致）
- 图标动画：与现有 tab 一致，使用 `useTabSpring`
- 选中时齿轮缓慢旋转（类似 ClockTabIcon 的分针旋转）

### 3. 样式要求

- 主色调 #00C48C，与全局一致
- 卡片圆角 20，阴影与其他页面一致
- 设置项行高与 stats.tsx 的 StatRow 类似
- 标准工时按钮组：选中态用主色填充 + 白字，未选中用浅灰边框

## Acceptance Criteria

- [ ] 设置页面能正确加载和显示当前配置
- [ ] 修改午休时间后保存，历史记录的加班时长自动重算
- [ ] 修改标准工时后保存，历史记录的加班时长自动重算
- [ ] 输入校验生效，非法值不会被保存
- [ ] 导航栏出现第 4 个 Tab，图标风格统一
- [ ] TypeScript 严格模式无报错
- [ ] 页面在 Android 上正常运行（DateTimePicker 兼容）

## Notes

- 时间选择器在 Android 上 display="spinner" 或 "default" 均可，注意 Android 选择器确认后需关闭
- 重算可能涉及较多记录，考虑加 loading 状态
- 设置页面不需要"恢复默认"按钮（简化），但如果实现简单可以加
