'use client';

import React from 'react';
import { PRESET_COLORS } from '../../constants';

export type BgVariant = 'color' | 'gradient' | 'blur';

export interface BackgroundStyleValue {
  bgVariant: BgVariant;
  bgColor: string;
  gradientStart: string;
  gradientEnd: string;
  imageUrl?: string;
}

interface BackgroundStyleFieldsProps {
  value: BackgroundStyleValue;
  onChange: (partial: Partial<BackgroundStyleValue>) => void;
  /** 高斯模糊图源为空时的说明文案 */
  blurHint?: string;
  /** 是否使用紧凑样式（用于控件配置面板内嵌区域） */
  compact?: boolean;
}

/**
 * 复用的背景样式配置组件（渐变 / 纯色 / 图片高斯模糊），
 * 同时服务于画布背景元素 (ElementsControlTab) 与设备样机屏幕壁纸 (TemplateGallery)。
 */
export const BackgroundStyleFields: React.FC<BackgroundStyleFieldsProps> = ({
  value,
  onChange,
  blurHint = '留空默认使用图库第一张主图作为模糊底色。',
  compact = false,
}) => {
  const variant: BgVariant = value.bgVariant || 'gradient';

  const renderColorInput = (label: string, color: string, onColorChange: (v: string) => void) => {
    const isTransparent = color === 'transparent' || color === '';
    const hexValue = color.startsWith('#') && color.length >= 7 ? color : '#ffffff';

    return (
      <div>
        <label className="block text-[10px] font-bold text-white/50 mb-1 tracking-wide">
          {label}
        </label>
        <div className="flex gap-1.5">
          <div className="relative h-[30px] w-[36px] shrink-0">
            <div
              aria-hidden
              className="absolute inset-0 rounded-lg border border-white/[0.06]"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #555 25%, transparent 25%), linear-gradient(-45deg, #555 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #555 75%), linear-gradient(-45deg, transparent 75%, #555 75%)',
                backgroundSize: '8px 8px',
                backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px',
                backgroundColor: '#222',
              }}
            />
            <input
              type="color"
              value={hexValue}
              onChange={(e) => onColorChange(e.target.value)}
              className={`absolute inset-0 h-[30px] w-[36px] rounded-lg cursor-pointer ${
                isTransparent ? 'opacity-0' : 'bg-transparent border border-white/[0.06]'
              }`}
              title={`选择${label}`}
            />
          </div>
          <input
            type="text"
            value={color}
            onChange={(e) => onColorChange(e.target.value)}
            placeholder="#RRGGBB"
            className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/85 text-[11px] focus:outline-none focus:border-white/20 font-mono"
          />
        </div>
      </div>
    );
  };

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {/* 风格切换 */}
      <div className="flex items-center gap-1.5">
        {(['gradient', 'color', 'blur'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => onChange({ bgVariant: t })}
            className={`flex-1 ${
              compact ? 'py-1.5 text-[10px]' : 'py-2 text-xs'
            } rounded-xl font-bold transition-all ${
              variant === t
                ? 'bg-red-500 text-white shadow-sm'
                : 'bg-white/[0.03] text-white/50 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            {t === 'gradient' ? '环境渐变' : t === 'color' ? '纯色' : '图片高斯模糊'}
          </button>
        ))}
      </div>

      {/* 渐变色 */}
      {variant === 'gradient' && (
        <div className="grid grid-cols-2 gap-2">
          {renderColorInput('起始色', value.gradientStart || '#cbd5e1', (v) =>
            onChange({ gradientStart: v })
          )}
          {renderColorInput('结束色', value.gradientEnd || '#94a3b8', (v) =>
            onChange({ gradientEnd: v })
          )}
        </div>
      )}

      {/* 纯色 */}
      {variant === 'color' && (
        <div className="space-y-2">
          {renderColorInput('背景色', value.bgColor || '#c9d1d9', (v) =>
            onChange({ bgColor: v })
          )}
          <div className="flex flex-wrap gap-1.5">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ bgColor: c })}
                className={`${
                  compact ? 'w-5 h-5' : 'w-6 h-6'
                } rounded-full border-2 border-white/10 shadow-sm hover:scale-110 transition-transform`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      )}

      {/* 高斯模糊 */}
      {variant === 'blur' && (
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-white/50 tracking-wide">
            模糊图片URL
          </label>
          <input
            type="text"
            value={value.imageUrl || ''}
            placeholder="/screenshot.png 或 https://..."
            onChange={(e) => onChange({ imageUrl: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20"
          />
          <p className="text-[10px] text-white/40 font-medium leading-relaxed">{blurHint}</p>
        </div>
      )}
    </div>
  );
};
