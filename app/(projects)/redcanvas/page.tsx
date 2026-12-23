'use client';

import React from 'react';
import Link from 'next/link';
import { Analytics } from '@vercel/analytics/react';
import { ArrowUpRight, Sparkles, SlidersHorizontal } from 'lucide-react';
import { APP_CONFIG } from './config';
import { DeviceWidgetBlock } from './components/plog/DeviceWidgetBlock';
import { ArtCardWidgetBlock } from './components/plog/ArtCardWidgetBlock';
import { CollageWidgetBlock } from './components/plog/CollageWidgetBlock';
import type { PlogElement } from './types';

const HERO_IPHONE: PlogElement = {
  id: 'home-hero-iphone',
  type: 'device',
  content: 'iPhone 16 Pro',
  x: 0,
  y: 0,
  zIndex: 1,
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
  imageUrl: 'https://www.birthday-cake.online/screenshots/zh/mobile/home.jpg',
  objectFit: 'fill',
  shadowLevel: 2,
};

const HERO_MACBOOK: PlogElement = {
  id: 'home-card-macbook',
  type: 'device',
  content: 'MacBook Pro',
  x: 0,
  y: 0,
  zIndex: 1,
  deviceModel: 'macbook-pro',
  deviceFinish: 'white-silver',
  deviceOrientation: 'portrait',
  deviceShowNotch: true,
  deviceSafeArea: true,
  deviceShowStatusBar: false,
  deviceScreenBgMode: 'auto',
  deviceStatusTheme: 'auto',
  imageUrl: 'https://www.birthday-cake.online/screenshots/zh/desktop/home.jpg',
  objectFit: 'fill',
  shadowLevel: 2,
};

const HERO_ARTCARD: PlogElement = {
  id: 'home-hero-card',
  type: 'artcard',
  content: '复古海报卡',
  x: 0,
  y: 0,
  zIndex: 1,
  artCardStyle: 'poster',
  artCardPadding: 11,
  artCardImageRadius: 11,
  artCardImageAspect: '1:1',
  artCardShowGrain: true,
  imageUrl: '/mockup_scene.webp',
  bgColor: '#262523',
  color: '#ece8df',
  accentColor: '#d6d0c4',
  borderRadius: 18,
  shadowLevel: 2,
};

const HERO_COLLAGE: PlogElement = {
  id: 'home-hero-collage',
  type: 'collage',
  content: '四宫格拼图',
  x: 0,
  y: 0,
  zIndex: 1,
  collageLayout: '1+2',
  collageImages: ['/screenshot.png', '/mockup_scene.webp', '/laptop-scene.webp'],
  collageGap: 6,
  collagePadding: 9,
  collageCellRadius: 7,
  collageAspect: '1:1',
  borderRadius: 16,
  bgColor: '#f5f5f7',
  objectFit: 'cover',
  shadowLevel: 1,
};

const TOOL_CARDS = [
  {
    id: 'device',
    title: '设备样机工坊',
    subtitle: 'iPhone / MacBook / iPad / 窗口套壳',
    badge: '样机',
    href: '/device',
    renderPreview: () => (
      <div className="w-[230px] mx-auto">
        <DeviceWidgetBlock
          element={HERO_MACBOOK}
          themeGradient={{ start: '#fed7aa', end: '#fda4af' }}
        />
      </div>
    ),
  },
  {
    id: 'card',
    title: '收藏卡片工坊',
    subtitle: '六大版式与卡纸色板自由组合',
    badge: '收藏卡',
    href: '/card',
    renderPreview: () => (
      <div className="w-[185px] mx-auto">
        <ArtCardWidgetBlock element={HERO_ARTCARD} effectiveBg="#ffffff" />
      </div>
    ),
  },
  {
    id: 'collage',
    title: '宫格拼图工坊',
    subtitle: '四宫格、九宫格与自定义行列拼贴',
    badge: '拼图',
    href: '/collage',
    renderPreview: () => (
      <div className="w-[195px] mx-auto">
        <CollageWidgetBlock element={HERO_COLLAGE} effectiveBg="#ffffff" />
      </div>
    ),
  },
];

