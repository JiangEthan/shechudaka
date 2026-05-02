# MyFirstApp — 打卡记录 Android 应用

React Native + Expo (TypeScript)，手机本地运行，无需联网。

## 目录结构
- `app/` — 页面（index.tsx 打卡、history.tsx 历史、stats.tsx 统计）
- `utils/overtime.ts` — 加班计算（核心）
- `storage/records.ts` — SQLite 本地存储
- `tasks/pending|in-progress|done/` — AI 协作任务文件

## 核心业务规则

打卡窗口：上班 08:00~10:00，下班 19:00 后，午休 12:00~13:00（不计工时）

**工作日加班**
```
standard_end = clamp(checkin + 11h, 19:00, 20:00)
overtime = max(0, checkout - standard_end)
```

**周末加班**
```
overtime = (checkout - checkin) - (跨12:00~13:00 ? 1h : 0h)
```

| 日期 | 上班 | 下班 | 加班 |
|------|------|------|------|
| 周一 | 08:00 | 21:00 | 2h |
| 周二 | 10:00 | 21:00 | 1h |
| 周三 | 10:00 | 22:00 | 2h |
| 周四 | 08:00 | 20:00 | 1h |
| 周五 | 09:00 | 20:00 | 0h |
| 周六 | 09:00 | 20:00 | 10h |
| 周日 | 14:00 | 20:00 | 6h |

## 编码规范
- 时间用分钟整数，避免浮点误差；加班工时向下取整到 0.5h
- TypeScript 严格模式，不用 `any`；数据本地 SQLite，不联网

## Git 提交
格式：`<emoji> <中文描述>`
🐛 bug · ✨ 新功能 · 💄 UI · ♻️ 重构 · 🔧 配置 · 📦 依赖 · 🚀 性能 · 📝 文档

## AI 协作（Claude 规划 + Codex 执行）

任务文件：`tasks/pending/task-<序号>-<描述>.md`，须包含以下章节：
`Context` / `Files to Modify` / `Do NOT Touch` / `Requirements` / `Acceptance Criteria` / `Notes`

**Claude 职责**：将需求转化为自包含任务文件写入 `tasks/pending/`；验收时读 `tasks/done/` 的 Execution Notes。

**验收后自动提交**：用户说"确认"/"没问题"/"OK"后，Claude 自动：
1. `git add` 仅暂存 Files to Modify 中的文件 + `tasks/done/<task>.md`
2. 提交格式 `<emoji> <任务标题>`，不 push
