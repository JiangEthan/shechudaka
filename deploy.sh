#!/usr/bin/env bash
set -e

echo ""
echo "========================================"
echo "  MyFirstApp 打包部署脚本"
echo "========================================"
echo ""

# 1. 检查是否有未提交的改动
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "⚠️  检测到未提交的改动："
  git status --short
  echo ""
  read -p "请输入 commit 信息（直接回车跳过提交）: " commit_msg
  if [ -n "$commit_msg" ]; then
    git add -A
    git commit -m "$commit_msg"
    echo "✅ 已提交"
  else
    echo "⏭️  跳过提交，继续打包"
  fi
else
  echo "✅ 工作区干净，无需提交"
fi

echo ""
echo "----------------------------------------"
echo "📦 开始 EAS 云端打包..."
echo "----------------------------------------"
echo ""

# 2. 打包并等待结果
eas build -p android --profile preview

echo ""
echo "========================================"
echo "✅ 打包完成！"
echo "请在上方链接下载 APK，安装到手机覆盖旧版本（无需卸载）"
echo "========================================"
