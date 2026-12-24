export type TemplateId = 'classic' | 'minimal' | 'bold' | 'floating' | 'magazine' | 'mockup' | 'gradient';

export interface Highlight {
  id: string;
  text: string;
  color: string;
  style: 'underline' | 'text';
}

export type DeviceType = 'none' | 'browser' | 'device';

export type Orientation = 'portrait' | 'landscape';
export type ExportSize = '3:4' | '3:2' | '1:1' | '4:3' | '9:16' | '16:9' | 'custom';

export interface EditorState {
  title: string;
  highlights: Highlight[];
  seriesNumber: string;
  imageUrl: string | null;
  imageAspectRatio: string; // e.g. "4:5"
  showDeviceFrame: boolean;
  deviceType: DeviceType;
  templateId: TemplateId;
  fontFamily: string;
  accentColor: string; // Global accent
  gradientStartColor: string; // Gradient start color
  gradientEndColor: string; // Gradient end color
  orientation: Orientation;
  exportSize: ExportSize;
}

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  description: string;
  previewColor: string;
}

export interface FontOption {
  id: string;
  name: string;
  className: string;
}

// ==================== Plog 排版工具扩展类型 ====================

export type AppMode = 'cover' | 'plog';

export type PlogScenario = 'product' | 'daily' | 'social';

export type PlogTemplateId =
  // Product Showcase
  | 'product-tutorial'
  | 'product-features'
  | 'product-comparison'
  // Daily Log
  | 'daily-polaroid'
  | 'daily-vlog'
  | 'daily-journal'
  // Social Media
  | 'social-collage'
  | 'social-quote'
  | 'social-card';

export interface PlogImage {
  id: string;
  url: string;
  title?: string;
  caption?: string;
  aspectRatio?: number;
}

export type PlogElementType =
  // 画布底层
  | 'background'     // 背景层（整画布铺满，属性为背景色/渐变/模糊图）
  // 文字类（统一为文本框，渲染 Markdown 富文本；'longtext' 仅用于读档兼容旧快照）
  | 'text'
  | 'longtext'       // [已弃用] 旧快照兼容；新建元素统一用 'text'
  // 图片/素材类
  | 'image'          // 主图片/任意图片元素，可拖拽
  | 'asset'          // 图形素材（位图/矢量，来源可为 SVG/PNG 贴纸）
  // 装饰类（保留）
  | 'badge' | 'sticker' | 'annotation' | 'tag'
  // 控件类（不可分割复合控件，拖拽时作为一个整体移动，具备独立字段组）
  | 'timestamp'
  | 'headline'
  | 'memo'
  | 'stack'
  | 'device'
  | 'collage'
  | 'artcard';

export type CollageLayoutId =
  | '2x2'
  | '3x3'
  | '1x2'
  | '2x1'
  | '1x3'
  | '3x1'
  | '2x3'
  | '3x2'
  | '1+2'
  | '2+1'
  | 'custom';

export type ArtCardStyleId =
  | 'magazine'
  | 'poster'
  | 'social'
  | 'poetry'
  | 'editorial'
  | 'classic';

export type DeviceModel =
  | 'iphone-pro'
  | 'ipad-pro'
  | 'macbook-pro'
  | 'studio-display'
  | 'mac-window';

export type DeviceFinish =
  | 'space-black'
  | 'natural-titanium'
  | 'white-silver'
  | 'desert-gold';

export type DeviceStatusBarMode = 'off' | 'overlay' | 'solid';

export type AnnotationTailDirection =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'none'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right';

export type AnnotationTailAlign = 'start' | 'center' | 'end';

export interface PlogElement {
  id: string;
  type: PlogElementType;
  content: string;
  x: number; // percentage offset 0-100 or px
  y: number; // percentage offset 0-100 or px
  scale?: number;
  rotation?: number; // in degrees
  zIndex: number;
  color?: string;
  bgColor?: string;
  borderColor?: string;
  fontFamily?: string;
  fontSize?: number;
  badgeNumber?: string;

