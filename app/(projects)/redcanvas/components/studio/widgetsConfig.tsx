'use client';

import React from 'react';
import { PlogElement } from '../../types';
import { StudioThemeColors } from '../../store/useStudioStore';
import { getDefaultDeviceSampleUrl } from '../plog/DeviceWidgetBlock';

export type WidgetCategory = 'all' | 'device' | 'collage' | 'artcard' | 'stack' | 'timestamp' | 'typography' | 'card';

export interface WidgetContext {
  nextZ: number;
  colors: StudioThemeColors;
  fontFamily: string;
  generateId: () => string;
}

export interface StudioWidgetPreset {
  id: string;
  name: string;
  category: WidgetCategory;
  categoryLabel: string;
  tag: string;
  description: string;
  renderPreview: (colors: StudioThemeColors) => React.ReactNode;
  createElements: (context: WidgetContext) => PlogElement[];
}

export const WIDGET_CATEGORIES: { id: WidgetCategory; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'collage', label: '拼图宫格' },
  { id: 'artcard', label: '艺术收藏卡' },
  { id: 'device', label: '设备样机' },
  { id: 'stack', label: '层叠相卡' },
  { id: 'timestamp', label: '时间戳' },
  { id: 'typography', label: '主副标题' },
  { id: 'card', label: '便签卡片' },
];

