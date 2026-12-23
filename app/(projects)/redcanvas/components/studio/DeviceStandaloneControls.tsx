'use client';

import React, { useRef } from 'react';
import { DeviceFinish, DeviceModel, PlogElement } from '../../types';
import {
  DEVICE_FINISH_PALETTES,
  DEVICE_SAMPLE_SCREENSHOTS,
} from '../plog/DeviceWidgetBlock';
import { BackgroundStyleFields } from './BackgroundStyleFields';
import { CollapsibleSection } from '@/components/ui/collapsible';
import { Upload } from 'lucide-react';

export const DEVICE_MODEL_OPTIONS: Array<{
  id: DeviceModel;
  name: string;
  subtitle: string;
}> = [
  { id: 'iphone-pro', name: 'iPhone 16 Pro', subtitle: '钛金属旗舰手机' },
  { id: 'macbook-pro', name: 'MacBook Pro', subtitle: '16" Liquid Retina XDR' },
  { id: 'ipad-pro', name: 'iPad Pro M4', subtitle: '超窄全面屏平板' },
  { id: 'studio-display', name: 'Studio Display', subtitle: '27" 5K 桌面显示器' },
  { id: 'mac-window', name: 'macOS 窗口', subtitle: '原生浏览器 / 桌面窗口' },
];

const FINISH_SWATCHES: Array<{ id: DeviceFinish; color: string }> = [
  { id: 'space-black', color: '#2a2b30' },
  { id: 'natural-titanium', color: '#cbc7be' },
  { id: 'white-silver', color: '#eef1f5' },
  { id: 'desert-gold', color: '#d4bfa9' },
];

interface DeviceStandaloneControlsProps {
  element: PlogElement;
  themeGradient: { start: string; end: string };
  onChange: (partial: Partial<PlogElement>) => void;
}