  // ---- 通用尺寸（百分比 0-100，相对容器；undefined = 按内容自适应） ----
  widthPct?: number;
  heightPct?: number;

  // ---- 图片 / asset / background（模糊图）共用 ----
  imageUrl?: string;                 // image/asset 的源 URL（优先级高于 content）
  borderRadius?: number;             // 圆角 px（图片/卡片等）
  shadowLevel?: 0 | 1 | 2 | 3 | 4;   // 预设阴影等级（0=无，越大越重）
  objectFit?: 'cover' | 'contain' | 'fill' | 'none';
  fgColor?: string;                  // 前景色：仅 SVG 图源生效；未设置/transparent = 保持原色
  svgColorMode?: 'tonal' | 'flat';   // SVG 染色模式：'tonal' 保持层次与明度梯度（默认），'flat' 单色剪影
  svgInvert?: boolean;               // 暗底适配：将黑线白底反转为浅线深底（留空根据画布明暗自动判定）
  svgShadingDepth?: number;          // 阴影与截面浓度倍率（默认 1.15，范围 0.5-2.0）
  borderWidth?: number;              // 边框 px（配合 borderColor）
  aspectRatio?: number;              // 原图自然宽高比（naturalWidth / naturalHeight）。有值时：宽高锁定比例，height=width/ratio

  // ---- 渐变（background 元素专用 / 卡片容器备用） ----
  gradientStart?: string;            // 渐变起始色（#RRGGBB）
  gradientEnd?: string;              // 渐变结束色（#RRGGBB）

  // ---- 文字 / longtext 共用 ----
  fontWeight?: 100 | 300 | 400 | 500 | 700 | 800 | 900;
  letterSpacing?: number;            // em，0 = 默认
  lineHeight?: number;               // 行高倍数，如 1.4
  textAlign?: 'left' | 'center' | 'right';

  // ---- longtext 专属 ----
  markdownEnabled?: boolean;         // 默认 true

  // ---- background 专属 ----
  bgVariant?: 'color' | 'gradient' | 'blur'; // 背景风格（纯色 / 环境渐变 / 图片高斯模糊）

  // ---- 噪点遮罩 / 材质颗粒 (background 专属、整图全屏遮罩或单元素遮罩) ----
  textureUrl?: string;                       // 噪点/材质纹理 PNG URL（如 '/redcanvas/textures/retina-dust.png'），空为无
  textureOpacity?: number;                   // 纹理不透明度（0-1，默认 0.6）
  textureBlendMode?: 'normal' | 'overlay' | 'soft-light' | 'multiply' | 'screen'; // 混合模式，默认 'normal'
  textureTarget?: 'all' | 'bg';              // 仅 background 元素生效：'all' 作用于整画布全部图层（默认），'bg' 仅作用于背景底色层
  textureSize?: number;                      // 噪点/材质尺寸大小 px（例如 60-1000，默认 320）

  // ---- asset 专属 ----
  assetKind?: 'bitmap' | 'vector';

  // ---- annotation 专属 ----
  /** 气泡箭头三角形朝向（支持上下左右 4 个正方向 + 四角 45° 斜向 + 无箭头），默认 'bottom-left' */
  tailDirection?: AnnotationTailDirection;
  /** 正方向（top/bottom/left/right）时箭头在边上的落点位置：靠前 / 居中 / 靠后，默认 'center' */
  tailAlign?: AnnotationTailAlign;

  // ---- 控件专属字段组 (Widget Field Group) ----
  // 1. 时间戳控件专属
  timestampStyle?: 'magazine' | 'checkin' | 'polaroid' | 'minimal' | 'stamp';
  showWeekday?: boolean;
  showYear?: boolean;
  subText?: string;          // 辅助标语/编号/胶片签 (如 "REC · DAILY", "PHOTO LOG")
  accentColor?: string;      // 控件内重点强调色/徽章高亮色

