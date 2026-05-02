# task-002: 图标时钟缩小留白

## Context
APP 图标（社畜打卡）中的时钟元素占满了整个图标空间，视觉上显得拥挤。需要将时钟内容缩小至约 72%，四周留出适当白边，使图标更美观。

当前图标文件：
- `assets/icon.png` — 通用图标（iOS / 启动屏备用）
- `assets/adaptive-icon.png` — Android 自适应图标前景层

## Files to Modify
- `assets/icon.png`
- `assets/adaptive-icon.png`
- `scripts/pad-icon.js`（新建，执行后可删除）

## Do NOT Touch
- `app.json`
- `assets/splash-icon.png`
- `assets/favicon.png`
- 任何 `app/` 目录下的文件

## Requirements

1. 新建 `scripts/pad-icon.js`，使用 `sharp`（若未安装则先 `npm install sharp --save-dev`）处理图标：
   - 读取原图尺寸（通常 1024×1024）
   - 将图像内容缩放至原尺寸的 **72%**（约 737×737）
   - 将缩小后的内容居中放置在原尺寸画布上
   - 背景填充颜色：**采样原图左上角像素色**（sharp 的 `{ r, g, b, alpha }` 格式）；若原图左上角为透明，则用透明背景
   - 分别处理 `assets/icon.png` 和 `assets/adaptive-icon.png`，覆盖原文件

2. 执行脚本：`node scripts/pad-icon.js`

3. 脚本执行成功后删除 `scripts/pad-icon.js`（若 `scripts/` 目录因此变空也一并删除）

## Acceptance Criteria
- [ ] `assets/icon.png` 和 `assets/adaptive-icon.png` 均已更新
- [ ] 图标内容（时钟+对勾）缩小至约 72%，四周有均匀留白
- [ ] 图标背景色与原图一致，无白边或黑边异常
- [ ] `scripts/pad-icon.js` 已删除

## Notes
- sharp 处理 PNG 时默认保留 alpha 通道，无需额外配置
- 若 `adaptive-icon.png` 本身带透明背景，extend 时用 `{ r:0, g:0, b:0, alpha:0 }` 填充
- 缩放比例 72% 是建议值，可在 70%~75% 之间微调，以视觉效果为准

## Execution Notes
- Installed sharp as a dev dependency because it was not present; npm reported Node engine warnings for existing React Native/Metro packages under Node v20.11.1, but installation succeeded.
- Created scripts/pad-icon.js to read each PNG size, sample the top-left pixel as background, resize content to 72% (737x737 for 1024x1024), center it, and overwrite assets/icon.png and assets/adaptive-icon.png.
- First script attempt exposed Windows/sandbox restrictions around overwrite rename and temp-file deletion; adjusted the script to render to an in-memory buffer and write directly to the target file.
- Restored assets/icon.png to its original Git blob before the final run so the image was scaled exactly once, then reran node scripts/pad-icon.js successfully for both icons.
- Verified both updated PNG files remain 1024x1024; assets/icon.png has a detected non-background content box of 737x737 starting at (143,143).
- Removed the temporary script after successful execution.
