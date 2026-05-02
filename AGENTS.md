# MyFirstApp — 打卡记录 Android 应用

## 项目概述
个人使用的上下班打卡记录 App，手机本地运行，无需联网。
技术栈：React Native + Expo（TypeScript）

## 目录结构
```
MyFirstApp/
├── app/                  # 页面（Expo Router 文件路由）
│   ├── index.tsx         # 首页：今日打卡
│   ├── history.tsx       # 历史记录
│   └── stats.tsx         # 加班统计
├── components/           # 可复用组件
├── utils/
│   └── overtime.ts       # 加班计算逻辑（核心）
├── storage/
│   └── records.ts        # 本地数据读写（SQLite）
├── tasks/                # AI 协作任务文件
│   ├── pending/
│   ├── in-progress/
│   └── done/
└── AGENTS.md
```

## 核心业务规则

### 打卡规则
- 上班打卡窗口：08:00 ~ 10:00
- 下班打卡：19:00 之后
- 午休：12:00 ~ 13:00（1小时，不计入工时）

### 加班计算公式

**工作日（周一至周五）**
```
standard_end = clamp(checkin_time + 11h, 19:00, 20:00)
overtime_hours = max(0, checkout_time - standard_end)
```
说明：11h = 10h工作 + 1h午休。晚于9点上班则 standard_end 推迟到20:00。

**周末（周六、周日）**
```
lunch_deduction = 工作时段跨越 12:00~13:00 ? 1h : 0h
overtime_hours = (checkout_time - checkin_time) - lunch_deduction
```
周末全天计入加班，无"标准工时"扣除。

### 验证示例
| 日期 | 上班 | 下班 | 加班 |
|------|------|------|------|
| 周一 | 08:00 | 21:00 | 2h |
| 周二 | 10:00 | 21:00 | 1h |
| 周三 | 10:00 | 22:00 | 2h |
| 周四 | 08:00 | 20:00 | 1h |
| 周五 | 09:00 | 20:00 | 0h |
| 周六 | 09:00 | 20:00 | 10h |
| 周日 | 14:00 | 20:00 | 6h |

## 数据存储
- 使用 `expo-sqlite` 本地数据库
- 每条记录：日期、上班时间、下班时间、计算所得加班时长
- 不联网，不上传任何数据

## 编码规范
- 时间计算统一用分钟整数，避免浮点误差
- 打卡时间允许手动修改（可能忘记打卡）
- 加班工时向下取整到0.5小时（按公司填报习惯）
- TypeScript 严格模式，不使用 `any`

## Git 提交规范

使用 [gitmoji](https://gitmoji.dev/) 作为提交前缀，格式：`<emoji> <中文描述>`

常用 emoji：
- 🐛 修复 bug
- ✨ 新功能
- 💄 UI / 样式改动
- ♻️ 重构代码
- 🔧 配置文件修改
- 📦 依赖变更
- 🚀 性能优化
- 📝 文档更新

## Codex 执行规范

### 任务读取流程
1. 从 `tasks/pending/` 读取任务文件
2. 将任务文件移至 `tasks/in-progress/`
3. 按任务文件中的 "Files to Modify" 范围实现
4. 完成后将任务文件移至 `tasks/done/`

### 执行约束
- **严格按照任务文件的 "Files to Modify" 范围操作**
- 不修改 "Do NOT Touch" 中列出的文件
- 不重构任务范围外的代码
- 不添加任务未要求的功能或抽象
- 不添加不必要的注释（只在 WHY 非显而易见时才加）

### 验证要求
- 修改后确认 TypeScript 编译无报错
- 对照任务文件的 "Acceptance Criteria" 逐条验证
- 如有测试文件，确保测试通过

### 遇到歧义时
- 优先参考本文件中的业务规则和验证示例
- 不要自行扩大任务范围
- 在任务文件末尾追加 `## Execution Notes` 记录决策和疑问，供 Claude 验收时参考
