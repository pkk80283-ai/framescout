# 中文网站字体策略

不下载、不复制任何字体文件，只使用 CSS 字体栈和系统自带字体。

---

## 一、中文正文 Sans 字体栈

适合正文、段落、列表、表单、按钮等大面积文字。

```css
body {
  font-family:
    "PingFang SC",
    "Hiragino Sans GB",
    "Microsoft YaHei",
    "Noto Sans SC",
    system-ui,
    -apple-system,
    sans-serif;
}
```

| 字体 | 平台 | 说明 |
|------|------|------|
| PingFang SC | macOS / iOS | 苹果中文默认字体，阅读体验最佳 |
| Hiragino Sans GB | macOS（旧版） | 冬青黑体，字形优雅 |
| Microsoft YaHei | Windows | 微软雅黑，Windows 中文默认 |
| Noto Sans SC | Android / Linux | Google 思源黑体 |
| system-ui | 通用降级 | 各平台系统默认 UI 字体 |
| sans-serif | 终极降级 | 任意无衬线字体 |

---

## 二、中文标题 Display 字体栈

适合大标题、Hero 区域、Banner 文字。

```css
h1, h2, h3, .display-text {
  font-family:
    "PingFang SC",
    "Hiragino Sans GB",
    "Microsoft YaHei",
    "Noto Sans SC",
    system-ui,
    sans-serif;
  font-weight: 600;
  letter-spacing: 0.05em;
}
```

> 中文标题通常不用单独字体，而是通过字重（font-weight）和字间距（letter-spacing）拉开层次。

---

## 三、中文文艺 / 优雅 Serif 字体栈

适合诗歌、引言、品牌文案、艺术类项目。

```css
.serif-text, blockquote, .elegant-text {
  font-family:
    "Noto Serif SC",
    "Source Han Serif SC",
    "Songti SC",
    "SimSun",
    "STSong",
    "KaiTi",
    "STKaiti",
    Georgia,
    "Times New Roman",
    serif;
}
```

| 字体 | 平台 | 说明 |
|------|------|------|
| Noto Serif SC | 全平台（需安装） | Google 思源宋体，最优雅的中文衬线字体 |
| Source Han Serif SC | 全平台（需安装） | Adobe 思源宋体，与 Noto 同源 |
| Songti SC | macOS / iOS | 宋体-简，苹果系统自带 |
| SimSun | Windows | 宋体，Windows 经典 |
| KaiTi | Windows | 楷体，手写风格 |
| STKaiti | macOS | 华文楷体 |

---

## 四、字号与行高建议

```css
:root {
  /* 正文基准 */
  --text-base: 16px;
  --leading-base: 1.75;

  /* 标题层级 */
  --text-h1: 2rem;      /* 32px */
  --text-h2: 1.5rem;    /* 24px */
  --text-h3: 1.25rem;   /* 20px */
  --text-h4: 1.125rem;  /* 18px */

  /* 辅助文字 */
  --text-sm: 0.875rem;  /* 14px */
  --text-xs: 0.75rem;   /* 12px */
}
```

```css
h1 { font-size: 2rem;     line-height: 1.4; font-weight: 700; }
h2 { font-size: 1.5rem;   line-height: 1.4; font-weight: 600; }
h3 { font-size: 1.25rem;  line-height: 1.5; font-weight: 600; }
h4 { font-size: 1.125rem; line-height: 1.5; font-weight: 600; }
p  { font-size: 1rem;     line-height: 1.75; }
small, .text-sm { font-size: 0.875rem; line-height: 1.6; }
.text-xs { font-size: 0.75rem; line-height: 1.5; }
```

### 关键规则

1. **中文正文行高 ≥ 1.6**：中文笔画复杂，需要更大的行间距
2. **段落之间留空**：用 `margin-bottom: 1em` 或 `space-y-4`，不要用首行缩进
3. **每行不超过 40 个汉字**：对应 `max-width: 680px` 左右
4. **标题和正文拉开层次**：用字重和大小，不要只用颜色区分
5. **数字和英文用 Tabular Nums**：`font-variant-numeric: tabular-nums` 让数字等宽

---

## 五、Tailwind 配置建议

```css
/* 在 index.css 中扩展 */
@import "tailwindcss";

@layer base {
  body {
    font-family:
      "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
      "Noto Sans SC", system-ui, -apple-system, sans-serif;
    font-size: 16px;
    line-height: 1.75;
    color: #1a1a1a;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1 { @apply text-3xl font-bold leading-tight; }
  h2 { @apply text-2xl font-semibold leading-tight; }
  h3 { @apply text-xl font-semibold leading-snug; }
}

@layer utilities {
  .text-serif {
    font-family:
      "Noto Serif SC", "Source Han Serif SC",
      "Songti SC", "SimSun", Georgia, serif;
  }
}
```

---

## 六、中英文混排

中英文混排时注意：

```css
.mixed-text {
  /* 英文单词两端加空格——在内容层面处理，不靠 CSS */
  /* 但如果用 markdown，通常渲染器会自动处理 */
}
```

- 中文和英文之间加一个半角空格
- 中文和数字之间加一个半角空格
- 使用全角中文标点（，。！？）、、""''【】《》
- 英文引号在英文内容中使用，中文引号在中文内容中使用
