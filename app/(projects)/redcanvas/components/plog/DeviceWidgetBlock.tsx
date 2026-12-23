'use client';

import React, { useEffect, useId, useState } from 'react';
import {
  DeviceFinish,
  DeviceModel,
  PlogElement as PlogElementType,
} from '../../types';
import {
  ExtractedScreenBgResult,
  extractScreenBgColors,
  getCachedScreenBgColors,
  isBgDarkForStatus,
} from '../../lib/colorExtractor';
import {
  CANVAS_BLUR_BASE_COLOR,
  resolveCanvasBackground,
} from '../../lib/canvasBackground';
import type { ThemeStyleId } from '../../lib/themeStyle';

interface DeviceWidgetBlockProps {
  element: PlogElementType;
  /** 图文主题渐变（默认壁纸层跟随整个图文主题颜色） */
  themeGradient?: { start: string; end: string };
  /** 整体图文主题风格：flat 时移除外层阴影 */
  themeStyle?: ThemeStyleId;
  onImageFallback?: (id: string, dataUrl: string) => void;
}

interface FinishPalette {
  name: string;
  outerEdge: string;
  chassisStops: [string, string, string, string, string];
  chamferStops: [string, string, string];
  buttonStops: [string, string, string, string];
  antennaColor: string;
  deckStops: [string, string, string, string, string, string, string];
  notchInsetStops: [string, string, string];
  bottomLipStops: [string, string, string];
  standNeckStops: [string, string, string, string, string];
  windowBarBg: string;
  windowBarBorder: string;
  windowPillBg: string;
  windowText: string;
  windowOuterBorder: string;
}

export const DEVICE_FINISH_PALETTES: Record<DeviceFinish, FinishPalette> = {
  'space-black': {
    name: '深空黑钛',
    outerEdge: '#0a0a0d',
    chassisStops: ['#1c1d22', '#43454e', '#202127', '#4e515b', '#15161a'],
    chamferStops: ['#8e929e', '#454852', '#7a7e8a'],
    buttonStops: ['#121316', '#4a4d57', '#24262c', '#0e0f12'],
    antennaColor: 'rgba(10, 10, 14, 0.72)',
    deckStops: ['#141519', '#3b3d46', '#26282f', '#32353e', '#25272e', '#3c3e47', '#131418'],
    notchInsetStops: ['#0f1014', '#23252c', '#101115'],
    bottomLipStops: ['#090a0d', '#1d1e24', '#08090b'],
    standNeckStops: ['#1b1c21', '#383a43', '#272930', '#3b3d46', '#17181c'],
    windowBarBg: 'linear-gradient(180deg, #26272d 0%, #1d1e23 100%)',
    windowBarBorder: 'rgba(255,255,255,0.08)',
    windowPillBg: 'rgba(0,0,0,0.36)',
    windowText: 'rgba(255,255,255,0.72)',
    windowOuterBorder: 'rgba(255,255,255,0.16)',
  },
  'natural-titanium': {
    name: '原色钛金属',
    outerEdge: '#57544e',
    chassisStops: ['#b9b5ac', '#efede8', '#9f9b92', '#e2dfd8', '#8b877e'],
    chamferStops: ['#ffffff', '#c7c3ba', '#f9f8f5'],
    buttonStops: ['#78746d', '#ebe8e1', '#b7b3aa', '#68655e'],
    antennaColor: 'rgba(110, 106, 98, 0.58)',
    deckStops: ['#8a8d93', '#e6e8eb', '#cfd3d8', '#f2f4f7', '#cdd1d7', '#e5e7ea', '#84878d'],
    notchInsetStops: ['#8c9096', '#bfc4ca', '#8f9399'],
    bottomLipStops: ['#5c5f65', '#9fa3aa', '#56595f'],
    standNeckStops: ['#a8acb2', '#eef0f3', '#d4d8dd', '#f5f7f9', '#9ea2a9'],
    windowBarBg: 'linear-gradient(180deg, #f5f6f8 0%, #e8eaee 100%)',
    windowBarBorder: 'rgba(0,0,0,0.09)',
    windowPillBg: 'rgba(255,255,255,0.82)',
    windowText: 'rgba(17,24,39,0.70)',
    windowOuterBorder: 'rgba(0,0,0,0.14)',
  },
  'white-silver': {
    name: '月光白钛',
    outerEdge: '#8a8f98',
    chassisStops: ['#dce0e6', '#ffffff', '#c5cad2', '#f8fafc', '#b5bbc4'],
    chamferStops: ['#ffffff', '#dfe4eb', '#ffffff'],
    buttonStops: ['#9ba1ab', '#ffffff', '#d3d8e0', '#8d939d'],
    antennaColor: 'rgba(150, 156, 166, 0.52)',
    deckStops: ['#a6acb5', '#f7f9fb', '#e3e7ec', '#ffffff', '#e1e5ea', '#f6f8fa', '#9fa5ae'],
    notchInsetStops: ['#a4aab3', '#d7dce3', '#a6acb5'],
    bottomLipStops: ['#777d86', '#bac0c9', '#717780'],
    standNeckStops: ['#c2c7cf', '#ffffff', '#e5e9ef', '#ffffff', '#b8bec7'],
    windowBarBg: 'linear-gradient(180deg, #ffffff 0%, #f2f4f7 100%)',
    windowBarBorder: 'rgba(0,0,0,0.07)',
    windowPillBg: 'rgba(0,0,0,0.045)',
    windowText: 'rgba(15,23,42,0.68)',
    windowOuterBorder: 'rgba(0,0,0,0.10)',
  },
  'desert-gold': {
    name: '沙漠金钛',
    outerEdge: '#665647',
    chassisStops: ['#c2ac97', '#f6ece2', '#a68f7a', '#ebdccc', '#8d7865'],
    chamferStops: ['#fffcf9', '#d1bca7', '#fcf4ec'],
    buttonStops: ['#7e6b59', '#f0dfd0', '#bfa893', '#6d5c4c'],
    antennaColor: 'rgba(122, 102, 85, 0.55)',
    deckStops: ['#8e7c6b', '#efe3d6', '#d8c7b6', '#f8efe6', '#d6c5b4', '#ede0d3', '#857362'],
    notchInsetStops: ['#8d7b6a', '#c7b5a3', '#8f7d6c'],
    bottomLipStops: ['#5e5043', '#a69380', '#584a3d'],
    standNeckStops: ['#b5a18e', '#f4e9de', '#dccbb9', '#f8efe6', '#a89481'],
    windowBarBg: 'linear-gradient(180deg, #faf6f1 0%, #efe7de 100%)',
    windowBarBorder: 'rgba(102,86,71,0.12)',
    windowPillBg: 'rgba(255,255,255,0.78)',
    windowText: 'rgba(68,54,42,0.75)',
    windowOuterBorder: 'rgba(102,86,71,0.18)',
  },
};

/** 浮游设备阴影栈（模拟真实摄影棚环境光 + 近场接触阴影） */
const DEVICE_DROP_SHADOWS: Record<number, string> = {
  0: 'none',
  1: '0 4px 12px -2px rgba(0,0,0,0.14), 0 2px 5px -1px rgba(0,0,0,0.08)',
  2: '0 14px 32px -8px rgba(0,0,0,0.22), 0 5px 14px -4px rgba(0,0,0,0.12)',
  3: '0 28px 64px -14px rgba(0,0,0,0.34), 0 12px 26px -8px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.10)',
  4: '0 46px 100px -18px rgba(0,0,0,0.46), 0 20px 44px -10px rgba(0,0,0,0.24), 0 4px 10px rgba(0,0,0,0.14)',
};