  // 2. 主副标题控件专属
  subtitle?: string;         // 副标题文案
  showLine?: boolean;        // 是否显示装饰线条
  titleColor?: string;       // 主标题文字颜色
  subtitleColor?: string;    // 副标题文字颜色

  // 3. 备忘便签控件专属
  badgeText?: string;        // 便签顶部徽章内容 (如 "NOTE", "01 步骤")
  badgeBg?: string;          // 徽章背景色

  // 4. 层叠相卡控件专属 (Card Stack)
  stackImages?: string[];
  stackStyle?: 'fan' | 'cascade' | 'polaroid' | 'minimal';
  stackRotation?: number;      // 散射旋转幅度 (度数)
  stackOffset?: number;        // 错开间距 (px)
  stackCardRadius?: number;    // 卡片圆角 (px)
  stackCardAspect?: '3:4' | '1:1' | '4:3' | '9:16'; // 单卡比例
  stackCardWidth?: number;     // 单卡基准宽度 (px)
  showCountBadge?: boolean;    // 是否显示张数角标

  // 5. 逼真设备样机控件专属 (Device Frame)
  deviceModel?: DeviceModel;
  deviceFinish?: DeviceFinish;
  deviceOrientation?: 'portrait' | 'landscape';
  deviceShowNotch?: boolean;           // 灵动岛 / MacBook 刘海 / 窗口地址栏
  deviceSafeArea?: boolean;            // 开启刘海/状态栏避让安全区（默认 true，防止刘海遮挡截图顶部内容）
  deviceShowStatusBar?: boolean;       // 是否显示系统状态栏文字与信号电池图标
  deviceStatusBarMode?: DeviceStatusBarMode; // [旧字段兼容] 'off' | 'overlay' | 'solid'
  deviceStatusTheme?: 'auto' | 'dark' | 'light'; // 状态栏图标文字深浅 ('auto' 根据背景色自动对比)
  deviceScreenBgMode?: 'auto' | 'custom'; // 安全区及屏幕衬底色模式：'auto' 自动取图片最相近背景色 / 'custom' 自定义
  deviceShowHomeBar?: boolean;         // 底部 Home Indicator 横条
  deviceShowGlare?: boolean;           // 屏幕玻璃柔光反射层
  deviceWindowUrl?: string;            // macOS 窗口地址栏/标题文案
  deviceWindowAspect?: '16:10' | '16:9' | '4:3' | '3:4' | '1:1';
  deviceScreenBg?: string;             // 自定义屏幕衬底色
  deviceTimeText?: string;             // 状态栏时间文案（默认 9:41）
  // 屏幕壁纸层（当截图比例与样机不一致采用 contain 时作为底层背景）
  deviceWallpaperMode?: 'theme' | 'custom'; // 'theme' 跟随图文主题色渐变（默认），'custom' 单独配置
  deviceWallpaperVariant?: 'color' | 'gradient' | 'blur'; // 复用背景风格类型
  deviceWallpaperColor?: string;
  deviceWallpaperGradientStart?: string;
  deviceWallpaperGradientEnd?: string;
  deviceWallpaperImageUrl?: string;    // 模糊壁纸图源，留空时自动使用当前样机截图

  // 6. 灵活拼图控件专属 (Collage)
  collageImages?: string[];
  collageLayout?: CollageLayoutId;
  collageCols?: number;                // 自定义列数 (1-5)
  collageRows?: number;                // 自定义行数 (1-5)
  collageGap?: number;                 // 格子间距 px (0-40)
  collagePadding?: number;             // 拼图外内边距 px (0-48)
  collageCellRadius?: number;          // 单格圆角 px (0-32)
  collageAspect?: '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