export const STUDIO_WIDGETS: StudioWidgetPreset[] = [
  // D1. iPhone 16 Pro 逼真样机
  {
    id: 'widget-device-iphone',
    name: 'iPhone 16 Pro 样机',
    category: 'device',
    categoryLabel: '设备样机',
    tag: 'App Promo 首选',
    description: '钛金属高光倒角 · 实体按键 · 灵动岛与 iOS 状态栏 · 支持四款原厂配色与横竖屏',
    renderPreview: () => (
      <div className="flex items-center gap-3 select-none py-0.5">
        {/* 微缩钛金属 iPhone 预览 */}
        <div className="relative w-9 h-[62px] rounded-[9px] p-[2px] bg-gradient-to-br from-zinc-500 via-zinc-800 to-zinc-950 shadow-lg ring-1 ring-white/15 shrink-0">
          <span className="absolute -left-[2px] top-3 w-[1.5px] h-2.5 bg-zinc-500 rounded-l" />
          <span className="absolute -left-[2px] top-6 w-[1.5px] h-3.5 bg-zinc-500 rounded-l" />
          <span className="absolute -right-[2px] top-4 w-[1.5px] h-4 bg-zinc-500 rounded-r" />
          <div className="w-full h-full rounded-[7px] bg-black p-[1.5px] flex flex-col">
            <div className="w-full h-full rounded-[5.5px] bg-gradient-to-b from-zinc-100 to-zinc-200 relative overflow-hidden flex flex-col items-center pt-1 px-1">
              <div className="w-3.5 h-1 rounded-full bg-black mb-1" />
              <div className="grid grid-cols-3 gap-0.5 w-full mt-0.5">
                <div className="h-3 rounded-[1px] bg-amber-400" />
                <div className="h-3 rounded-[1px] bg-rose-500" />
                <div className="h-3 rounded-[1px] bg-blue-500" />
              </div>
              <div className="w-full h-1.5 rounded-[1px] bg-sky-500/30 mt-1" />
              <div className="mt-auto mb-0.5 w-3.5 h-[1.5px] rounded-full bg-black/60" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-left">
          <span className="text-[10px] font-black text-white/90 tracking-tight">Titanium Frame · 9:19.5</span>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2a2b30] ring-1 ring-white/30" title="深空黑钛" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#cbc7be] ring-1 ring-white/30" title="原色钛金属" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#eef1f5] ring-1 ring-white/30" title="月光白钛" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#d4bfa9] ring-1 ring-white/30" title="沙漠金钛" />
            <span className="text-[9px] text-white/45 font-mono ml-1">灵动岛 + 状态栏</span>
          </div>
        </div>
      </div>
    ),
    createElements: ({ nextZ, generateId }) => [
      {
        id: `widget-device-${generateId()}`,
        type: 'device',
        content: 'iPhone 16 Pro 样机',
        deviceModel: 'iphone-pro',
        deviceFinish: 'space-black',
        deviceOrientation: 'portrait',
        deviceShowNotch: true,
        deviceSafeArea: true,
        deviceShowStatusBar: true,
        deviceScreenBgMode: 'auto',
        deviceStatusTheme: 'auto',
        deviceShowHomeBar: true,
        deviceShowGlare: false,
        deviceTimeText: '9:41',
        imageUrl: getDefaultDeviceSampleUrl('iphone-pro', 0),
        objectFit: 'fill',
        widthPct: 46,
        x: 27,
        y: 10,
        zIndex: nextZ,
        shadowLevel: 3,
      },
    ],
  },

  // D2. MacBook Pro 16" 逼真笔记本样机
  {
    id: 'widget-device-macbook',
    name: 'MacBook Pro 样机',
    category: 'device',
    categoryLabel: '设备样机',
    tag: 'Mac 旗舰本',
    description: 'Liquid Retina XDR 刘海屏 · 一体成型铝合金凹槽底座 · 桌面接地投影',
    renderPreview: () => (
      <div className="flex items-center gap-3 select-none py-0.5">
        <div className="flex flex-col items-center shrink-0">
          <div className="w-20 h-[48px] rounded-t-[5px] p-[2px] bg-[#1a1b20] ring-1 ring-white/25 relative overflow-hidden">
            <div className="w-full h-full rounded-t-[3px] bg-gradient-to-br from-slate-100 via-slate-200 to-indigo-100 relative flex flex-col items-center">
              <div className="w-4 h-1 bg-black rounded-b-[2px]" />
              <div className="grid grid-cols-3 gap-1 w-4/5 my-auto">
                <div className="h-4 rounded-[2px] bg-white shadow-sm" />
                <div className="h-4 rounded-[2px] bg-rose-500/80 shadow-sm" />
                <div className="h-4 rounded-[2px] bg-white shadow-sm" />
              </div>
            </div>
          </div>
          <div className="w-24 h-[5px] rounded-b-[3px] bg-gradient-to-r from-zinc-400 via-zinc-100 to-zinc-400 flex justify-center">
            <div className="w-4 h-[2px] bg-zinc-500 rounded-b" />
          </div>
        </div>
        <div className="flex flex-col gap-1 text-left">
          <span className="text-[10px] font-black text-white/90 tracking-tight">MacBook Pro 16&quot;</span>
          <span className="text-[9px] text-white/45">银色 / 深空黑 · 16:10 桌面展示</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, generateId }) => [
      {
        id: `widget-device-${generateId()}`,
        type: 'device',
        content: 'MacBook Pro 样机',
        deviceModel: 'macbook-pro',
        deviceFinish: 'natural-titanium',
        deviceShowNotch: true,
        deviceSafeArea: true,
        deviceShowStatusBar: false,
        deviceScreenBgMode: 'auto',
        deviceStatusTheme: 'auto',
        deviceShowGlare: false,
        deviceTimeText: '9:41',
        imageUrl: getDefaultDeviceSampleUrl('macbook-pro', 0),
        objectFit: 'fill',
        widthPct: 84,
        x: 8,
        y: 22,
        zIndex: nextZ,
        shadowLevel: 3,
      },
    ],
  },

  // D3. iPad Pro M4 全面屏样机
  {
    id: 'widget-device-ipad',
    name: 'iPad Pro 全面屏样机',
    category: 'device',
    categoryLabel: '设备样机',
    tag: '平板横竖屏',
    description: 'M4 超薄等宽金属边框 · 支持竖屏阅读与横屏生产力一键切换',
    renderPreview: () => (
      <div className="flex items-center gap-3 select-none py-0.5">
        <div className="w-12 h-[58px] rounded-[7px] p-[2.5px] bg-gradient-to-br from-zinc-500 via-zinc-800 to-black ring-1 ring-white/20 shadow-md shrink-0">
          <div className="w-full h-full rounded-[4.5px] bg-gradient-to-br from-amber-50 to-rose-100 p-1 flex flex-col justify-between">
            <div className="w-1/2 h-1 rounded-full bg-zinc-800/30" />
            <div className="grid grid-cols-2 gap-0.5">
              <div className="h-4 rounded-[2px] bg-white/90" />
              <div className="h-4 rounded-[2px] bg-zinc-900/80" />
            </div>
            <div className="w-4 h-[1.5px] mx-auto rounded-full bg-black/50" />
          </div>
        </div>
        <div className="flex flex-col gap-1 text-left">
          <span className="text-[10px] font-black text-white/90 tracking-tight">iPad Pro M4</span>
          <span className="text-[9px] text-white/45">Tandem OLED · 竖屏 / 横屏切换</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, generateId }) => [
      {
        id: `widget-device-${generateId()}`,
        type: 'device',
        content: 'iPad Pro 样机',
        deviceModel: 'ipad-pro',
        deviceFinish: 'space-black',
        deviceOrientation: 'portrait',
        deviceShowNotch: true,
        deviceSafeArea: true,
        deviceShowStatusBar: true,
        deviceScreenBgMode: 'auto',
        deviceStatusTheme: 'auto',
        deviceShowHomeBar: true,
        deviceShowGlare: false,
        deviceTimeText: '9:41',
        imageUrl: getDefaultDeviceSampleUrl('ipad-pro', 1),
        objectFit: 'fill',
        widthPct: 58,
        x: 21,
        y: 14,
        zIndex: nextZ,
        shadowLevel: 3,
      },
    ],
  },

  // D4. Apple Studio Display 5K 显示器样机
  {
    id: 'widget-device-display',
    name: 'Studio Display 显示器',
    category: 'device',
    categoryLabel: '设备样机',
    tag: '5K 桌面大屏',
    description: '27 英寸窄黑边玻璃屏幕 + 精密阳极氧化铝 L 型支架，适合桌面软件海报',
    renderPreview: () => (
      <div className="flex items-center gap-3 select-none py-0.5">
        <div className="flex flex-col items-center shrink-0">
          <div className="w-20 h-[44px] rounded-[4px] p-[2.5px] bg-[#141519] ring-1 ring-white/25">
            <div className="w-full h-full bg-gradient-to-tr from-sky-100 via-white to-rose-100 rounded-[1.5px] flex items-center justify-center">
              <span className="text-[7px] font-black text-slate-800 tracking-wider">5K DISPLAY</span>
            </div>
          </div>
          <div className="w-4 h-2.5 bg-gradient-to-r from-zinc-400 via-zinc-100 to-zinc-400" />
          <div className="w-9 h-[2.5px] rounded-full bg-zinc-300" />
        </div>
        <div className="flex flex-col gap-1 text-left">
          <span className="text-[10px] font-black text-white/90 tracking-tight">Studio Display</span>
          <span className="text-[9px] text-white/45">铝合金支架 · 16:9 高清视窗</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, generateId }) => [
      {
        id: `widget-device-${generateId()}`,
        type: 'device',
        content: 'Studio Display 样机',
        deviceModel: 'studio-display',
        deviceFinish: 'natural-titanium',
        deviceShowNotch: true,
        deviceSafeArea: true,
        deviceShowStatusBar: false,
        deviceScreenBgMode: 'auto',
        deviceStatusTheme: 'auto',
        deviceShowGlare: false,
        deviceTimeText: '9:41',
        imageUrl: getDefaultDeviceSampleUrl('studio-display', 2),
        objectFit: 'fill',
        widthPct: 82,
        x: 9,
        y: 18,
        zIndex: nextZ,
        shadowLevel: 3,
      },
    ],
  },

  // D5. macOS 原生质感窗口 / 浏览器框
  {
    id: 'widget-device-window',
    name: 'macOS 质感窗口',
    category: 'device',
    categoryLabel: '设备样机',
    tag: 'Web / SaaS 截图',
    description: '原生 macOS 红黄绿红绿灯顶栏 + 自定义域名地址栏 · 多比例自由切换',
    renderPreview: () => (
      <div className="flex items-center gap-3 select-none py-0.5">
        <div className="w-20 h-[50px] rounded-lg overflow-hidden border border-white/20 bg-white shadow-md flex flex-col shrink-0">
          <div className="h-3.5 bg-zinc-100 border-b border-zinc-200 px-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5F56]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFBD2E]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#27C93F]" />
            <span className="ml-1 flex-1 h-2 rounded bg-black/5" />
          </div>
          <div className="flex-1 bg-gradient-to-br from-slate-50 to-slate-200 flex items-center justify-center">
            <span className="text-[7px] font-mono font-bold text-slate-500">redcanvas.app</span>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-left">
          <span className="text-[10px] font-black text-white/90 tracking-tight">macOS Window</span>
          <span className="text-[9px] text-white/45">浅色 / 暗黑顶栏 · 独立域名胶囊</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, generateId }) => [
      {
        id: `widget-device-${generateId()}`,
        type: 'device',
        content: 'macOS 质感窗口',
        deviceModel: 'mac-window',
        deviceFinish: 'white-silver',
        deviceShowNotch: true,
        deviceWindowUrl: 'birthday-cake.online',
        deviceWindowAspect: '16:10',
        deviceScreenBgMode: 'auto',
        deviceShowGlare: false,
        imageUrl: getDefaultDeviceSampleUrl('mac-window', 0),
        objectFit: 'fill',
        widthPct: 80,
        x: 10,
        y: 20,
        zIndex: nextZ,
        shadowLevel: 3,
      },
    ],
  },

  // 0. 画报层叠相卡
  {
    id: 'widget-card-stack',
    name: '画报层叠相卡',
    category: 'stack',
    categoryLabel: '相卡叠放',
    tag: '多图叠放',
    description: '多图层叠卡片 · 扇形微斜 / 杂志级立体浮游阴影（整体拖拽）',
    renderPreview: (colors) => (
      <div className="relative h-12 w-28 flex items-center justify-center select-none">
        <div
          className="absolute w-12 h-14 rounded-md bg-white/20 border border-white/20 shadow-sm"
          style={{ transform: 'translate3d(-10px, 1px, 0) rotate(-9deg)' }}
        />
        <div
          className="absolute w-12 h-14 rounded-md bg-white/40 border border-white/30 shadow-md"
          style={{ transform: 'translate3d(8px, 2px, 0) rotate(8deg)' }}
        />
        <div
          className="absolute w-12 h-14 rounded-md bg-white/80 border border-white/50 shadow-xl overflow-hidden flex flex-col items-center justify-center text-[8px] font-black"
          style={{ transform: 'translate3d(0, -1px, 0) rotate(-1deg)', color: '#111827' }}
        >
          <span className="text-[7px] tracking-widest text-red-500">STACK</span>
          <span className="text-[9px]">3 PICS</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-stack-${generateId()}`,
        type: 'stack',
        content: '画报层叠相卡',
        stackImages: ['/screenshot.png', '/mockup_scene.webp', '/laptop-scene.webp'],
        stackStyle: 'fan',
        stackRotation: 8,
        stackOffset: 14,
        stackCardRadius: 14,
        stackCardAspect: '3:4',
        stackCardWidth: 190,
        widthPct: 44,
        showCountBadge: true,
        x: 18,
        y: 18,
        zIndex: nextZ,
        shadowLevel: 3,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.7)',
      },
    ],
  },

  // 0.1 拍立得记忆叠
  {
    id: 'widget-polaroid-stack',
    name: '拍立得记忆叠',
    category: 'stack',
    categoryLabel: '相卡叠放',
    tag: '白框相纸',
    description: '经典拍立得白框相纸叠放 · 质感旅行生活日记（整体拖拽）',
    renderPreview: (colors) => (
      <div className="relative h-12 w-28 flex items-center justify-center select-none">
        <div
          className="absolute w-12 h-14 bg-white p-0.5 pb-2 shadow-sm rounded-sm"
          style={{ transform: 'translate3d(-9px, 1px, 0) rotate(-8deg)' }}
        >
          <div className="w-full h-full bg-neutral-200 rounded-[1px]" />
        </div>
        <div
          className="absolute w-12 h-14 bg-white p-0.5 pb-2 shadow-md rounded-sm"
          style={{ transform: 'translate3d(7px, 2px, 0) rotate(7deg)' }}
        >
          <div className="w-full h-full bg-neutral-300 rounded-[1px]" />
        </div>
        <div
          className="absolute w-12 h-14 bg-white p-0.5 pb-2 shadow-xl rounded-sm flex flex-col justify-between"
          style={{ transform: 'translate3d(0, -1px, 0) rotate(-1deg)' }}
        >
          <div className="w-full h-full bg-rose-100 rounded-[1px] flex items-center justify-center text-[7px] font-black text-rose-500">
            POLA
          </div>
          <div className="text-[5px] text-center font-mono text-neutral-400">#01</div>
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-stack-${generateId()}`,
        type: 'stack',
        content: '拍立得记忆叠',
        stackImages: ['/mockup_scene.webp', '/laptop-scene.webp', '/screenshot.png'],
        stackStyle: 'polaroid',
        stackRotation: 9,
        stackOffset: 12,
        stackCardRadius: 6,
        stackCardAspect: '3:4',
        stackCardWidth: 190,
        widthPct: 44,
        showCountBadge: true,
        x: 18,
        y: 18,
        zIndex: nextZ,
        shadowLevel: 3,
        borderWidth: 0,
        borderColor: 'transparent',
      },
    ],
  },

  // 1. 杂志经典时间戳
  {
    id: 'widget-timestamp-classic',
    name: '杂志经典时间戳',
    category: 'timestamp',
    categoryLabel: '时间戳',
    tag: '经典排版',
    description: '年·月·日 + 星期中英双语 · 顶部极简装饰条',
    renderPreview: (colors) => (
      <div className="flex flex-col gap-1 text-left font-sans select-none">
        <span className="w-5 h-0.5 rounded-full" style={{ backgroundColor: colors.accent }} />
        <div
          className="text-xs font-black tracking-wider leading-none"
          style={{ color: colors.textPrimary }}
        >
          2026年10月10日
        </div>
        <div
          className="flex items-center gap-1 text-[9px] font-bold opacity-80"
          style={{ color: colors.textSecondary }}
        >
          <span>星期六</span>
          <span>·</span>
          <span className="tracking-widest font-black">SAT</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-timestamp-${generateId()}`,
        type: 'timestamp',
        timestampStyle: 'magazine',
        content: '',
        x: 12,
        y: 10,
        zIndex: nextZ,
        color: colors.textPrimary,
        accentColor: colors.accent,
        fontFamily: fontFamily || 'xiaolai',
        fontSize: 14,
        fontWeight: 800,
        shadowLevel: 0,
        showYear: true,
        showWeekday: true,
      },
    ],
  },

  // 2. 打卡记录戳 (小红书 REC 风格)
  {
    id: 'widget-timestamp-checkin',
    name: '打卡记录戳',
    category: 'timestamp',
    categoryLabel: '时间戳',
    tag: '打卡利器',
    description: '小红书 REC 药丸徽章 + 醒目大号日期',
    renderPreview: (colors) => (
      <div className="flex flex-col gap-1.5 text-left select-none">
        <div
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-black w-max"
          style={{ backgroundColor: colors.accent, color: '#ffffff' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span>REC · DAILY</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-black" style={{ color: colors.textPrimary }}>
          <span>10月10日</span>
          <span className="opacity-40">/</span>
          <span className="text-[9px] opacity-75 font-mono">SAT</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-timestamp-${generateId()}`,
        type: 'timestamp',
        timestampStyle: 'checkin',
        subText: 'REC · DAILY',
        content: '',
        x: 12,
        y: 10,
        zIndex: nextZ,
        color: colors.textPrimary,
        accentColor: colors.accent,
        fontFamily: fontFamily || 'xiaolai',
        fontSize: 14,
        fontWeight: 800,
        shadowLevel: 0,
        showYear: false,
        showWeekday: true,
      },
    ],
  },

  // 3. 拍立得胶片签
  {
    id: 'widget-timestamp-polaroid',
    name: '拍立得胶片签',
    category: 'timestamp',
    categoryLabel: '时间戳',
    tag: '胶片复古',
    description: '胶片标签 # PHOTO LOG + 等宽点阵日期',
    renderPreview: (colors) => (
      <div className="flex flex-col gap-1 text-left select-none">
        <div
          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-bold border w-max"
          style={{ color: colors.textPrimary, borderColor: colors.textSecondary }}
        >
          <span className="opacity-50">#</span>
          <span>PHOTO LOG</span>
        </div>
        <div className="text-[11px] font-mono font-black tracking-widest" style={{ color: colors.textPrimary }}>
          2026.10.10
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-timestamp-${generateId()}`,
        type: 'timestamp',
        timestampStyle: 'polaroid',
        subText: 'PHOTO LOG',
        content: '',
        x: 12,
        y: 10,
        zIndex: nextZ,
        color: colors.textPrimary,
        accentColor: colors.accent,
        fontFamily: fontFamily || 'xiaolai',
        fontSize: 14,
        fontWeight: 800,
        shadowLevel: 0,
        showYear: true,
        showWeekday: true,
      },
    ],
  },

  // 4. 极简数字戳
  {
    id: 'widget-timestamp-minimal',
    name: '极简数字戳',
    category: 'timestamp',
    categoryLabel: '时间戳',
    tag: '画册极简',
    description: '特粗斜杠月/日 + 侧边英文月份与年份',
    renderPreview: (colors) => (
      <div className="flex items-center gap-2 select-none">
        <div className="text-base font-black leading-none" style={{ color: colors.textPrimary }}>
          10 / 10
        </div>
        <div className="flex flex-col text-[8px] border-l pl-1.5 font-bold leading-tight" style={{ color: colors.textSecondary }}>
          <span>2026</span>
          <span className="font-black">OCT · SAT</span>
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-timestamp-${generateId()}`,
        type: 'timestamp',
        timestampStyle: 'minimal',
        content: '',
        x: 12,
        y: 10,
        zIndex: nextZ,
        color: colors.textPrimary,
        accentColor: colors.accent,
        fontFamily: fontFamily || 'xiaolai',
        fontSize: 16,
        fontWeight: 900,
        shadowLevel: 0,
        showYear: true,
        showWeekday: true,
      },
    ],
  },

  // 5. 复古印章戳
  {
    id: 'widget-timestamp-stamp',
    name: '复古印章戳',
    category: 'timestamp',
    categoryLabel: '时间戳',
    tag: '印章美学',
    description: '双圈复古印章徽标与内嵌居中日期',
    renderPreview: (colors) => (
      <div
        className="flex flex-col items-center justify-center p-1.5 rounded-lg border-2 text-[9px] font-black select-none w-max"
        style={{ borderColor: colors.accent, color: colors.textPrimary }}
      >
        <span className="text-[7px] tracking-widest uppercase" style={{ color: colors.accent }}>★ DAILY CHECK ★</span>
        <span className="font-mono text-[10px] mt-0.5">2026.10.10</span>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-timestamp-${generateId()}`,
        type: 'timestamp',
        timestampStyle: 'stamp',
        subText: 'DAILY CHECK',
        content: '',
        x: 12,
        y: 10,
        zIndex: nextZ,
        color: colors.textPrimary,
        accentColor: colors.accent,
        fontFamily: fontFamily || 'xiaolai',
        fontSize: 14,
        fontWeight: 800,
        shadowLevel: 0,
        showYear: true,
        showWeekday: true,
      },
    ],
  },

  // 6. 杂志主副标题组合控件
  {
    id: 'widget-headline-combo',
    name: '主副标题组合',
    category: 'typography',
    categoryLabel: '主副标题',
    tag: '排版重心',
    description: '杂志特大号主标题 + 描述副标题与装饰标线（统一拖拽）',
    renderPreview: (colors) => (
      <div className="flex flex-col gap-1 text-left select-none">
        <div className="text-xs font-black tracking-tight leading-none" style={{ color: colors.textPrimary }}>
          极简设计理念
        </div>
        <span className="w-5 h-0.5 rounded-full" style={{ backgroundColor: colors.accent }} />
        <div className="text-[9px] opacity-75 line-clamp-1 leading-none" style={{ color: colors.textSecondary }}>
          让复杂信息回归纯粹与克制
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-headline-${generateId()}`,
        type: 'headline',
        content: '杂志核心标题',
        subtitle: '副标题说明段落 · 突出关键信息与细节描述',
        showLine: true,
        textAlign: 'left',
        x: 12,
        y: 62,
        zIndex: nextZ,
        color: colors.textPrimary,
        titleColor: colors.textPrimary,
        subtitleColor: colors.textSecondary,
        accentColor: colors.accent,
        fontFamily: fontFamily || 'xiaolai',
        fontSize: 28,
        fontWeight: 900,
        shadowLevel: 0,
      },
    ],
  },

  // 7. 灵感备忘便签卡
  {
    id: 'widget-memo-card',
    name: '灵感备忘便签',
    category: 'card',
    categoryLabel: '便签卡片',
    tag: '卡片注释',
    description: '顶部分类徽标 + 气泡卡片便签正文（统一拖拽）',
    renderPreview: (colors) => (
      <div className="flex flex-col gap-1 text-left select-none">
        <div
          className="px-1.5 py-0.5 rounded-full text-[8px] font-black w-max"
          style={{ backgroundColor: colors.badgeBg, color: '#ffffff' }}
        >
          NOTE
        </div>
        <div
          className="p-1.5 rounded-xl border text-[9px] leading-snug"
          style={{
            backgroundColor: colors.cardBg,
            borderColor: colors.cardBorder,
            color: colors.textPrimary,
          }}
        >
          记录今天的设计灵感与生活碎碎念 ☕
        </div>
      </div>
    ),
    createElements: ({ nextZ, colors, fontFamily, generateId }) => [
      {
        id: `widget-memo-${generateId()}`,
        type: 'memo',
        content: '记录今天的设计灵感与生活碎碎念 ☕',
        badgeText: 'NOTE',
        badgeBg: colors.badgeBg,
        bgColor: colors.cardBg,
        borderColor: colors.cardBorder,
        color: colors.textPrimary,
        x: 12,
        y: 15,
        zIndex: nextZ,
        fontFamily: fontFamily || 'xiaolai',
        fontSize: 13,
        fontWeight: 500,
        shadowLevel: 2,
      },
    ],
  },

  // 8. 灵活拼图控件（四宫格 / 九宫格 / 自定义行列）
  {
    id: 'widget-collage-grid',
    name: '灵活宫格拼图',
    category: 'collage',
    categoryLabel: '拼图宫格',
    tag: '支持独立工坊',
    description: '四宫格、九宫格、异形三拼及自定义行列 · 自由调节 Padding、Gap 与圆角',
    renderPreview: () => (
      <div className="flex items-center gap-3 select-none py-0.5">
        <div className="w-14 h-14 rounded-lg bg-white p-1 grid grid-cols-2 grid-rows-2 gap-1 shrink-0 shadow-md">
          <div className="rounded-[3px] bg-gradient-to-br from-rose-300 to-orange-300" />
          <div className="rounded-[3px] bg-gradient-to-br from-sky-300 to-indigo-300" />
          <div className="rounded-[3px] bg-gradient-to-br from-emerald-300 to-teal-400" />
          <div className="rounded-[3px] bg-gradient-to-br from-amber-300 to-yellow-400" />
        </div>
        <div className="text-left space-y-1">
          <div className="text-[10px] font-black text-white/90">2×2 · 3×3 · 自定义行列</div>
          <div className="text-[9px] text-white/45">支持批量传图 · 调节 Padding / Gap</div>
        </div>
      </div>
    ),
    createElements: ({ nextZ, generateId }) => [
      {
        id: `widget-collage-${generateId()}`,
        type: 'collage',
        content: '宫格拼图',
        collageLayout: '2x2',
        collageImages: ['/screenshot.png', '/mockup_scene.webp', '/laptop-scene.webp', '/screenshot.png'],
        collageGap: 8,
        collagePadding: 12,
        collageCellRadius: 8,
        collageAspect: '1:1',
        borderRadius: 16,
        bgColor: '#ffffff',
        objectFit: 'cover',
        widthPct: 72,
        x: 14,
        y: 16,
        zIndex: nextZ,
        shadowLevel: 2,
      },
    ],
  },

  // 9. 艺术收藏卡片（6 款复古杂志/海报/古诗/社交卡版式）
  {
    id: 'widget-art-card',
    name: '艺术收藏卡片',
    category: 'artcard',
    categoryLabel: '艺术收藏卡',
    tag: '6 款版式 · 独立工坊',
    description: '三栏杂志 / 复古海报 / 社交动态 / 竖排古诗 / 暖橘编辑 / 古典画册六大版式',
    renderPreview: () => (
      <div className="flex items-center gap-3 select-none py-0.5">
        <div className="w-11 h-14 rounded-lg bg-[#262523] p-1 flex flex-col justify-between border border-white/15 shrink-0 shadow-md">
          <div className="w-full h-8 rounded-[4px] bg-gradient-to-br from-amber-200/70 to-stone-500/80" />
          <div className="space-y-0.5 px-0.5">
            <div className="w-3/4 h-1.5 rounded-full bg-[#ece8df]" />
            <div className="flex gap-0.5">
              <span className="flex-1 h-1 rounded-full bg-white/25" />
              <span className="flex-1 h-1 rounded-full bg-white/25" />
            </div>
          </div>
        </div>
        <div className="text-left space-y-1">
          <div className="text-[10px] font-black text-white/90">Editorial Collectible Card</div>
          <div className="text-[9px] text-white/45">复古纸质颗粒 · 6 种高级排版</div>
        </div>
      </div>
    ),
    createElements: ({ nextZ, fontFamily, generateId }) => [
      {
        id: `widget-artcard-${generateId()}`,
        type: 'artcard',
        content: '艺术收藏卡片',
        artCardStyle: 'poster',
        artCardPadding: 14,
        artCardImageRadius: 14,
        artCardImageAspect: '1:1',
        artCardShowGrain: true,
        imageUrl: '/screenshot.png',
        bgColor: '#262523',
        color: '#ece8df',
        accentColor: '#d6d0c4',
        borderRadius: 22,
        widthPct: 64,
        x: 18,
        y: 12,
        zIndex: nextZ,
        fontFamily: fontFamily || 'song',
        shadowLevel: 3,
      },
    ],
  },
];