export const DEVICE_SAMPLE_SCREENSHOTS = {
  mobile: [
    'https://www.birthday-cake.online/screenshots/zh/mobile/home.jpg',
    'https://www.birthday-cake.online/screenshots/zh/mobile/configure.jpg',
    'https://www.birthday-cake.online/screenshots/zh/mobile/celebrate.jpg',
  ],
  desktop: [
    'https://www.birthday-cake.online/screenshots/zh/desktop/home.jpg',
    'https://www.birthday-cake.online/screenshots/zh/desktop/configure.jpg',
    'https://www.birthday-cake.online/screenshots/zh/desktop/celebrate.jpg',
  ],
} as const;

export function getDefaultDeviceSampleUrl(model: DeviceModel, index = 0): string {
  const list =
    model === 'iphone-pro' ? DEVICE_SAMPLE_SCREENSHOTS.mobile : DEVICE_SAMPLE_SCREENSHOTS.desktop;
  return list[index % list.length];
}

function isRemoteUrl(url?: string | null): boolean {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

/** 尚未上传图片时的内置高质感示例画面（避免空白或变形占位） */
const DemoScreenContent: React.FC<{ isDesktop: boolean; darkTheme: boolean }> = ({
  isDesktop,
  darkTheme,
}) => {
  if (isDesktop) {
    return (
      <div
        className="w-full h-full flex flex-col justify-between p-[6%] select-none relative overflow-hidden"
        style={{
          background: darkTheme
            ? 'linear-gradient(135deg, #0f172a 0%, #111827 55%, #1e1b4b 100%)'
            : 'linear-gradient(135deg, #f8fafc 0%, #eef2f6 55%, #e2e8f0 100%)',
          color: darkTheme ? '#f8fafc' : '#0f172a',
        }}
      >
        <div className="flex items-center justify-between opacity-75">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
            <span className="text-[10px] font-black tracking-widest uppercase">STUDIO SHOWCASE</span>
          </div>
          <span className="text-[9px] font-mono opacity-60">Ctrl+V / 上传截图</span>
        </div>

        <div className="grid grid-cols-3 gap-[3.5%] my-auto py-[4%]">
          {[
            { accent: '#f97316', tag: 'DESIGN' },
            { accent: '#3b82f6', tag: 'SYSTEM' },
            { accent: '#10b981', tag: 'LAUNCH' },
          ].map((item) => (
            <div
              key={item.tag}
              className="rounded-xl p-3 flex flex-col justify-between aspect-[4/3] border"
              style={{
                backgroundColor: darkTheme ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.82)',
                borderColor: darkTheme ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.06)',
                boxShadow: '0 8px 20px -6px rgba(0,0,0,0.08)',
              }}
            >
              <span
                className="w-5 h-1.5 rounded-full inline-block"
                style={{ backgroundColor: item.accent }}
              />
              <div>
                <div className="text-[8px] font-mono opacity-50">{item.tag}</div>
                <div
                  className="h-2 w-3/4 rounded-full mt-1"
                  style={{
                    backgroundColor: darkTheme ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.14)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center">
          <span
            className="px-3 py-1 rounded-full text-[9px] font-bold tracking-wide"
            style={{
              backgroundColor: darkTheme ? 'rgba(255,255,255,0.12)' : '#0f172a',
              color: '#ffffff',
            }}
          >
            在左侧面板上传或直接粘贴 App 截图
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full flex flex-col justify-between px-[8%] pt-[15%] pb-[10%] select-none relative overflow-hidden"
      style={{
        background: darkTheme
          ? 'linear-gradient(180deg, #121318 0%, #181a22 100%)'
          : 'linear-gradient(180deg, #f6f6f7 0%, #eceef1 100%)',
        color: darkTheme ? '#f8fafc' : '#111827',
      }}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black tracking-tight">Library</span>
          <span className="text-[8px] opacity-45 font-mono">12 items</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="aspect-[3/4] rounded-md bg-amber-400/90 shadow-sm p-1.5 flex flex-col justify-between text-[#111]">
            <span className="text-[6px] font-black uppercase tracking-wider">Bauhaus</span>
            <span className="w-3 h-3 rounded-full bg-red-600 inline-block" />
          </div>
          <div className="aspect-[3/4] rounded-md bg-red-500/95 shadow-sm p-1.5 flex flex-col justify-end text-white">
            <span className="text-[7px] font-black leading-tight">Less &amp; More</span>
          </div>
          <div className="aspect-[3/4] rounded-md bg-blue-600/90 shadow-sm p-1.5 flex flex-col justify-between text-white">
            <span className="w-2.5 h-2.5 rounded-full bg-white/80 inline-block" />
            <span className="text-[6px] font-bold opacity-90"> Form</span>
          </div>
        </div>
      </div>

      <div
        className="rounded-xl p-2.5 border space-y-1.5"
        style={{
          backgroundColor: darkTheme ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.78)',
          borderColor: darkTheme ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)',
        }}
      >
        <div className="text-[8px] font-black opacity-75">App Promo Frame</div>
        <div className="text-[7px] opacity-50 leading-relaxed">
          点击左侧「上传截图」或选中后按 Ctrl+V 即可替换屏幕内容
        </div>
      </div>

      <div className="flex justify-center">
        <div
          className="px-3.5 py-1.5 rounded-full text-[8px] font-black tracking-wide shadow-sm"
          style={{
            backgroundColor: darkTheme ? '#ffffff' : '#0b0b0e',
            color: darkTheme ? '#0b0b0e' : '#ffffff',
          }}
        >
          Upload Screenshot
        </div>
      </div>
    </div>
  );
};

/** iOS 状态栏右侧图标组（信号 + Wi-Fi + 电池，置于 SVG 坐标系内等比缩放） */
const IosStatusIconsSvg: React.FC<{
  x: number;
  cy: number;
  color: string;
  scale?: number;
}> = ({ x, cy, color, scale = 1 }) => (
  <g transform={`translate(${x}, ${cy}) scale(${scale})`} fill={color}>
    {/* 4 根圆角蜂窝信号柱 */}
    <rect x="0" y="1.5" width="3.1" height="4.5" rx="1" />
    <rect x="4.6" y="-1" width="3.1" height="7" rx="1" />
    <rect x="9.2" y="-3.5" width="3.1" height="9.5" rx="1" />
    <rect x="13.8" y="-6" width="3.1" height="12" rx="1" />

    {/* 苹果风格三层扇形 Wi-Fi 图标 */}
    <g transform="translate(23, -6)">
      <path d="M8 3.2c2.7 0 5.2 1.05 7.1 2.85a.55.55 0 0 1-.02.8l-1.15 1.12a.55.55 0 0 1-.76-.01A7.95 7.95 0 0 0 8 5.95c-1.95 0-3.75.72-5.17 2.01a.55.55 0 0 1-.76.01L.92 6.85a.55.55 0 0 1-.02-.8A10.4 10.4 0 0 1 8 3.2Z" />
      <path d="M8 6.95c1.72 0 3.3.67 4.52 1.82a.55.55 0 0 1-.02.8l-1.16 1.13a.55.55 0 0 1-.77-.02A3.95 3.95 0 0 0 8 9.68c-1 0-1.92.37-2.57.98a.55.55 0 0 1-.77.02L3.5 9.57a.55.55 0 0 1-.02-.8A6.5 6.5 0 0 1 8 6.95Z" />
      <circle cx="8" cy="12.1" r="1.65" />
    </g>

    {/* iOS 圆角电池图标 */}
    <g transform="translate(44.5, -6.2)">
      <rect
        x="0"
        y="0.5"
        width="23.5"
        height="11.5"
        rx="3.6"
        fill="none"
        stroke={color}
        strokeOpacity="0.38"
        strokeWidth="1.2"
      />
      <rect x="2" y="2.5" width="19.5" height="7.5" rx="2" fill={color} />
      <path
        d="M25 4.3v3.9c.85-.35 1.4-1.1 1.4-1.95S25.85 4.65 25 4.3Z"
        fill={color}
        fillOpacity="0.42"
      />
    </g>
  </g>
);

export const DeviceWidgetBlock: React.FC<DeviceWidgetBlockProps> = ({
  element,
  themeGradient,
  themeStyle = 'default',
  onImageFallback,
}) => {
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const uid = `dev-${reactId}`;

  const [extractedBg, setExtractedBg] = useState<ExtractedScreenBgResult | null>(() =>
    getCachedScreenBgColors(element.imageUrl)
  );

  useEffect(() => {
    const url = element.imageUrl;
    if (!url) {
      setExtractedBg(null);
      return;
    }
    const cached = getCachedScreenBgColors(url);
    if (cached) {
      setExtractedBg(cached);
      return;
    }
    let cancelled = false;
    extractScreenBgColors(url).then((res) => {
      if (!cancelled && res) {
        setExtractedBg(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [element.imageUrl]);

  const model: DeviceModel = element.deviceModel || 'iphone-pro';
  const finish: DeviceFinish = element.deviceFinish || 'space-black';
  const palette = DEVICE_FINISH_PALETTES[finish] || DEVICE_FINISH_PALETTES['space-black'];
  const orientation = element.deviceOrientation || 'portrait';
  const showNotch = element.deviceShowNotch !== false;

  // 默认开启刘海/状态栏避让安全区（防止灵动岛或 MacBook 刘海遮挡截图顶部内容）
  const safeAreaEnabled =
    element.deviceSafeArea !== undefined
      ? element.deviceSafeArea
      : element.deviceStatusBarMode === 'off'
        ? true
        : true;

  const showStatusBar =
    element.deviceShowStatusBar !== undefined
      ? element.deviceShowStatusBar
      : element.deviceStatusBarMode !== undefined
        ? element.deviceStatusBarMode !== 'off'
        : model === 'iphone-pro' || model === 'ipad-pro';

  const bgMode: 'auto' | 'custom' =
    element.deviceScreenBgMode ||
    (element.deviceScreenBg && element.deviceScreenBg !== 'transparent' ? 'custom' : 'auto');

  const fallbackBg = element.deviceStatusTheme === 'light' ? '#0b0c10' : '#f4f4f6';
  const screenBg =
    bgMode === 'custom' && element.deviceScreenBg && element.deviceScreenBg !== 'transparent'
      ? element.deviceScreenBg
      : extractedBg?.recommended || fallbackBg;

  const autoIsDark = isBgDarkForStatus(screenBg);
  // 若用户显式设了 light/dark 则尊重，若为 auto（或旧存档未设 bgMode）则根据实际顶栏背景色自动匹配高对比度状态栏颜色
  const effectiveDarkBg =
    element.deviceStatusTheme === 'light'
      ? true
      : element.deviceStatusTheme === 'dark' && element.deviceScreenBgMode !== undefined
        ? false
        : autoIsDark;

  const statusColor = effectiveDarkBg ? '#ffffff' : '#0f1115';
  const showHomeBar = element.deviceShowHomeBar ?? false;
  const showGlare = element.deviceShowGlare ?? false;
  const shadowLevel = themeStyle === 'flat' ? 0 : (element.shadowLevel ?? 3);
  const objectFit = element.objectFit || 'fill';
  const showWallpaper = objectFit === 'contain';
  const timeText = element.deviceTimeText || '9:41';

  // ---- 屏幕壁纸层（复用 lib/canvasBackground.ts 的样式解析逻辑） ----
  const wallpaperMode = element.deviceWallpaperMode || 'theme';
  const wallpaperVariant =
    wallpaperMode === 'theme' ? 'gradient' : element.deviceWallpaperVariant || 'gradient';
  const wallpaperBgColor = element.deviceWallpaperColor || themeGradient?.start || '#1e293b';
  const wallpaperGradStart =
    wallpaperMode === 'theme'
      ? themeGradient?.start || '#fed7aa'
      : element.deviceWallpaperGradientStart || themeGradient?.start || '#fed7aa';
  const wallpaperGradEnd =
    wallpaperMode === 'theme'
      ? themeGradient?.end || '#fda4af'
      : element.deviceWallpaperGradientEnd || themeGradient?.end || '#fda4af';
  const wallpaperBlurSrc = element.deviceWallpaperImageUrl || element.imageUrl || '';

  const { style: wallpaperStyle, effectiveBgColor: wallpaperEffBg } = resolveCanvasBackground({
    bgType: wallpaperVariant,
    bgColor: wallpaperBgColor,
    gradientStart: wallpaperGradStart,
    gradientEnd: wallpaperGradEnd,
  });

  const contrastRefBg = showWallpaper ? wallpaperEffBg : screenBg;
  const effectiveAutoIsDark = isBgDarkForStatus(contrastRefBg);
  const resolvedDarkBg =
    element.deviceStatusTheme === 'light'
      ? true
      : element.deviceStatusTheme === 'dark' && element.deviceScreenBgMode !== undefined
        ? false
        : effectiveAutoIsDark;
  const resolvedStatusColor = resolvedDarkBg ? '#ffffff' : '#0f1115';

  const renderScreenImage = (
    isDesktop: boolean,
    topSafePct: number,
    leftSafePct: number = 0
  ) => {
    const hasImage = Boolean(element.imageUrl);
    const useTopSafe = hasImage && safeAreaEnabled && topSafePct > 0;
    const useLeftSafe = hasImage && safeAreaEnabled && leftSafePct > 0;

    return (
      <div
        className={`w-full h-full flex ${useLeftSafe ? 'flex-row' : 'flex-col'} relative overflow-hidden`}
        style={showWallpaper ? wallpaperStyle : { backgroundColor: screenBg }}
      >
        {/* 壁纸模糊图层（仅在 contain + custom + blur 时渲染） */}
        {showWallpaper && wallpaperVariant === 'blur' && wallpaperBlurSrc && (
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ backgroundColor: CANVAS_BLUR_BASE_COLOR }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={wallpaperBlurSrc}
              crossOrigin={isRemoteUrl(wallpaperBlurSrc) ? 'anonymous' : undefined}
              alt=""
              className="w-full h-full object-cover blur-2xl scale-125 opacity-65"
              draggable={false}
            />
            <div className="absolute inset-0 bg-black/10" />
          </div>
        )}

        {useTopSafe && (
          <div
            className="w-full shrink-0 relative z-10"
            style={{
              height: `${topSafePct}%`,
              backgroundColor: showWallpaper ? 'transparent' : screenBg,
            }}
          />
        )}
        {useLeftSafe && (
          <div
            className="h-full shrink-0 relative z-10"
            style={{
              width: `${leftSafePct}%`,
              backgroundColor: showWallpaper ? 'transparent' : screenBg,
            }}
          />
        )}
        <div className="w-full flex-1 min-w-0 min-h-0 relative z-10 overflow-hidden">
          {element.imageUrl ? (
            showWallpaper && model !== 'mac-window' ? (
              /* 完整显示模式：在壁纸层之上留出充足呼吸感边距，并套上精致浏览器壳 UI */
              <div
                className="absolute inset-0 box-border flex items-center justify-center"
                style={{
                  padding: isDesktop ? '5.5% 7% 6.5%' : '7% 6.5% 8%',
                }}
              >
                <div
                  className="flex flex-col max-w-full max-h-full overflow-hidden"
                  style={{
                    borderRadius: isDesktop ? '7px' : '6px',
                    border:
                      themeStyle === 'flat'
                        ? `1.5px solid ${resolvedDarkBg ? '#f5f1e8' : '#18181b'}`
                        : `1px solid ${palette.windowOuterBorder}`,
                    boxShadow:
                      themeStyle === 'flat'
                        ? 'none'
                        : '0 10px 26px -6px rgba(0,0,0,0.32), 0 3px 10px -2px rgba(0,0,0,0.16)',
                    backgroundColor: screenBg,
                  }}
                >
                  {/* 迷你浏览器标题栏（纤细比例，适配样机缩放尺度） */}
                  <div
                    className="w-full shrink-0 flex items-center justify-between gap-1.5 px-1.5"
                    style={{
                      height: isDesktop ? '12px' : '10px',
                      background:
                        themeStyle === 'flat'
                          ? resolvedDarkBg
                            ? '#18181b'
                            : '#f4f4f5'
                          : palette.windowBarBg,
                      borderBottom:
                        themeStyle === 'flat'
                          ? `1px solid ${resolvedDarkBg ? '#f5f1e8' : '#18181b'}`
                          : `1px solid ${palette.windowBarBorder}`,
                    }}
                  >
                    <div className="flex items-center gap-[2.5px] shrink-0">
                      <span
                        className="rounded-full inline-block"
                        style={{
                          width: isDesktop ? '4px' : '3.5px',
                          height: isDesktop ? '4px' : '3.5px',
                          backgroundColor: '#FF5F56',
                        }}
                      />
                      <span
                        className="rounded-full inline-block"
                        style={{
                          width: isDesktop ? '4px' : '3.5px',
                          height: isDesktop ? '4px' : '3.5px',
                          backgroundColor: '#FFBD2E',
                        }}
                      />
                      <span
                        className="rounded-full inline-block"
                        style={{
                          width: isDesktop ? '4px' : '3.5px',
                          height: isDesktop ? '4px' : '3.5px',
                          backgroundColor: '#27C93F',
                        }}
                      />
                    </div>
                    {element.deviceWindowUrl && (
                      <div
                        className="flex-1 min-w-0 max-w-[55%] mx-auto px-1 rounded-sm text-center truncate leading-none font-medium"
                        style={{
                          fontSize: isDesktop ? '5.5px' : '5px',
                          paddingTop: '1px',
                          paddingBottom: '1px',
                          backgroundColor: palette.windowPillBg,
                          color: palette.windowText,
                        }}
                      >
                        {element.deviceWindowUrl}
                      </div>
                    )}
                    <div className="w-[14px] shrink-0" />
                  </div>

                  {/* 截图画面区域（contain 等比完整呈现，受 flex min-h-0 严格限制在窗口内） */}
                  <div className="flex-1 min-h-0 min-w-0 flex items-center justify-center overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={element.imageUrl}
                      crossOrigin={isRemoteUrl(element.imageUrl) ? 'anonymous' : undefined}
                      alt=""
                      className="block max-w-full max-h-full w-auto h-auto object-contain"
                      draggable={false}
                      onError={() => {
                        const src = element.imageUrl;
                        if (src && src.startsWith('blob:') && onImageFallback) {
                          fetch(src)
                            .then((res) => res.blob())
                            .then(async (blob) => {
                              const reader = new FileReader();
                              reader.onload = () => {
                                const dataUrl = String(reader.result || '');
                                if (dataUrl) onImageFallback(element.id, dataUrl);
                              };
                              reader.readAsDataURL(blob);
                            })
                            .catch(() => { });
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={element.imageUrl}
                crossOrigin={isRemoteUrl(element.imageUrl) ? 'anonymous' : undefined}
                alt=""
                className="w-full h-full block"
                style={{
                  objectFit,
                  objectPosition: objectFit === 'cover' ? 'top center' : 'center',
                }}
                draggable={false}
                onError={() => {
                  const src = element.imageUrl;
                  if (src && src.startsWith('blob:') && onImageFallback) {
                    fetch(src)
                      .then((res) => res.blob())
                      .then(async (blob) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                          const dataUrl = String(reader.result || '');
                          if (dataUrl) onImageFallback(element.id, dataUrl);
                        };
                        reader.readAsDataURL(blob);
                      })
                      .catch(() => { });
                  }
                }}
              />
            )
          ) : (
            <DemoScreenContent isDesktop={isDesktop} darkTheme={resolvedDarkBg} />
          )}
        </div>
      </div>
    );
  };

  // ==========================================================================
  // 1. iPhone 16 Pro (钛金属直屏旗舰 · 竖屏 & 横屏)
  // ==========================================================================
  if (model === 'iphone-pro') {
    const isLandscape = orientation === 'landscape';
    const vw = isLandscape ? 896 : 440;
    const vh = isLandscape ? 440 : 896;
    const sx = 22;
    const sy = 22;
    const sw = isLandscape ? 852 : 396;
    const sh = isLandscape ? 396 : 852;
    const sr = 52;
    const topSafeUnits = showNotch ? 56 : showStatusBar ? 44 : 0;
    const topSafePct = !isLandscape && topSafeUnits > 0 ? (topSafeUnits / sh) * 100 : 0;
    const leftSafePct = isLandscape && showNotch ? (56 / sw) * 100 : 0;

    return (
      <div
        className="relative w-full select-none pointer-events-none"
        style={{ aspectRatio: `${vw} / ${vh}` }}
      >
        {/* 机身阴影层（精准贴合机身圆角，不含侧键凸起） */}
        <div
          className="absolute"
          style={{
            left: `${(6 / vw) * 100}%`,
            top: `${(6 / vh) * 100}%`,
            width: `${((vw - 12) / vw) * 100}%`,
            height: `${((vh - 12) / vh) * 100}%`,
            borderRadius: `${(68 / (vw - 12)) * 100}% / ${(68 / (vh - 12)) * 100}%`,
            boxShadow: DEVICE_DROP_SHADOWS[shadowLevel] || DEVICE_DROP_SHADOWS[3],
          }}
        />

        {/* Layer 1: 钛金属中框 + 机械侧键 + 高光倒角 + OLED 黑边底座 */}
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          className="absolute inset-0 w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-chassis`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.chassisStops[0]} />
              <stop offset="24%" stopColor={palette.chassisStops[1]} />
              <stop offset="50%" stopColor={palette.chassisStops[2]} />
              <stop offset="78%" stopColor={palette.chassisStops[3]} />
              <stop offset="100%" stopColor={palette.chassisStops[4]} />
            </linearGradient>
            <linearGradient id={`${uid}-chamfer`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.chamferStops[0]} />
              <stop offset="52%" stopColor={palette.chamferStops[1]} />
              <stop offset="100%" stopColor={palette.chamferStops[2]} />
            </linearGradient>
            <linearGradient
              id={`${uid}-btn`}
              x1="0%"
              y1="0%"
              x2={isLandscape ? '100%' : '0%'}
              y2={isLandscape ? '0%' : '100%'}
            >
              <stop offset="0%" stopColor={palette.buttonStops[0]} />
              <stop offset="28%" stopColor={palette.buttonStops[1]} />
              <stop offset="72%" stopColor={palette.buttonStops[2]} />
              <stop offset="100%" stopColor={palette.buttonStops[3]} />
            </linearGradient>
          </defs>

          {/* 实体金属侧键 */}
          {!isLandscape ? (
            <g>
              {/* 左侧：操作按钮 + 音量加 + 音量减 */}
              <rect x="2.2" y="162" width="4.5" height="30" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
              <rect x="2.2" y="216" width="4.5" height="62" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
              <rect x="2.2" y="292" width="4.5" height="62" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
              {/* 右侧：电源侧边按钮 */}
              <rect x="433.3" y="238" width="4.5" height="94" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
            </g>
          ) : (
            <g>
              <rect x="162" y="433.3" width="30" height="4.5" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
              <rect x="216" y="433.3" width="62" height="4.5" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
              <rect x="292" y="433.3" width="62" height="4.5" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
              <rect x="238" y="2.2" width="94" height="4.5" rx="2" fill={`url(#${uid}-btn)`} stroke={palette.outerEdge} strokeWidth="0.6" />
            </g>
          )}

          {/* 钛金属外框主体 */}
          <rect
            x="6"
            y="6"
            width={vw - 12}
            height={vh - 12}
            rx="68"
            fill={`url(#${uid}-chassis)`}
            stroke={palette.outerEdge}
            strokeWidth="1.2"
          />

          {/* 天线注塑断点细节 */}
          {!isLandscape ? (
            <g fill={palette.antennaColor}>
              <rect x="5.5" y="90" width="4.5" height="3" />
              <rect x="430" y="90" width="4.5" height="3" />
              <rect x="5.5" y="803" width="4.5" height="3" />
              <rect x="430" y="803" width="4.5" height="3" />
              <rect x="92" y="5.5" width="3" height="4.5" />
              <rect x="345" y="886" width="3" height="4.5" />
            </g>
          ) : (
            <g fill={palette.antennaColor}>
              <rect x="90" y="5.5" width="3" height="4.5" />
              <rect x="90" y="430" width="3" height="4.5" />
              <rect x="803" y="5.5" width="3" height="4.5" />
              <rect x="803" y="430" width="3" height="4.5" />
            </g>
          )}

          {/* CNC 精密亮边倒角高光环 */}
          <rect
            x="9.6"
            y="9.6"
            width={vw - 19.2}
            height={vh - 19.2}
            rx="64.4"
            fill="none"
            stroke={`url(#${uid}-chamfer)`}
            strokeWidth="1.5"
          />

          {/* OLED 纯黑玻璃屏幕内边框 */}
          <rect
            x="10.6"
            y="10.6"
            width={vw - 21.2}
            height={vh - 21.2}
            rx="63.4"
            fill="#050507"
          />

          {/* 顶部微缝听筒网孔细节 */}
          {!isLandscape ? (
            <rect x="192" y="13.4" width="56" height="2.4" rx="1.2" fill="#18191e" />
          ) : (
            <rect x="13.4" y="192" width="2.4" height="56" rx="1.2" fill="#18191e" />
          )}
        </svg>

        {/* Layer 2: 屏幕内容视口 */}
        <div
          className="absolute overflow-hidden"
          style={{
            left: `${(sx / vw) * 100}%`,
            top: `${(sy / vh) * 100}%`,
            width: `${(sw / vw) * 100}%`,
            height: `${(sh / vh) * 100}%`,
            borderRadius: `${(sr / sw) * 100}% / ${(sr / sh) * 100}%`,
          }}
        >
          {renderScreenImage(false, topSafePct, leftSafePct)}

          {/* 柔光棚玻璃斜向高光层 */}
          {showGlare && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 34%, rgba(255,255,255,0) 34.5%, rgba(255,255,255,0) 100%)',
              }}
            />
          )}
        </div>

        {/* Layer 3: 屏幕前景硬件层（抗锯齿黑边压边 + 灵动岛 + 状态栏 + Home Bar） */}
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          className="absolute inset-0 w-full h-full block pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${uid}-lens`} cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#2f56b0" />
              <stop offset="48%" stopColor="#101d42" />
              <stop offset="100%" stopColor="#05070d" />
            </radialGradient>
          </defs>

          {/* 屏幕内圈无缝抗锯齿压边 */}
          <rect
            x={sx - 0.8}
            y={sy - 0.8}
            width={sw + 1.6}
            height={sh + 1.6}
            rx={sr + 0.8}
            fill="none"
            stroke="#050507"
            strokeWidth="2.2"
          />
          <rect
            x={sx}
            y={sy}
            width={sw}
            height={sh}
            rx={sr}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.7"
          />

          {/* 状态栏文案与图标（竖屏模式） */}
          {showStatusBar && !isLandscape && (
            <g>
              <text
                x="84"
                y="57.5"
                textAnchor="middle"
                fill={resolvedStatusColor}
                fontSize="16.5"
                fontWeight="700"
                fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif"
                letterSpacing="-0.3"
              >
                {timeText}
              </text>
              <IosStatusIconsSvg x={306} cy={52} color={resolvedStatusColor} scale={1} />
            </g>
          )}

          {/* 灵动岛 Dynamic Island（含蓝宝石镀膜前摄细节） */}
          {showNotch && (
            !isLandscape ? (
              <g>
                <rect
                  x="159"
                  y="34"
                  width="122"
                  height="35.5"
                  rx="17.75"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="0.7"
                />
                {/* FaceID 红外传感器暗孔 */}
                <circle cx="183" cy="51.75" r="4.8" fill="#090a0f" />
                {/* 前置摄像头光学镜头 */}
                <circle cx="262" cy="51.75" r="6.6" fill="#0b0d14" />
                <circle cx="262" cy="51.75" r="4.3" fill={`url(#${uid}-lens)`} />
                <circle cx="260.6" cy="50.3" r="1.25" fill="rgba(180,215,255,0.72)" />
              </g>
            ) : (
              <g>
                <rect
                  x="34"
                  y="159"
                  width="35.5"
                  height="122"
                  rx="17.75"
                  fill="#000000"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="0.7"
                />
                <circle cx="51.75" cy="257" r="4.8" fill="#090a0f" />
                <circle cx="51.75" cy="178" r="6.6" fill="#0b0d14" />
                <circle cx="51.75" cy="178" r="4.3" fill={`url(#${uid}-lens)`} />
                <circle cx="50.3" cy="176.6" r="1.25" fill="rgba(180,215,255,0.72)" />
              </g>
            )
          )}

          {/* Home Indicator 底部横条 */}
          {showHomeBar && (
            !isLandscape ? (
              <rect
                x="150"
                y="859"
                width="140"
                height="5"
                rx="2.5"
                fill={resolvedDarkBg ? 'rgba(255,255,255,0.82)' : 'rgba(15,17,21,0.78)'}
              />
            ) : (
              <rect
                x="358"
                y="404"
                width="180"
                height="5"
                rx="2.5"
                fill={resolvedDarkBg ? 'rgba(255,255,255,0.82)' : 'rgba(15,17,21,0.78)'}
              />
            )
          )}
        </svg>
      </div>
    );
  }

  // ==========================================================================
  // 2. iPad Pro M4 (超窄等宽全面屏平板 · 竖屏 & 横屏)
  // ==========================================================================
  if (model === 'ipad-pro') {
    const isLandscape = orientation === 'landscape';
    const vw = isLandscape ? 900 : 680;
    const vh = isLandscape ? 680 : 900;
    const sx = 32;
    const sy = 32;
    const sw = vw - 64;
    const sh = vh - 64;
    const sr = 22;
    const topSafePct = showStatusBar ? (28 / sh) * 100 : 0;

    return (
      <div
        className="relative w-full select-none pointer-events-none"
        style={{ aspectRatio: `${vw} / ${vh}` }}
      >
        <div
          className="absolute"
          style={{
            left: `${(6 / vw) * 100}%`,
            top: `${(6 / vh) * 100}%`,
            width: `${((vw - 12) / vw) * 100}%`,
            height: `${((vh - 12) / vh) * 100}%`,
            borderRadius: `${(44 / (vw - 12)) * 100}% / ${(44 / (vh - 12)) * 100}%`,
            boxShadow: DEVICE_DROP_SHADOWS[shadowLevel] || DEVICE_DROP_SHADOWS[3],
          }}
        />

        <svg viewBox={`0 0 ${vw} ${vh}`} className="absolute inset-0 w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-ipad-chassis`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.chassisStops[0]} />
              <stop offset="28%" stopColor={palette.chassisStops[1]} />
              <stop offset="52%" stopColor={palette.chassisStops[2]} />
              <stop offset="80%" stopColor={palette.chassisStops[3]} />
              <stop offset="100%" stopColor={palette.chassisStops[4]} />
            </linearGradient>
            <linearGradient id={`${uid}-ipad-chamfer`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.chamferStops[0]} />
              <stop offset="50%" stopColor={palette.chamferStops[1]} />
              <stop offset="100%" stopColor={palette.chamferStops[2]} />
            </linearGradient>
          </defs>

          {/* 顶部电源键与侧边音量键 */}
          {!isLandscape ? (
            <g fill={palette.chassisStops[2]} stroke={palette.outerEdge} strokeWidth="0.6">
              <rect x={vw - 72} y="2.8" width="34" height="3.5" rx="1.5" />
              <rect x={vw - 6.3} y="92" width="3.5" height="36" rx="1.5" />
              <rect x={vw - 6.3} y="138" width="3.5" height="36" rx="1.5" />
            </g>
          ) : (
            <g fill={palette.chassisStops[2]} stroke={palette.outerEdge} strokeWidth="0.6">
              <rect x="2.8" y="62" width="3.5" height="34" rx="1.5" />
              <rect x="92" y="2.8" width="36" height="3.5" rx="1.5" />
              <rect x="138" y="2.8" width="36" height="3.5" rx="1.5" />
            </g>
          )}

          {/* 铝合金/深空黑外框 */}
          <rect
            x="6"
            y="6"
            width={vw - 12}
            height={vh - 12}
            rx="44"
            fill={`url(#${uid}-ipad-chassis)`}
            stroke={palette.outerEdge}
            strokeWidth="1.2"
          />
          <rect
            x="9.2"
            y="9.2"
            width={vw - 18.4}
            height={vh - 18.4}
            rx="40.8"
            fill="none"
            stroke={`url(#${uid}-ipad-chamfer)`}
            strokeWidth="1.4"
          />
          {/* Tandem OLED 极窄黑边 */}
          <rect
            x="10.2"
            y="10.2"
            width={vw - 20.4}
            height={vh - 20.4}
            rx="39.8"
            fill="#060608"
          />
          {/* 边框隐藏式前摄镜头 */}
          <circle cx={vw / 2} cy="21" r="3.4" fill="#0f172a" />
          <circle cx={vw / 2 - 0.8} cy="20.2" r="1" fill="rgba(165,205,255,0.55)" />
        </svg>

        <div
          className="absolute overflow-hidden"
          style={{
            left: `${(sx / vw) * 100}%`,
            top: `${(sy / vh) * 100}%`,
            width: `${(sw / vw) * 100}%`,
            height: `${(sh / vh) * 100}%`,
            borderRadius: `${(sr / sw) * 100}% / ${(sr / sh) * 100}%`,
          }}
        >
          {renderScreenImage(isLandscape, topSafePct)}
          {showGlare && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 36%, rgba(255,255,255,0) 36.5%)',
              }}
            />
          )}
        </div>

        <svg viewBox={`0 0 ${vw} ${vh}`} className="absolute inset-0 w-full h-full block pointer-events-none" aria-hidden="true">
          <rect
            x={sx - 0.8}
            y={sy - 0.8}
            width={sw + 1.6}
            height={sh + 1.6}
            rx={sr + 0.8}
            fill="none"
            stroke="#060608"
            strokeWidth="2.2"
          />
          <rect
            x={sx}
            y={sy}
            width={sw}
            height={sh}
            rx={sr}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="0.7"
          />

          {showStatusBar && (
            <g>
              <text
                x={sx + 22}
                y={sy + 19}
                fill={resolvedStatusColor}
                fontSize="12.5"
                fontWeight="700"
                fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
              >
                {timeText}  Oct 10
              </text>
              <IosStatusIconsSvg x={vw - sx - 84} cy={sy + 15} color={resolvedStatusColor} scale={0.86} />
            </g>
          )}

          {showHomeBar && (
            <rect
              x={vw / 2 - 95}
              y={vh - sy - 11}
              width="190"
              height="4.5"
              rx="2.25"
              fill={resolvedDarkBg ? 'rgba(255,255,255,0.8)' : 'rgba(15,17,21,0.75)'}
            />
          )}
        </svg>
      </div>
    );
  }

  // ==========================================================================
  // 3. MacBook Pro 16" (Liquid Retina XDR 精密铝合金机身 + 凹槽底座)
  // ==========================================================================
  if (model === 'macbook-pro') {
    const vw = 1040;
    const vh = 656;
    const sx = 114;
    const sy = 30;
    const sw = 812;
    const sh = 516;
    const topSafePct = showNotch || showStatusBar ? (24 / sh) * 100 : 0;

    return (
      <div
        className="relative w-full select-none pointer-events-none"
        style={{ aspectRatio: `${vw} / ${vh}` }}
      >
        {/* 屏幕顶盖立体环境阴影 */}
        {shadowLevel > 0 && (
          <div
            className="absolute"
            style={{
              left: `${(98 / vw) * 100}%`,
              top: `${(14 / vh) * 100}%`,
              width: `${(844 / vw) * 100}%`,
              height: `${(562 / vh) * 100}%`,
              borderRadius: '3% 3% 0.6% 0.6%',
              boxShadow: DEVICE_DROP_SHADOWS[Math.max(1, shadowLevel - 1)],
            }}
          />
        )}

        {/* 桌面接地柔和接触投影（底座下方） */}
        {shadowLevel > 0 && (
          <>
            <div
              className="absolute"
              style={{
                left: '1%',
                right: '1%',
                bottom: '0.8%',
                height: '6.8%',
                borderRadius: '999px',
                background: `radial-gradient(ellipse at center, rgba(0,0,0,${0.18 + shadowLevel * 0.08}) 0%, rgba(0,0,0,${0.08 + shadowLevel * 0.03}) 52%, rgba(0,0,0,0) 76%)`,
              }}
            />
            <div
              className="absolute"
              style={{
                left: '4%',
                right: '4%',
                bottom: '3.8%',
                height: '2.2%',
                borderRadius: '999px',
                background: `radial-gradient(ellipse at center, rgba(0,0,0,${0.28 + shadowLevel * 0.08}) 0%, rgba(0,0,0,0) 80%)`,
              }}
            />
          </>
        )}

        {/* Layer 1: MacBook 铝合金顶盖 + 转轴 + Unibody 一体成型铝合金底座 */}
        <svg viewBox={`0 0 ${vw} ${vh}`} className="absolute inset-0 w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-mb-lid`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.chassisStops[0]} />
              <stop offset="30%" stopColor={palette.chassisStops[1]} />
              <stop offset="65%" stopColor={palette.chassisStops[2]} />
              <stop offset="100%" stopColor={palette.chassisStops[4]} />
            </linearGradient>
            <linearGradient id={`${uid}-mb-chamfer`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.chamferStops[1]} />
              <stop offset="50%" stopColor={palette.chamferStops[0]} />
              <stop offset="100%" stopColor={palette.chamferStops[1]} />
            </linearGradient>
            <linearGradient id={`${uid}-mb-deck`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.deckStops[0]} />
              <stop offset="4.5%" stopColor={palette.deckStops[1]} />
              <stop offset="18%" stopColor={palette.deckStops[2]} />
              <stop offset="50%" stopColor={palette.deckStops[3]} />
              <stop offset="82%" stopColor={palette.deckStops[4]} />
              <stop offset="95.5%" stopColor={palette.deckStops[5]} />
              <stop offset="100%" stopColor={palette.deckStops[6]} />
            </linearGradient>
            <linearGradient id={`${uid}-mb-notch`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.notchInsetStops[0]} />
              <stop offset="50%" stopColor={palette.notchInsetStops[1]} />
              <stop offset="100%" stopColor={palette.notchInsetStops[2]} />
            </linearGradient>
            <linearGradient id={`${uid}-mb-lip`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.bottomLipStops[0]} />
              <stop offset="50%" stopColor={palette.bottomLipStops[1]} />
              <stop offset="100%" stopColor={palette.bottomLipStops[2]} />
            </linearGradient>
            <linearGradient id={`${uid}-mb-hinge`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#040406" />
              <stop offset="55%" stopColor="#1b1c22" />
              <stop offset="100%" stopColor="#060709" />
            </linearGradient>
          </defs>

          {/* 顶盖金属外壳 */}
          <path
            d="M 124 14 H 916 A 26 26 0 0 1 942 40 V 570 A 6 6 0 0 1 936 576 H 104 A 6 6 0 0 1 98 570 V 40 A 26 26 0 0 1 124 14 Z"
            fill={`url(#${uid}-mb-lid)`}
            stroke={palette.outerEdge}
            strokeWidth="1.2"
          />
          {/* 顶盖精密亮边倒角 */}
          <path
            d="M 124.5 16.2 H 915.5 A 23.8 23.8 0 0 1 939.8 40 V 570 A 4 4 0 0 1 935.8 574 H 104.2 A 4 4 0 0 1 100.2 570 V 40 A 23.8 23.8 0 0 1 124.5 16.2 Z"
            fill="none"
            stroke={`url(#${uid}-mb-chamfer)`}
            strokeWidth="1.2"
          />
          {/* 黑色玻璃显示屏面板 */}
          <path
            d="M 125 17.5 H 915 A 22.5 22.5 0 0 1 937.5 40 V 571 A 3 3 0 0 1 934.5 574 H 105.5 A 3 3 0 0 1 102.5 571 V 40 A 22.5 22.5 0 0 1 125 17.5 Z"
            fill="#060608"
          />
          {/* 底部黑色玻璃下巴条分界微光 */}
          <line x1="103" y1="547" x2="937" y2="547" stroke="rgba(255,255,255,0.05)" strokeWidth="0.8" />

          {/* 精密阻尼转轴凹槽 */}
          <rect x="190" y="573" width="660" height="6" fill={`url(#${uid}-mb-hinge)`} />

          {/* Unibody 铝合金键盘底座前缘上层 */}
          <path
            d="M 22 577 H 1018 A 4 4 0 0 1 1022 581 V 598 H 18 V 581 A 4 4 0 0 1 22 577 Z"
            fill={`url(#${uid}-mb-deck)`}
          />
          {/* 底座上沿金属高光线 */}
          <line x1="21" y1="577.7" x2="1019" y2="577.7" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />

          {/* 中央开盖人体工学凹槽 (Thumb Notch) */}
          <path
            d="M 446 577 H 594 V 581 A 9 9 0 0 1 585 590 H 455 A 9 9 0 0 1 446 581 Z"
            fill={`url(#${uid}-mb-notch)`}
          />
          <path
            d="M 446.5 577.5 V 581 A 8.5 8.5 0 0 0 455 589.5 H 585 A 8.5 8.5 0 0 0 593.5 581 V 577.5"
            fill="none"
            stroke="rgba(0,0,0,0.28)"
            strokeWidth="1"
          />

          {/* 底座下沿弧形收边 (Chamfered Bottom Case) */}
          <path
            d="M 18 598 H 1022 C 1020 606, 1002 612, 980 612 H 60 C 38 612, 20 606, 18 598 Z"
            fill={`url(#${uid}-mb-lip)`}
          />

          {/* 底部防滑精密脚垫 */}
          <rect x="92" y="612" width="56" height="2.8" rx="1.4" fill="#141518" />
          <rect x="892" y="612" width="56" height="2.8" rx="1.4" fill="#141518" />
        </svg>

        {/* Layer 2: Liquid Retina XDR 16:10 屏幕区域（上圆角，下直角） */}
        <div
          className="absolute overflow-hidden"
          style={{
            left: `${(sx / vw) * 100}%`,
            top: `${(sy / vh) * 100}%`,
            width: `${(sw / vw) * 100}%`,
            height: `${(sh / vh) * 100}%`,
            borderTopLeftRadius: `${(11 / sw) * 100}% ${(11 / sh) * 100}%`,
            borderTopRightRadius: `${(11 / sw) * 100}% ${(11 / sh) * 100}%`,
          }}
        >
          {renderScreenImage(true, topSafePct)}
          {showGlare && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(118deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 38%, rgba(255,255,255,0) 38.5%)',
              }}
            />
          )}
        </div>

        {/* Layer 3: 屏幕前景遮罩 + MacBook 刘海 + macOS 菜单栏 */}
        <svg viewBox={`0 0 ${vw} ${vh}`} className="absolute inset-0 w-full h-full block pointer-events-none" aria-hidden="true">
          {/* 抗锯齿黑边无缝包覆 */}
          <path
            d={`M ${sx + 11} ${sy - 0.8} H ${sx + sw - 11} A 11.8 11.8 0 0 1 ${sx + sw + 0.8} ${sy + 11} V ${sy + sh + 0.8} H ${sx - 0.8} V ${sy + 11} A 11.8 11.8 0 0 1 ${sx + 11} ${sy - 0.8} Z`}
            fill="none"
            stroke="#060608"
            strokeWidth="2.2"
          />

          {/* macOS 顶部菜单栏 */}
          {showStatusBar && (
            <g>
              {!safeAreaEnabled && (
                <path
                  d={`M ${sx + 11} ${sy} H ${sx + sw - 11} A 11 11 0 0 1 ${sx + sw} ${sy + 11} V ${sy + 24} H ${sx} V ${sy + 11} A 11 11 0 0 1 ${sx + 11} ${sy} Z`}
                  fill={resolvedDarkBg ? 'rgba(15,17,22,0.52)' : 'rgba(255,255,255,0.68)'}
                />
              )}
              <text
                x={sx + 18}
                y={sy + 16}
                fill={resolvedStatusColor}
                fontSize="10.5"
                fontWeight="700"
                fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
              >
                   Finder   File   Edit   View   Window   Help
              </text>
              <text
                x={sx + sw - 16}
                y={sy + 16}
                textAnchor="end"
                fill={resolvedStatusColor}
                fontSize="10.5"
                fontWeight="600"
                fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
              >
                Mon {timeText} AM
              </text>
            </g>
          )}

          {/* MacBook Pro 原生圆弧过渡刘海 (Camera Notch) */}
          {showNotch && (
            <g>
              <path
                d="M 450 29.5 H 590 Q 584 29.5 584 35.5 V 43 A 7 7 0 0 1 577 50 H 463 A 7 7 0 0 1 456 43 V 35.5 Q 456 29.5 450 29.5 Z"
                fill="#060608"
              />
              <circle cx="520" cy="39.5" r="3.6" fill="#0f172a" />
              <circle cx="519.1" cy="38.6" r="1" fill="rgba(165,205,255,0.65)" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  // ==========================================================================
  // 4. Apple Studio Display 27" 5K (窄边框桌面大屏 + 精密铝合金支架)
  // ==========================================================================
  if (model === 'studio-display') {
    const vw = 960;
    const vh = 700;
    const sx = 50;
    const sy = 40;
    const sw = 860;
    const sh = 484; // 16:9
    const topSafePct = showStatusBar ? (22 / sh) * 100 : 0;

    return (
      <div
        className="relative w-full select-none pointer-events-none"
        style={{ aspectRatio: `${vw} / ${vh}` }}
      >
        {/* 显示器屏幕主体浮游阴影 */}
        {shadowLevel > 0 && (
          <div
            className="absolute"
            style={{
              left: `${(24 / vw) * 100}%`,
              top: `${(14 / vh) * 100}%`,
              width: `${(912 / vw) * 100}%`,
              height: `${(536 / vh) * 100}%`,
              borderRadius: `${(16 / 912) * 100}% / ${(16 / 536) * 100}%`,
              boxShadow: DEVICE_DROP_SHADOWS[Math.max(1, shadowLevel - 1)],
            }}
          />
        )}

        {/* 支架底座接地接触阴影 */}
        {shadowLevel > 0 && (
          <div
            className="absolute"
            style={{
              left: '31%',
              right: '31%',
              bottom: '1.2%',
              height: '4.5%',
              borderRadius: '999px',
              background: `radial-gradient(ellipse at center, rgba(0,0,0,${0.26 + shadowLevel * 0.08}) 0%, rgba(0,0,0,0) 76%)`,
            }}
          />
        )}

        <svg viewBox={`0 0 ${vw} ${vh}`} className="absolute inset-0 w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-sd-stand`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.standNeckStops[0]} />
              <stop offset="22%" stopColor={palette.standNeckStops[1]} />
              <stop offset="50%" stopColor={palette.standNeckStops[2]} />
              <stop offset="78%" stopColor={palette.standNeckStops[3]} />
              <stop offset="100%" stopColor={palette.standNeckStops[4]} />
            </linearGradient>
            <linearGradient id={`${uid}-sd-StandCast`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.48)" />
              <stop offset="32%" stopColor="rgba(0,0,0,0.12)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </linearGradient>
            <linearGradient id={`${uid}-sd-rim`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={palette.chassisStops[1]} />
              <stop offset="50%" stopColor={palette.chassisStops[2]} />
              <stop offset="100%" stopColor={palette.chassisStops[4]} />
            </linearGradient>
          </defs>

          {/* L 型精密阳极氧化铝支架立柱 */}
          <path d="M 412 544 H 548 L 558 666 H 402 Z" fill={`url(#${uid}-sd-stand)`} />
          {/* 显示器下沿投射在支架上的真实遮蔽阴影 */}
          <path d="M 412 544 H 548 L 552 595 H 408 Z" fill={`url(#${uid}-sd-StandCast)`} />

          {/* 铝合金平底底座 */}
          <rect
            x="336"
            y="664"
            width="288"
            height="10"
            rx="2.5"
            fill={`url(#${uid}-sd-stand)`}
            stroke={palette.outerEdge}
            strokeWidth="0.6"
          />
          <line x1="338" y1="664.8" x2="622" y2="664.8" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
          <rect x="344" y="674" width="272" height="2.5" rx="1" fill={palette.bottomLipStops[0]} />

          {/* 显示器外层金属包边 + 窄黑玻璃面板 */}
          <rect
            x="24"
            y="14"
            width="912"
            height="536"
            rx="16"
            fill={`url(#${uid}-sd-rim)`}
            stroke={palette.outerEdge}
            strokeWidth="1.2"
          />
          <rect x="27.5" y="17.5" width="905" height="529" rx="13" fill="#060608" />

          {/* 顶部中央 12MP Center Stage 摄像头 */}
          <circle cx="480" cy="29" r="3.4" fill="#0f172a" />
          <circle cx="479.2" cy="28.2" r="1" fill="rgba(165,205,255,0.6)" />
        </svg>

        <div
          className="absolute overflow-hidden"
          style={{
            left: `${(sx / vw) * 100}%`,
            top: `${(sy / vh) * 100}%`,
            width: `${(sw / vw) * 100}%`,
            height: `${(sh / vh) * 100}%`,
            borderRadius: '2px',
          }}
        >
          {renderScreenImage(true, topSafePct)}
          {showGlare && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 40%, rgba(255,255,255,0) 40.5%)',
              }}
            />
          )}
        </div>

        <svg viewBox={`0 0 ${vw} ${vh}`} className="absolute inset-0 w-full h-full block pointer-events-none" aria-hidden="true">
          <rect
            x={sx - 0.8}
            y={sy - 0.8}
            width={sw + 1.6}
            height={sh + 1.6}
            rx="2.5"
            fill="none"
            stroke="#060608"
            strokeWidth="2"
          />
          {showStatusBar && (
            <g>
              {!safeAreaEnabled && (
                <rect
                  x={sx}
                  y={sy}
                  width={sw}
                  height="22"
                  fill={resolvedDarkBg ? 'rgba(15,17,22,0.52)' : 'rgba(255,255,255,0.68)'}
                />
              )}
              <text
                x={sx + 16}
                y={sy + 14}
                fill={resolvedStatusColor}
                fontSize="10"
                fontWeight="700"
                fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
              >
                   Finder   File   Edit   View   Window   Help
              </text>
              <text
                x={sx + sw - 16}
                y={sy + 14}
                textAnchor="end"
                fill={resolvedStatusColor}
                fontSize="10"
                fontWeight="600"
                fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
              >
                Mon {timeText} AM
              </text>
            </g>
          )}
        </svg>
      </div>
    );
  }

  // ==========================================================================
  // 5. macOS 原生质感窗口 / Safari 浏览器 (mac-window)
  // ==========================================================================
  const winAspect = element.deviceWindowAspect || '16:10';
  const [aw, ah] =
    winAspect === '16:9'
      ? [880, 495]
      : winAspect === '4:3'
        ? [840, 630]
        : winAspect === '3:4'
          ? [660, 880]
          : winAspect === '1:1'
            ? [760, 760]
            : [880, 550]; // 16:10
  const barH = 42;
  const totalW = aw;
  const totalH = ah + barH;
  const urlText = element.deviceWindowUrl ?? 'redcanvas.app';

  return (
    <div
      className="relative w-full select-none pointer-events-none"
      style={{ aspectRatio: `${totalW} / ${totalH}` }}
    >
      <div
        className="w-full h-full flex flex-col overflow-hidden relative"
        style={{
          borderRadius: `${(16 / totalW) * 100}% / ${(16 / totalH) * 100}%`,
          boxShadow: DEVICE_DROP_SHADOWS[shadowLevel] || DEVICE_DROP_SHADOWS[3],
          border: `1px solid ${palette.windowOuterBorder}`,
          backgroundColor: screenBg,
        }}
      >
        {/* macOS 顶部窗口栏（SVG 矢量比例渲染，任意尺寸下红黄绿圆点与地址栏永不错位） */}
        <div
          className="w-full shrink-0 relative"
          style={{
            height: `${(barH / totalH) * 100}%`,
            background: palette.windowBarBg,
            borderBottom: `1px solid ${palette.windowBarBorder}`,
          }}
        >
          <svg viewBox={`0 0 ${totalW} ${barH}`} className="w-full h-full block" aria-hidden="true">
            {/* 顶部玻璃内高光线 */}
            <line
              x1="0"
              y1="0.7"
              x2={totalW}
              y2="0.7"
              stroke={finish === 'space-black' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.75)'}
              strokeWidth="1"
            />
            {/* 红黄绿三色交通灯按钮 */}
            <circle cx="24" cy={barH / 2} r="6.2" fill="#FF5F56" stroke="#E0443E" strokeWidth="0.7" />
            <circle cx="44" cy={barH / 2} r="6.2" fill="#FFBD2E" stroke="#DEA123" strokeWidth="0.7" />
            <circle cx="64" cy={barH / 2} r="6.2" fill="#27C93F" stroke="#1AAB29" strokeWidth="0.7" />

            {/* Safari / Arc 风格居中地址胶囊 */}
            {showNotch && urlText && (
              <g>
                <rect
                  x={totalW / 2 - Math.min(180, totalW * 0.26)}
                  y="8"
                  width={Math.min(360, totalW * 0.52)}
                  height="26"
                  rx="7.5"
                  fill={palette.windowPillBg}
                  stroke={palette.windowBarBorder}
                  strokeWidth="0.8"
                />
                <text
                  x={totalW / 2}
                  y="25"
                  textAnchor="middle"
                  fill={palette.windowText}
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
                >
                  {urlText}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* 窗口网页/软件内容区 */}
        <div className="w-full flex-1 min-h-0 relative overflow-hidden">
          {renderScreenImage(true, 0)}
          {showGlare && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(122deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.02) 38%, rgba(255,255,255,0) 38.5%)',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
