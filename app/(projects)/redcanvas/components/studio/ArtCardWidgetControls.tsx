'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArtCardStyleId, PlogElement } from '../../types';
import { ART_CARD_PRESETS } from '../plog/ArtCardWidgetBlock';
import {
  buildPaletteStyled,
  extractPaletteCandidates,
  type PaletteCandidate,
} from '../../lib/colorExtractor';
import { ImagePickerField } from './ImagePickerField';
import { CollapsibleSection } from '@/components/ui/collapsible';
import { Sparkles, Loader2 } from 'lucide-react';

interface ArtCardWidgetControlsProps {
  element: PlogElement;
  onChange: (partial: Partial<PlogElement>) => void;
  /** 独立子应用中主图与文案已展示在右侧/预览图下方时，隐藏左侧重复项 */
  hidePrimaryContent?: boolean;
}

const CARD_PALETTE_TONES: Array<{ id: string; label: string }> = [
  { id: 'balanced', label: '柔和复古' },
  { id: 'dark', label: '深邃卡纸' },
  { id: 'light', label: '浅色纸感' },
  { id: 'raw', label: '图片原色' },
];

/** 独立卡纸色板（与排版版式完全解耦，可任意组合） */
const CARD_COLOR_THEMES: Array<{
  id: string;
  name: string;
  bgColor: string;
  color: string;
  accentColor: string;
}> = [
  { id: 'paper-white', name: '象牙白纸', bgColor: '#f5f4f0', color: '#2c2925', accentColor: '#78716c' },
  { id: 'charcoal', name: '炭黑复古', bgColor: '#262523', color: '#ece8df', accentColor: '#d6d0c4' },
  { id: 'sage', name: '莫兰迪绿', bgColor: '#4a5a54', color: '#f1f3ef', accentColor: '#e2e8e4' },
  { id: 'indigo', name: '藏青靛蓝', bgColor: '#243150', color: '#eae6dc', accentColor: '#9fb0d4' },
  { id: 'terracotta', name: '暖橘色块', bgColor: '#f58b60', color: '#1b1411', accentColor: '#1b1411' },
  { id: 'bronze', name: '暗金棕底', bgColor: '#4c3214', color: '#f3dfb8', accentColor: '#e5a82e' },
];

