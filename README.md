# 空气架子鼓 Air Drums

用空中手势敲架子鼓：智能戒指选鼓面，智能手杖击打。Capacitor 打包为手机 App，并适配手表小屏。

## 功能

- **鼓组**：摇滚 / 爵士 / 电子 / 拉丁（音色不同）
- **Web Audio 合成**：Kick · Snare · Hi-Hat · Tom · Crash · Ride
- **可穿戴输入**
  - 戒指：左右切换鼓面 · 上下切换鼓组 · 甩动静音
  - 手杖：挥动击打当前鼓面 · 敲击打底鼓
- **触控兜底**：点按鼓面 · 主击打按钮
- **手表适配**：`max-width: 280px` 或 `max-height: 300px` 紧凑布局

## 项目结构

```
air-drums/
├── protocol/air-drums.json   # 手势与鼓组协议
└── mobile/
    ├── index.html
    ├── capacitor.config.json
    ├── package.json
    ├── scripts/build-web.js
    ├── src/
    │   ├── app.js              # UI 与手势路由
    │   ├── audio-engine.js     # Web Audio 鼓合成
    │   ├── kits.js             # 鼓组与鼓面定义
    │   └── wearable-input.js   # 戒指 / 手杖
    └── test/
```

## 快速开始

```bash
cd mobile
npm install
npm run build          # → www/
npm test
```

浏览器预览：

```bash
npx serve www
```

## 打包 Android / iOS

```bash
cd mobile
npm install
npx cap add android    # 或 ios
npm run mobile:android
# 或 npm run mobile:ios
```

日常：改 `src/` 或 `index.html` → `npm run build` → `npx cap sync android` → 真机运行。

## 手势对照

| 设备 | 动作 | 效果 |
|------|------|------|
| 戒指 | 左右倾 > 5° | 上一/下一鼓面 |
| 戒指 | 上下倾 > 5° | 上一/下一鼓组 |
| 戒指 | 甩动 > 20° | 切换静音 |
| 手杖 | 挥动 > 3 | 击打当前鼓面 |
| 手杖 | 加速度尖峰 > 8 | 打底鼓 |

桌面调试：`←` `→` 切鼓面，`↑` `↓` 切鼓组，空格击打，`K` 底鼓，`M` 静音。
