# Skill Tracker 前端设计系统（Design System）

> 本文件是项目前端视觉与交互的**唯一规范来源**。后续所有新增页面、组件、动效**必须以此模板为准**，保持风格一致。
> 风格名：**「向日葵治愈系」**——暖白底 + 向日葵金 + 叶绿 + 水彩晕染 + 童趣圆润。

---

## 1. 设计令牌（Design Tokens）

### 1.1 色彩系统

| 角色 | 名称 | 取值 | 用途 |
|------|------|------|------|
| 主色 | 向日葵金 `sun` | `#F4C95D` | 主按钮、强调、勾选、光斑 |
| 主色深 | 花心橙 `sunDark` | `#E89A2D` | hover/active、渐变终点、焦点环 |
| 主色浅 | `sunSoft` | `#FDE9B6` | 浅底、标签背景、Chip 底 |
| 辅助色 | 叶绿 `green` | `#7FB069` | 次按钮、分类标签、副光晕 |
| 辅助色深 | `greenDark` | `#5A8F4A` | hover 态 |
| 背景 | 暖白 `bgWarm` | `#FDF8EC` | 页面主背景 |
| 纸面 | `bgPaper` | `#FFFCF3` | 卡片、下拉面板、插画框 |
| 文字主 | `textDeep` | `#3E2C1C` | 深棕主文字（对比度达标） |
| 文字次 | `textMuted` | `#8A7556` | 次要文字 |
| 边框 | `borderWarm` | `#E8DDC4` | 浅米色描边 |
| 语义-成功 | `#7FB069` | 状态正常、正向数据 |
| 语义-警告 | `#F4A93D` | 每日更新等提示 |
| 语义-错误 | `#E27A6F` | 异常、失败状态 |
| 阴影 | `shadowWarm` | `rgba(232,154,45,0.18)` | 暖色柔和阴影 |

**渐变规范**：标题/强调使用 `linear-gradient(135deg, #c97f1a, #e89a2d 50%, #f4c95d)`；Tab 指示条 `linear-gradient(90deg, #f4c95d, #e89a2d)`。

**背景晕染（已写入 `global.css` 的 `body`）**：右上角向日葵金大光晕 + 左下角叶绿晕染 + 5 个散落小光点，`background-attachment: fixed`。所有页面共享此底。

### 1.2 字体排印（Typography）

- **字体栈**（中文优先）：`"PingFang SC", "Microsoft YaHei", "Helvetica Neue", system-ui, sans-serif`
- **字重**：正文 `500`，标题 `700/800`
- **字号阶梯**（px）：12 / 14 / 16 / 18 / 20 / 24 / 30 / 36
- **行高**：正文 `1.7~1.8`，标题 `1.18~1.4`
- **禁止**：Comic Sans / Marker Felt 等中文渲染差的艺术字体

### 1.3 间距系统

- 基准单位 **4px**
- 阶梯：`4 / 8 / 12 / 16 / 24 / 32 / 48 / 64`
- 卡片内边距常用 `16~24px`，区块间距 `24~32px`

### 1.4 圆角与阴影

- **全局基准圆角**：`16px`（`theme.shape.borderRadius`）
- **药丸按钮 / 标签**：`borderRadius: 999`（全圆角）
- **Hero / 大卡片**：`24~32px`
- **插画内层框**：`24px`；插画外层纸面框：`32px`（与 Hero 外框一致）
- 阴影统一用 `0 4px 20px rgba(232,154,45,0.18)` 系，hover 升级到 `0 8px 30px rgba(232,154,45,0.25)`

---

## 2. 组件规范（Component Library）

### 2.1 按钮（Button）

- 形状：**全圆角药丸** `borderRadius: 999`，padding `0.6rem 1.5rem`
- 主按钮：向日葵金渐变 + 白字（`#FFFCF3`），hover 上浮 `translateY(-2px)` + 阴影增强
- 次按钮（outlined）：暖米边框 `#E8DDC4`，hover 变向日葵金边框 + 浅金底
- 必须带清晰 `startIcon`（语义图标），不用纯文字按钮

### 2.2 卡片（Card）

- 背景 `bgPaper`，`1px solid borderWarm`，圆角 `20px`，暖阴影
- hover：`translateY(-4px)` + 边框转向日葵金 + 阴影增强
- 列表项 `ListItem` / 卡片内置 `:active` 轻微 `scale(0.98)` 按压反馈
- 图片类卡片使用 `objectFit: cover` 填满，禁止 `contain` 出现留白悬浮感

### 2.3 下拉选择（CategorySelect）★ 标准筛选组件

> 新增任何「分类 / 排序 / 筛选」交互，**统一用此组件**，禁止再平铺 Tab（旧 `CategoryTabs` 已弃用）。