export const ArtCardWidgetControls: React.FC<ArtCardWidgetControlsProps> = ({
  element,
  onChange,
  hidePrimaryContent = false,
}) => {
  const bodyAreaRef = useRef<HTMLTextAreaElement>(null);
  const styleId: ArtCardStyleId = element.artCardStyle || 'poster';
  const currentPreset = ART_CARD_PRESETS.find((p) => p.id === styleId) || ART_CARD_PRESETS[1];

  /** 在正文选区外包裹快捷 Markdown 高亮/着色语法 */
  const wrapBodySelection = (prefix: string, suffix: string, fallback = '重点文字') => {
    const el = bodyAreaRef.current;
    const value = element.artCardBody ?? currentPreset.artCardBody;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const picked = start !== end ? value.slice(start, end) : fallback;
    const next = value.slice(0, start) + prefix + picked + suffix + value.slice(end);
    onChange({ artCardBody: next });
    if (el) {
      requestAnimationFrame(() => {
        el.focus();
        const selStart = start + prefix.length;
        el.setSelectionRange(selStart, selStart + picked.length);
      });
    }
  };

  const [candidates, setCandidates] = useState<PaletteCandidate[]>([]);
  const [selectedCandId, setSelectedCandId] = useState<string | null>(null);
  const [paletteTone, setPaletteTone] = useState<string>('balanced');
  const [isExtracting, setIsExtracting] = useState(false);

  const applyCandidate = (cand: PaletteCandidate, toneId: string) => {
    const palette = buildPaletteStyled(cand.dominant, cand.secondary, cand.accent, toneId);
    setSelectedCandId(cand.candidateId);
    onChange({
      bgColor: palette.dominant,
      color: palette.textPrimary,
      accentColor: palette.accent,
    });
  };

  const runExtractColors = async (imgUrl: string, autoApply: boolean) => {
    if (!imgUrl) return;
    setIsExtracting(true);
    try {
      const list = await extractPaletteCandidates(imgUrl);
      // 优先展示图片提取出的候选（c 开头），最多取 6 个
      const fromImage = list.filter((c) => c.candidateId.startsWith('c')).slice(0, 6);
      const effective = fromImage.length > 0 ? fromImage : list.slice(0, 6);
      setCandidates(effective);
      if (autoApply && effective.length > 0) {
        applyCandidate(effective[0], paletteTone);
      }
    } finally {
      setIsExtracting(false);
    }
  };

  // 当主图变化时静默提取候选色供一键选用
  useEffect(() => {
    const url = element.imageUrl || '/screenshot.png';
    let cancelled = false;
    extractPaletteCandidates(url).then((list) => {
      if (cancelled) return;
      const fromImage = list.filter((c) => c.candidateId.startsWith('c')).slice(0, 6);
      setCandidates(fromImage.length > 0 ? fromImage : list.slice(0, 6));
    });
    return () => {
      cancelled = true;
    };
  }, [element.imageUrl]);

  // 切换排版版式时仅改变版式结构，完全保留当前卡纸配色与已填文案（真正组合式）
  const handleSelectStyle = (id: ArtCardStyleId) => {
    onChange({ artCardStyle: id });
  };

  const tagsText = (element.artCardTags ?? currentPreset.artCardTags).join(', ');
  const [tagsRaw, setTagsRaw] = useState<string>(tagsText);
  const [isEditingTags, setIsEditingTags] = useState(false);

  // 仅在未聚焦编辑或切换元素时同步外部 tags，避免移动端/桌面端输入英文逗号时被立即过滤吃掉
  useEffect(() => {
    if (!isEditingTags) {
      setTagsRaw(tagsText);
    }
  }, [element.id, tagsText, isEditingTags]);

  return (
    <div className="space-y-4">
      {/* 1. 核心必填字段置顶（主图 + 文案），子应用将其放到右侧/预览下方时自动隐藏避免重复 */}
      {!hidePrimaryContent && (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
                卡片主图
              </label>
              <div className="flex items-center gap-1">
                {(['1:1', '4:5', '3:4', '4:3'] as const).map((asp) => (
                  <button
                    key={asp}
                    type="button"
                    onClick={() => onChange({ artCardImageAspect: asp })}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold ${
                      (element.artCardImageAspect || '1:1') === asp
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900 dark:bg-white/[0.04] dark:text-white/50 dark:hover:text-white'
                    }`}
                  >
                    {asp}
                  </button>
                ))}
              </div>
            </div>
            <ImagePickerField
              value={element.imageUrl || ''}
              placeholder="/screenshot.png 或 https://..."
              onChange={(url) => onChange({ imageUrl: url })}
              onFileLoaded={(url) => {
                void runExtractColors(url, true);
              }}
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-white/[0.06]">
            <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block">
              卡片文案
            </label>
            <div>
              <span className="block text-[10px] text-zinc-500 dark:text-white/45 mb-1">主标题 / 标题栏</span>
              <textarea
                rows={2}
                value={element.artCardTitle ?? currentPreset.artCardTitle}
                onChange={(e) => onChange({ artCardTitle: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-white/85 text-xs focus:outline-none focus:border-red-500/50 resize-y"
              />
            </div>

            {styleId !== 'poster' && (
              <div className="space-y-1.5">
                <span className="block text-[10px] text-zinc-500 dark:text-white/45">正文 / 诗句 / 配文（支持 Markdown）</span>
                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => wrapBodySelection('**', '**', '加粗')}
                    className="px-2 py-0.5 rounded-md text-[10px] font-black bg-zinc-100 text-zinc-800 hover:bg-zinc-200 dark:bg-white/[0.06] dark:text-white/80 dark:hover:bg-white/[0.12]"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() => wrapBodySelection('==', '==', '高亮')}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-400/20 dark:text-amber-300 dark:border-amber-400/30"
                  >
                    高亮
                  </button>
                  <button
                    type="button"
                    onClick={() => wrapBodySelection('::', '::', '强调')}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-400/30"
                  >
                    强调色
                  </button>
                  <button
                    type="button"
                    onClick={() => wrapBodySelection('==', '=={#fde047}', '黄底')}
                    className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#fde047] text-[#111827]"
                  >
                    黄底
                  </button>
                  {['#ef4444', '#3b82f6', '#10b981', '#f59e0b'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => wrapBodySelection('[', `]{${c}}`, '彩色字')}
                      className="w-4 h-4 rounded-full border border-black/15 dark:border-white/25 hover:scale-110 transition-transform"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <textarea
                  ref={bodyAreaRef}
                  rows={3}
                  value={element.artCardBody ?? currentPreset.artCardBody}
                  onChange={(e) => onChange({ artCardBody: e.target.value })}
                  placeholder="支持 **粗体** / ==高亮== / ::强调:: / [文字]{#ef4444} / $公式$"
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-white/85 text-xs font-mono focus:outline-none focus:border-red-500/50 resize-y"
                />
              </div>
            )}

            {(styleId === 'poster' || styleId === 'magazine') && (
              <div>
                <span className="block text-[10px] text-zinc-500 dark:text-white/45 mb-1">胶囊标签（英文/中文逗号分隔）</span>
                <input
                  type="text"
                  value={isEditingTags ? tagsRaw : tagsText}
                  onFocus={() => {
                    setTagsRaw(tagsText);
                    setIsEditingTags(true);
                  }}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setTagsRaw(raw);
                    onChange({
                      artCardTags: raw
                        .split(/[,，、]/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    });
                  }}
                  onBlur={() => {
                    setIsEditingTags(false);
                  }}
                  placeholder="例如：标签1, 标签2, 标签3"
                  className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-white/85 text-xs focus:outline-none focus:border-red-500/50"
                />
              </div>
            )}

            <div>
              <span className="block text-[10px] text-zinc-500 dark:text-white/45 mb-1">辅助注脚 / 署名</span>
              <input
                type="text"
                value={element.artCardMeta ?? currentPreset.artCardMeta}
                onChange={(e) => onChange({ artCardMeta: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-white/85 text-xs focus:outline-none focus:border-red-500/50"
              />
            </div>
          </div>
        </>
      )}

      {/* 2. 六大收藏卡版式预设（主编辑器中收纳，子应用中默认展开） */}
      <CollapsibleSection
        title="排版版式 · Layout"
        hint={currentPreset.name}
        defaultOpen={hidePrimaryContent}
      >
        <div className="grid grid-cols-2 gap-1.5 pt-1">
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
                <span className="w-6 h-8 rounded-md shrink-0 border border-white/20 bg-white/[0.06] flex flex-col justify-between p-1">
                  <span className="w-full h-3.5 rounded-[2px] bg-current opacity-25" />
                  <span className="w-3/4 h-1 rounded-full bg-current opacity-55" />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-black truncate">{p.name}</div>
                  <div className="text-[9px] text-white/40 truncate">{p.tagline}</div>
                </div>
              </button>
            );
          })}
        </div>
      </CollapsibleSection>

      {/* 2.5 卡片宽高比例与文字大小 */}
      <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-white/[0.06]">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
              卡片宽高比例
            </span>
            <span className="text-[10px] font-mono text-zinc-500 dark:text-white/45">
              {(element.artCardAspect || 'auto') === 'auto' ? '自适应' : element.artCardAspect}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {(
              [
                { id: 'auto', label: '自动' },
                { id: '3:4', label: '3:4' },
                { id: '4:5', label: '4:5' },
                { id: '1:1', label: '1:1' },
                { id: '9:16', label: '9:16' },
                { id: '4:3', label: '4:3' },
                { id: '3:2', label: '3:2' },
              ] as const
            ).map((opt) => {
              const active = (element.artCardAspect || 'auto') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ artCardAspect: opt.id })}
                  className={`py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900 dark:bg-white/[0.04] dark:text-white/50 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">
              文字大小
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-zinc-500 dark:text-white/50">
                {Math.round((element.artCardTextScale ?? 1) * 100)}%
              </span>
              {(element.artCardTextScale ?? 1) !== 1 && (
                <button
                  type="button"
                  onClick={() => onChange({ artCardTextScale: 1 })}
                  className="text-[10px] text-red-500 hover:underline"
                >
                  重置
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min={0.7}
            max={1.8}
            step={0.05}
            value={element.artCardTextScale ?? 1}
            onChange={(e) => onChange({ artCardTextScale: Number(e.target.value) })}
            className="w-full accent-red-500"
          />
        </div>
      </div>

      {/* 3. 图片智能提色 + 卡纸配色 & 尺寸细节 */}
      <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
        {/* 智能提取图片主色 */}
        <div className="space-y-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-black text-white/60 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-red-400" />
              <span>根据图片提色</span>
            </span>
            <button
              type="button"
              disabled={isExtracting}
              onClick={() => void runExtractColors(element.imageUrl || '/screenshot.png', true)}
              className="px-2.5 py-1 rounded-lg bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white text-[10px] font-black inline-flex items-center gap-1 transition-colors"
            >
              {isExtracting ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              <span>一键提色</span>
            </button>
          </div>

          {/* 提色风格倾向 */}
          <div className="grid grid-cols-4 gap-1">
            {CARD_PALETTE_TONES.map((tone) => {
              const active = paletteTone === tone.id;
              return (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => {
                    setPaletteTone(tone.id);
                    const cur =
                      candidates.find((c) => c.candidateId === selectedCandId) || candidates[0];
                    if (cur) applyCandidate(cur, tone.id);
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold transition-all ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white/[0.04] text-white/50 hover:text-white'
                  }`}
                >
                  {tone.label}
                </button>
              );
            })}
          </div>

          {/* 图片提取候选色块 */}
          {candidates.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              {candidates.map((cand) => {
                const previewPalette = buildPaletteStyled(
                  cand.dominant,
                  cand.secondary,
                  cand.accent,
                  paletteTone
                );
                const active = selectedCandId === cand.candidateId;
                return (
                  <button
                    key={cand.candidateId}
                    type="button"
                    onClick={() => applyCandidate(cand, paletteTone)}
                    title={`${cand.candidateName} (${previewPalette.dominant})`}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                      active
                        ? 'border-red-500 bg-red-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-white/65 hover:text-white hover:border-white/20'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                      style={{ backgroundColor: previewPalette.dominant }}
                    />
                    <span>{cand.candidateName}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 独立精选卡纸色板（与版式解耦，任意搭配） */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
            精选卡纸色板（独立组合）
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {CARD_COLOR_THEMES.map((theme) => {
              const active =
                (element.bgColor || '').toLowerCase() === theme.bgColor.toLowerCase();
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    setSelectedCandId(null);
                    onChange({
                      bgColor: theme.bgColor,
                      color: theme.color,
                      accentColor: theme.accentColor,
                    });
                  }}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                    active
                      ? 'border-red-500 bg-red-500/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.03] text-white/65 hover:text-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: theme.bgColor }}
                  />
                  <span className="truncate">{theme.name}</span>
                </button>
              );
            })}
          </div>
        </div>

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

        {/* 独立精选卡纸色板（与版式解耦，任意搭配） */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
            精选卡纸色板（独立组合）
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {CARD_COLOR_THEMES.map((theme) => {
              const active =
                (element.bgColor || '').toLowerCase() === theme.bgColor.toLowerCase();
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    setSelectedCandId(null);
                    onChange({
                      bgColor: theme.bgColor,
                      color: theme.color,
                      accentColor: theme.accentColor,
                    });
                  }}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-[10px] font-bold transition-all ${
                    active
                      ? 'border-red-500 bg-red-500/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.03] text-white/65 hover:text-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: theme.bgColor }}
                  />
                  <span className="truncate">{theme.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <CollapsibleSection title="圆角、内边距与纸张微颗粒" hint="外观细节">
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

        {/* 细腻纸张/胶片噪点质感选择 */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">
              纸张/胶片微颗粒
            </span>
            {element.artCardShowGrain !== false && (
              <span className="text-[10px] font-mono text-white/50">
                {Math.round((element.textureOpacity ?? 0.28) * 100)}%
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              { label: '无颗粒', url: '' },
              { label: '细腻纤维纸', url: '/redcanvas/textures/paper-fibers.png' },
              { label: '极细肌理', url: '/redcanvas/textures/subtle-surface.png' },
              { label: '自然原纸', url: '/redcanvas/textures/natural-paper.png' },
              { label: '手工纸', url: '/redcanvas/textures/handmade-paper.png' },
              { label: '胶片微粒', url: '/redcanvas/textures/retina-dust.png' },
            ].map((tex) => {
              const curUrl =
                element.artCardShowGrain === false
                  ? ''
                  : element.textureUrl !== undefined
                  ? element.textureUrl
                  : '/redcanvas/textures/paper-fibers.png';
              const active = curUrl === tex.url;
              return (
                <button
                  key={tex.label}
                  type="button"
                  onClick={() =>
                    onChange({
                      artCardShowGrain: tex.url !== '',
                      textureUrl: tex.url,
                    })
                  }
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                    active
                      ? 'border-red-500 bg-red-500/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.03] text-white/55 hover:text-white'
                  }`}
                >
                  {tex.label}
                </button>
              );
            })}
          </div>
          {element.artCardShowGrain !== false &&
            (element.textureUrl === undefined || element.textureUrl !== '') && (
              <input
                type="range"
                min={0.05}
                max={0.65}
                step={0.05}
                value={element.textureOpacity ?? 0.28}
                onChange={(e) => onChange({ textureOpacity: Number(e.target.value) })}
                className="w-full accent-red-500"
              />
            )}
        </div>
        </CollapsibleSection>
      </div>
    </div>
  );
};
