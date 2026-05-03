# Task 002 — 黑夜模式基础设施

## Context

APP 需要适配黑夜模式，支持一键切换。当前所有颜色硬编码在各页面 StyleSheet 中，无主题系统。
本任务创建主题基础设施：颜色常量、React Context、SQLite 持久化。后续任务依赖本任务产出。

## Files to Modify

- **新建** `theme/colors.ts` — 亮色/暗色调色板
- **新建** `theme/ThemeContext.tsx` — ThemeProvider + useTheme hook
- **修改** `storage/settings.ts` — 新增 theme 偏好读写
- **修改** `app.json` — `userInterfaceStyle` 改为 `"automatic"`

## Do NOT Touch

- `app/` 下所有页面文件（由后续任务处理）
- `utils/overtime.ts`
- `storage/records.ts`

## Requirements

### 1. `theme/colors.ts`

导出 `LightColors` 和 `DarkColors` 两个对象，类型为 `ThemeColors`。

```ts
export interface ThemeColors {
  // 基础
  background: string;        // 页面背景
  surface: string;           // 卡片/tab bar 背景
  surfaceAlt: string;        // 次级表面（如 weekHeader 背景）
  
  // 文字
  textPrimary: string;       // 主文字
  textSecondary: string;     // 次要文字（label）
  textMuted: string;         // 更淡的文字
  
  // 主题色
  primary: string;           // #00C48C（亮暗模式均保持）
  primaryLight: string;      // primary 的浅色背景版
  
  // 语义色
  orange: string;            // 加班数字
  red: string;               // 错误/缺卡
  redLight: string;          // 缺卡 badge 背景
  
  // 边框 & 阴影
  border: string;            // 分割线
  shadow: string;            // 阴影色
  
  // 特殊
  inactive: string;          // tab 未选中
  checkoutBtn: string;       // 下班按钮背景
  weekendText: string;       // 周末文字
  deleteText: string;        // 删除按钮文字
  
  // 状态栏
  statusBarStyle: 'light' | 'dark';
}
```

亮色值从现有代码提取：
- background: `#f4faf8`
- surface: `#fff`
- surfaceAlt: `#e6faf4`
- textPrimary: `#111827`
- textSecondary: `#6b7280`
- textMuted: `#9ca3af`
- primary: `#00C48C`
- primaryLight: `#e6faf4`
- orange: `#f97316`
- red: `#ef4444`
- redLight: `#fee2e2`
- border: `#f3f4f6`
- shadow: `#000`
- inactive: `#9ca3af`
- checkoutBtn: `#111827`
- weekendText: `#f97316`
- deleteText: `#d1d5db`
- statusBarStyle: `'dark'`

暗色值设计原则：
- background: `#0f1117`（深灰黑，不用纯黑）
- surface: `#1a1d27`
- surfaceAlt: `#1a2e28`（primary 的深色版）
- textPrimary: `#e5e7eb`
- textSecondary: `#9ca3af`
- textMuted: `#6b7280`
- primary: `#00C48C`（保持不变）
- primaryLight: `#0d2e24`
- orange: `#fb923c`（稍亮一点）
- red: `#f87171`
- redLight: `#3b1c1c`
- border: `#2a2d37`
- shadow: `#000`
- inactive: `#6b7280`
- checkoutBtn: `#2a2d37`
- weekendText: `#fb923c`
- deleteText: `#4b5563`
- statusBarStyle: `'light'`

### 2. `theme/ThemeContext.tsx`

```ts
type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
}
```

- 用 `React.createContext` + `ThemeProvider` 组件
- Provider 在 mount 时从 SQLite 读取保存的偏好，默认 `'light'`
- `toggleTheme` 切换模式并持久化到 SQLite
- 导出 `useTheme()` hook，内部调用 `useContext`
- 加载期间默认使用 LightColors，不要显示 loading 状态

### 3. `storage/settings.ts` 扩展

新增两个函数：

```ts
export async function getThemeMode(): Promise<'light' | 'dark'> { ... }
export async function saveThemeMode(mode: 'light' | 'dark'): Promise<void> { ... }
```

使用已有的 `settings` 表，key 为 `'theme_mode'`。复用已有的 `getDb()` 函数。

### 4. `app.json`

将 `"userInterfaceStyle": "light"` 改为 `"userInterfaceStyle": "automatic"`。

## Acceptance Criteria

- [ ] `theme/colors.ts` 导出 `ThemeColors` 类型、`LightColors`、`DarkColors`
- [ ] `theme/ThemeContext.tsx` 导出 `ThemeProvider`、`useTheme`
- [ ] `storage/settings.ts` 新增 `getThemeMode`、`saveThemeMode`，不破坏已有函数
- [ ] `app.json` 的 `userInterfaceStyle` 为 `"automatic"`
- [ ] TypeScript 严格模式无报错，不使用 `any`
- [ ] 所有新代码无 lint 错误

## Notes

- 不要安装新依赖，只用 React 内置 API
- ThemeProvider 会在 Task 003 中被包裹到 `_layout.tsx`

## Execution Notes

- Created `theme/colors.ts` with light/dark palettes and `theme/ThemeContext.tsx` with persisted theme toggling.
- Added `getThemeMode` / `saveThemeMode` using the existing `settings` table and changed `app.json` to `userInterfaceStyle: "automatic"`.
- Verified with `npx tsc --noEmit`.
