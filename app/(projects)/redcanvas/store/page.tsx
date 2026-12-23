'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CollageWidgetBlock } from '../components/plog/CollageWidgetBlock';
import { ArtCardWidgetBlock, ART_CARD_PRESETS } from '../components/plog/ArtCardWidgetBlock';
import { DeviceWidgetBlock } from '../components/plog/DeviceWidgetBlock';
import type { ArtCardStyleId, CollageLayoutId, DeviceModel, PlogElement } from '../types';

type StoreCategory = 'all' | 'device' | 'card' | 'collage';

const DEMO_IMAGES = [
  '/screenshot.png',
  '/mockup_scene.webp',
  '/laptop-scene.webp',
  '/screenshot.png',
  '/mockup_scene.webp',
  '/laptop-scene.webp',
  '/screenshot.png',
  '/mockup_scene.webp',
  '/laptop-scene.webp',
];

interface StoreTemplateItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'device' | 'card' | 'collage';
  href: string;
  footerLabel: string;
  renderPreview: () => React.ReactNode;
}

function makeArtCardElement(styleId: ArtCardStyleId): PlogElement {
  const preset = ART_CARD_PRESETS.find((p) => p.id === styleId) || ART_CARD_PRESETS[0];
  return {
    id: `store-card-${styleId}`,
    type: 'artcard',
    content: preset.name,
    x: 0,
    y: 0,
    zIndex: 1,
    artCardStyle: styleId,
    artCardPadding: 11,
    artCardImageRadius: 11,
    artCardImageAspect: '1:1',
    artCardShowGrain: true,
    imageUrl:
      styleId === 'magazine'
        ? '/mockup_scene.webp'
        : styleId === 'social'
        ? '/laptop-scene.webp'
        : '/screenshot.png',
    bgColor: preset.bgColor,
    color: preset.color,
    accentColor: preset.accentColor,
    borderRadius: 18,
    shadowLevel: 2,
  };
}

function makeCollageElement(layout: CollageLayoutId, aspect: PlogElement['collageAspect'] = '1:1'): PlogElement {
  return {
    id: `store-collage-${layout}`,
    type: 'collage',
    content: '拼图模板',
    x: 0,
    y: 0,
    zIndex: 1,
    collageLayout: layout,
    collageImages: DEMO_IMAGES,
    collageGap: layout === '3x3' ? 5 : 7,
    collagePadding: 10,
    collageCellRadius: 7,
    collageAspect: aspect,
    borderRadius: 16,
    bgColor: '#f5f5f7',
    objectFit: 'cover',
    shadowLevel: 1,
  };
}

function makeDeviceElement(model: DeviceModel): PlogElement {
  return {
    id: `store-device-${model}`,
    type: 'device',
    content: model,
    x: 0,
    y: 0,
    zIndex: 1,
    deviceModel: model,
    deviceFinish: model === 'macbook-pro' || model === 'studio-display' ? 'white-silver' : 'space-black',
    deviceOrientation: 'portrait',
    deviceShowNotch: true,
    deviceSafeArea: true,
    deviceShowStatusBar: model === 'iphone-pro' || model === 'ipad-pro',
    deviceScreenBgMode: 'auto',
    deviceStatusTheme: 'auto',
    deviceShowHomeBar: model === 'iphone-pro',
    deviceShowGlare: false,
    deviceTimeText: '9:41',
    deviceWindowUrl: 'redcanvas.app',
    deviceWindowAspect: '16:10',
    imageUrl: '/screenshot.png',
    objectFit: 'contain',
    shadowLevel: 2,
  };
}

const DEVICE_ITEMS: Array<{
  model: DeviceModel;
  title: string;
  subtitle: string;
  previewWidth: string;
}> = [
  { model: 'iphone-pro', title: 'iPhone 16 Pro 样机', subtitle: '设备样机 · 钛金属旗舰手机', previewWidth: 'w-[126px]' },
  { model: 'macbook-pro', title: 'MacBook Pro 样机', subtitle: '设备样机 · 16" Liquid Retina XDR', previewWidth: 'w-[250px]' },
  { model: 'ipad-pro', title: 'iPad Pro M4 样机', subtitle: '设备样机 · 超窄全面屏平板', previewWidth: 'w-[175px]' },
  { model: 'studio-display', title: 'Studio Display 样机', subtitle: '设备样机 · 27" 5K 桌面显示器', previewWidth: 'w-[235px]' },
  { model: 'mac-window', title: 'macOS 窗口样机', subtitle: '设备样机 · 原生浏览器窗口', previewWidth: 'w-[240px]' },
];