export default function HomePage() {
  return (
    <>
      <Analytics />

      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: APP_CONFIG.appName,
              description: APP_CONFIG.appDescription,
              url: APP_CONFIG.baseUrl,
              applicationCategory: 'DesignApplication',
              operatingSystem: 'All',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'CNY',
                availability: 'https://schema.org/InStock',
              },
              author: {
                '@type': 'Person',
                name: '花野猫',
                url: 'https://huayemao.run',
              },
            },
          ]),
        }}
      />

      <div className="min-h-screen bg-[#f5f5f7] dark:bg-[#0a0a0a] text-[#1d1d1f] dark:text-white transition-colors">
        {/* ============================================================
            1. 首屏 Hero：左精炼价值主张 + 右实机画廊展示卡
           ============================================================ */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-red-500">
                <Sparkles className="w-3.5 h-3.5" />
                <span>花野猫的 Plog 排版工具</span>
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.08] text-[#1d1d1f] dark:text-white">
                排版好看，
                <br />
                不用费劲。
              </h1>

              <p className="text-base text-[#6e6e73] dark:text-white/55 leading-relaxed max-w-[46ch]">
                自动提取图片配色，集自由画布、设备样机、复古收藏卡片与多宫格拼图于一体，免费导出高清无水印成品。
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] hover:opacity-90 active:scale-[0.98] text-sm font-semibold transition-all whitespace-nowrap shadow-sm"
                >
                  <span>打开编辑器</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/store"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white dark:bg-[#141417] text-[#1d1d1f] dark:text-white border border-black/[0.08] dark:border-white/[0.1] hover:border-black/20 dark:hover:border-white/25 active:scale-[0.98] text-sm font-semibold transition-all whitespace-nowrap"
                >
                  <span>逛模板商店</span>
                </Link>
              </div>
            </div>

            {/* 右侧实机组合陈列白卡 */}
            <div className="bg-white dark:bg-[#141417] rounded-[28px] p-6 sm:p-8 border border-black/[0.04] dark:border-white/[0.07] shadow-[0_8px_32px_rgba(0,0,0,0.05)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
              <div className="grid grid-cols-2 gap-5 items-center">
                <div className="w-full max-w-[195px] mx-auto">
                  <ArtCardWidgetBlock element={HERO_ARTCARD} effectiveBg="#ffffff" />
                </div>
                <div className="flex flex-col items-center gap-5">
                  <div className="w-[125px]">
                    <DeviceWidgetBlock
                      element={HERO_IPHONE}
                      themeGradient={{ start: '#fed7aa', end: '#fda4af' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            2. 精选工坊子应用（与 /store 同款商品卡片货架）
           ============================================================ */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 py-10 lg:py-14">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
                热门创作工坊
              </h2>
              <p className="text-sm text-[#6e6e73] dark:text-white/50 mt-1.5">
                每个控件均可单独成图，选好样式替换图片即可导出。
              </p>
            </div>
            <Link
              href="/store"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1d1d1f] dark:text-white hover:text-red-500 dark:hover:text-red-400 transition-colors whitespace-nowrap shrink-0"
            >
              <span>全部模板</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TOOL_CARDS.map((card) => (
              <Link
                key={card.id}
                href={card.href}
                className="group bg-white dark:bg-[#141417] rounded-[24px] p-7 flex flex-col justify-between min-h-[410px] border border-transparent dark:border-white/[0.07] shadow-[0_4px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)] hover:shadow-[0_18px_40px_rgba(0,0,0,0.09)] dark:hover:border-white/[0.16] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[19px] font-bold tracking-tight text-[#1d1d1f] dark:text-white">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#86868b] dark:text-white/45 mt-1">
                      {card.subtitle}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-[#f5f5f7] dark:bg-white/[0.07] text-[#6e6e73] dark:text-white/60 shrink-0">
                    {card.badge}
                  </span>
                </div>

                <div className="my-7 flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.02]">
                  {card.renderPreview()}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[15px] font-medium text-[#1d1d1f] dark:text-white/90">
                    免费使用
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#86868b] dark:text-white/45 group-hover:text-[#1d1d1f] dark:group-hover:text-white transition-colors">
                    <span>立即制作</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================
            3. 三大核心能力（同体系白卡 Bento）
           ============================================================ */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-[#141417] rounded-[24px] p-7 border border-black/[0.04] dark:border-white/[0.07] shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-4">
              <div className="flex items-center gap-2">
                {['#f5f4f0', '#262523', '#4a5a54', '#243150', '#f58b60'].map((c) => (
                  <span
                    key={c}
                    className="w-6 h-6 rounded-full border border-black/10 dark:border-white/15"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">图片智能提色</h3>
              <p className="text-sm text-[#6e6e73] dark:text-white/55 leading-relaxed">
                上传或粘贴图片即刻提取主色系与高对比文字色，卡纸与背景和谐统一，无需手动调色。
              </p>
            </div>

            <div className="bg-white dark:bg-[#141417] rounded-[24px] p-7 border border-black/[0.04] dark:border-white/[0.07] shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] font-mono text-xs text-[#1d1d1f] dark:text-white/80">
                <span className="px-1 rounded bg-amber-300/70 text-[#111827]">==高亮==</span>
                <span>·</span>
                <span className="text-red-500 font-bold">[着色]</span>
                <span>·</span>
                <span>$$E=mc^2$$</span>
              </div>
              <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
                Markdown 与公式排版
              </h3>
              <p className="text-sm text-[#6e6e73] dark:text-white/55 leading-relaxed">
                文本框与收藏卡片全面支持 Markdown、快捷高亮着色与 MathJax 数学公式自动折行。
              </p>
            </div>

            <div className="bg-white dark:bg-[#141417] rounded-[24px] p-7 border border-black/[0.04] dark:border-white/[0.07] shadow-[0_4px_24px_rgba(0,0,0,0.04)] space-y-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white dark:bg-[#1d1d1f] text-[#1d1d1f] dark:text-white border border-black/10 dark:border-white/15 shadow-sm">
                  精致柔和
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-300 text-[#18181b] border-2 border-[#18181b]">
                  扁平插画
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#1d1d1f] dark:text-white">
                双设计风格一键切换
              </h3>
              <p className="text-sm text-[#6e6e73] dark:text-white/55 leading-relaxed">
                支持在柔和投影与扁平线条插画风之间全局切换，所有气泡、卡片与样机同步响应。
              </p>
            </div>
          </div>
        </section>

        {/* ============================================================
            4. 底部行动条
           ============================================================ */}
        <section className="max-w-7xl mx-auto px-6 sm:px-8 pt-6 pb-20">
          <div className="bg-white dark:bg-[#141417] rounded-[28px] p-7 sm:p-10 border border-black/[0.04] dark:border-white/[0.07] shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#1d1d1f] dark:text-white">
                准备好开始创作了吗？
              </h2>
              <p className="text-sm text-[#6e6e73] dark:text-white/55">
                无需注册登录，所有渲染与高清导出均在浏览器本地完成。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-all whitespace-nowrap shadow-sm"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>进入完整编辑器</span>
              </Link>
              <Link
                href="/store"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white hover:opacity-85 text-sm font-semibold transition-all whitespace-nowrap"
              >
                <span>浏览模板商店</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
