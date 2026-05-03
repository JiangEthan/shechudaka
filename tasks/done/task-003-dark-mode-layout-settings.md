# Task 003 — 黑夜模式：布局层 + 设置页开关

## Context

Task 002 已创建主题基础设施（`theme/colors.ts`、`theme/ThemeContext.tsx`、`storage/settings.ts` 扩展）。
本任务将 ThemeProvider 接入 `_layout.tsx`，并在设置页添加亮/暗模式切换开关。

**依赖**: Task 002 必须先完成。

## Files to Modify

- `app/_layout.tsx` — 包裹 ThemeProvider，tab bar / header 使用主题色
- `app/settings.tsx` — 新增主题切换 Switch 行

## Do NOT Touch

- `app/index.tsx`、`app/history.tsx`、`app/stats.tsx`（由 Task 004 处理）
- `theme/` 目录下的文件（Task 002 产出）
- `storage/records.ts`
- `utils/overtime.ts`

## Requirements

### 1. `app/_layout.tsx`

- 在最外层包裹 `<ThemeProvider>`
- `<StatusBar style={colors.statusBarStyle} />`
- `tabBarStyle` 的 `backgroundColor` 改为 `colors.surface`
- `tabBarActiveTintColor` 改为 `colors.primary`
- `tabBarInactiveTintColor` 改为 `colors.inactive`
- `headerStyle` 的 `backgroundColor` 改为 `colors.surface`
- `headerTitleStyle` 的 `color` 改为 `colors.textPrimary`
- `iconBg` 的 `backgroundColor` 改为 `colors.primaryLight`
- 图标颜色逻辑保持不变（focused 用 PRIMARY，unfocused 用 INACTIVE），但改为从 `useTheme()` 取值
- 因为 `Layout` 组件自身需要 `useTheme()`，所以需要拆分：外层组件提供 `ThemeProvider`，内层组件消费 theme

结构示意：
```tsx
export default function RootLayout() {
  return (
    <ThemeProvider>
      <LayoutInner />
    </ThemeProvider>
  );
}

function LayoutInner() {
  const { colors } = useTheme();
  // ... 原有 Tabs 逻辑
}
```

- 图标组件（ClockTabIcon 等）需要接收 color 作为 prop 或从 context 读取。推荐方案：给 TabIconProps 加一个 `color: string` prop，在 `tabBarIcon` 渲染时传入 `focused ? colors.primary : colors.inactive`。

### 2. `app/settings.tsx`

在页面顶部（第一个 card 之前）新增一个独立的 card，包含主题切换行：

```
┌─────────────────────────────┐
│  深色模式          [Switch] │
└─────────────────────────────┘
```

- 使用 React Native 的 `Switch` 组件
- Switch 的 `trackColor` 用 `{ false: colors.border, true: colors.primary }`
- Switch 的 `thumbColor` 用 `'#fff'`
- 点击 Switch 调用 `toggleTheme()`
- 当前模式为 `'dark'` 时 Switch 为 on
- 同时将 settings.tsx 中所有硬编码颜色替换为 `colors.xxx`
- 将 `StyleSheet.create` 中的静态颜色移除，改用动态 style（可以用 `useMemo` 生成 styles，或直接内联 `{ backgroundColor: colors.surface }` 等）

推荐方案：保留 StyleSheet 用于布局属性（padding、borderRadius 等），颜色通过 `[styles.card, { backgroundColor: colors.surface }]` 覆盖。

## Acceptance Criteria

- [ ] APP 启动后 ThemeProvider 正常工作，默认亮色模式，外观与改动前一致
- [ ] 设置页有"深色模式"开关，点击后全局切换到暗色
- [ ] 切换后 tab bar、header、StatusBar 立即变色
- [ ] 设置页自身颜色跟随主题
- [ ] 退出 APP 重新打开，主题偏好保持
- [ ] TypeScript 严格模式无报错

## Notes

- 图标 SVG 的颜色通过 prop 传入，不要在图标组件内部调用 useTheme
- `_layout.tsx` 的 styles 中布局相关属性（height、padding、borderRadius 等）保持 StyleSheet 静态定义

## Execution Notes

- Wrapped tabs in `ThemeProvider`, split the themed inner layout, and passed themed icon colors through props.
- Added the settings page dark mode Switch and replaced settings page theme colors with `colors`.
- Verified with `npx tsc --noEmit`.