- 位置：`client/src/components/Common/CategorySelect.tsx`（泛型 `<T>`）
- 触发器：药丸按钮，左标签 + 右当前值 + 箭头 `ExpandMore`
- 展开：面板 `maxHeight + opacity + translateY` 平滑过渡，箭头旋转 `180°`
- 选项：逐项 **stagger 45ms** 滑入，hover/选中微动效，选中项向日葵金 `Check` 勾选
- 可访问性：支持 `Enter/Space/Esc`、点击外部关闭、`focus-visible` 焦点环、`role=listbox/option`
- 接入示例（AI 资讯）：
  ```tsx
  <CategorySelect<NewsCategory>
    label="分类"
    value={category}
    options={[
      { value: 'all', label: '全部', icon: '🌟' },
      { value: 'news', label: '新闻', icon: '📰' },
      { value: 'paper', label: '论文', icon: '📄' },
    ]}
    onChange={handleCategoryChange}
  />
  ```

### 2.4 标签页 / Banner / 标签

- 页头 `PageBanner`：使用 `bg-1~5.jpg` 水彩背景 + emoji + 标题 + 副标题
- Chip 标签：圆角药丸，分类色如下——论文=花心橙、项目=叶绿、新闻=向日葵金、来源 HN=叶绿/arXiv=红棕/机器之心=橙

### 2.5 统计数字（CountUp）

- 首页统计卡用 `CountUp` 组件：进入视口从 0 缓动到目标值（`easeOutCubic`，约 1.2s）

---

## 3. 动效规范（Motion）

> 所有动效必须**尊重系统 `prefers-reduced-motion`**：开启时直接显示终态、无位移与循环动画。

### 3.1 全局鼠标互动（已落地）

| 效果 | 组件 | 说明 |
|------|------|------|
| 点击水彩光斑 | `RippleBurst` | 在 `App` 挂载；点击坐标炸开暖色波纹 + 散落小点；`pointer-events:none` 不挡交互 |
| 鼠标光晕背景 | `MouseAura` | 在 `.layout-root` 注入；三层暖色光晕（金/绿/橙）`rAF` 缓动跟随，带视差；离开淡出 |
| 滚动入场 | `Reveal` | `IntersectionObserver` 触发淡入+上移（`translateY(24px)→0`） |
| 数字滚动 | `CountUp` | 统计卡 0→目标值缓动 |

### 3.2 动效参数约定

- 缓动曲线统一：`cubic-bezier(0.22, 1, 0.36, 1)`
- 入场时长：`0.6s`；微交互：`0.2~0.3s`；下拉展开：`0.32s`
- 浮动动画（插画）：`float 6s ease-in-out infinite`，幅度 `translateY(-10px)`
- 旋转（刷新按钮）：`spin 1s linear infinite`

---

## 4. 布局与响应式（Layout）

- 容器：MUI `Container maxWidth="lg"`（居中，最大约 1200px）
- 断点：移动 `<640` / 平板 `640~1023` / 桌面 `1024~1279` / 大屏 `1280+`
- 首页 Hero：**左文案 + 右插画** 双栏；移动端上下堆叠（插画在上）
- 所有页面置于 `Layout` 壳（Navbar + Outlet + Footer），根容器含 `mouse-aura-layer`（`zIndex:0`），内容区与 Footer 为 `zIndex:1`
- 图片资源统一放 `client/public/images/`，插画类先裁水印再导出（参考 `hero-sunflower-wide.jpg` 4:3 裁切流程）

---

## 5. 可访问性（Accessibility）

- **对比度**：正文 `#3E2C1C` on `#FDF8EC` 远超 WCAG AA 4.5:1
- **键盘**：所有交互元素可聚焦、有 `focus-visible` 焦点环（向日葵金 2px）
- **动效**：统一 `prefers-reduced-motion` 降级
- **触达目标**：按钮/可点项最小高度 ≥ 44px
- **语义**：列表用 `role=listbox/option`，图标按钮带 `aria-*`

---

## 6. 开发对接清单（Dev Handoff）

新增页面时逐项核对：

- [ ] 使用 `Layout` 壳，不自定义全屏背景（共享 `.layout-root` 光晕）
- [ ] 颜色全部取自第 1.1 节令牌，不硬编码新色
- [ ] 筛选交互用 `CategorySelect`，不用 Tab 平铺
- [ ] 卡片 / 按钮 / 圆角符合 1.4 节
- [ ] 入场动画用 `Reveal`，数字用 `CountUp`
- [ ] 所有动效在 `prefers-reduced-motion` 下安全降级
- [ ] 图片走 `public/images/`，必要时先裁水印
- [ ] 构建零 TS 错误、产物输出至 `server/public/`

---

*风格定稿：2026-07-16 · 向日葵治愈系 v1.0*
*适用：skill_tracker 全部前端页面与组件*
