'use client';

import React, { useRef, useState } from 'react';
import { useStudioStore } from '../../store/useStudioStore';
import { CanvasSizeControl } from './CanvasSizeControl';
import {
  Plus,
  Trash2,
  Tag,
  Layers,
  MessageSquare,
  Sparkles,
  Type,
  Image as ImageIcon,
  Shapes,
  Palette,
  Bold,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Upload,
  Link2,
  Calendar,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  Lock,
  SlidersHorizontal,
  X,
  Component,
  Smartphone,
} from 'lucide-react';
import { PlogElement } from '../../types';
import { FONTS, PRESET_COLORS } from '../../constants';
import { parseRgbColor, getColorLuminance } from '../../lib/svgRecolor';
import { resolveCanvasLogicalSize } from '../../lib/canvasSize';
import {
  MAX_ELEMENT_SIZE_PCT,
  clampElementPositionByEstimate,
  clampPositionWithSize,
  getElementPositionBounds,
} from '../../lib/elementBounds';
import { TextureControlSection } from './TextureControlSection';
import { BackgroundStyleFields } from './BackgroundStyleFields';
import { CollageWidgetControls } from './CollageWidgetControls';
import { ArtCardWidgetControls } from './ArtCardWidgetControls';
import { DeviceStandaloneControls } from './DeviceStandaloneControls';
import { CollapsibleSection } from '@/components/ui/collapsible';

type ShadowOption = { value: 0 | 1 | 2 | 3 | 4; label: string };
const SHADOW_OPTIONS: ShadowOption[] = [
  { value: 0, label: '无' },
  { value: 1, label: '淡' },
  { value: 2, label: '中' },
  { value: 3, label: '重' },
  { value: 4, label: '杂志级' },
];

const FONT_WEIGHTS: Array<{ value: PlogElement['fontWeight']; label: string }> = [
  { value: 300, label: '细' },
  { value: 400, label: '常规' },
  { value: 500, label: '中' },
  { value: 700, label: '粗' },
  { value: 800, label: '很粗' },
  { value: 900, label: '黑' },
];