const COLLAGE_ITEMS: Array<{
  layout: CollageLayoutId;
  title: string;
  subtitle: string;
  aspect?: PlogElement['collageAspect'];
}> = [
  { layout: '2x2', title: '四宫格拼图', subtitle: '拼图模板 · 2×2 均分' },
  { layout: '3x3', title: '九宫格拼图', subtitle: '拼图模板 · 3×3 均分' },
  { layout: '1+2', title: '左一右二拼图', subtitle: '拼图模板 · 非对称三图' },
  { layout: '2+1', title: '上二下一拼图', subtitle: '拼图模板 · 宽幅底图' },
  { layout: '1x2', title: '左右双拼', subtitle: '拼图模板 · 1×2 对比', aspect: '4:3' },
  { layout: '2x3', title: '六宫格拼图', subtitle: '拼图模板 · 2×3 竖版', aspect: '3:4' },
];

const ALL_TEMPLATES: StoreTemplateItem[] = [
  // 5 款设备样机模板
  ...DEVICE_ITEMS.map((item) => ({
    id: `device-${item.model}`,
    title: item.title,
    subtitle: item.subtitle,
    category: 'device' as const,
    href: `/device?model=${encodeURIComponent(item.model)}`,
    footerLabel: '免费使用',
    renderPreview: () => (
      <div className={`${item.previewWidth} mx-auto`}>
        <DeviceWidgetBlock
          element={makeDeviceElement(item.model)}
          themeGradient={{ start: '#e2e8f0', end: '#cbd5e1' }}
        />
      </div>
    ),
  })),
  // 6 款收藏卡片排版模板
  ...ART_CARD_PRESETS.map((preset) => ({
    id: `card-${preset.id}`,
    title: preset.name,
    subtitle: `收藏卡片 · ${preset.tagline}`,
    category: 'card' as const,
    href: `/card?style=${encodeURIComponent(preset.id)}`,
    footerLabel: '免费使用',
    renderPreview: () => (
      <div className="w-[205px] mx-auto">
        <ArtCardWidgetBlock element={makeArtCardElement(preset.id)} effectiveBg="#ffffff" />
      </div>
    ),
  })),
  // 6 款拼图排版模板
  ...COLLAGE_ITEMS.map((item) => ({
    id: `collage-${item.layout}`,
    title: item.title,
    subtitle: item.subtitle,
    category: 'collage' as const,
    href: `/collage?layout=${encodeURIComponent(item.layout)}`,
    footerLabel: '免费使用',
    renderPreview: () => (
      <div className="w-[215px] mx-auto">
        <CollageWidgetBlock
          element={makeCollageElement(item.layout, item.aspect || '1:1')}
          effectiveBg="#ffffff"
        />
      </div>
    ),
  })),
];

export default function StorePage() {
  const [category, setCategory] = useState<StoreCategory>('all');

  const visibleItems =
    category === 'all'
      ? ALL_TEMPLATES
      : ALL_TEMPLATES.filter((item) => item.category === category);

  return (
    <div className="min-h-screen bg-[#f5f5f7] dark:bg-[#0a0a0a] text-[#1d1d1f] dark:text-white transition-colors">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-12 pb-24">
        {/* 顶部标题与极简分类筛选 */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
              模板商店
            </h1>
            <p className="text-sm text-[#6e6e73] dark:text-white/55 mt-2">
              选择喜欢的排版模板，进入独立工坊替换图片即刻成图。
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { id: 'all', label: '全部模板' },
                { id: 'device', label: '设备样机' },
                { id: 'card', label: '收藏卡片' },
                { id: 'collage', label: '宫格拼图' },
              ] as const
            ).map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] shadow-sm'
                      : 'bg-white dark:bg-[#141417] text-[#6e6e73] dark:text-white/60 hover:text-[#1d1d1f] dark:hover:text-white border border-black/[0.06] dark:border-white/[0.08]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* 纯白 / 暗黑双模圆角画廊卡片网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group bg-white dark:bg-[#141417] rounded-[24px] p-7 flex flex-col justify-between min-h-[430px] border border-transparent dark:border-white/[0.07] shadow-[0_4px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] hover:shadow-[0_18px_40px_rgba(0,0,0,0.09)] dark:hover:border-white/[0.16] hover:-translate-y-1 transition-all duration-300"
            >
              {/* 左上角：醒目模板名称 + 分类副标题 */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[19px] font-bold tracking-tight text-[#1d1d1f] dark:text-white leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-[13px] text-[#86868b] dark:text-white/45 mt-1">
                    {item.subtitle}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#f5f5f7] dark:bg-white/[0.07] text-[#6e6e73] dark:text-white/60 shrink-0">
                  {item.category === 'device' ? '样机' : item.category === 'card' ? '收藏卡' : '拼图'}
                </span>
              </div>

              {/* 中央：模板实时实体预览 */}
              <div className="my-7 flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.02]">
                {item.renderPreview()}
              </div>

              {/* 底部：免费标识与进入操作 */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[15px] font-medium text-[#1d1d1f] dark:text-white/90">
                  {item.footerLabel}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#86868b] dark:text-white/45 group-hover:text-[#1d1d1f] dark:group-hover:text-white transition-colors">
                  <span>立即制作</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