  // 7. 艺术收藏卡片控件专属 (Art Card)
  artCardStyle?: ArtCardStyleId;
  artCardAspect?: 'auto' | '3:4' | '4:5' | '1:1' | '9:16' | '4:3' | '3:2'; // 卡片整体宽高比例
  artCardTextScale?: number;           // 卡片内文字缩放倍率 (0.7-1.8，默认 1)
  artCardPadding?: number;             // 卡片内边距 px (8-32)
  artCardImageRadius?: number;         // 内嵌图片圆角 px (0-32)
  artCardImageAspect?: '4:5' | '1:1' | '3:4' | '4:3';
  artCardTitle?: string;
  artCardBody?: string;
  artCardMeta?: string;                // 辅助信息（如点赞数、日期、落款）
  artCardTags?: string[];              // 标签数组（用于海报胶囊/杂志中栏）
  artCardFooterLeft?: string;
  artCardFooterCenter?: string;
  artCardFooterRight?: string;
  artCardShowGrain?: boolean;          // 复古纸张微颗粒质感
}

/** 预设阴影等级 → CSS box-shadow（与"默认好看"对齐） */
export const SHADOW_PRESETS: Record<number, string> = {
  0: 'none',
  1: '0 2px 6px -2px rgba(0,0,0,0.10), 0 1px 3px -1px rgba(0,0,0,0.06)',
  2: '0 8px 20px -8px rgba(0,0,0,0.18), 0 3px 8px -4px rgba(0,0,0,0.08)',
  3: '0 24px 60px -20px rgba(0,0,0,0.28), 0 10px 24px -10px rgba(0,0,0,0.12)',
  4: '0 40px 90px -30px rgba(0,0,0,0.38), 0 18px 40px -14px rgba(0,0,0,0.18)',
};

export interface ExtractedColors {
  dominant: string;
  secondary: string;
  accent: string;

  // 三级文字颜色，对比度逐级递减（均基于 WCAG 校验）
  textPrimary: string;   // 主标题，AA 级 ≥ 4.5:1
  textSecondary: string; // 副标题/正文，AA 级 ≥ 3:1（大文字）
  textMuted: string;     // 装饰小字/品牌标识，对比度 ≥ 1.5:1

  // 语义化色值 —— 由 dominant 派生，用于不同元素角色（避免 accent 滥用）
  primary: string;        // 主色实心填充（标签/贴纸背景）— dominant 派生，适合小面积实心
  emphasis: string;       // 长文字加粗关键词色 — dominant 派生，保证在背景上可读
  primaryMuted: string;   // 主色弱化（引用边框/分隔线/弱装饰）— primary 与背景混合

  // 徽章专用：永远深色背景 + 永远浅色文字（保
  // 证浅画布上也有强对比胶囊）
  badgeBg: string;
  badgeText: string;

  // 卡片与边框色（基于背景的和谐色差）
  cardBg: string;
  cardBorder: string;

  gradientStart: string;
  gradientEnd: string;
  isDark: boolean;

  // 向后兼容旧字段
  text: string;
}

export interface PlogState {
  mode: AppMode;
  plogScenario: PlogScenario;
  plogTemplateId: PlogTemplateId;
  aspectRatio: ExportSize;
  customWidth: number;
  customHeight: number;

  // Background
  bgType: 'color' | 'gradient' | 'blur';
  bgColor: string;
  gradientStart: string;
  gradientEnd: string;
  bgTexture?: string;
  textureOpacity?: number;
  textureBlendMode?: 'overlay' | 'soft-light' | 'multiply' | 'screen' | 'normal';
  textureTarget?: 'all' | 'bg';
  textureSize?: number;
  autoColorEnabled: boolean;

  // Images
  images: PlogImage[];

  // Elements
  elements: PlogElement[];
  selectedElementId: string | null;

  // Global typography
  fontFamily: string;
  titleText: string;
  subtitleText: string;

  // Cover editor state integration
  coverState: EditorState;
}

export interface TexturePreset {
  id: string;
  name: string;
  category: 'grain' | 'noise' | 'paper' | 'fabric';
  url: string;
  description: string;
  defaultOpacity: number;
  defaultBlendMode?: 'overlay' | 'soft-light' | 'multiply' | 'screen' | 'normal';
}

