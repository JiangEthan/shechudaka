# 社畜打卡

一款简洁的上下班打卡 + 加班时长记录 App，数据存储在手机本地，无需联网。

## 功能

- 一键上下班打卡（支持手动修改时间）
- 自动计算工作日 / 周末加班时长
- 历史记录查看，缺卡日期可补录
- 月度加班统计
- 深色模式

## 快速开始

### 方式一：直接安装 APK（推荐）

前往 [Releases](../../releases) 页面，下载最新的 `.apk` 文件，传到手机安装即可。

> 首次安装时，手机会提示"未知来源应用"，允许安装即可。

### 方式二：自行构建

需要先安装 [Node.js](https://nodejs.org/)（建议 v18+）。

```bash
# 1. 克隆项目
git clone https://github.com/JiangEthan/shechudaka.git
cd shechudaka

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npx expo start
```

启动后会显示一个二维码。手机上安装 [Expo Go](https://expo.dev/go)，扫码即可预览。

### 构建 APK

如果你想自己打包 APK 安装到手机：

```bash
# 安装 EAS CLI
npm install -g eas-cli

# 登录 Expo 账号（没有就注册一个，免费）
eas login

# 打包（云端构建，无需本地 Android 环境）
eas build -p android --profile preview
```

构建完成后会给出下载链接，下载 APK 安装到手机即可。

## 技术栈

- React Native + Expo
- TypeScript
- expo-sqlite（本地数据库）
- Expo Router（文件路由）

## 许可证

MIT
