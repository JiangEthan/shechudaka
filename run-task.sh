#!/bin/bash
# 列出待执行任务，调用 Codex 执行指定任务
# 用法：./run-task.sh [task文件名]
#       ./run-task.sh          （不带参数则列出所有待执行任务）

PENDING_DIR="tasks/pending"

if [ -z "$1" ]; then
  echo "=== 待执行任务 ==="
  ls "$PENDING_DIR"/*.md 2>/dev/null | xargs -I{} basename {} || echo "（无待执行任务）"
  exit 0
fi

TASK_FILE="$PENDING_DIR/$1"

if [ ! -f "$TASK_FILE" ]; then
  echo "错误：找不到任务文件 $TASK_FILE"
  exit 1
fi

echo "执行任务：$1"
codex "请阅读并执行 $TASK_FILE 中描述的任务。严格按照文件中 'Files to Modify' 的范围操作，完成后将任务文件从 $TASK_FILE 移动到 tasks/done/$1，并在文件末尾追加 '## Execution Notes' 记录你做了什么决策。"
