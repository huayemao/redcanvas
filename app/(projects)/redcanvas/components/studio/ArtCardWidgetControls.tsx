'use client';

import React, { useRef } from 'react';
import { ArtCardStyleId, PlogElement } from '../../types';
import { ART_CARD_PRESETS } from '../plog/ArtCardWidgetBlock';
import { Upload } from 'lucide-react';

interface ArtCardWidgetControlsProps {
  element: PlogElement;
  onChange: (partial: Partial<PlogElement>) => void;
}

export const ArtCardWidgetControls: React.FC<ArtCardWidgetControlsProps> = ({
  element,
  onChange,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const styleId: ArtCardStyleId = element.artCardStyle || 'poster';
  const currentPreset = ART_CARD_PRESETS.find((p) => p.id === styleId) || ART_CARD_PRESETS[1];

  const handleSelectStyle = (id: ArtCardStyleId) => {
    const preset = ART_CARD_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    onChange({
      artCardStyle: id,
      bgColor: preset.bgColor,
      color: preset.color,
      accentColor: preset.accentColor,
      artCardTitle: preset.artCardTitle,
      artCardBody: preset.artCardBody,
      artCardMeta: preset.artCardMeta,
      artCardTags: preset.artCardTags,
      artCardFooterLeft: preset.artCardFooterLeft,
      artCardFooterCenter: preset.artCardFooterCenter,
      artCardFooterRight: preset.artCardFooterRight,
    });
  };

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

  const tagsText = (element.artCardTags ?? currentPreset.artCardTags).join(', ');

  return (
    <div className="space-y-4">
      {/* 1. 六大收藏卡版式预设 */}
      <div className="space-y-2">
        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
          卡片版式 · Card Archetype
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {ART_CARD_PRESETS.map((p) => {
            const active = styleId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectStyle(p.id)}
                className={`p-2 rounded-xl border text-left transition-all flex items-center gap-2 ${
                  active
                    ? 'border-red-500 bg-red-500/15 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-white/65 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <span
                  className="w-6 h-8 rounded-md shrink-0 border border-white/15 flex flex-col justify-between p-1"
                  style={{ backgroundColor: p.bgColor }}
                >
                  <span className="w-full h-3.5 rounded-[2px] bg-white/30" />
                  <span className="w-3/4 h-1 rounded-full" style={{ backgroundColor: p.color }} />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-black truncate">{p.name}</div>
                  <div className="text-[9px] text-white/40 truncate">{p.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. 主图上传 */}
      <div className="space-y-2 pt-2 border-t border-white/[0.06]">
        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
          卡片主图
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex-1 py-2 px-3 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>上传主图</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          <div className="flex items-center gap-1">
            {(['4:5', '1:1', '3:4', '4:3'] as const).map((asp) => (
              <button
                key={asp}
                type="button"
                onClick={() => onChange({ artCardImageAspect: asp })}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold ${
                  (element.artCardImageAspect || '4:5') === asp
                    ? 'bg-white/20 text-white'
                    : 'bg-white/[0.04] text-white/50 hover:text-white'
                }`}
              >
                {asp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. 文案内容 */}
      <div className="space-y-2 pt-2 border-t border-white/[0.06]">
        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
          卡片文案
        </label>
        <div>
          <span className="block text-[10px] text-white/45 mb-1">主标题 / 标题栏</span>
          <textarea
            rows={2}
            value={element.artCardTitle ?? currentPreset.artCardTitle}
            onChange={(e) => onChange({ artCardTitle: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs focus:outline-none focus:border-white/25 resize-y"
          />
        </div>

        {styleId !== 'poster' && (
          <div>
            <span className="block text-[10px] text-white/45 mb-1">正文 / 诗句 / 配文</span>
            <textarea
              rows={3}
              value={element.artCardBody ?? currentPreset.artCardBody}
              onChange={(e) => onChange({ artCardBody: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs focus:outline-none focus:border-white/25 resize-y"
            />
          </div>
        )}

        {(styleId === 'poster' || styleId === 'magazine') && (
          <div>
            <span className="block text-[10px] text-white/45 mb-1">胶囊标签（英文逗号分隔）</span>
            <input
              type="text"
              value={tagsText}
              onChange={(e) =>
                onChange({
                  artCardTags: e.target.value
                    .split(/[,，]/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs focus:outline-none focus:border-white/25"
            />
          </div>
        )}

        <div>
          <span className="block text-[10px] text-white/45 mb-1">辅助注脚 / 署名</span>
          <input
            type="text"
            value={element.artCardMeta ?? currentPreset.artCardMeta}
            onChange={(e) => onChange({ artCardMeta: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs focus:outline-none focus:border-white/25"
          />
        </div>
      </div>

      {/* 4. 卡纸配色 & 尺寸细节 */}
      <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: '卡纸底色', key: 'bgColor' as const, fallback: currentPreset.bgColor },
            { label: '文字色', key: 'color' as const, fallback: currentPreset.color },
            { label: '点缀色', key: 'accentColor' as const, fallback: currentPreset.accentColor },
          ].map((item) => (
            <div
              key={item.key}
              className="bg-white/[0.03] p-2 rounded-xl border border-white/[0.06] flex flex-col items-center gap-1"
            >
              <span className="text-[10px] text-white/50 font-bold">{item.label}</span>
              <input
                type="color"
                value={element[item.key] || item.fallback}
                onChange={(e) => onChange({ [item.key]: e.target.value })}
                className="w-8 h-6 rounded cursor-pointer border-0 bg-transparent"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <div className="flex justify-between text-[10px] text-white/50 mb-1">
              <span>内边距</span>
              <span className="font-mono">{element.artCardPadding ?? 14}</span>
            </div>
            <input
              type="range"
              min={6}
              max={32}
              value={element.artCardPadding ?? 14}
              onChange={(e) => onChange({ artCardPadding: Number(e.target.value) })}
              className="w-full accent-red-500"
            />
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-white/50 mb-1">
              <span>外圆角</span>
              <span className="font-mono">{element.borderRadius ?? 22}</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={element.borderRadius ?? 22}
              onChange={(e) => onChange({ borderRadius: Number(e.target.value) })}
              className="w-full accent-red-500"
            />
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-white/50 mb-1">
              <span>图圆角</span>
              <span className="font-mono">{element.artCardImageRadius ?? 14}</span>
            </div>
            <input
              type="range"
              min={0}
              max={32}
              value={element.artCardImageRadius ?? 14}
              onChange={(e) => onChange({ artCardImageRadius: Number(e.target.value) })}
              className="w-full accent-red-500"
            />
          </div>
        </div>

        <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06] cursor-pointer">
          <span className="text-[11px] font-bold text-white/75">复古纸张微颗粒质感</span>
          <input
            type="checkbox"
            checked={element.artCardShowGrain !== false}
            onChange={(e) => onChange({ artCardShowGrain: e.target.checked })}
            className="accent-red-500 w-4 h-4"
          />
        </label>
      </div>
    </div>
  );
};
