# task-003: 导航栏图标动画

## Context
底部导航栏当前使用 Ionicons 静态图标 + 整体缩放弹簧动画（`TabIcon` 组件）。
需要为三个 Tab 各自设计专属的细节动画，让 APP 更灵动：

| Tab | 图标 | 动画设计 |
|-----|------|---------|
| 今日打卡 | 时钟 | 选中时分针持续顺时针旋转（6s/圈），取消选中时停止 |
| 历史记录 | 日历 | 选中时日历顶部"翻页"弹跳（上下轻微 scaleY 循环），取消选中时停止 |
| 加班统计 | 柱状图 | 选中时三根柱子从下到上依次弹出（stagger），取消选中时收回 |

## Files to Modify
- `app/_layout.tsx`

## Do NOT Touch
- `app/index.tsx`
- `app/history.tsx`
- `app/stats.tsx`
- `utils/overtime.ts`
- `storage/records.ts`
- `assets/`

## Requirements

### 依赖
执行 `npx expo install react-native-svg` 安装 SVG 支持。

### 整体结构
删除现有通用 `TabIcon` 组件，替换为三个专用组件：
`ClockTabIcon`、`CalendarTabIcon`、`BarChartTabIcon`。

每个组件接收 `{ focused: boolean }` prop，内部用 `useRef` + `Animated` 管理动画。

保留现有的整体弹簧效果（scale 1→1.25，translateY 0→-4）和绿色背景光晕（`iconBg`），在此基础上叠加各自的细节动画。

---

### ClockTabIcon（今日打卡）
使用 `react-native-svg` 绘制时钟，尺寸 24×24：
- 外圆（Circle）：cx=12 cy=12 r=10，stroke 颜色随 focused 变化
- 时针（Line）：从圆心指向 12 点方向偏右（固定，不动）
- 分针（Line）：从圆心出发，长度约 7，**绑定旋转动画**
- 中心点（Circle）：r=1.5

分针动画：
```
focused=true  → Animated.loop(Animated.timing(minuteRot, { toValue: 360, duration: 6000, easing: Easing.linear, useNativeDriver: true }))
focused=false → 停止 loop，minuteRot 保持当前值（不重置，避免跳变）
```
用 `minuteRot.interpolate({ inputRange:[0,360], outputRange:['0deg','360deg'] })` 作为分针所在 `AnimatedG` 的 `rotation` 属性（以圆心为原点）。

---

### CalendarTabIcon（历史记录）
使用 `react-native-svg` 绘制日历，尺寸 24×24：
- 外框（Rect）：x=2 y=4 w=20 h=17 rx=2，stroke
- 顶部横线（Line）：y=9，分隔标题栏
- 两个挂钩（Line）：x=7 和 x=17，从 y=2 到 y=6
- 内部网格点或小方块（可选，3×2 排列）

翻页动画（作用于整个 SVG 的 scaleY）：
```
focused=true  → Animated.loop(Animated.sequence([
  Animated.timing(flipAnim, { toValue: 0.88, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
  Animated.timing(flipAnim, { toValue: 1,    duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
  Animated.delay(1200),
]))
focused=false → 停止 loop，flipAnim → 1（恢复原状）
```

---

### BarChartTabIcon（加班统计）
使用 `react-native-svg` 绘制柱状图，尺寸 24×24：
- 底部基线（Line）：y=20
- 三根柱子（Rect）：x 分别为 3、9、15，宽 4，高度分别约 10、14、8（设计稿比例）
- 柱子颜色随 focused 变化

柱子动画（三根柱子各自的 scaleY，变换原点在底部）：
```
focused=true  → Animated.stagger(80, bars.map(anim =>
  Animated.spring(anim, { toValue: 1, tension: 180, friction: 7, useNativeDriver: true })
))
focused=false → Animated.parallel(bars.map(anim =>
  Animated.spring(anim, { toValue: 0, tension: 180, friction: 7, useNativeDriver: true })
))
```
每根柱子用 `Animated.View` 包裹，`transform: [{ scaleY: barAnim }, { translateY: ... }]` 实现从底部生长效果。

> 注意：`react-native-svg` 的 `AnimatedRect` 不支持 `useNativeDriver`，柱子动画改用 `Animated.View` 绝对定位模拟柱子，而非 SVG Rect。

---

### 颜色规范
```
focused 颜色：PRIMARY = '#00C48C'
unfocused 颜色：'#9ca3af'
```
所有 stroke/fill 颜色根据 `focused` prop 切换，不做渐变过渡（保持简洁）。

---

### 样式
保持现有 `styles.iconWrap`（44×32）、`styles.iconBg` 不变。
三个新组件均在 `iconWrap` 内渲染，替换原来的 `<Ionicons>`。

## Acceptance Criteria
- [ ] `react-native-svg` 已安装（`package.json` 中出现）
- [ ] 三个 Tab 图标均为自绘 SVG，不再使用 Ionicons
- [ ] 今日打卡：选中时分针持续旋转，切换 Tab 后停止
- [ ] 历史记录：选中时日历有翻页弹跳循环动画，切换后停止并复位
- [ ] 加班统计：选中时三根柱子依次弹出，切换后收回
- [ ] 整体弹簧缩放（scale/translateY）和绿色光晕背景保留
- [ ] TypeScript 无报错，不使用 `any`
- [ ] 在 Android 真机/模拟器上视觉正常

## Notes
- `Animated.loop` 返回的 CompositeAnimation 需要用 `useRef` 保存引用，以便在 `focused=false` 时调用 `.stop()`
- `react-native-svg` 的 `G` 元素支持 `rotation`/`originX`/`originY` 属性，可直接用于分针旋转，但需要用 `Animated.createAnimatedComponent(G)` 包装
- 若 `Animated.createAnimatedComponent` 与 SVG 元素兼容性有问题，改用外层 `Animated.View` + CSS transform 旋转整个分针视图
- 柱子动画必须用 `Animated.View` 而非 SVG Rect，因为 `useNativeDriver: true` 不支持 SVG 属性

## Execution Notes
- Ran npx expo install react-native-svg as required; the command succeeded and added react-native-svg 15.12.1 to dependencies. npm reported existing Node engine warnings under Node v20.11.1.
- Replaced the generic TabIcon and Ionicons usage in app/_layout.tsx with ClockTabIcon, CalendarTabIcon, and BarChartTabIcon, each accepting { focused: boolean } and managing its own Animated refs.
- Preserved the existing overall spring scale/translateY behavior and iconBg glow through a shared hook, while keeping the tab icon components dedicated.
- Implemented ClockTabIcon with react-native-svg Circle/Line/G and a focused-only minute-hand loop at 6000ms per rotation; stopping the loop leaves the current animated value unchanged.
- Implemented CalendarTabIcon with an SVG calendar and focused-only scaleY flip loop; unfocused state stops the loop and animates scaleY back to 1.
- Implemented BarChartTabIcon with an SVG baseline and three Animated.View bars using staggered native-driver spring scaleY on focus and parallel spring collapse on blur.
- Verified app/_layout.tsx has no Ionicons, generic TabIcon, or any usage; ran npx tsc --noEmit successfully.
- Android device/emulator visual verification was not run in this environment.
