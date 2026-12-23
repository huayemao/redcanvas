'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Download, Loader2, Sparkles, LayoutGrid, CreditCard, Smartphone, ArrowLeft } from 'lucide-react';
import { resolveCanvasBackground } from '../../lib/canvasBackground';
import { exportElementToImage, waitForCanvasReady } from '../../lib/exportUtils';
import { THEME_STYLES, type ThemeStyleId } from '../../lib/themeStyle';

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
  renderWidget: (effectiveBg: string) => React.ReactNode;
}

const FRAME_PRESETS: Array<{
  label: string;
  bgType: 'color' | 'gradient' | 'transparent';
  bgColor?: string;
  gradientStart?: string;
  gradientEnd?: string;
}> = [
  { label: '纯黑画廊', bgType: 'color', bgColor: '#09090b' },
  { label: '象牙白纸', bgType: 'color', bgColor: '#f5f4f0' },
  { label: '暖灰渐变', bgType: 'gradient', gradientStart: '#e2e8f0', gradientEnd: '#cbd5e1' },
  { label: '暮色渐变', bgType: 'gradient', gradientStart: '#1e1b4b', gradientEnd: '#312e81' },
  { label: '落日渐变', bgType: 'gradient', gradientStart: '#fed7aa', gradientEnd: '#fda4af' },
  { label: '透明无框', bgType: 'transparent' },
];

/**
 * 控件独立发布子应用通用外壳（控件 + 外框 = 一键成图）。
 * 任何复合控件均可零成本通过此壳体独立发布到单独路由。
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
  renderWidget,
}) => {
  const exportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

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

  return (
    <div className="rc-editor-chrome min-h-screen bg-[#f5f5f7] dark:bg-[#09090b] text-[#1d1d1f] dark:text-white flex flex-col transition-colors">
      {/* 顶部导航与导出栏 */}
      <header className="sticky top-0 z-30 h-14 px-4 lg:px-6 border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/store"
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/70 hover:text-white transition-colors"
            title="返回子应用商店"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm font-black tracking-tight flex items-center gap-1.5 truncate">
              <Sparkles className="w-3.5 h-3.5 text-red-400 shrink-0" />
              <span>{title}</span>
            </h1>
            <p className="text-[10px] text-white/40 truncate hidden sm:block">{subtitle}</p>
          </div>
        </div>

        {/* 子应用快捷切换 */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
          <Link
            href="/collage"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeApp === 'collage'
                ? 'bg-red-500 text-white shadow-sm'
                : 'text-white/55 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>拼图工坊</span>
          </Link>
          <Link
            href="/card"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeApp === 'card'
                ? 'bg-red-500 text-white shadow-sm'
                : 'text-white/55 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>收藏卡片</span>
          </Link>
          <Link
            href="/device"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              activeApp === 'device'
                ? 'bg-red-500 text-white shadow-sm'
                : 'text-white/55 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>设备样机</span>
          </Link>
          <Link
            href="/app"
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white/55 hover:text-white transition-all"
          >
            完整编辑器
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* 主题风格切换 */}
          <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-xl bg-white/[0.04] border border-white/[0.06]">
            {THEME_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onThemeStyleChange(st.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  themeStyle === st.id
                    ? 'bg-white text-black shadow-sm'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                {st.name}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white text-xs font-black flex items-center gap-1.5 shadow-lg shadow-red-500/20 transition-all"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{isExporting ? '导出中...' : '导出高清图'}</span>
          </button>
        </div>
      </header>

      {/* 主体：左侧配置 + 右侧实时成图舞台 */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* 左侧配置栏 */}
        <aside className="w-full lg:w-[360px] xl:w-[390px] border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0e0e11] overflow-y-auto p-4 lg:p-5 space-y-5 lg:max-h-[calc(100vh-3.5rem)]">
          {/* 控件专属配置 */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4">
            {controls}
          </div>

          {/* 画框 / 外边框成图配置 */}
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4 space-y-3.5">
            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
              外框与成图底板 · Frame
            </label>

            {/* 快捷画框预设 */}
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
                    className={`py-1.5 px-2 rounded-xl text-[10px] font-bold border transition-all ${
                      active
                        ? 'border-red-500 bg-red-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {frame.bgType === 'color' && (
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-[11px] font-bold text-white/65">外框纯色</span>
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
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <span className="text-[10px] font-bold text-white/60">起始色</span>
                  <input
                    type="color"
                    value={frame.gradientStart}
                    onChange={(e) => onFrameChange({ gradientStart: e.target.value })}
                    className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <span className="text-[10px] font-bold text-white/60">结束色</span>
                  <input
                    type="color"
                    value={frame.gradientEnd}
                    onChange={(e) => onFrameChange({ gradientEnd: e.target.value })}
                    className="w-6 h-5 rounded cursor-pointer border-0 bg-transparent"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <div className="flex justify-between text-[10px] text-white/55 mb-1">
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
                <div className="flex justify-between text-[10px] text-white/55 mb-1">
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
        </aside>

        {/* 右侧中央成图预览舞台 */}
        <main className="flex-1 flex items-center justify-center p-6 lg:p-10 overflow-auto bg-[#f5f5f7] dark:bg-[#09090b] bg-[radial-gradient(#00000012_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff0d_1px,transparent_1px)] [background-size:20px_20px]">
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
        </main>
      </div>
    </div>
  );
};
