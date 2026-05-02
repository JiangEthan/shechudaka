# MyFirstApp — 打卡记录 Android 应用

## 项目概述
个人使用的上下班打卡记录 App，手机本地运行，无需联网。
技术栈：React Native + Expo（TypeScript）

## 开发环境前置条件
- Node.js >= 18
- npm 或 yarn
- Expo CLI：`npm install -g expo-cli`
- 手机安装 Expo Go（用于开发预览）
- 打包 APK 使用 Expo EAS Build（云端构建，本机无需 Android Studio）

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
└── CLAUDE.md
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

## 开发命令
```bash
npx expo start          # 启动开发服务器（手机扫码预览）
npx expo start --tunnel # 跨网段时使用
```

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

示例：
```
🐛 修复时区不对，导致第二天8点前打卡错误更新到前一天
✨ 历史记录支持按周分组展开收起
💄 UI 全面升级，参考众安银行风格
```

- 时间计算统一用分钟整数，避免浮点误差
- 打卡时间允许手动修改（可能忘记打卡）
- 加班工时向下取整到0.5小时（按公司填报习惯）
