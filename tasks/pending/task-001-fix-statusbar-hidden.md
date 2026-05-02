## Context

`app.json` 中 `android.edgeToEdgeEnabled: true` 开启了沉浸式全屏，APP 内容绘制到系统状态栏区域后面。但 `_layout.tsx` 未配置状态栏图标颜色，导致状态栏图标（时间、电量）在浅色背景上不可见。

## Files to Modify

- `app/_layout.tsx`

## Do NOT Touch

- `app.json`（不改 edgeToEdgeEnabled，保留沉浸式效果）
- `app/index.tsx`
- `app/history.tsx`
- `app/stats.tsx`
- `utils/overtime.ts`
- `storage/records.ts`

## Requirements

1. 在 `app/_layout.tsx` 中从 `expo-status-bar` 导入 `StatusBar`
2. 在 `<Tabs>` 组件外层（或内层）渲染 `<StatusBar style="dark" />`，使状态栏图标显示为深色（适配 APP 的浅色背景 `#f4faf8` / `#fff`）
3. 不引入新依赖（`expo-status-bar` 已随 Expo 预装）

## Acceptance Criteria

- 进入 APP 后，手机顶部状态栏的时间、电量、信号图标正常可见（深色）
- 底部 Tab 栏、页面布局无变化
- TypeScript 编译无报错

## Notes

- `expo-status-bar` 的 `StatusBar` 组件会自动处理 Android/iOS 差异
- `style="dark"` = 深色图标，适合浅色背景；`style="light"` = 浅色图标，适合深色背景
- 当前 APP 背景色为 `#f4faf8`（浅绿白），header 为 `#fff`，应使用 `style="dark"`