export const DeviceStandaloneControls: React.FC<DeviceStandaloneControlsProps> = ({
  element,
  themeGradient,
  onChange,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const curModel: DeviceModel = element.deviceModel || 'iphone-pro';
  const curFinish: DeviceFinish = element.deviceFinish || 'space-black';
  const curOrientation = element.deviceOrientation || 'portrait';
  const curFit = element.objectFit || 'fill';
  const supportsOrientation = curModel === 'iphone-pro' || curModel === 'ipad-pro';
  const supportsNotch = curModel === 'iphone-pro' || curModel === 'macbook-pro' || curModel === 'mac-window';
  const supportsHomeBar = curModel === 'iphone-pro' || curModel === 'ipad-pro';

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (url) onChange({ imageUrl: url });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      {/* 1. 设备机型 */}
      <div className="space-y-2">
        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
          设备机型 · Device Model
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {DEVICE_MODEL_OPTIONS.map((m) => {
            const active = curModel === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onChange({
                    deviceModel: m.id,
                    deviceOrientation: m.id === 'iphone-pro' || m.id === 'ipad-pro' ? curOrientation : 'portrait',
                  })
                }
                className={`p-2 rounded-xl border text-left transition-all ${
                  active
                    ? 'border-red-500 bg-red-500/15 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-white/65 hover:text-white'
                }`}
              >
                <div className="text-[11px] font-black truncate">{m.name}</div>
                <div className="text-[9px] text-white/40 truncate">{m.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. 屏幕截图上传 */}
      <div className="space-y-2 pt-2 border-t border-white/[0.06]">
        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
          屏幕截图（支持 Ctrl+V 粘贴）
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex-1 py-2 px-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>上传屏幕截图</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          {element.imageUrl && (
            <button
              type="button"
              onClick={() => onChange({ imageUrl: '' })}
              className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-[11px] font-bold text-white/65"
            >
              清空
            </button>
          )}
        </div>
        {/* 内置示例截图快捷切换（自动适配移动端/桌面端） */}
        <div className="grid grid-cols-3 gap-1">
          {(['示例 · 首页', '示例 · 配置', '示例 · 庆祝'] as const).map((label, idx) => {
            const url =
              curModel === 'iphone-pro'
                ? DEVICE_SAMPLE_SCREENSHOTS.mobile[idx]
                : DEVICE_SAMPLE_SCREENSHOTS.desktop[idx];
            const active = element.imageUrl === url;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onChange({ imageUrl: url })}
                className={`py-1 rounded-lg text-[10px] font-bold border transition-all ${
                  active
                    ? 'border-red-500 bg-red-500/15 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-white/55 hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. 机身材质与横竖屏 */}
      <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">
            机身配色
          </span>
          <span className="text-[10px] font-bold text-white/60">
            {DEVICE_FINISH_PALETTES[curFinish]?.name}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {FINISH_SWATCHES.map((sw) => {
            const active = curFinish === sw.id;
            return (
              <button
                key={sw.id}
                type="button"
                onClick={() => onChange({ deviceFinish: sw.id })}
                className={`py-1.5 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                  active
                    ? 'border-red-500 bg-red-500/15'
                    : 'border-white/[0.08] bg-white/[0.03] hover:border-white/20'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/20 shadow-inner"
                  style={{ backgroundColor: sw.color }}
                />
                <span className="text-[9px] font-bold text-white/70 truncate max-w-full px-1">
                  {DEVICE_FINISH_PALETTES[sw.id].name.slice(0, 3)}
                </span>
              </button>
            );
          })}
        </div>

        {supportsOrientation && (
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'portrait', label: '竖屏 Portrait' },
                { id: 'landscape', label: '横屏 Landscape' },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => onChange({ deviceOrientation: o.id })}
                className={`py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                  curOrientation === o.id
                    ? 'border-red-500 bg-red-500/15 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-white/55'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}

        {curModel === 'mac-window' && (
          <div className="space-y-2">
            <input
              type="text"
              value={element.deviceWindowUrl ?? 'redcanvas.app'}
              onChange={(e) => onChange({ deviceWindowUrl: e.target.value })}
              placeholder="窗口地址栏标题"
              className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-mono"
            />
            <div className="grid grid-cols-5 gap-1">
              {(['16:10', '16:9', '4:3', '3:4', '1:1'] as const).map((asp) => (
                <button
                  key={asp}
                  type="button"
                  onClick={() => onChange({ deviceWindowAspect: asp })}
                  className={`py-1 rounded-lg text-[10px] font-mono font-bold ${
                    (element.deviceWindowAspect || '16:10') === asp
                      ? 'bg-red-500 text-white'
                      : 'bg-white/[0.04] text-white/55'
                  }`}
                >
                  {asp}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 4. 画面填充 + 壁纸层 */}
      <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
        <div className="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-xl border border-white/[0.1] bg-white/[0.03]">
          <span className="text-[11px] font-bold text-white/75 shrink-0">画面填充</span>
          <div className="flex items-center gap-1 bg-black/20 p-0.5 rounded-lg">
            {(
              [
                { id: 'contain', label: '完整' },
                { id: 'cover', label: '铺满' },
                { id: 'fill', label: '拉伸' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChange({ objectFit: mode.id })}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                  curFit === mode.id ? 'bg-red-500 text-white' : 'text-white/55 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {curFit === 'contain' && (
          <div className="space-y-2 p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => onChange({ deviceWallpaperMode: 'theme' })}
                className={`py-1 rounded-lg text-[10px] font-bold ${
                  (element.deviceWallpaperMode || 'theme') === 'theme'
                    ? 'bg-red-500 text-white'
                    : 'bg-white/[0.04] text-white/55'
                }`}
              >
                跟随外框渐变
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    deviceWallpaperMode: 'custom',
                    deviceWallpaperVariant: element.deviceWallpaperVariant || 'gradient',
                    deviceWallpaperGradientStart:
                      element.deviceWallpaperGradientStart || themeGradient.start,
                    deviceWallpaperGradientEnd:
                      element.deviceWallpaperGradientEnd || themeGradient.end,
                    deviceWallpaperColor: element.deviceWallpaperColor || themeGradient.start,
                  })
                }
                className={`py-1 rounded-lg text-[10px] font-bold ${
                  element.deviceWallpaperMode === 'custom'
                    ? 'bg-red-500 text-white'
                    : 'bg-white/[0.04] text-white/55'
                }`}
              >
                自定义壁纸
              </button>
            </div>

            {element.deviceWallpaperMode === 'custom' && (
              <BackgroundStyleFields
                compact
                value={{
                  bgVariant: element.deviceWallpaperVariant || 'gradient',
                  bgColor: element.deviceWallpaperColor || themeGradient.start,
                  gradientStart: element.deviceWallpaperGradientStart || themeGradient.start,
                  gradientEnd: element.deviceWallpaperGradientEnd || themeGradient.end,
                  imageUrl: element.deviceWallpaperImageUrl || '',
                }}
                onChange={(partial) => {
                  const next: Partial<PlogElement> = {};
                  if (partial.bgVariant !== undefined) next.deviceWallpaperVariant = partial.bgVariant;
                  if (partial.bgColor !== undefined) next.deviceWallpaperColor = partial.bgColor;
                  if (partial.gradientStart !== undefined)
                    next.deviceWallpaperGradientStart = partial.gradientStart;
                  if (partial.gradientEnd !== undefined)
                    next.deviceWallpaperGradientEnd = partial.gradientEnd;
                  if (partial.imageUrl !== undefined)
                    next.deviceWallpaperImageUrl = partial.imageUrl;
                  onChange(next);
                }}
                blurHint="留空默认使用当前样机截图作为高斯模糊壁纸。"
              />
            )}
          </div>
        )}
      </div>

      {/* 5. 硬件细节开关（收纳为折叠区块） */}
      <CollapsibleSection title="硬件细节开关" hint="灵动岛 / 状态栏 / 反光">
      <div className="grid grid-cols-2 gap-1.5">
        {supportsNotch && (
          <button
            type="button"
            onClick={() => onChange({ deviceShowNotch: element.deviceShowNotch === false })}
            className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-between ${
              element.deviceShowNotch !== false
                ? 'border-red-500/40 bg-red-500/12 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-white/50'
            }`}
          >
            <span>{curModel === 'mac-window' ? '地址栏' : '灵动岛/刘海'}</span>
            <span>{element.deviceShowNotch !== false ? '开' : '关'}</span>
          </button>
        )}
        {curModel !== 'mac-window' && (
          <button
            type="button"
            onClick={() => onChange({ deviceShowStatusBar: !(element.deviceShowStatusBar !== false) })}
            className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-between ${
              element.deviceShowStatusBar !== false
                ? 'border-red-500/40 bg-red-500/12 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-white/50'
            }`}
          >
            <span>状态栏</span>
            <span>{element.deviceShowStatusBar !== false ? '开' : '关'}</span>
          </button>
        )}
        {supportsHomeBar && (
          <button
            type="button"
            onClick={() => onChange({ deviceShowHomeBar: !element.deviceShowHomeBar })}
            className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-between ${
              element.deviceShowHomeBar
                ? 'border-red-500/40 bg-red-500/12 text-white'
                : 'border-white/[0.08] bg-white/[0.03] text-white/50'
            }`}
          >
            <span>底部横条</span>
            <span>{element.deviceShowHomeBar ? '开' : '关'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onChange({ deviceShowGlare: !element.deviceShowGlare })}
          className={`py-1.5 px-2.5 rounded-xl border text-[11px] font-bold flex items-center justify-between ${
            element.deviceShowGlare
              ? 'border-red-500/40 bg-red-500/12 text-white'
              : 'border-white/[0.08] bg-white/[0.03] text-white/50'
          }`}
        >
          <span>玻璃反光</span>
          <span>{element.deviceShowGlare ? '开' : '关'}</span>
        </button>
      </div>
      </CollapsibleSection>
    </div>
  );
};
