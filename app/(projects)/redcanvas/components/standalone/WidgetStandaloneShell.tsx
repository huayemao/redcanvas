'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Download,
  Loader2,
  Sparkles,
  LayoutGrid,
  CreditCard,
  Smartphone,
  ArrowLeft,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { resolveCanvasBackground } from '../../lib/canvasBackground';
import { exportElementToImage, waitForCanvasReady } from '../../lib/exportUtils';
import { THEME_STYLES, type ThemeStyleId } from '../../lib/themeStyle';
import { Button } from '@/components/ui/button';
import { CollapsibleSection } from '@/components/ui/collapsible';

export interface StandaloneFrameConfig {
  bgType: 'color' | 'gradient' | 'transparent';
  bgColor: string;
  gradientStart: string;
  gradientEnd: string;
  framePadding: number;
  frameRadius: number;
  cardWidth: number;
}

interface WidgetStandaloneShellProps {
  activeApp: 'collage' | 'card' | 'device';
  title: string;
  subtitle: string;
  exportFileName: string;
  themeStyle: ThemeStyleId;
  onThemeStyleChange: (style: ThemeStyleId) => void;
  frame: StandaloneFrameConfig;
  onFrameChange: (partial: Partial<StandaloneFrameConfig>) => void;
  controls: React.ReactNode;
  /** 移动端直接显示在预览图下方的必填/高频字段（如上传图片、标题），免去展开抽屉 */
  primaryControls?: React.ReactNode;
  renderWidget: (effectiveBg: string) => React.ReactNode;
}

const FRAME_PRESETS: Array<{
  label: string;
  bgType: 'color' | 'gradient' | 'transparent';
  bgColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
}> = [
  { label: '透明无框', bgType: 'transparent' },
  { label: '象牙白纸', bgType: 'color', bgColor: '#f5f4f0' },
  { label: '纯黑画廊', bgType: 'color', bgColor: '#09090b' },
  { label: '落日渐变', bgType: 'gradient', gradientStart: '#fed7aa', gradientEnd: '#fda4af' },
  { label: '暖灰渐变', bgType: 'gradient', gradientStart: '#e2e8f0', gradientEnd: '#cbd5e1' },
  { label: '暮色渐变', bgType: 'gradient', gradientStart: '#1e1b4b', gradientEnd: '#312e81' },
];

/**
 * 控件独立发布子应用通用外壳（shadcn/ui 风格）：
 * - 桌面端：左侧配置栏 + 右侧成图舞台
 * - 移动端：成图置顶全览，所有配置收纳至底部抽屉，避免误触与视觉干扰
 * - 次要的「外框与底板」默认折叠收纳
 */