/** 判断图片地址是否为 SVG（data:image/svg 开头或路径以 .svg 结尾），用于显示前景色控件 */
function isSvgUrl(url?: string | null): boolean {
  if (!url) return false;
  if (/^data:image\/svg/i.test(url)) return true;
  return /\.svg([?#].*)?$/i.test(url);
}

export const ElementsControlTab: React.FC = () => {
  const {
    floatingElements,
    selectedElementId,
    setSelectedElementId,
    removeFloatingElement,
    addElementByType,
    reorderFloatingElementLayer,
    fontFamily: _globalFont,
    setActiveTab,
  } = useStudioStore();

  const selected = floatingElements.find((e) => e.id === selectedElementId) || null;

  // ========== 快捷添加（统一走 addElementByType） ==========
  const addButtons = [
    { handler: () => addElementByType('background'), icon: Palette, label: '画布背景', tint: 'text-rose-400' },
    { handler: () => addElementByType('device'), icon: Smartphone, label: '设备样机', tint: 'text-sky-400' },
    { handler: () => addElementByType('image'), icon: ImageIcon, label: '图片', tint: 'text-emerald-400' },
    { handler: () => addElementByType('text'), icon: Type, label: '文本框', tint: 'text-blue-400' },
    { handler: () => addElementByType('asset'), icon: Shapes, label: '图形素材', tint: 'text-fuchsia-400' },
    { handler: () => addElementByType('badge'), icon: Layers, label: '步骤徽章', tint: 'text-red-400' },
    { handler: () => addElementByType('annotation'), icon: MessageSquare, label: '说明提示框', tint: 'text-amber-400' },
    { handler: () => addElementByType('sticker'), icon: Sparkles, label: '高亮贴纸', tint: 'text-purple-400' },
    { handler: () => addElementByType('tag'), icon: Tag, label: '标签#', tint: 'text-neutral-300' },
  ];

  const bgElement = floatingElements.find((e) => e.type === 'background');

  return (
    <div className="space-y-6">
      {/* 快捷添加元素 */}
      <div>
        <label className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2 block">
          快速添加元素 · Quick Add
        </label>
        <div className="grid grid-cols-2 gap-2">
          {addButtons.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                onClick={btn.handler}
                className="p-3 bg-white/[0.03] hover:bg-white/[0.06] text-white/70 hover:text-white rounded-2xl font-bold text-xs flex items-center gap-2 transition-colors border border-white/[0.06]"
              >
                <Plus className={`w-3.5 h-3.5 ${btn.tint}`} />
                <Icon className="w-3.5 h-3.5" />
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ====================== 画布背景专属快捷卡片 ====================== */}
      {bgElement && (
        <div
          onClick={() => setSelectedElementId(bgElement.id)}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${selectedElementId === bgElement.id
            ? 'border-red-500 bg-red-500/[0.08] ring-1 ring-red-500/30'
            : 'border-white/[0.08] bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]'
            }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/25 flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4 text-rose-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-white">画布背景</span>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-white/10 text-white/70 uppercase">
                  {bgElement.bgVariant || 'gradient'}
                </span>
                {bgElement.textureUrl && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-red-500/20 text-red-300 border border-red-500/20">
                    颗粒遮罩
                  </span>
                )}
              </div>
              <p className="text-[10px] text-white/40 truncate mt-0.5">
                环境渐变 · 纯色底色 · 模糊底图 · 胶片颗粒全套配置
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedElementId(bgElement.id);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all flex items-center gap-1.5 ${selectedElementId === bgElement.id
              ? 'bg-red-500 text-white shadow-md'
              : 'bg-white/[0.06] text-white/80 hover:bg-white/[0.12] hover:text-white'
              }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{selectedElementId === bgElement.id ? '编辑中' : '配置'}</span>
          </button>
        </div>
      )}

      {/* ====================== 图层列表 ====================== */}
      <div className="space-y-3 pt-3 border-t border-white/[0.06]">
        <label className="text-[10px] font-black text-white/30 uppercase tracking-widest block">
          图层列表 · Layers ({floatingElements.length})
        </label>

        {floatingElements.length === 0 ? (
          <div className="text-center py-6 text-xs text-white/30 font-medium">
            暂无元素，点击上方按钮添加
          </div>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {/* 图层列表按 zIndex 降序排列：列表顶部 = 画布最上层（最前），列表底部 = 画布最底层（最后） */}
            {(() => {
              const sorted = [...floatingElements].sort((a, b) => b.zIndex - a.zIndex);
              const nonBgSortedAsc = floatingElements
                .filter((e) => e.type !== 'background')
                .sort((a, b) => a.zIndex - b.zIndex);
              return sorted.map((el) => {
                const isBg = el.type === 'background';
                const pos = nonBgSortedAsc.findIndex((e) => e.id === el.id);
                const isTopMost = !isBg && pos === nonBgSortedAsc.length - 1;
                const isBottomMost = !isBg && pos === 0;
                const mkBtn = (
                  onClick: (e: React.MouseEvent) => void,
                  disabled: boolean,
                  title: string,
                  Icon: React.ComponentType<{ className?: string }>,
                  hoverColor: 'emerald' | 'sky',
                ) => {
                  const hover =
                    hoverColor === 'emerald'
                      ? 'hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-500/10'
                      : 'hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-500/10';
                  return (
                    <button
                      onClick={onClick}
                      disabled={disabled}
                      title={title}
                      className={`p-0.5 rounded-md transition-colors ${
                        disabled
                          ? 'text-zinc-300 dark:text-white/15 cursor-not-allowed'
                          : `text-zinc-600 dark:text-white/45 ${hover}`
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                    </button>
                  );
                };
                return (
                  <div
                    key={el.id}
                    onClick={() => setSelectedElementId(el.id)}
                    className={`p-2.5 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer ${
                      selectedElementId === el.id
                        ? 'border-red-500 bg-red-50 dark:bg-red-500/[0.1] shadow-sm'
                        : 'border-zinc-200 dark:border-white/[0.06] bg-zinc-50 dark:bg-white/[0.02] hover:bg-zinc-100 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    {/* 左：类型标记 + 名称 */}
                    <div className="flex items-center gap-2 overflow-hidden min-w-0 flex-1">
                      <span
                        className={`text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase shrink-0 ${
                          isBg
                            ? 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/20'
                            : 'bg-zinc-200/80 dark:bg-white/[0.06] text-zinc-600 dark:text-white/50'
                        }`}
                      >
                        {isBg ? 'BG' : (el.type === 'timestamp' ? '时间戳' : el.type === 'headline' ? '标题组' : el.type === 'memo' ? '便签' : el.type === 'stack' ? '叠卡' : el.type === 'device' ? '样机' : el.type === 'collage' ? '拼图' : el.type === 'artcard' ? '收藏卡' : el.type.slice(0, 4))}
                      </span>
                      <span className="text-xs font-semibold text-zinc-900 dark:text-white/85 truncate">
                        {el.type === 'timestamp' ? (el.content || '时间戳控件') : el.type === 'stack' ? (el.content || '层叠相卡控件') : el.type === 'device' ? (el.content || '设备样机控件') : el.content || el.imageUrl || `[${el.type}]`}
                      </span>
                    </div>

                    {/* 右：编辑配置按钮 + 排序按钮 + 删除 */}
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedElementId(el.id);
                        }}
                        className={`p-1 rounded-md transition-colors ${
                          selectedElementId === el.id
                            ? 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-500/20 ring-1 ring-red-300 dark:ring-red-500/30'
                            : 'text-zinc-600 dark:text-white/45 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-white/[0.08]'
                        }`}
                        title="打开此图层属性配置"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </button>

                      <div className="w-px h-3.5 bg-zinc-200 dark:bg-white/[0.08] mx-0.5" />

                      {isBg ? (
                        <span className="px-1 text-zinc-400 dark:text-white/25" title="背景层已锁定顺序">
                          <Lock className="w-3 h-3" />
                        </span>
                      ) : (
                        <>
                          {mkBtn(
                            (e) => { e.stopPropagation(); reorderFloatingElementLayer(el.id, 'top'); },
                            isTopMost, '置顶（移至所有元素最前）', ChevronsUp, 'emerald',
                          )}
                          {mkBtn(
                            (e) => { e.stopPropagation(); reorderFloatingElementLayer(el.id, 'up'); },
                            isTopMost, '上移一层（向前）', ChevronUp, 'emerald',
                          )}
                          {mkBtn(
                            (e) => { e.stopPropagation(); reorderFloatingElementLayer(el.id, 'down'); },
                            isBottomMost, '下移一层（向后）', ChevronDown, 'sky',
                          )}
                          {mkBtn(
                            (e) => { e.stopPropagation(); reorderFloatingElementLayer(el.id, 'bottom'); },
                            isBottomMost, '置底（移至背景之上）', ChevronsDown, 'sky',
                          )}
                        </>
                      )}
                      <div className="w-px h-4 bg-zinc-200 dark:bg-white/[0.08] mx-1" />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isBg) return; // 背景层禁止删除
                          removeFloatingElement(el.id);
                          if (selectedElementId === el.id) setSelectedElementId(null);
                        }}
                        disabled={isBg}
                        className={`p-1 rounded-md transition-colors ${
                          isBg
                            ? 'text-zinc-300 dark:text-white/15 cursor-not-allowed'
                            : 'text-zinc-500 dark:text-white/40 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10'
                        }`}
                        title={isBg ? '背景层不可删除' : '删除图层'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        )}
      </div>

      {/* ====================== 选中元素内嵌属性面板（仅移动端保留；桌面端统一收口在右侧属性栏） ====================== */}
      {selected ? (
        <div className="lg:hidden pt-4 border-t border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-black text-white/90">
                {selected.type === 'background' ? '属性配置 · 画布背景' : `属性配置 · ${selected.type}`}
              </span>
            </div>
            <button
              onClick={() => setSelectedElementId(null)}
              className="text-[10px] text-white/40 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] transition-colors"
            >
              <X className="w-3 h-3" />
              <span>收起</span>
            </button>
          </div>
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4 space-y-5">
            <ElementPropertyPanel />
          </div>
        </div>
      ) : (
        <div className="lg:hidden pt-3 border-t border-white/[0.06] text-center py-4 px-3 bg-white/[0.02] rounded-2xl border border-white/[0.04]">
          <p className="text-xs text-white/40 font-medium">
            点击上方图层或画布元素，即可在此就地展开调整属性
          </p>
        </div>
      )}
    </div>
  );
};

// ============================================================================
//  ElementPropertyPanel：选中元素的属性面板（独立导出）
//  - 桌面端：渲染在画布右侧
//  - 移动端：由 page.tsx 包裹在底部抽屉中
// ============================================================================
export const ElementPropertyPanel: React.FC = () => {
  const {
    aspectRatio,
    customWidth,
    customHeight,
    floatingElements,
    selectedElementId,
    updateFloatingElement,
    fontFamily: _globalFont,
    autoColorEnabled,
    autoExtractColors,
    setActiveTab,
  } = useStudioStore();

  const [textureCategory, setTextureCategory] = useState<'all' | 'grain' | 'noise' | 'paper' | 'fabric'>('all');
  const textAreaRef = React.useRef<HTMLTextAreaElement | null>(null);

  /** 在文本框当前选区外包裹快捷 Markdown 高亮/着色语法 */
  const wrapTextSelection = (prefix: string, suffix: string, fallback = '重点文字') => {
    if (!selected) return;
    const el = textAreaRef.current;
    const value = selected.content || '';
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const picked = start !== end ? value.slice(start, end) : fallback;
    const next = value.slice(0, start) + prefix + picked + suffix + value.slice(end);
    updateFloatingElement(selected.id, { content: next });
    if (el) {
      requestAnimationFrame(() => {
        el.focus();
        const selStart = start + prefix.length;
        const selEnd = selStart + picked.length;
        el.setSelectionRange(selStart, selEnd);
      });
    }
  };

  const selected = floatingElements.find((e) => e.id === selectedElementId) || null;
  if (!selected) return null;

  const { width: canvasW, height: canvasH } = resolveCanvasLogicalSize(
    aspectRatio,
    customWidth,
    customHeight
  );
  const canvasAspect = canvasH > 0 ? canvasW / canvasH : 3 / 4;
  const posBounds = getElementPositionBounds(selected, canvasAspect);

  const bgElement = floatingElements.find((e) => e.type === 'background');
  const canvasBgHex = bgElement?.bgColor || '#251817';
  const isDarkCanvas = getColorLuminance(parseRgbColor(canvasBgHex) || [37, 24, 23]) < 0.45;
  const canvasTextColor =
    floatingElements.find((e) => (e.type === 'text' || e.type === 'longtext') && e.color)?.color ||
    (isDarkCanvas ? '#F7F3EC' : '#111827');

  const update = (partial: Partial<PlogElement>) => {
    updateFloatingElement(selected.id, partial);
  };

  /** 尺寸/缩放/旋转编辑提交（失焦）时校验位置，防止缩小已溢出的元素后完全落在画布外拖不回来 */
  const commitWithSafePosition = (partial: Partial<PlogElement>) => {
    const nextEl: PlogElement = { ...selected, ...partial };
    const clamped = clampElementPositionByEstimate(nextEl, canvasAspect);
    if (clamped.x !== nextEl.x || clamped.y !== nextEl.y) {
      update({ ...partial, x: clamped.x, y: clamped.y });
    } else {
      update(partial);
    }
  };

  const isWidgetType =
    selected.type === 'stack' ||
    selected.type === 'device' ||
    selected.type === 'timestamp' ||
    selected.type === 'headline' ||
    selected.type === 'memo' ||
    selected.type === 'collage' ||
    selected.type === 'artcard';

  return (
    <div className="space-y-4">
      <label className="text-[10px] font-black text-white/30 uppercase tracking-widest flex items-center gap-1.5">
        <Palette className="w-3.5 h-3.5 text-white/50" />
        元素属性 · {selected.type.toUpperCase()}
      </label>

      {/* 复合控件醒目提示条与直达按钮 */}
      {isWidgetType && (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-red-500/15 via-rose-500/10 to-transparent border border-red-500/25 text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center shrink-0">
              <Component className="w-4 h-4 text-red-400" />
            </div>
            <div className="min-w-0">
              <div className="font-black text-white text-[12px] truncate">
                {selected.type === 'stack'
                  ? '画报层叠相卡控件'
                  : selected.type === 'device'
                    ? '逼真设备样机控件'
                    : selected.type === 'timestamp'
                      ? '时间戳复合控件'
                      : selected.type === 'headline'
                        ? '主副标题控件'
                        : '便签卡片控件'}
              </div>
              <div className="text-[10px] text-white/50 truncate">
                整体拖拽 · 调节「宽 %」缩放卡片 · 前往控件面板配字段
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className="px-2.5 py-1.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-black text-[11px] transition-all shadow-sm shrink-0 ml-2"
          >
            控件面板
          </button>
        </div>
      )}

      {/* 通用：位置/尺寸（背景层锁定整画布，可在此直接调节画布比例与自定义宽高） */}
      {selected.type === 'background' ? (
        <>
          <div className="text-[10px] font-bold tracking-wide px-3 py-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300/90 flex items-center gap-2">
            <Palette className="w-3.5 h-3.5" />
            <span>背景层已锁定整画布铺满 · 下方可调整画布尺寸、背景风格与配色</span>
          </div>
          <CollapsibleSection title="画布尺寸 & 比例" hint="自定义宽高">
            <CanvasSizeControl compact />
          </CollapsibleSection>
        </>
      ) : (
        <CollapsibleSection title="位置 & 尺寸" hint="X / Y / 缩放 / 旋转">
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label="X %"
              value={selected.x}
              min={Math.floor(posBounds.minX)}
              max={Math.ceil(posBounds.maxX)}
              step={1}
              onChange={(v) => {
                if (v !== undefined) update({ x: v });
              }}
              onCommit={(v) => {
                if (v !== undefined) commitWithSafePosition({ x: v });
              }}
            />
            <NumberField
              label="Y %"
              value={selected.y}
              min={Math.floor(posBounds.minY)}
              max={Math.ceil(posBounds.maxY)}
              step={1}
              onChange={(v) => {
                if (v !== undefined) update({ y: v });
              }}
              onCommit={(v) => {
                if (v !== undefined) commitWithSafePosition({ y: v });
              }}
            />
          </div>

          {(selected.type === 'image' || selected.type === 'asset') && selected.aspectRatio ? (
            <>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <NumberField
                  label="宽 %"
                  value={selected.widthPct}
                  min={5} max={MAX_ELEMENT_SIZE_PCT} step={1}
                  onChange={(v) => update({ widthPct: v as number | undefined })}
                  onCommit={(v) => commitWithSafePosition({ widthPct: v as number | undefined })}
                />
                <NumberField
                  label="高 %（按比例锁定）"
                  value={selected.heightPct}
                  disabled
                  placeholder={`宽 ÷ ${selected.aspectRatio.toFixed(2)}`}
                  onChange={() => { /* 禁用 */ }}
                />
              </div>
              <div className="mt-2 text-[10px] font-bold text-emerald-400/90 tracking-wide flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-emerald-400/10 border border-emerald-400/20">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M20 6 9 17l-5-5" /></svg>
                <span>原图比例已锁定 ·</span>
                <span className="font-mono">{formatRatio(selected.aspectRatio)}</span>
                <span className="opacity-70">（支持超出 100% 溢出排版）</span>
              </div>
              {/* 快捷：占满画布 */}
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => {
                    const ratio = selected.aspectRatio!;
                    // 按画布 100% 宽度铺满，结合画布比例算出真实渲染高度百分比并垂直居中
                    const w = 100;
                    const actualHPct = (w * canvasAspect) / ratio;
                    const rawY = Number(((100 - actualHPct) / 2).toFixed(2));
                    const clamped = clampPositionWithSize(0, rawY, w, actualHPct, 1, 0, canvasAspect);
                    update({
                      widthPct: w,
                      heightPct: Number((w / ratio).toFixed(3)),
                      x: clamped.x,
                      y: clamped.y,
                      scale: 1,
                      rotation: 0,
                    });
                  }}
                  className="flex-1 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white border border-white/[0.08] transition-all text-[11px] font-black flex items-center justify-center gap-1.5"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                    <path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4" />
                  </svg>
                  占满画布（按宽铺满）
                </button>
                <button
                  onClick={() => {
                    const ratio = selected.aspectRatio!;
                    // 按画布 100% 高度铺满，允许横向超出 100% 溢出并水平居中
                    const w = Number(
                      Math.min(MAX_ELEMENT_SIZE_PCT, Math.max(5, (100 * ratio) / canvasAspect)).toFixed(2)
                    );
                    const actualHPct = (w * canvasAspect) / ratio;
                    const rawX = Number(((100 - w) / 2).toFixed(2));
                    const rawY = Number(((100 - actualHPct) / 2).toFixed(2));
                    const clamped = clampPositionWithSize(rawX, rawY, w, actualHPct, 1, 0, canvasAspect);
                    update({
                      widthPct: w,
                      heightPct: Number((w / ratio).toFixed(3)),
                      x: clamped.x,
                      y: clamped.y,
                      scale: 1,
                      rotation: 0,
                    });
                  }}
                  className="flex-1 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white border border-white/[0.08] transition-all text-[11px] font-black flex items-center justify-center gap-1.5"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                    <path d="M9 4h6M9 20h6M4 9v6M20 9v6" />
                  </svg>
                  占满画布（按高铺满）
                </button>
              </div>
            </>
          ) : selected.type === 'device' ? (
            <>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <NumberField
                  label="宽 %"
                  value={selected.widthPct ?? 46}
                  min={15}
                  max={MAX_ELEMENT_SIZE_PCT}
                  step={1}
                  onChange={(v) => update({ widthPct: v as number | undefined })}
                  onCommit={(v) => commitWithSafePosition({ widthPct: v as number | undefined })}
                />
                <NumberField
                  label="高 %（硬件比例锁定）"
                  value={selected.heightPct}
                  disabled
                  placeholder={selected.deviceModel || 'iphone-pro'}
                  onChange={() => { }}
                />
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const w = selected.widthPct ?? 46;
                    commitWithSafePosition({ x: Math.round(((100 - w) / 2) * 10) / 10 });
                  }}
                  className="flex-1 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/75 hover:text-white border border-white/[0.08] text-[11px] font-bold transition-colors"
                >
                  水平居中对齐
                </button>
                <button
                  type="button"
                  onClick={() => commitWithSafePosition({ rotation: 0, scale: 1 })}
                  className="flex-1 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/75 hover:text-white border border-white/[0.08] text-[11px] font-bold transition-colors"
                >
                  重置旋转缩放
                </button>
              </div>
            </>
          ) : selected.type === 'stack' ? (
            <>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <NumberField
                  label="宽 %"
                  value={selected.widthPct ?? 44}
                  min={15}
                  max={MAX_ELEMENT_SIZE_PCT}
                  step={1}
                  onChange={(v) => update({ widthPct: v as number | undefined })}
                  onCommit={(v) => commitWithSafePosition({ widthPct: v as number | undefined })}
                />
                <NumberField
                  label="高 %（按比例锁定）"
                  value={selected.heightPct}
                  disabled
                  placeholder={`按比例 ${selected.stackCardAspect || '3:4'}`}
                  onChange={() => { }}
                />
              </div>
              <div className="mt-2 text-[10px] font-bold text-rose-400/90 tracking-wide flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-rose-400/10 border border-rose-400/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>层叠相卡比例已锁定 · 调节「宽 %」或「缩放」即可整体改变卡片大小</span>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 mt-2">
              <NumberField label="宽 %" value={selected.widthPct} min={2} max={MAX_ELEMENT_SIZE_PCT} step={1}
                nullable placeholder="自动"
                onChange={(v) => update({ widthPct: v as number | undefined })}
                onCommit={(v) => commitWithSafePosition({ widthPct: v as number | undefined })} />
              <NumberField label="高 %" value={selected.heightPct} min={2} max={MAX_ELEMENT_SIZE_PCT} step={1}
                nullable placeholder="自动"
                onChange={(v) => update({ heightPct: v as number | undefined })}
                onCommit={(v) => commitWithSafePosition({ heightPct: v as number | undefined })} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 mt-2">
            <NumberField label="缩放" value={(selected.scale ?? 1) * 100} min={10} max={300} step={5}
              onChange={(v) => update({ scale: (v ?? 100) / 100 })}
              onCommit={(v) => commitWithSafePosition({ scale: (v ?? 100) / 100 })} />
            <NumberField label="旋转°" value={selected.rotation ?? 0} min={-180} max={180} step={1}
              onChange={(v) => update({ rotation: v ?? 0 })}
              onCommit={(v) => commitWithSafePosition({ rotation: v ?? 0 })} />
          </div>
        </CollapsibleSection>
      )}

      {/* ===== 背景元素专属：风格 / 颜色 / 渐变 / 模糊图 / 胶片颗粒材质 ===== */}
      {selected.type === 'background' && (
        <>
          <Section title="背景风格">
            <BackgroundStyleFields
              value={{
                bgVariant: selected.bgVariant ?? 'gradient',
                bgColor: selected.bgColor || '#c9d1d9',
                gradientStart: selected.gradientStart || '#cbd5e1',
                gradientEnd: selected.gradientEnd || '#94a3b8',
                imageUrl: selected.imageUrl || '',
              }}
              onChange={(partial) => update(partial)}
              blurHint="留空默认使用图库第一张主图作为模糊底色。"
            />
          </Section>

          {/* ===== 胶片颗粒 · 材质噪点遮罩（收纳） ===== */}
          <CollapsibleSection title="胶片颗粒 · 材质遮罩" hint="纹理 / 透明度">
            <TextureControlSection
              value={selected}
              onChange={update}
              showTargetScope
            />
          </CollapsibleSection>
        </>
      )}

      {/* 图片 / asset 专属 */}
      {(selected.type === 'image' || selected.type === 'asset') && (
        <>
          <Section title="图片">
            <ImagePickerField
              value={selected.imageUrl || ''}
              placeholder="/screenshot.png 或 https://..."
              onChange={(v) => update({ imageUrl: v })}
              onFileLoaded={(url) => {
                // 更换图片（拖放/点击）后自动基于新图提色
                if (autoColorEnabled) autoExtractColors(url);
              }}
            />
            <SelectField
              label="填充模式"
              value={selected.objectFit || 'contain'}
              options={[
                { value: 'contain', label: '包含(完整显示) contain' },
                { value: 'cover', label: '覆盖(裁剪留白) cover' },
                { value: 'fill', label: '拉伸(变形) fill' },
                { value: 'none', label: '原始 none' },
              ]}
              onChange={(v) => update({ objectFit: v as PlogElement['objectFit'] })}
            />
          </Section>
          <Section title="外观">
            <div className="grid grid-cols-2 gap-2">
              <NumberField label="圆角(px)" value={selected.borderRadius ?? 0} min={0} max={120} step={1}
                onChange={(v) => update({ borderRadius: v })} />
              <NumberField label="边框(px)" value={selected.borderWidth ?? 0} min={0} max={20} step={1}
                onChange={(v) => update({ borderWidth: v })} />
            </div>
            <SegmentField
              label="阴影等级"
              value={(selected.shadowLevel ?? 2) as 0 | 1 | 2 | 3 | 4}
              options={SHADOW_OPTIONS}
              onChange={(v) => update({ shadowLevel: v })}
            />
            {selected.borderWidth ? (
              <ColorField
                label="边框颜色"
                value={selected.borderColor || '#000000'}
                onChange={(v) => update({ borderColor: v })}
              />
            ) : null}
            <ColorField
              label="图片底色"
              value={selected.bgColor ?? 'transparent'}
              onChange={(v) => update({ bgColor: v })}
            />
            <p className="text-[10px] text-white/40 font-medium -mt-1 mb-2 leading-relaxed">
              默认为透明；如需为透明 SVG / PNG 添加衬底可在此选择底色。
            </p>
            {(isSvgUrl(selected.imageUrl) || (selected.type === 'asset' && selected.assetKind === 'vector')) && (
              <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white/85">SVG 前景色染色</span>
                  {selected.fgColor && selected.fgColor !== 'transparent' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-red-500/15 text-red-400 border border-red-500/30">
                      {selected.fgColor === 'currentColor' ? '跟随正文' : selected.fgColor}
                    </span>
                  )}
                </div>

                {/* 快捷推荐预设色 */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { label: '跟随正文', val: 'currentColor', color: canvasTextColor },
                    { label: '原色', val: 'transparent', color: 'transparent', isOriginal: true },
                    { label: '纯白', val: '#ffffff', color: '#ffffff' },
                    { label: '墨黑', val: '#000000', color: '#000000' },
                    { label: '科技蓝', val: '#2563eb', color: '#2563eb' },
                    { label: '典雅紫', val: '#7c3aed', color: '#7c3aed' },
                    { label: '翡翠绿', val: '#059669', color: '#059669' },
                    { label: '珊瑚红', val: '#e11d48', color: '#e11d48' },
                    { label: '琥珀橙', val: '#d97706', color: '#d97706' },
                  ].map((p) => {
                    const isSelected = (selected.fgColor || 'transparent').toLowerCase() === p.val.toLowerCase();
                    return (
                      <button
                        key={p.val}
                        type="button"
                        onClick={() => update({ fgColor: p.val })}
                        className={`h-6 px-2 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 border ${isSelected
                          ? 'border-white/40 bg-white/15 text-white shadow-sm'
                          : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white hover:bg-white/[0.07]'
                          }`}
                        title={p.label}
                      >
                        {p.isOriginal ? (
                          <span className="w-2.5 h-2.5 rounded-full border border-dashed border-white/40 inline-block" />
                        ) : (
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/20 inline-block shrink-0 shadow-sm"
                            style={{ backgroundColor: p.color }}
                          />
                        )}
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>

                <ColorField
                  label="自定义前景色"
                  value={selected.fgColor === 'currentColor' ? canvasTextColor : (selected.fgColor || 'transparent')}
                  onChange={(v) => update({ fgColor: v })}
                />

                {selected.fgColor && selected.fgColor !== 'transparent' && (
                  <>
                    <SegmentField
                      label="染色模式"
                      value={(selected.svgColorMode ?? 'tonal') as 'tonal' | 'flat'}
                      options={[
                        { value: 'tonal', label: '层次调色 (保留阴影细节)' },
                        { value: 'flat', label: '单色剪影 (扁平平涂)' },
                      ]}
                      onChange={(v) => update({ svgColorMode: v })}
                    />

                    {(selected.svgColorMode ?? 'tonal') === 'tonal' && (
                      <>
                        <SegmentField
                          label="底色适配"
                          value={selected.svgInvert === undefined ? 'auto' : selected.svgInvert ? 'dark' : 'light'}
                          options={[
                            { value: 'auto', label: '智能识别 (推荐)' },
                            { value: 'dark', label: '深色卡片' },
                            { value: 'light', label: '浅色卡片' },
                          ]}
                          onChange={(v) => {
                            if (v === 'auto') update({ svgInvert: undefined });
                            else if (v === 'dark') update({ svgInvert: true });
                            else update({ svgInvert: false });
                          }}
                        />

                        <SegmentField
                          label="阴影与截面浓度"
                          value={selected.svgShadingDepth ?? 1.15}
                          options={[
                            { value: 0.8, label: '柔和淡雅' },
                            { value: 1.15, label: '标准适中' },
                            { value: 1.5, label: '浓郁深沉' },
                          ]}
                          onChange={(v) => update({ svgShadingDepth: Number(v) })}
                        />
                      </>
                    )}
                  </>
                )}

                <p className="mt-1 text-[10px] text-white/40 font-medium leading-relaxed">
                  {selected.fgColor && selected.fgColor !== 'transparent'
                    ? (selected.svgColorMode ?? 'tonal') === 'tonal'
                      ? '智能分层调色：自适应保留 3D 切片、圆柱壳面与积分阴影的深色立体感，镂空中空部位自动与底色融合，不会泛白或压平为单一色块。'
                      : '单色剪影会将整张 SVG 作为纯色遮罩平涂，适合极简单色扁平图标。'
                    : '设为透明则保持原图配色；选择颜色可自定义前景色基调。'}
                </p>
              </div>
            )}
          </Section>

          {/* ===== 图片专属：胶片颗粒 · 材质遮罩（收纳） ===== */}
          <CollapsibleSection title="胶片颗粒 · 材质遮罩" hint="可选">
            <TextureControlSection
              value={selected}
              onChange={update}
            />
          </CollapsibleSection>
        </>
      )}

      {/* 文字类：统一文本框（text/longtext 共用，均支持 Markdown 渲染、快捷高亮着色与边框） */}
      {(selected.type === 'text' || selected.type === 'longtext') && (
        <>
          <Section title="内容">
            {/* 快捷高亮 & 颜色包裹工具条 */}
            <div className="flex items-center gap-1 flex-wrap pb-1">
              <button
                type="button"
                onClick={() => wrapTextSelection('==', '==', '高亮文字')}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-400/20 text-amber-200 border border-amber-400/35 hover:bg-amber-400/30 transition-colors"
                title="包裹为 ==高亮==（跟随主题强调色）"
              >
                高亮
              </button>
              <button
                type="button"
                onClick={() => wrapTextSelection('::', '::', '强调文字')}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-red-500/15 text-red-300 border border-red-400/30 hover:bg-red-500/25 transition-colors"
                title="包裹为 ::强调文字::（跟随主题色）"
              >
                强调色
              </button>
              <button
                type="button"
                onClick={() => wrapTextSelection('==', '=={#fde047}', '黄底高亮')}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-[#fde047] text-[#111827] hover:opacity-90 transition-opacity"
                title="包裹为 ==文字=={#fde047}"
              >
                黄底
              </button>
              <div className="w-px h-4 bg-white/10 mx-0.5" />
              {[
                { color: '#ef4444', label: '红字' },
                { color: '#3b82f6', label: '蓝字' },
                { color: '#10b981', label: '绿字' },
                { color: '#f59e0b', label: '橙字' },
                { color: '#a855f7', label: '紫字' },
              ].map((sw) => (
                <button
                  key={sw.color}
                  type="button"
                  onClick={() => wrapTextSelection('[', `]{${sw.color}}`, sw.label)}
                  title={`${sw.label}：[文字]{${sw.color}}`}
                  className="w-5 h-5 rounded-full border border-white/25 hover:scale-110 transition-transform shrink-0"
                  style={{ backgroundColor: sw.color }}
                />
              ))}
            </div>
            <textarea
              ref={textAreaRef}
              className="w-full min-h-[108px] p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20 resize-y font-mono leading-relaxed"
              value={selected.content}
              onChange={(e) => update({ content: e.target.value })}
              placeholder="支持 Markdown：## 标题 / **粗体** / ==高亮== / ::强调:: / [文字]{#ef4444}"
              rows={12}
            />
            <p className="text-[10px] text-white/35 leading-relaxed font-mono">
              语法：<span className="text-white/55">==高亮==</span> · <span className="text-white/55">==文字==&#123;#fde047&#125;</span> · <span className="text-white/55">::强调::</span> · <span className="text-white/55">[文字]&#123;#ef4444&#125;</span>
            </p>
            <CheckboxField
              label="启用 Markdown 渲染"
              checked={selected.markdownEnabled ?? true}
              onChange={(v) => update({ markdownEnabled: v })}
            />
          </Section>
          <Section title="字体排版">
            <SelectField
              label="字体"
              value={selected.fontFamily || _globalFont}
              options={FONTS.map((f) => ({ value: f.id, label: f.name }))}
              onChange={(v) => update({ fontFamily: v })}
            />
            <div className="grid grid-cols-2 gap-2 mt-2">
              <NumberField
                label="字号(px)"
                value={selected.fontSize ?? 18}
                min={8} max={128} step={1}
                onChange={(v) => update({ fontSize: v })}
              />
              <SelectField
                label="字重"
                value={String(selected.fontWeight ?? 700)}
                options={FONT_WEIGHTS.map((w) => ({ value: String(w.value), label: w.label }))}
                onChange={(v) => {
                  const nw = Number(v) as PlogElement['fontWeight'];
                  const isBold = (nw ?? 700) >= 700;
                  const palette = useStudioStore.getState().extractedColors;
                  const isThemeColor =
                    !selected.color ||
                    selected.color === palette?.textPrimary ||
                    selected.color === palette?.textSecondary ||
                    selected.color === palette?.emphasis;
                  if (isThemeColor && palette) {
                    update({
                      fontWeight: nw,
                      color: isBold ? palette.emphasis : palette.textSecondary,
                    });
                  } else {
                    update({ fontWeight: nw });
                  }
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <NumberField
                label="字距(em)"
                value={Math.round((selected.letterSpacing ?? 0) * 100)}
                min={-50} max={200} step={1}
                onChange={(v) => update({ letterSpacing: (v ?? 0) / 100 })}
              />
              <NumberField
                label="行高(×)"
                value={Math.round((selected.lineHeight ?? 1.5) * 10)}
                min={8} max={40} step={1}
                onChange={(v) => update({ lineHeight: (v ?? 15) / 10 })}
              />
            </div>
            <div className="mt-2">
              <SegmentField
                label="对齐"
                value={selected.textAlign ?? 'left'}
                options={[
                  { value: 'left', label: <AlignLeft className="w-3.5 h-3.5" /> },
                  { value: 'center', label: <AlignCenter className="w-3.5 h-3.5" /> },
                  { value: 'right', label: <AlignRight className="w-3.5 h-3.5" /> },
                ]}
                onChange={(v) => update({ textAlign: v as PlogElement['textAlign'] })}
              />
            </div>
          </Section>
          <Section title="外观与边框">
            <ColorField
              label="文字色"
              value={selected.color || '#111827'}
              onChange={(v) => update({ color: v })}
            />
            <ColorField
              label="背景色"
              value={selected.bgColor || 'transparent'}
              onChange={(v) => update({ bgColor: v })}
            />
            <div className="grid grid-cols-2 gap-2 mt-2">
              <NumberField
                label="边框粗细(px)"
                value={selected.borderWidth ?? 0}
                min={0} max={12} step={1}
                onChange={(v) => update({ borderWidth: v ?? 0 })}
              />
              <NumberField
                label="圆角(px)"
                value={selected.borderRadius ?? 16}
                min={0} max={80} step={1}
                onChange={(v) => update({ borderRadius: v ?? 16 })}
              />
            </div>
            {(selected.borderWidth ?? 0) > 0 && (
              <ColorField
                label="边框颜色"
                value={selected.borderColor || '#18181b'}
                onChange={(v) => update({ borderColor: v })}
              />
            )}
            <div className="mt-2">
              <SegmentField
                label="阴影（柔和风生效）"
                value={(selected.shadowLevel ?? 1) as 0 | 1 | 2 | 3 | 4}
                options={SHADOW_OPTIONS}
                onChange={(v) => update({ shadowLevel: v })}
              />
            </div>
          </Section>
          <CollapsibleSection title="Markdown 插图 / SVG 染色" hint="高级">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white/85">插图矢量前景色</span>
                {selected.fgColor && selected.fgColor !== 'transparent' && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-red-500/15 text-red-400 border border-red-500/30">
                    {selected.fgColor === 'currentColor' ? '跟随文字' : selected.fgColor}
                  </span>
                )}
              </div>

              {/* 快捷推荐预设色 */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { label: '跟随正文', val: 'currentColor', color: selected.color || '#ffffff' },
                  { label: '原色保持', val: 'transparent', color: 'transparent', isOriginal: true },
                  { label: '纯白', val: '#ffffff', color: '#ffffff' },
                  { label: '墨黑', val: '#000000', color: '#000000' },
                  { label: '科技蓝', val: '#2563eb', color: '#2563eb' },
                  { label: '典雅紫', val: '#7c3aed', color: '#7c3aed' },
                  { label: '翡翠绿', val: '#059669', color: '#059669' },
                  { label: '珊瑚红', val: '#e11d48', color: '#e11d48' },
                  { label: '琥珀橙', val: '#d97706', color: '#d97706' },
                ].map((p) => {
                  const currentVal = selected.fgColor || 'currentColor';
                  const isSelected = currentVal.toLowerCase() === p.val.toLowerCase();
                  return (
                    <button
                      key={p.val}
                      type="button"
                      onClick={() => update({ fgColor: p.val })}
                      className={`h-6 px-2 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 border ${isSelected
                        ? 'border-white/40 bg-white/15 text-white shadow-sm'
                        : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white hover:bg-white/[0.07]'
                        }`}
                      title={p.label}
                    >
                      {p.isOriginal ? (
                        <span className="w-2.5 h-2.5 rounded-full border border-dashed border-white/40 inline-block" />
                      ) : (
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/20 inline-block shrink-0 shadow-sm"
                          style={{ backgroundColor: p.color }}
                        />
                      )}
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>

              <ColorField
                label="自定义插图前景色"
                value={selected.fgColor === 'currentColor' ? (selected.color || '#111827') : (selected.fgColor || 'transparent')}
                onChange={(v) => update({ fgColor: v })}
              />

              {selected.fgColor !== 'transparent' && (
                <>
                  <SegmentField
                    label="染色模式"
                    value={(selected.svgColorMode ?? 'tonal') as 'tonal' | 'flat'}
                    options={[
                      { value: 'tonal', label: '层次调色 (保留阴影细节)' },
                      { value: 'flat', label: '单色剪影 (扁平平涂)' },
                    ]}
                    onChange={(v) => update({ svgColorMode: v })}
                  />

                  {(selected.svgColorMode ?? 'tonal') === 'tonal' && (
                    <>
                      <SegmentField
                        label="底色适配"
                        value={selected.svgInvert === undefined ? 'auto' : selected.svgInvert ? 'dark' : 'light'}
                        options={[
                          { value: 'auto', label: '智能识别 (推荐)' },
                          { value: 'dark', label: '深色卡片' },
                          { value: 'light', label: '浅色卡片' },
                        ]}
                        onChange={(v) => {
                          if (v === 'auto') update({ svgInvert: undefined });
                          else if (v === 'dark') update({ svgInvert: true });
                          else update({ svgInvert: false });
                        }}
                      />

                      <SegmentField
                        label="阴影与截面浓度"
                        value={selected.svgShadingDepth ?? 1.15}
                        options={[
                          { value: 0.8, label: '柔和淡雅' },
                          { value: 1.15, label: '标准适中' },
                          { value: 1.5, label: '浓郁深沉' },
                        ]}
                        onChange={(v) => update({ svgShadingDepth: Number(v) })}
                      />
                    </>
                  )}
                </>
              )}

              {/* 快捷插入 Markdown 图片语法 */}
              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    const current = selected.content || '';
                    const addition = '\n\n![真题题解图](/真题题解图.svg)\n';
                    update({ content: current + addition });
                  }}
                  className="px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white border border-white/[0.08] text-[10px] font-bold transition-all"
                >
                  + 插入题解图示例
                </button>

                <label className="px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-white/70 hover:text-white border border-white/[0.08] text-[10px] font-bold transition-all cursor-pointer inline-flex items-center gap-1">
                  <Upload className="w-3 h-3" />
                  <span>上传并插入图片</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const url = String(reader.result || '');
                        const name = file.name.replace(/\.[^/.]+$/, '');
                        const addition = `\n\n![${name}](${url})\n`;
                        update({ content: (selected.content || '') + addition });
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>

              <p className="mt-1 text-[10px] text-white/40 font-medium leading-relaxed">
                正文可通过 <code className="text-white/60 bg-white/10 px-1 py-0.5 rounded">![说明](/路径.svg)</code> 插入任意矢量图，系统将自动应用上述调色配置。
              </p>
            </div>
          </CollapsibleSection>
        </>
      )}

      {/* ===== 复合控件专属属性（桌面端右侧栏与移动端属性抽屉均可直接编辑，不再跳转） ===== */}
      {selected.type === 'collage' && (
        <Section title="拼图控件属性">
          <CollageWidgetControls element={selected} onChange={update} />
        </Section>
      )}

      {selected.type === 'artcard' && (
        <Section title="收藏卡片属性">
          <ArtCardWidgetControls element={selected} onChange={update} />
        </Section>
      )}

      {selected.type === 'device' && (
        <Section title="设备样机属性">
          <DeviceStandaloneControls
            element={selected}
            themeGradient={{
              start:
                useStudioStore.getState().extractedColors?.gradientStart ||
                bgElement?.gradientStart ||
                '#fed7aa',
              end:
                useStudioStore.getState().extractedColors?.gradientEnd ||
                bgElement?.gradientEnd ||
                '#fda4af',
            }}
            onChange={update}
          />
        </Section>
      )}

      {selected.type === 'timestamp' && (
        <Section title="时间戳属性">
          <TextField
            label="日期（YYYY-MM-DD）"
            value={selected.content || ''}
            placeholder="2026-12-23"
            onChange={(v) => update({ content: v })}
          />
          <TextField
            label="辅助标语 / 编号"
            value={selected.subText || ''}
            placeholder="REC · DAILY"
            onChange={(v) => update({ subText: v })}
          />
          <SelectField
            label="排版风格"
            value={selected.timestampStyle || 'magazine'}
            options={[
              { value: 'magazine', label: '经典杂志风' },
              { value: 'checkin', label: '小红书打卡风' },
              { value: 'polaroid', label: '拍立得胶片风' },
              { value: 'minimal', label: '极简数字风' },
              { value: 'stamp', label: '复古印章风' },
            ]}
            onChange={(v) => update({ timestampStyle: v as PlogElement['timestampStyle'] })}
          />
          <div className="grid grid-cols-2 gap-2 mt-1">
            <CheckboxField
              label="显示年份"
              checked={selected.showYear !== false}
              onChange={(v) => update({ showYear: v })}
            />
            <CheckboxField
              label="显示星期"
              checked={selected.showWeekday !== false}
              onChange={(v) => update({ showWeekday: v })}
            />
          </div>
          <ColorField
            label="文字颜色"
            value={selected.color || '#111827'}
            onChange={(v) => update({ color: v })}
          />
          <ColorField
            label="强调色"
            value={selected.accentColor || '#ff2442'}
            onChange={(v) => update({ accentColor: v })}
          />
          <NumberField
            label="字号(px)"
            value={selected.fontSize ?? 14}
            min={8} max={64} step={1}
            onChange={(v) => update({ fontSize: v })}
          />
        </Section>
      )}

      {selected.type === 'headline' && (
        <Section title="主副标题属性">
          <div>
            <FieldLabel>主标题</FieldLabel>
            <textarea
              rows={2}
              value={selected.content || ''}
              onChange={(e) => update({ content: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20 resize-y"
            />
          </div>
          <TextField
            label="副标题"
            value={selected.subtitle || ''}
            placeholder="补充一句描述"
            onChange={(v) => update({ subtitle: v })}
          />
          <CheckboxField
            label="显示装饰短线"
            checked={selected.showLine !== false}
            onChange={(v) => update({ showLine: v })}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              label="主标题字号(px)"
              value={selected.fontSize ?? 26}
              min={12} max={96} step={1}
              onChange={(v) => update({ fontSize: v })}
            />
            <SegmentField
              label="对齐"
              value={selected.textAlign ?? 'left'}
              options={[
                { value: 'left', label: <AlignLeft className="w-3.5 h-3.5" /> },
                { value: 'center', label: <AlignCenter className="w-3.5 h-3.5" /> },
                { value: 'right', label: <AlignRight className="w-3.5 h-3.5" /> },
              ]}
              onChange={(v) => update({ textAlign: v as PlogElement['textAlign'] })}
            />
          </div>
          <ColorField
            label="主标题颜色"
            value={selected.titleColor || selected.color || '#111827'}
            onChange={(v) => update({ titleColor: v })}
          />
          <ColorField
            label="副标题颜色"
            value={selected.subtitleColor || selected.color || '#44403C'}
            onChange={(v) => update({ subtitleColor: v })}
          />
          <ColorField
            label="强调短线颜色"
            value={selected.accentColor || '#ff2442'}
            onChange={(v) => update({ accentColor: v })}
          />
        </Section>
      )}

      {selected.type === 'memo' && (
        <Section title="灵感便签属性">
          <TextField
            label="顶部徽章文案"
            value={selected.badgeText || ''}
            placeholder="NOTE"
            onChange={(v) => update({ badgeText: v })}
          />
          <div>
            <FieldLabel>便签正文</FieldLabel>
            <textarea
              rows={3}
              value={selected.content || ''}
              onChange={(e) => update({ content: e.target.value })}
              className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20 resize-y"
            />
          </div>
          <ColorField
            label="文字颜色"
            value={selected.color || '#18181b'}
            onChange={(v) => update({ color: v })}
          />
          <ColorField
            label="卡片背景"
            value={selected.bgColor || '#ffffff'}
            onChange={(v) => update({ bgColor: v })}
          />
          <ColorField
            label="徽章背景"
            value={selected.badgeBg || '#18181b'}
            onChange={(v) => update({ badgeBg: v })}
          />
          <div className="grid grid-cols-2 gap-2 mt-2">
            <NumberField
              label="字号(px)"
              value={selected.fontSize ?? 13}
              min={8} max={36} step={1}
              onChange={(v) => update({ fontSize: v })}
            />
            <SegmentField
              label="阴影"
              value={(selected.shadowLevel ?? 2) as 0 | 1 | 2 | 3 | 4}
              options={SHADOW_OPTIONS}
              onChange={(v) => update({ shadowLevel: v })}
            />
          </div>
        </Section>
      )}

      {selected.type === 'stack' && (
        <Section title="层叠相卡属性">
          <SelectField
            label="堆叠方式"
            value={selected.stackStyle || 'fan'}
            options={[
              { value: 'fan', label: '扇形微斜' },
              { value: 'cascade', label: '阶梯斜叠' },
              { value: 'polaroid', label: '拍立得散落' },
              { value: 'minimal', label: '极简纵深' },
            ]}
            onChange={(v) => update({ stackStyle: v as PlogElement['stackStyle'] })}
          />
          <div className="grid grid-cols-2 gap-2 mt-2">
            <NumberField
              label="旋转幅度°"
              value={selected.stackRotation ?? 8}
              min={0} max={25} step={1}
              onChange={(v) => update({ stackRotation: v })}
            />
            <NumberField
              label="错开间距(px)"
              value={selected.stackOffset ?? 14}
              min={0} max={40} step={1}
              onChange={(v) => update({ stackOffset: v })}
            />
          </div>
          <CheckboxField
            label="显示张数角标"
            checked={selected.showCountBadge !== false}
            onChange={(v) => update({ showCountBadge: v })}
          />
          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className="w-full py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-white/80 font-bold text-xs inline-flex items-center justify-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>管理叠放图片与高级样式</span>
          </button>
        </Section>
      )}

      {/* 装饰类原子元素：badge / sticker / annotation / tag */}
      {(selected.type === 'badge' || selected.type === 'sticker' || selected.type === 'annotation' || selected.type === 'tag') && (
        <>
          <Section title="内容">
            <TextField
              label="内容"
              value={selected.content}
              onChange={(v) => update({ content: v })}
            />
            {selected.type === 'badge' && (
              <TextField
                label="徽章编号"
                value={selected.badgeNumber || ''}
                placeholder="例：#1 / 01"
                onChange={(v) => update({ badgeNumber: v })}
              />
            )}
          </Section>
          <Section title="外观">
            <ColorField label="文字色" value={selected.color || '#FFFFFF'} onChange={(v) => update({ color: v })} />
            <ColorField
              label={selected.type === 'sticker' ? '荧光色' : '背景色'}
              value={selected.bgColor || (selected.type === 'tag' ? 'transparent' : '#ff2442')}
              onChange={(v) => update({ bgColor: v })}
            />
            {(selected.type === 'annotation' || selected.type === 'tag') && (
              <ColorField label="边框色" value={selected.borderColor || 'rgba(0,0,0,0.08)'} onChange={(v) => update({ borderColor: v })} />
            )}
            {selected.type === 'annotation' && (() => {
              const curDir = selected.tailDirection ?? 'bottom-left';
              const isHorizontalCardinal = curDir === 'top' || curDir === 'bottom';
              const isVerticalCardinal = curDir === 'left' || curDir === 'right';
              const directionGrid: Array<{ value: NonNullable<PlogElement['tailDirection']>; label: string }> = [
                { value: 'top-left', label: '↖ 左上斜' },
                { value: 'top', label: '↑ 正上' },
                { value: 'top-right', label: '↗ 右上斜' },
                { value: 'left', label: '← 正左' },
                { value: 'none', label: '○ 无箭头' },
                { value: 'right', label: '→ 正右' },
                { value: 'bottom-left', label: '↙ 左下斜' },
                { value: 'bottom', label: '↓ 正下' },
                { value: 'bottom-right', label: '↘ 右下斜' },
              ];
              return (
                <div className="mt-2 space-y-2">
                  <div>
                    <FieldLabel>箭头三角形朝向（正方向 & 斜角）</FieldLabel>
                    <div className="grid grid-cols-3 gap-1 rounded-xl p-1 bg-white/[0.03] border border-white/[0.06]">
                      {directionGrid.map((item) => {
                        const active = curDir === item.value;
                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => update({ tailDirection: item.value })}
                            className={`py-1.5 px-1 rounded-lg text-[11px] font-bold transition-colors flex items-center justify-center ${active
                              ? 'bg-white/15 text-white shadow-sm'
                              : 'text-white/55 hover:text-white/85 hover:bg-white/[0.04]'
                              }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {(isHorizontalCardinal || isVerticalCardinal) && (
                    <SegmentField
                      label="箭头边上位置"
                      value={selected.tailAlign ?? 'center'}
                      options={
                        isHorizontalCardinal
                          ? [
                            { value: 'start', label: '靠左' },
                            { value: 'center', label: '居中' },
                            { value: 'end', label: '靠右' },
                          ]
                          : [
                            { value: 'start', label: '靠上' },
                            { value: 'center', label: '居中' },
                            { value: 'end', label: '靠下' },
                          ]
                      }
                      onChange={(v) => update({ tailAlign: v as PlogElement['tailAlign'] })}
                    />
                  )}
                </div>
              );
            })()}
            {selected.type === 'tag' && (
              <NumberField
                label="边框(px)"
                value={selected.borderWidth ?? 1}
                min={0} max={6} step={1}
                onChange={(v) => update({ borderWidth: v })}
              />
            )}
            {selected.type === 'badge' && (
              <SelectField
                label="字体"
                value={selected.fontFamily || _globalFont}
                options={FONTS.map((f) => ({ value: f.id, label: f.name }))}
                onChange={(v) => update({ fontFamily: v })}
              />
            )}
            <div className="grid grid-cols-2 gap-2 mt-2">
              <NumberField
                label="字号(px)"
                value={selected.fontSize ?? 12}
                min={8} max={64} step={1}
                onChange={(v) => update({ fontSize: v })}
              />
              <SelectField
                label="字重"
                value={String(selected.fontWeight ?? 700)}
                options={FONT_WEIGHTS.map((w) => ({ value: String(w.value), label: w.label }))}
                onChange={(v) => {
                  const nw = Number(v) as PlogElement['fontWeight'];
                  const isBold = (nw ?? 700) >= 700;
                  const palette = useStudioStore.getState().extractedColors;
                  const isThemeColor =
                    !selected.color ||
                    selected.color === palette?.textPrimary ||
                    selected.color === palette?.textSecondary ||
                    selected.color === palette?.emphasis;
                  if (isThemeColor && palette) {
                    update({
                      fontWeight: nw,
                      color: isBold ? palette.emphasis : palette.textSecondary,
                    });
                  } else {
                    update({ fontWeight: nw });
                  }
                }}
              />
            </div>
          </Section>
        </>
      )}
    </div>
  );
};

// ============================================================================
//  通用小组件（避免引 UI 库，保持零依赖）
// ============================================================================

// 工具：把 aspectRatio (w/h，例如 1.7778) 转成用户友好的宽高比字符串，例如 "16:9"
function formatRatio(ratio: number): string {
  if (!ratio || ratio <= 0) return '?';
  // 常见比例快速匹配
  const presets: { r: number; label: string }[] = [
    { r: 9 / 16, label: '9:16' },
    { r: 3 / 4, label: '3:4' },
    { r: 4 / 5, label: '4:5' },
    { r: 2 / 3, label: '2:3' },
    { r: 1, label: '1:1' },
    { r: 3 / 2, label: '3:2' },
    { r: 5 / 4, label: '5:4' },
    { r: 4 / 3, label: '4:3' },
    { r: 16 / 9, label: '16:9' },
    { r: 16 / 10, label: '16:10' },
    { r: 21 / 9, label: '21:9' },
  ];
  for (const p of presets) {
    if (Math.abs(ratio - p.r) / p.r < 0.015) return p.label;
  }
  // 未命中常见比例：使用 gcd 化简
  const w = Math.round(ratio * 100);
  const h = 100;
  const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b));
  const gcdv = g(w, h);
  if (gcdv > 0) return `${Math.round(w / gcdv)}:${Math.round(h / gcdv)}`;
  return ratio.toFixed(2);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-3.5 space-y-2.5 shadow-2xs">
      <div className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 tracking-wide">
        {title}
      </div>
      {children}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1">
      {children}
    </label>
  );
}

function TextField({ label, value, onChange, placeholder }:
  { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20"
      />
    </div>
  );
}

/**
 * 图片选择字段：拖放 / 点击选文件 / 手动粘贴 URL 三合一
 * - 拖拽图片文件到框内 → 读为 blob URL → onChange
 * - 点击框触发 <input type=file>
 * - 下方 URL 输入框可粘贴远程链接（https://...）或本地路径
 * - 已有图片时左上角显示缩略图
 */
function ImagePickerField({
  value,
  onChange,
  onFileLoaded,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  /** 仅文件加载（拖放/点击）成功时触发；URL 输入不触发 */
  onFileLoaded?: (url: string) => void;
  placeholder?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const readFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    // SVG 转存为 data URL：刷新后仍有效（blob URL 会失效），且便于识别并支持前景色染色
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || '');
        onChange(url);
        onFileLoaded?.(url);
      };
      reader.readAsDataURL(file);
      return;
    }
    const url = URL.createObjectURL(file);
    onChange(url);
    // 文件加载成功 → 通知父组件（用于触发提色）
    onFileLoaded?.(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) readFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readFile(file);
  };

  return (
    <div className="space-y-2">
      {/* 拖放 / 点击区 */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative flex items-center gap-3 w-full h-24 px-3 rounded-2xl border-2 border-dashed cursor-pointer transition-all group ${dragOver
          ? 'border-red-400 bg-red-500/10'
          : 'border-white/[0.1] bg-white/[0.02] hover:border-white/[0.25] hover:bg-white/[0.04]'
          }`}
      >
        {/* 缩略图 / 占位图标 */}
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-white/[0.08] bg-white/[0.04] flex items-center justify-center">
          {value ? (
            <img
              src={value}
              alt=""
              className="w-full h-full object-cover"
              draggable={false}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-white/30" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-white/60 group-hover:text-white/85 transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{dragOver ? '松开以上传' : '点击或拖放图片到此'}</span>
          </div>
          <p className="mt-0.5 text-[10px] text-white/35 truncate">
            {value ? '已加载 · 拖放新图可替换' : '支持 PNG / JPG / WebP / GIF / SVG'}
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* 手动粘贴 URL */}
      <div>
        <FieldLabel>
          <span className="inline-flex items-center gap-1">
            <Link2 className="w-3 h-3" />
            图片 URL
          </span>
        </FieldLabel>
        <input
          type="text"
          value={value}
          placeholder={placeholder || '/screenshot.png 或 https://...'}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20"
        />
      </div>
    </div>
  );
}

function NumberField({
  label, value, onChange, onCommit, min, max, step, nullable, placeholder, disabled,
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  onCommit?: (v: number | undefined) => void;
  min?: number; max?: number; step?: number;
  nullable?: boolean;
  placeholder?: string;
  disabled?: boolean;
}) {
  // 本地字符串状态：输入过程中允许任意中间值（如"1"），避免 min 钳制导致"第一位永远是8"
  // 仅在失焦或回车提交时钳制到 [min, max] 范围
  const [localRaw, setLocalRaw] = useState<string | null>(null);
  const isEditing = localRaw !== null;

  const commit = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      if (nullable) {
        if (onCommit) onCommit(undefined);
        else onChange(undefined);
      }
      return;
    }
    const n = Number(trimmed);
    if (!Number.isFinite(n)) return;
    let r = n;
    if (min !== undefined) r = Math.max(min, r);
    if (max !== undefined) r = Math.min(max, r);
    if (onCommit) onCommit(r);
    else onChange(r);
  };

  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <input
        type="number"
        disabled={disabled}
        value={isEditing ? localRaw : (value === undefined ? '' : value)}
        placeholder={placeholder}
        step={step}
        min={min}
        max={max}
        onChange={(e) => {
          const raw = e.target.value;
          setLocalRaw(raw);
          const trimmed = raw.trim();
          if (trimmed === '') {
            if (nullable) onChange(undefined);
            return;
          }
          // 实时预览仅在合法区间内推送，避免输入中间态（如敲 "150" 先敲 "1"）导致元素闪缩或越界
          const n = Number(trimmed);
          if (
            Number.isFinite(n) &&
            (min === undefined || n >= min) &&
            (max === undefined || n <= max)
          ) {
            onChange(n);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.currentTarget.blur();
          }
        }}
        onBlur={(e) => {
          commit(e.target.value);
          setLocalRaw(null);
        }}
        className={[
          'w-full px-2.5 py-1.5 rounded-xl text-xs focus:outline-none transition-colors',
          disabled
            ? 'bg-white/[0.02] border border-white/[0.06] text-white/40 cursor-not-allowed'
            : 'bg-white/[0.04] border border-white/[0.06] text-white/85 focus:border-white/20',
        ].join(' ')}
      />
    </div>
  );
}

function ColorField({ label, value, onChange }:
  { label: string; value: string; onChange: (v: string) => void }) {
  const isTransparent = value === 'transparent' || value === '';
  // 用于原生 color input 的回退颜色：有值就用，否则占位白
  const hexValue = value.startsWith('#') && value.length >= 7
    ? value
    : (value.startsWith('rgba(') || value.startsWith('rgb('))
      ? '#ffffff'
      : '#ffffff';
  return (
    <div className="mt-2">
      <FieldLabel>{label}</FieldLabel>
      <div className="flex gap-2">
        {/* 拾色器 + 透明棋盘格预览叠加 */}
        <div className="relative h-[34px] w-[44px]">
          {/* 棋盘格底（表示透明） */}
          <div
            aria-hidden
            className="absolute inset-0 rounded-xl border border-white/[0.06]"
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
            onChange={(e) => onChange(e.target.value)}
            className={`absolute inset-0 h-[34px] w-[44px] rounded-xl cursor-pointer ${isTransparent ? 'opacity-0' : 'bg-transparent border border-white/[0.06]'
              }`}
            title={isTransparent ? '点击选择颜色（当前为透明）' : '点击选择颜色'}
          />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#RRGGBB / rgba(...) / transparent"
          className="flex-1 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20 font-mono"
        />
        <button
          type="button"
          onClick={() => onChange('transparent')}
          className={`shrink-0 px-2.5 h-[34px] rounded-xl text-[11px] font-bold transition-colors border ${isTransparent
            ? 'bg-red-500/15 border-red-500/40 text-red-400'
            : 'bg-white/[0.04] border-white/[0.06] text-white/55 hover:text-white/80 hover:bg-white/[0.08]'
            }`}
        >
          透明
        </button>
      </div>
    </div>
  );
}

function SelectField({ label, value, options, onChange }:
  { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="mt-2">
      <FieldLabel>{label}</FieldLabel>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-neutral-900 text-white">{o.label}</option>
        ))}
      </select>
    </div>
  );
}

type SegmentOption<V extends string | number> = { value: V; label: React.ReactNode };
function SegmentField<T extends string | number>({ label, value, options, onChange }:
  { label: string; value: T; options: SegmentOption<T>[]; onChange: (v: T) => void }) {
  return (
    <div className="mt-2">
      <FieldLabel>{label}</FieldLabel>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl p-1 bg-white/[0.03] border border-white/[0.06]">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={String(o.value)}
              onClick={() => onChange(o.value)}
              className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors flex items-center justify-center ${active ? 'bg-white/15 text-white shadow-sm' : 'text-white/55 hover:text-white/80'
                }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CheckboxField({ label, checked, onChange }:
  { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mt-2 flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 rounded accent-red-500"
      />
      <span className="text-xs font-bold text-white/70">{label}</span>
    </label>
  );
}

// 给 Bold 图标导入的引用防止 TS unused 报错（保留用于后续扩展图标按钮式字重）
export const _weightIcon = Bold;