export const WidgetStandaloneShell: React.FC<WidgetStandaloneShellProps> = ({
  activeApp,
  title,
  subtitle,
  exportFileName,
  themeStyle,
  onThemeStyleChange,
  frame,
  onFrameChange,
  controls,
  primaryControls,
  renderWidget,
}) => {
  const exportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const bgResolved =
    frame.bgType === 'transparent'
      ? { style: { background: 'transparent' } as React.CSSProperties, effectiveBgColor: '#09090b' }
      : resolveCanvasBackground({
          bgType: frame.bgType,
          bgColor: frame.bgColor,
          gradientStart: frame.gradientStart,
          gradientEnd: frame.gradientEnd,
        });

  const handleExport = async () => {
    if (!exportRef.current || isExporting) return;
    setIsExporting(true);
    try {
      await waitForCanvasReady(exportRef.current);
      await exportElementToImage(exportRef.current, {
        fileName: `${exportFileName}.png`,
        scale: 3,
      });
    } finally {
      setIsExporting(false);
    }
  };

  /** 左侧栏与移动端抽屉共用的配置内容 */
  const renderControlsContent = () => (
    <div className="space-y-4">
      {/* 移动端主题风格快捷切换 */}
      <div className="sm:hidden flex items-center justify-between px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">设计风格</span>
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-800">
          {THEME_STYLES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onThemeStyleChange(st.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                themeStyle === st.id
                  ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {st.name}
            </button>
          ))}
        </div>
      </div>

      {/* 核心控件配置 */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 shadow-2xs">
        {controls}
      </div>

      {/* 次要配置：外框与成图底板（默认折叠收纳，避免分散注意力） */}
      <CollapsibleSection title="外框与成图底板" hint="底色 / 留白 / 圆角">
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-3 gap-1.5">
            {FRAME_PRESETS.map((p) => {
              const active =
                frame.bgType === p.bgType &&
                (p.bgType === 'transparent' ||
                  (p.bgType === 'color' && frame.bgColor === p.bgColor) ||
                  (p.bgType === 'gradient' &&
                    frame.gradientStart === p.gradientStart &&
                    frame.gradientEnd === p.gradientEnd));
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() =>
                    onFrameChange({
                      bgType: p.bgType,
                      ...(p.bgColor ? { bgColor: p.bgColor } : {}),
                      ...(p.gradientStart ? { gradientStart: p.gradientStart } : {}),
                      ...(p.gradientEnd ? { gradientEnd: p.gradientEnd } : {}),
                    })
                  }
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {frame.bgType === 'color' && (
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                外框纯色
              </span>
              <input
                type="color"
                value={frame.bgColor}
                onChange={(e) => onFrameChange({ bgColor: e.target.value })}
                className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent"
              />
            </div>
          )}

          {frame.bgType === 'gradient' && (
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  起始色
                </span>
                <input
                  type="color"
                  value={frame.gradientStart}
                  onChange={(e) => onFrameChange({ gradientStart: e.target.value })}
                  className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  结束色
                </span>
                <input
                  type="color"
                  value={frame.gradientEnd}
                  onChange={(e) => onFrameChange({ gradientEnd: e.target.value })}
                  className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
                <span>外框留白</span>
                <span className="font-mono">{frame.framePadding}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={88}
                value={frame.framePadding}
                onChange={(e) => onFrameChange({ framePadding: Number(e.target.value) })}
                className="w-full accent-red-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400 mb-1">
                <span>外框圆角</span>
                <span className="font-mono">{frame.frameRadius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={48}
                value={frame.frameRadius}
                onChange={(e) => onFrameChange({ frameRadius: Number(e.target.value) })}
                className="w-full accent-red-500"
              />
            </div>
          </div>
        </div>
      </CollapsibleSection>
    </div>
  );

  return (
    <div className="rc-editor-chrome min-h-screen bg-[#f5f5f7] dark:bg-[#09090b] text-[#1d1d1f] dark:text-white flex flex-col transition-colors">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-30 h-14 px-4 lg:px-6 border-b border-zinc-200/80 dark:border-white/[0.08] bg-white/90 dark:bg-[#09090b]/90 backdrop-blur-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/store"
            className="p-2 rounded-lg bg-zinc-100 hover:bg-zinc-200/70 dark:bg-white/[0.06] dark:hover:bg-white/[0.1] border border-zinc-200/70 dark:border-white/[0.08] text-zinc-700 dark:text-white/75 transition-colors"
            title="返回模板商店"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight flex items-center gap-1.5 truncate text-zinc-900 dark:text-white">
              <Sparkles className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>{title}</span>
            </h1>
            <p className="text-[11px] text-zinc-500 dark:text-white/40 truncate hidden sm:block">
              {subtitle}
            </p>
          </div>
        </div>

        {/* 桌面端工坊切换 */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200/70 dark:border-white/[0.06]">
          {(
            [
              { id: 'device', href: '/device', label: '设备样机', Icon: Smartphone },
              { id: 'card', href: '/card', label: '收藏卡片', Icon: CreditCard },
              { id: 'collage', href: '/collage', label: '拼图工坊', Icon: LayoutGrid },
            ] as const
          ).map(({ id, href, label, Icon }) => {
            const active = activeApp === id;
            return (
              <Link
                key={id}
                href={href}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  active
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 dark:text-white/55 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </Link>
            );
          })}
          <Link
            href="/app"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-500 dark:text-white/55 hover:text-zinc-900 dark:hover:text-white transition-all"
          >
            完整编辑器
          </Link>
        </nav>

        {/* 右侧风格切换 + 导出按钮 */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-lg bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200/70 dark:border-white/[0.06]">
            {THEME_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onThemeStyleChange(st.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                  themeStyle === st.id
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 dark:text-white/55 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant="brand"
            size="sm"
            onClick={handleExport}
            disabled={isExporting}
            className="h-9 px-3.5 rounded-xl"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{isExporting ? '导出中…' : '导出高清图'}</span>
            <span className="sm:hidden">{isExporting ? '导出中' : '导出'}</span>
          </Button>
        </div>
      </header>

      {/* 主体：桌面端 左样式配置 · 中成图预览 · 右必填内容；移动端 上成图 · 中必填内容 · 底部抽屉更多配置 */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* 桌面端左侧次要/样式配置栏 */}
        <aside className="hidden lg:block w-[320px] xl:w-[350px] border-r border-zinc-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-[#0e0e11] overflow-y-auto p-5 max-h-[calc(100vh-3.5rem)] shrink-0">
          {renderControlsContent()}
        </aside>

        {/* 成图预览舞台（移动端始终居于页面上方首屏，下方紧跟必填/高频输入区） */}
        <main className="flex-1 flex flex-col items-center justify-start lg:justify-center gap-5 p-4 pb-24 lg:p-8 lg:pb-8 overflow-auto bg-[#f5f5f7] dark:bg-[#09090b] bg-[radial-gradient(#00000010_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff0d_1px,transparent_1px)] [background-size:20px_20px] min-w-0">
          <div
            ref={exportRef}
            data-standalone-canvas="true"
            className="relative transition-all duration-200 overflow-hidden shrink-0"
            style={{
              ...bgResolved.style,
              padding: `${frame.framePadding}px`,
              borderRadius: `${frame.frameRadius}px`,
              width: `${frame.cardWidth + frame.framePadding * 2}px`,
              maxWidth: '100%',
            }}
          >
            {renderWidget(bgResolved.effectiveBgColor)}
          </div>

          {primaryControls && (
            <div className="lg:hidden w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 shadow-xs space-y-3">
              {primaryControls}
            </div>
          )}
        </main>

        {/* 桌面端右侧必填/内容输入栏（图片、标题、正文等核心字段） */}
        {primaryControls && (
          <aside className="hidden lg:block w-[310px] xl:w-[340px] border-l border-zinc-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-[#0e0e11] overflow-y-auto p-5 max-h-[calc(100vh-3.5rem)] shrink-0">
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 shadow-2xs space-y-3">
              <div className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                内容与素材
              </div>
              {primaryControls}
            </div>
          </aside>
        )}
      </div>

      {/* 移动端底部悬浮操作条（图在上，点击展开配置抽屉） */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 p-3 bg-white/90 dark:bg-[#0e0e11]/90 backdrop-blur-xl border-t border-zinc-200 dark:border-white/[0.08] flex items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex-1 h-10 rounded-xl"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>更多配置</span>
        </Button>
        <Button
          type="button"
          variant="brand"
          onClick={handleExport}
          disabled={isExporting}
          className="flex-1 h-10 rounded-xl"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>{isExporting ? '导出中…' : '导出高清图'}</span>
        </Button>
      </div>

      {/* 移动端底部配置抽屉 */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="lg:hidden fixed left-0 right-0 bottom-0 z-50 max-h-[82dvh] rounded-t-3xl bg-white dark:bg-[#0e0e11] border-t border-zinc-200 dark:border-white/10 shadow-2xl flex flex-col"
            >
              {/* 抽屉顶栏 */}
              <div className="px-5 pt-3 pb-2 border-b border-zinc-200/80 dark:border-white/[0.08] flex flex-col gap-2 shrink-0">
                <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-white/20 mx-auto" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-900 dark:text-white">
                    调整配置
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="p-1.5 rounded-full bg-zinc-100 dark:bg-white/10 text-zinc-600 dark:text-white/75"
                    aria-label="关闭配置抽屉"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 抽屉滚动内容 */}
              <div className="flex-1 overflow-y-auto p-4 pb-8">
                {renderControlsContent()}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
