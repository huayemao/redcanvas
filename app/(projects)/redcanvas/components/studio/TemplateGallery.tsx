'use client';

import React, { useEffect, useState } from 'react';
import {
  useStudioStore,
  resolveStudioThemeColors,
} from '../../store/useStudioStore';
import {
  ExportSize,
  PlogElement,
  DeviceModel,
  DeviceFinish,
} from '../../types';
import {
  ExtractedScreenBgResult,
  extractScreenBgColors,
  getCachedScreenBgColors,
} from '../../lib/colorExtractor';
import { FONTS } from '../../constants';
import {
  Ratio,
  Check,
  Plus,
  Component,
  ArrowLeft,
  Trash2,
  Calendar,
  Type,
  MessageSquare,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Upload,
  ChevronUp,
  ChevronDown,
  Layers,
  Smartphone,
  Laptop,
  Tablet,
  Monitor,
  AppWindow,
  Sparkles,
} from 'lucide-react';
import {
  STUDIO_WIDGETS,
  WIDGET_CATEGORIES,
  StudioWidgetPreset,
  WidgetCategory,
} from './widgetsConfig';
import { CanvasSizeControl } from './CanvasSizeControl';
import { BackgroundStyleFields } from './BackgroundStyleFields';
import { CollageWidgetControls } from './CollageWidgetControls';
import { ArtCardWidgetControls } from './ArtCardWidgetControls';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { resolveCanvasLogicalSize } from '../../lib/canvasSize';
import { clampElementPositionByEstimate } from '../../lib/elementBounds';

export const TemplateGallery: React.FC = () => {
  const {
    aspectRatio,
    setAspectRatio,
    customWidth,
    customHeight,
    setCustomSize,
    floatingElements,
    selectedElementId,
    setSelectedElementId,
    updateFloatingElement,
    removeFloatingElement,
    fontFamily: globalFont,
    addFloatingElements,
  } = useStudioStore();

  const storeState = useStudioStore();
  const themeColors = resolveStudioThemeColors(storeState);
  const { width: canvasW, height: canvasH } = resolveCanvasLogicalSize(
    aspectRatio,
    customWidth,
    customHeight
  );
  const canvasAspect = canvasH > 0 ? canvasW / canvasH : 3 / 4;

  const [selectedCategory, setSelectedCategory] = useState<WidgetCategory>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [deviceDragOver, setDeviceDragOver] = useState(false);

  // 检查当前是否有选中的复合控件
  const selectedElement = floatingElements.find((e) => e.id === selectedElementId) || null;
  const deviceImageUrl = selectedElement?.type === 'device' ? selectedElement.imageUrl : undefined;
  const [deviceBgInfo, setDeviceBgInfo] = useState<ExtractedScreenBgResult | null>(() =>
    getCachedScreenBgColors(deviceImageUrl)
  );

  useEffect(() => {
    if (!deviceImageUrl) {
      setDeviceBgInfo(null);
      return;
    }
    const cached = getCachedScreenBgColors(deviceImageUrl);
    if (cached) {
      setDeviceBgInfo(cached);
      return;
    }
    let cancelled = false;
    extractScreenBgColors(deviceImageUrl).then((res) => {
      if (!cancelled && res) setDeviceBgInfo(res);
    });
    return () => {
      cancelled = true;
    };
  }, [deviceImageUrl]);
  // 控件与元素属性统一收口到右侧属性面板（移动端为底部编辑抽屉），左侧「控件」面板始终保持为控件库列表
  const isWidgetSelected = false;

  const filteredWidgets =
    selectedCategory === 'all'
      ? STUDIO_WIDGETS
      : STUDIO_WIDGETS.filter((w) => w.category === selectedCategory);

  const handleAddWidget = (widget: StudioWidgetPreset) => {
    const nextZ = floatingElements.reduce((m, e) => Math.max(m, e.zIndex), 0) + 1;
    const uidGenerator = () => Math.random().toString(36).slice(2, 11);

    const elementsToAdd = widget.createElements({
      nextZ,
      colors: themeColors,
      fontFamily: globalFont,
      generateId: uidGenerator,
    });

    addFloatingElements(elementsToAdd);
    setJustAddedId(widget.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === widget.id ? null : curr));
    }, 1000);
  };

  const updateSelected = (patch: Partial<PlogElement>) => {
    if (!selectedElement) return;
    updateFloatingElement(selectedElement.id, patch);
  };

  const handleStackUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !selectedElement) return;
    e.target.value = '';

    const readers = files.map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readers).then((newUrls) => {
      const current = selectedElement.stackImages || [];
      updateSelected({ stackImages: [...current, ...newUrls] });
    });
  };

  const handleMoveStackImage = (index: number, dir: number) => {
    if (!selectedElement) return;
    const current = [...(selectedElement.stackImages || [])];
    const targetIdx = index + dir;
    if (targetIdx < 0 || targetIdx >= current.length) return;
    const [moved] = current.splice(index, 1);
    current.splice(targetIdx, 0, moved);
    updateSelected({ stackImages: current });
  };

  const handleRemoveStackImage = (index: number) => {
    if (!selectedElement) return;
    const current = [...(selectedElement.stackImages || [])];
    if (current.length <= 1) return;
    current.splice(index, 1);
    updateSelected({ stackImages: current });
  };

  return (
    <div className="space-y-6">
      {/* ============================================================
          模式 1：已选中某个控件时 → 渲染该控件的【独立字段组配置面板】
         ============================================================ */}
      {isWidgetSelected && selectedElement ? (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* 字段组顶部返回条 */}
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <button
              onClick={() => setSelectedElementId(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-white/50 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回控件库</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                {selectedElement.type === 'timestamp'
                  ? '时间戳控件'
                  : selectedElement.type === 'headline'
                    ? '主副标题控件'
                    : selectedElement.type === 'stack'
                      ? '层叠相卡控件'
                      : selectedElement.type === 'device'
                        ? '设备样机控件'
                        : '便签卡片控件'}
              </span>
              <button
                onClick={() => {
                  removeFloatingElement(selectedElement.id);
                  setSelectedElementId(null);
                }}
                className="p-1 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="删除此控件"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* ==================== 1. 时间戳控件专属字段组 ==================== */}
          {selectedElement.type === 'timestamp' && (
            <div className="space-y-4">
              {/* 样式变体选择 */}
              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  排版风格 · Style Variant
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'magazine', label: '杂志经典' },
                      { id: 'checkin', label: '打卡日记' },
                      { id: 'polaroid', label: '拍立得胶片' },
                      { id: 'minimal', label: '极简数字' },
                      { id: 'stamp', label: '复古印章' },
                    ] as const
                  ).map((style) => (
                    <button
                      key={style.id}
                      onClick={() => updateSelected({ timestampStyle: style.id })}
                      className={`py-2 px-2.5 rounded-xl text-xs font-black transition-all text-center border ${(selectedElement.timestampStyle || 'magazine') === style.id
                        ? 'bg-white text-black border-white shadow-md'
                        : 'bg-white/[0.03] text-white/60 border-white/[0.06] hover:bg-white/[0.06] hover:text-white'
                        }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 日期字段 */}
              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  日期字段（留空自动跟随今天）
                </label>
                <input
                  type="date"
                  value={selectedElement.content || ''}
                  onChange={(e) => updateSelected({ content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/90 text-xs font-mono focus:outline-none focus:border-red-500/50"
                />
                <button
                  onClick={() => updateSelected({ content: '' })}
                  className="mt-1.5 w-full py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-white/50 hover:text-white border border-white/[0.06] transition-all text-[11px] font-bold"
                >
                  重置为今天实时日期
                </button>
              </div>

              {/* 辅助标语/编号 */}
              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  辅助标语 / 胶片标签
                </label>
                <input
                  type="text"
                  value={selectedElement.subText || ''}
                  placeholder={
                    selectedElement.timestampStyle === 'checkin'
                      ? '例：REC · DAILY'
                      : selectedElement.timestampStyle === 'polaroid'
                        ? '例：PHOTO LOG'
                        : '例：WEEKEND VIBE'
                  }
                  onChange={(e) => updateSelected({ subText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/90 text-xs focus:outline-none focus:border-red-500/50"
                />
              </div>

              {/* 开关选项：显示年份、显示星期 */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateSelected({ showYear: selectedElement.showYear === false ? true : false })
                  }
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${selectedElement.showYear !== false
                    ? 'border-white/30 bg-white/[0.08] text-white'
                    : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                    }`}
                >
                  <span>显示年份</span>
                  <span className={`w-2 h-2 rounded-full ${selectedElement.showYear !== false ? 'bg-emerald-400' : 'bg-white/20'}`} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateSelected({
                      showWeekday: selectedElement.showWeekday === false ? true : false,
                    })
                  }
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${selectedElement.showWeekday !== false
                    ? 'border-white/30 bg-white/[0.08] text-white'
                    : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                    }`}
                >
                  <span>显示星期</span>
                  <span className={`w-2 h-2 rounded-full ${selectedElement.showWeekday !== false ? 'bg-emerald-400' : 'bg-white/20'}`} />
                </button>
              </div>

              {/* 字体与字号 */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    字体选择
                  </label>
                  <select
                    value={selectedElement.fontFamily || globalFont}
                    onChange={(e) => updateSelected({ fontFamily: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-bold focus:outline-none focus:border-red-500/50"
                  >
                    {FONTS.map((f) => (
                      <option key={f.id} value={f.id} className="bg-neutral-900 text-white">
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    基准字号 (px)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={48}
                    value={selectedElement.fontSize ?? 14}
                    onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })}
                    className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-bold text-center focus:outline-none focus:border-red-500/50"
                  />
                </div>
              </div>

              {/* 颜色配置 */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06]">
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    文字主色
                  </label>
                  <div className="flex items-center gap-2 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.08]">
                    <input
                      type="color"
                      value={selectedElement.color || '#111827'}
                      onChange={(e) => updateSelected({ color: e.target.value })}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="text-[10px] font-mono font-bold text-white/70 truncate uppercase">
                      {selectedElement.color || '#111827'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    强调/徽标色
                  </label>
                  <div className="flex items-center gap-2 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.08]">
                    <input
                      type="color"
                      value={selectedElement.accentColor || '#ff2442'}
                      onChange={(e) => updateSelected({ accentColor: e.target.value })}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="text-[10px] font-mono font-bold text-white/70 truncate uppercase">
                      {selectedElement.accentColor || '#ff2442'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 2. 主副标题控件专属字段组 ==================== */}
          {selectedElement.type === 'headline' && (
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  主标题文案
                </label>
                <textarea
                  rows={2}
                  value={selectedElement.content || ''}
                  onChange={(e) => updateSelected({ content: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-xs font-bold focus:outline-none focus:border-red-500/50 resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  副标题说明文案
                </label>
                <textarea
                  rows={2}
                  value={selectedElement.subtitle || ''}
                  onChange={(e) => updateSelected({ subtitle: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/80 text-xs focus:outline-none focus:border-red-500/50 resize-none leading-relaxed"
                />
              </div>

              {/* 排版对齐与分割线 */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    排版对齐
                  </label>
                  <div className="flex items-center gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/[0.06]">
                    {(['left', 'center', 'right'] as const).map((align) => {
                      const Icon =
                        align === 'left'
                          ? AlignLeft
                          : align === 'center'
                            ? AlignCenter
                            : AlignRight;
                      return (
                        <button
                          key={align}
                          type="button"
                          onClick={() => updateSelected({ textAlign: align })}
                          className={`flex-1 py-1 rounded-lg flex items-center justify-center transition-all ${(selectedElement.textAlign || 'left') === align
                            ? 'bg-white text-black shadow'
                            : 'text-white/40 hover:text-white'
                            }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    装饰分割线
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelected({ showLine: selectedElement.showLine === false ? true : false })
                    }
                    className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${selectedElement.showLine !== false
                      ? 'border-white/30 bg-white/[0.08] text-white'
                      : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                      }`}
                  >
                    <span>装饰细线</span>
                    <span className={`w-2 h-2 rounded-full ${selectedElement.showLine !== false ? 'bg-emerald-400' : 'bg-white/20'}`} />
                  </button>
                </div>
              </div>

              {/* 字体与主字号 */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    字体
                  </label>
                  <select
                    value={selectedElement.fontFamily || globalFont}
                    onChange={(e) => updateSelected({ fontFamily: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-bold focus:outline-none"
                  >
                    {FONTS.map((f) => (
                      <option key={f.id} value={f.id} className="bg-neutral-900 text-white">
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    主标题字号 (px)
                  </label>
                  <input
                    type="number"
                    min={18}
                    max={60}
                    value={selectedElement.fontSize ?? 28}
                    onChange={(e) => updateSelected({ fontSize: Number(e.target.value) })}
                    className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-bold text-center focus:outline-none"
                  />
                </div>
              </div>

              {/* 颜色配置 */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06]">
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    主标题颜色
                  </label>
                  <div className="flex items-center gap-2 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.08]">
                    <input
                      type="color"
                      value={selectedElement.titleColor || selectedElement.color || '#111827'}
                      onChange={(e) =>
                        updateSelected({ titleColor: e.target.value, color: e.target.value })
                      }
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="text-[10px] font-mono font-bold text-white/70 truncate uppercase">
                      {selectedElement.titleColor || selectedElement.color || '#111827'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    副标题颜色
                  </label>
                  <div className="flex items-center gap-2 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.08]">
                    <input
                      type="color"
                      value={selectedElement.subtitleColor || '#44403C'}
                      onChange={(e) => updateSelected({ subtitleColor: e.target.value })}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="text-[10px] font-mono font-bold text-white/70 truncate uppercase">
                      {selectedElement.subtitleColor || '#44403C'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 3. 便签卡片控件专属字段组 ==================== */}
          {selectedElement.type === 'memo' && (
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  徽标标语
                </label>
                <input
                  type="text"
                  value={selectedElement.badgeText || ''}
                  placeholder="例：NOTE / 01 灵感"
                  onChange={(e) => updateSelected({ badgeText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-xs font-bold focus:outline-none focus:border-red-500/50"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  便签正文
                </label>
                <textarea
                  rows={3}
                  value={selectedElement.content || ''}
                  onChange={(e) => updateSelected({ content: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-red-500/50 resize-none leading-relaxed"
                />
              </div>

              {/* 颜色配置 */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    便签底色
                  </label>
                  <div className="flex items-center gap-2 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.08]">
                    <input
                      type="color"
                      value={selectedElement.bgColor || '#ffffff'}
                      onChange={(e) => updateSelected({ bgColor: e.target.value })}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="text-[10px] font-mono font-bold text-white/70 truncate uppercase">
                      {selectedElement.bgColor || '#FFFFFF'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    文字颜色
                  </label>
                  <div className="flex items-center gap-2 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.08]">
                    <input
                      type="color"
                      value={selectedElement.color || '#18181b'}
                      onChange={(e) => updateSelected({ color: e.target.value })}
                      className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="text-[10px] font-mono font-bold text-white/70 truncate uppercase">
                      {selectedElement.color || '#18181B'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 4. 层叠相卡控件专属字段组 ==================== */}
          {selectedElement.type === 'stack' && (
            <div className="space-y-4">
              {/* 1. 多图列表管理 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">
                    卡片图片列表 ({(selectedElement.stackImages || []).length} 张)
                  </label>
                  <label className="cursor-pointer text-[10px] font-black px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all flex items-center gap-1 border border-red-500/30 shadow-sm">
                    <Plus className="w-3 h-3" />
                    <span>上传加图</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={handleStackUpload}
                    />
                  </label>
                </div>

                {/* 缩略图列表 */}
                <div className="space-y-1.5 bg-white/[0.02] p-2 rounded-2xl border border-white/[0.06] max-h-48 overflow-y-auto pr-1">
                  {(selectedElement.stackImages || []).map((imgUrl, idx) => {
                    const isTop = idx === (selectedElement.stackImages || []).length - 1;
                    return (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="flex items-center justify-between gap-2 p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.05]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-10 rounded-lg overflow-hidden bg-neutral-800 shrink-0 border border-white/10 relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                            {isTop && (
                              <span className="absolute bottom-0 inset-x-0 bg-red-500 text-[6px] font-black text-white text-center leading-none py-0.5">
                                最前
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-white/90 truncate flex items-center gap-1.5">
                              <span>卡片 #{idx + 1}</span>
                              {isTop && <span className="text-[8px] text-red-400 font-black">TOP</span>}
                            </div>
                            <span className="text-[9px] text-white/30 font-mono truncate block">
                              {imgUrl.startsWith('data:') ? '本地上传图片' : imgUrl}
                            </span>
                          </div>
                        </div>

                        {/* 操作按钮：前移、后移、删除 */}
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveStackImage(idx, -1)}
                            className="p-1 rounded-md text-white/40 hover:text-white disabled:opacity-20 transition-colors"
                            title="向后一层"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === (selectedElement.stackImages || []).length - 1}
                            onClick={() => handleMoveStackImage(idx, 1)}
                            className="p-1 rounded-md text-white/40 hover:text-white disabled:opacity-20 transition-colors"
                            title="向前一层"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={(selectedElement.stackImages || []).length <= 1}
                            onClick={() => handleRemoveStackImage(idx)}
                            className="p-1 rounded-md text-white/40 hover:text-red-400 disabled:opacity-20 transition-colors"
                            title="删除此张卡片"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. 排版风格变体 */}
              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  叠放风格 · Stack Style
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'fan', label: '散漫扇形' },
                    { id: 'polaroid', label: '拍立得框' },
                    { id: 'cascade', label: '阶梯斜叠' },
                    { id: 'minimal', label: '极简画册' },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => updateSelected({ stackStyle: st.id as any })}
                      className={`py-2 px-2.5 rounded-xl text-xs font-black transition-all text-center border ${(selectedElement.stackStyle || 'fan') === st.id
                        ? 'bg-white text-black border-white shadow-md'
                        : 'bg-white/[0.03] text-white/60 border-white/[0.06] hover:bg-white/[0.06] hover:text-white'
                        }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. 旋转扩散幅度 & 层叠间距 */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                      旋转扩散
                    </label>
                    <span className="text-[10px] font-mono font-bold text-white/70">
                      {selectedElement.stackRotation ?? 8}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={22}
                    step={1}
                    value={selectedElement.stackRotation ?? 8}
                    onChange={(e) => updateSelected({ stackRotation: Number(e.target.value) })}
                    className="w-full accent-red-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                      错位间距
                    </label>
                    <span className="text-[10px] font-mono font-bold text-white/70">
                      {selectedElement.stackOffset ?? 14}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={36}
                    step={1}
                    value={selectedElement.stackOffset ?? 14}
                    onChange={(e) => updateSelected({ stackOffset: Number(e.target.value) })}
                    className="w-full accent-red-500"
                  />
                </div>
              </div>

              {/* 4. 单卡比例 */}
              <div>
                <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                  卡片宽高比 · Aspect Ratio
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['3:4', '1:1', '4:3', '9:16'] as const).map((asp) => (
                    <button
                      key={asp}
                      type="button"
                      onClick={() => updateSelected({ stackCardAspect: asp })}
                      className={`py-1.5 rounded-xl text-xs font-bold transition-all border ${(selectedElement.stackCardAspect || '3:4') === asp
                        ? 'bg-white text-black border-white shadow'
                        : 'bg-white/[0.03] text-white/50 border-white/[0.06] hover:bg-white/[0.06] hover:text-white'
                        }`}
                    >
                      {asp}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. 控件宽度与相卡圆角 */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                      控件宽度 (宽 %)
                    </label>
                    <span className="text-[10px] font-mono font-bold text-white/70">
                      {selectedElement.widthPct ?? 44}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={Math.max(200, Math.ceil(selectedElement.widthPct ?? 44))}
                    step={1}
                    value={selectedElement.widthPct ?? 44}
                    onChange={(e) => {
                      const nextW = Number(e.target.value);
                      const nextEl: PlogElement = { ...selectedElement, widthPct: nextW };
                      const clamped = clampElementPositionByEstimate(nextEl, canvasAspect);
                      updateSelected({ widthPct: nextW, x: clamped.x, y: clamped.y });
                    }}
                    className="w-full accent-red-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                      相卡圆角
                    </label>
                    <span className="text-[10px] font-mono font-bold text-white/70">
                      {selectedElement.stackCardRadius ?? (selectedElement.stackStyle === 'polaroid' ? 6 : 14)}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    step={1}
                    value={selectedElement.stackCardRadius ?? (selectedElement.stackStyle === 'polaroid' ? 6 : 14)}
                    onChange={(e) => updateSelected({ stackCardRadius: Number(e.target.value) })}
                    className="w-full accent-red-500"
                  />
                </div>
              </div>

              {/* 6. 阴影强度 & 张数角标 */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    立体阴影
                  </label>
                  <select
                    value={selectedElement.shadowLevel ?? 3}
                    onChange={(e) => updateSelected({ shadowLevel: Number(e.target.value) as any })}
                    className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-bold focus:outline-none"
                  >
                    <option value={0} className="bg-neutral-900 text-white">0 · 无阴影</option>
                    <option value={1} className="bg-neutral-900 text-white">1 · 淡阴影</option>
                    <option value={2} className="bg-neutral-900 text-white">2 · 中等深度</option>
                    <option value={3} className="bg-neutral-900 text-white">3 · 杂志立体</option>
                    <option value={4} className="bg-neutral-900 text-white">4 · 浮游大阴影</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    张数角标开关
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateSelected({
                        showCountBadge: selectedElement.showCountBadge === false ? true : false,
                      })
                    }
                    className={`w-full py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${selectedElement.showCountBadge !== false
                      ? 'border-white/30 bg-white/[0.08] text-white'
                      : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                      }`}
                  >
                    <span>张数胶囊</span>
                    <span
                      className={`w-2 h-2 rounded-full ${selectedElement.showCountBadge !== false ? 'bg-emerald-400' : 'bg-white/20'
                        }`}
                    />
                  </button>
                </div>
              </div>

              {/* 7. 边框配置（非拍立得模式生效） */}
              {selectedElement.stackStyle !== 'polaroid' && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.06]">
                  <div>
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                      边框粗细 (px)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={6}
                      value={selectedElement.borderWidth ?? 1}
                      onChange={(e) => updateSelected({ borderWidth: Number(e.target.value) })}
                      className="w-full px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-bold text-center focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                      边框颜色
                    </label>
                    <div className="flex items-center gap-2 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.08]">
                      <input
                        type="color"
                        value={selectedElement.borderColor || '#ffffff'}
                        onChange={(e) => updateSelected({ borderColor: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <span className="text-[10px] font-mono font-bold text-white/70 truncate uppercase">
                        {selectedElement.borderColor || '#FFFFFF'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== 5. 逼真设备样机控件专属字段组 ==================== */}
          {selectedElement.type === 'device' && (() => {
            const curModel: DeviceModel = selectedElement.deviceModel || 'iphone-pro';
            const curFinish: DeviceFinish = selectedElement.deviceFinish || 'space-black';
            const curOrientation = selectedElement.deviceOrientation || 'portrait';
            const curSafeArea = selectedElement.deviceSafeArea !== false;
            const curShowStatusBar =
              selectedElement.deviceShowStatusBar !== undefined
                ? selectedElement.deviceShowStatusBar
                : selectedElement.deviceStatusBarMode !== undefined
                  ? selectedElement.deviceStatusBarMode !== 'off'
                  : curModel === 'iphone-pro' || curModel === 'ipad-pro';
            const curBgMode: 'auto' | 'custom' =
              selectedElement.deviceScreenBgMode ||
              (selectedElement.deviceScreenBg && selectedElement.deviceScreenBg !== 'transparent'
                ? 'custom'
                : 'auto');
            const curStatusTheme: 'auto' | 'dark' | 'light' =
              selectedElement.deviceStatusTheme && selectedElement.deviceScreenBgMode !== undefined
                ? selectedElement.deviceStatusTheme
                : selectedElement.deviceStatusTheme === 'light'
                  ? 'light'
                  : 'auto';

            const autoRecommendedBg = deviceBgInfo?.recommended || '#f4f4f6';
            const activeScreenBg =
              curBgMode === 'custom' && selectedElement.deviceScreenBg
                ? selectedElement.deviceScreenBg
                : autoRecommendedBg;

            const supportsOrientation = curModel === 'iphone-pro' || curModel === 'ipad-pro';
            const supportsHomeBar = curModel === 'iphone-pro' || curModel === 'ipad-pro';
            const supportsNotch =
              curModel === 'iphone-pro' || curModel === 'macbook-pro' || curModel === 'mac-window';

            const applyDeviceFile = (file: File) => {
              if (!file.type.startsWith('image/')) return;
              if (file.type === 'image/svg+xml') {
                const reader = new FileReader();
                reader.onload = () => {
                  const url = String(reader.result || '');
                  updateSelected({ imageUrl: url });
                  if (storeState.autoColorEnabled && url) {
                    storeState.autoExtractColors(url);
                  }
                };
                reader.readAsDataURL(file);
                return;
              }
              const url = URL.createObjectURL(file);
              updateSelected({ imageUrl: url });
              if (storeState.autoColorEnabled) {
                storeState.autoExtractColors(url);
              }
            };

            const handleSwitchModel = (nextModel: DeviceModel) => {
              const isNextDesktop =
                nextModel === 'macbook-pro' ||
                nextModel === 'studio-display' ||
                nextModel === 'mac-window';
              const targetW =
                nextModel === 'iphone-pro'
                  ? 46
                  : nextModel === 'ipad-pro'
                    ? 58
                    : 82;
              const nextName =
                nextModel === 'iphone-pro'
                  ? 'iPhone 16 Pro 样机'
                  : nextModel === 'macbook-pro'
                    ? 'MacBook Pro 样机'
                    : nextModel === 'ipad-pro'
                      ? 'iPad Pro 样机'
                      : nextModel === 'studio-display'
                        ? 'Studio Display 样机'
                        : 'macOS 质感窗口';
              updateSelected({
                deviceModel: nextModel,
                content: nextName,
                deviceOrientation: 'portrait',
                deviceSafeArea: true,
                deviceShowStatusBar: nextModel === 'iphone-pro' || nextModel === 'ipad-pro',
                widthPct: targetW,
                x: Math.round((100 - targetW) / 2),
                y: isNextDesktop ? 20 : 12,
              });
            };

            const handleSwitchOrientation = (nextOri: 'portrait' | 'landscape') => {
              if (nextOri === curOrientation) return;
              const targetW =
                nextOri === 'landscape'
                  ? 82
                  : curModel === 'iphone-pro'
                    ? 46
                    : 58;
              updateSelected({
                deviceOrientation: nextOri,
                widthPct: targetW,
                x: Math.round((100 - targetW) / 2),
              });
            };

            const notchLabel =
              curModel === 'iphone-pro'
                ? '灵动岛 Dynamic Island'
                : curModel === 'macbook-pro'
                  ? '摄像头刘海 Notch'
                  : '居中域名地址栏';

            return (
              <div className="space-y-4">
                {/* 1. 屏幕截图上传 & 智能提色 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                      屏幕画面 · Screen Content
                    </label>
                    {selectedElement.imageUrl && (
                      <button
                        type="button"
                        onClick={() => storeState.autoExtractColors(selectedElement.imageUrl!)}
                        className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 border border-red-500/30 flex items-center gap-1 transition-colors"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>提取截图配色</span>
                      </button>
                    )}
                  </div>

                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDeviceDragOver(true);
                    }}
                    onDragLeave={() => setDeviceDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDeviceDragOver(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) applyDeviceFile(file);
                    }}
                    className={`flex items-center gap-3 p-2.5 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${deviceDragOver
                      ? 'border-red-400 bg-red-500/10'
                      : 'border-white/[0.12] bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]'
                      }`}
                  >
                    <div className="w-12 h-14 rounded-xl overflow-hidden bg-neutral-900 border border-white/10 shrink-0 flex items-center justify-center">
                      {selectedElement.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={selectedElement.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Upload className="w-4 h-4 text-white/35" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black text-white/85 flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5 text-red-400 shrink-0" />
                        <span className="truncate">
                          {deviceDragOver ? '松开填入设备屏幕' : '上传或拖入 App / 网页截图'}
                        </span>
                      </div>
                      <p className="text-[10px] text-white/40 mt-0.5 leading-snug">
                        选中样机时按 <b className="text-white/70">Ctrl+V</b> 也可直接粘贴剪贴板截图
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) applyDeviceFile(file);
                      }}
                    />
                  </label>

                  {/* URL 输入与清空 */}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={selectedElement.imageUrl || ''}
                      placeholder="粘贴图片 URL（留空展示内置示例界面）"
                      onChange={(e) => updateSelected({ imageUrl: e.target.value })}
                      className="flex-1 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-[11px] focus:outline-none focus:border-red-500/50"
                    />
                    {selectedElement.imageUrl && (
                      <button
                        type="button"
                        onClick={() => updateSelected({ imageUrl: '' })}
                        className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white border border-white/[0.08] text-[10px] font-bold shrink-0"
                      >
                        清空
                      </button>
                    )}
                  </div>

                  {/* 画布已有图库一键填入 */}
                  {storeState.images.length > 0 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto pt-0.5 pb-1 no-scrollbar">
                      <span className="text-[9px] font-bold text-white/30 shrink-0">图库快选:</span>
                      {storeState.images.slice(0, 6).map((img) => {
                        const isCur = selectedElement.imageUrl === img.url;
                        return (
                          <button
                            key={img.id}
                            type="button"
                            onClick={() => updateSelected({ imageUrl: img.url })}
                            className={`w-8 h-8 rounded-lg overflow-hidden border shrink-0 transition-all ${isCur
                              ? 'border-red-500 ring-1 ring-red-500/40 scale-105'
                              : 'border-white/10 opacity-65 hover:opacity-100'
                              }`}
                            title={img.title || '点击填入此图'}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={img.url} alt="" className="w-full h-full object-cover" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 2. 设备机型选择 */}
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    硬件机型 · Device Model
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'iphone-pro', label: 'iPhone 16 Pro', Icon: Smartphone },
                        { id: 'macbook-pro', label: 'MacBook Pro', Icon: Laptop },
                        { id: 'ipad-pro', label: 'iPad Pro M4', Icon: Tablet },
                        { id: 'studio-display', label: 'Studio Display', Icon: Monitor },
                        { id: 'mac-window', label: 'macOS 窗口框', Icon: AppWindow },
                      ] as const
                    ).map(({ id, label, Icon }) => {
                      const active = curModel === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleSwitchModel(id)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 border ${active
                            ? 'bg-white text-black border-white shadow-md'
                            : 'bg-white/[0.03] text-white/65 border-white/[0.06] hover:bg-white/[0.07] hover:text-white'
                            }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. 机身材质配色 */}
                <div>
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                    机身金属配色 · Hardware Finish
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { id: 'space-black', label: '深空黑', swatch: 'linear-gradient(135deg, #3a3c45, #141519)' },
                        { id: 'natural-titanium', label: '原色钛/银', swatch: 'linear-gradient(135deg, #efede8, #9d9a91)' },
                        { id: 'white-silver', label: '月光白', swatch: 'linear-gradient(135deg, #ffffff, #c2c8d1)' },
                        { id: 'desert-gold', label: '沙漠金', swatch: 'linear-gradient(135deg, #f3e7db, #a58f7a)' },
                      ] as const
                    ).map((f) => {
                      const active = curFinish === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => updateSelected({ deviceFinish: f.id })}
                          className={`py-2 px-1.5 rounded-xl text-[10px] font-black transition-all flex flex-col items-center gap-1.5 border ${active
                            ? 'border-red-500 bg-red-500/15 text-white shadow-sm'
                            : 'border-white/[0.06] bg-white/[0.02] text-white/55 hover:text-white hover:bg-white/[0.06]'
                            }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-white/25 shadow-inner"
                            style={{ background: f.swatch }}
                          />
                          <span>{f.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. 横竖屏切换（手机/平板） 或 窗口比例与域名（macOS 窗口） */}
                {supportsOrientation && (
                  <div>
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                      握持方向 · Orientation
                    </label>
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
                          onClick={() => handleSwitchOrientation(o.id)}
                          className={`py-1.5 rounded-xl text-xs font-bold transition-all border ${curOrientation === o.id
                            ? 'bg-white text-black border-white shadow'
                            : 'bg-white/[0.03] text-white/55 border-white/[0.06] hover:text-white'
                            }`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {curModel === 'mac-window' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                        窗口宽高比 · Window Ratio
                      </label>
                      <div className="grid grid-cols-5 gap-1">
                        {(['16:10', '16:9', '4:3', '3:4', '1:1'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => updateSelected({ deviceWindowAspect: r })}
                            className={`py-1.5 rounded-xl text-[11px] font-bold transition-all border ${(selectedElement.deviceWindowAspect || '16:10') === r
                              ? 'bg-white text-black border-white shadow'
                              : 'bg-white/[0.03] text-white/50 border-white/[0.06] hover:text-white'
                              }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                        地址栏域名 / 窗口标题
                      </label>
                      <input
                        type="text"
                        value={selectedElement.deviceWindowUrl ?? 'redcanvas.app'}
                        placeholder="例：app.yourdomain.com"
                        onChange={(e) => updateSelected({ deviceWindowUrl: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/90 text-xs font-mono focus:outline-none focus:border-red-500/50"
                      />
                    </div>
                  </div>
                )}

                {/* 5. 刘海防遮挡安全区 & 自动背景色融合 */}
                {curModel !== 'mac-window' && (
                  <div className="space-y-2.5 p-3 rounded-2xl bg-white/[0.025] border border-white/[0.07]">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-white/60 uppercase tracking-widest">
                        刘海防遮挡 · Notch Safe Area
                      </label>
                      <span className="text-[9px] font-bold text-emerald-400/90">
                        {curSafeArea ? '已避让刘海' : '全屏贴顶'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateSelected({ deviceSafeArea: true })}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition-all border ${curSafeArea
                          ? 'bg-white text-black border-white shadow'
                          : 'bg-white/[0.03] text-white/55 border-white/[0.06] hover:text-white'
                          }`}
                      >
                        避让刘海 (防遮挡)
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSelected({ deviceSafeArea: false })}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-black transition-all border ${!curSafeArea
                          ? 'bg-white text-black border-white shadow'
                          : 'bg-white/[0.03] text-white/55 border-white/[0.06] hover:text-white'
                          }`}
                      >
                        全屏贴顶 (穿透)
                      </button>
                    </div>

                    {/* 安全区 / 衬底颜色：自动提取图片最相近背景色 + 候选色一键选 */}
                    {(curSafeArea || selectedElement.objectFit === 'contain') && (
                      <div className="space-y-2 pt-1.5 border-t border-white/[0.06]">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateSelected({
                                deviceScreenBgMode: 'auto',
                                deviceScreenBg: undefined,
                              })
                            }
                            className={`flex-1 py-1.5 px-2.5 rounded-xl text-[10px] font-black transition-all flex items-center justify-between border ${curBgMode === 'auto'
                              ? 'border-red-500/60 bg-red-500/15 text-white shadow-sm'
                              : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white'
                              }`}
                          >
                            <span className="flex items-center gap-1.5">
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/30 shadow-inner shrink-0"
                                style={{ backgroundColor: autoRecommendedBg }}
                              />
                              <span>自动匹配图片背景色</span>
                            </span>
                            <span className="font-mono text-[9px] opacity-75 uppercase">
                              {autoRecommendedBg}
                            </span>
                          </button>

                          <label
                            className={`px-2 py-1 rounded-xl border flex items-center gap-1.5 cursor-pointer shrink-0 ${curBgMode === 'custom'
                              ? 'border-red-500/60 bg-red-500/15 text-white'
                              : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white'
                              }`}
                            title="自定义安全区与屏幕衬底颜色"
                          >
                            <input
                              type="color"
                              value={activeScreenBg.startsWith('#') ? activeScreenBg : '#ffffff'}
                              onChange={(e) =>
                                updateSelected({
                                  deviceScreenBgMode: 'custom',
                                  deviceScreenBg: e.target.value,
                                })
                              }
                              className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                            />
                            <span className="text-[10px] font-bold">自选</span>
                          </label>
                        </div>

                        {/* 图片提取出的相近背景色候选（顶部衔接色 / 全图最大原色 / 柔和主色） */}
                        {deviceBgInfo && deviceBgInfo.candidates.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {deviceBgInfo.candidates.map((cand) => {
                              const isCurrent =
                                activeScreenBg.toLowerCase() === cand.hex.toLowerCase();
                              return (
                                <button
                                  key={`${cand.label}-${cand.hex}`}
                                  type="button"
                                  onClick={() =>
                                    updateSelected({
                                      deviceScreenBgMode:
                                        cand.hex === deviceBgInfo.recommended ? 'auto' : 'custom',
                                      deviceScreenBg:
                                        cand.hex === deviceBgInfo.recommended ? undefined : cand.hex,
                                    })
                                  }
                                  className={`h-6 px-2 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 border ${isCurrent
                                    ? 'border-white/45 bg-white/15 text-white shadow-sm'
                                    : 'border-white/[0.08] bg-white/[0.03] text-white/55 hover:text-white hover:bg-white/[0.07]'
                                    }`}
                                  title={`${cand.label} (${cand.hex})`}
                                >
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-white/25 shrink-0"
                                    style={{ backgroundColor: cand.hex }}
                                  />
                                  <span>{cand.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* 5B. 系统状态栏 / 菜单栏文案与图标 */}
                {curModel !== 'mac-window' && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateSelected({
                            deviceShowStatusBar: !curShowStatusBar,
                          })
                        }
                        className={`flex-1 py-1.5 px-2.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-between ${curShowStatusBar
                          ? 'border-white/30 bg-white/[0.08] text-white'
                          : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                          }`}
                      >
                        <span>
                          {curModel === 'macbook-pro' || curModel === 'studio-display'
                            ? 'macOS 顶部菜单栏文字'
                            : '状态栏时间与信号电池'}
                        </span>
                        <span
                          className={`w-2 h-2 rounded-full ${curShowStatusBar ? 'bg-emerald-400' : 'bg-white/20'
                            }`}
                        />
                      </button>

                      {curShowStatusBar && (
                        <input
                          type="text"
                          value={selectedElement.deviceTimeText ?? '9:41'}
                          placeholder="9:41"
                          onChange={(e) => updateSelected({ deviceTimeText: e.target.value })}
                          className="w-20 px-2 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-mono text-center focus:outline-none"
                        />
                      )}
                    </div>

                    {curShowStatusBar && (
                      <div className="grid grid-cols-3 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/[0.06]">
                        {(
                          [
                            { id: 'auto', label: '自动对比色' },
                            { id: 'dark', label: '深色字' },
                            { id: 'light', label: '浅色字' },
                          ] as const
                        ).map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() =>
                              updateSelected({
                                deviceStatusTheme: t.id,
                                deviceScreenBgMode: curBgMode,
                              })
                            }
                            className={`py-1 rounded-lg text-[10px] font-bold transition-all ${curStatusTheme === t.id
                              ? 'bg-white/20 text-white shadow-sm'
                              : 'text-white/45 hover:text-white'
                              }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 6. 硬件细节开关组：灵动岛/刘海、Home Bar、屏幕玻璃反光 */}
                <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-white/[0.06]">
                  {supportsNotch && (
                    <button
                      type="button"
                      onClick={() =>
                        updateSelected({
                          deviceShowNotch: selectedElement.deviceShowNotch === false ? true : false,
                        })
                      }
                      className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-between ${selectedElement.deviceShowNotch !== false
                        ? 'border-white/30 bg-white/[0.08] text-white'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                        }`}
                    >
                      <span className="truncate">{notchLabel}</span>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ml-1 ${selectedElement.deviceShowNotch !== false ? 'bg-emerald-400' : 'bg-white/20'
                          }`}
                      />
                    </button>
                  )}

                  {supportsHomeBar && (
                    <button
                      type="button"
                      onClick={() =>
                        updateSelected({
                          deviceShowHomeBar: !selectedElement.deviceShowHomeBar,
                        })
                      }
                      className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-between ${selectedElement.deviceShowHomeBar
                        ? 'border-white/30 bg-white/[0.08] text-white'
                        : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                        }`}
                    >
                      <span>底部横条</span>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${selectedElement.deviceShowHomeBar ? 'bg-emerald-400' : 'bg-white/20'
                          }`}
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      updateSelected({
                        deviceShowGlare: !selectedElement.deviceShowGlare,
                      })
                    }
                    className={`py-2 px-2.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-between ${selectedElement.deviceShowGlare
                      ? 'border-white/30 bg-white/[0.08] text-white'
                      : 'border-white/[0.06] bg-white/[0.02] text-white/40'
                      }`}
                  >
                    <span>屏幕玻璃反光</span>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${selectedElement.deviceShowGlare ? 'bg-emerald-400' : 'bg-white/20'
                        }`}
                    />
                  </button>

                  <div className="col-span-2 flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-xl border border-white/[0.12] bg-white/[0.03]">
                    <span className="text-[11px] font-bold text-white/75 shrink-0">画面填充</span>
                    <div className="flex items-center gap-1 bg-black/25 p-0.5 rounded-lg">
                      {(
                        [
                          { id: 'contain', label: '完整' },
                          { id: 'cover', label: '铺满' },
                          { id: 'fill', label: '拉伸' },
                        ] as const
                      ).map((mode) => {
                        const active = (selectedElement.objectFit || 'fill') === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => updateSelected({ objectFit: mode.id })}
                            className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                              active
                                ? 'bg-red-500 text-white shadow-sm'
                                : 'text-white/55 hover:text-white'
                            }`}
                          >
                            {mode.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 屏幕壁纸层配置（完整显示 contain 模式下填充截图周围留白） */}
                {(selectedElement.objectFit || 'fill') === 'contain' && (() => {
                  const wpMode = selectedElement.deviceWallpaperMode || 'theme';
                  const storeState = useStudioStore.getState();
                  const bgEl = storeState.floatingElements.find((e) => e.type === 'background');
                  const fallbackStart =
                    storeState.extractedColors?.gradientStart ||
                    bgEl?.gradientStart ||
                    storeState.gradientStart ||
                    '#cbd5e1';
                  const fallbackEnd =
                    storeState.extractedColors?.gradientEnd ||
                    bgEl?.gradientEnd ||
                    storeState.gradientEnd ||
                    '#94a3b8';

                  return (
                    <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                          屏幕壁纸层（完整显示）
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/[0.06]">
                        <button
                          type="button"
                          onClick={() => updateSelected({ deviceWallpaperMode: 'theme' })}
                          className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${wpMode === 'theme'
                            ? 'bg-red-500 text-white shadow-sm'
                            : 'text-white/50 hover:text-white'
                            }`}
                        >
                          跟随主题渐变
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelected({
                              deviceWallpaperMode: 'custom',
                              deviceWallpaperVariant:
                                selectedElement.deviceWallpaperVariant || 'gradient',
                              deviceWallpaperGradientStart:
                                selectedElement.deviceWallpaperGradientStart || fallbackStart,
                              deviceWallpaperGradientEnd:
                                selectedElement.deviceWallpaperGradientEnd || fallbackEnd,
                              deviceWallpaperColor:
                                selectedElement.deviceWallpaperColor || fallbackStart,
                            })
                          }
                          className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${wpMode === 'custom'
                            ? 'bg-red-500 text-white shadow-sm'
                            : 'text-white/50 hover:text-white'
                            }`}
                        >
                          自定义壁纸
                        </button>
                      </div>

                      {wpMode === 'theme' ? (
                        <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                          <span
                            className="w-6 h-4 rounded shrink-0 border border-white/15"
                            style={{
                              background: `linear-gradient(135deg, ${fallbackStart} 0%, ${fallbackEnd} 100%)`,
                            }}
                          />
                          <span className="text-[10px] text-white/55 font-medium">
                            自动跟随图文主题颜色渐变，截图将完整显示
                          </span>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                          <BackgroundStyleFields
                            compact
                            value={{
                              bgVariant: selectedElement.deviceWallpaperVariant || 'gradient',
                              bgColor: selectedElement.deviceWallpaperColor || fallbackStart,
                              gradientStart:
                                selectedElement.deviceWallpaperGradientStart || fallbackStart,
                              gradientEnd:
                                selectedElement.deviceWallpaperGradientEnd || fallbackEnd,
                              imageUrl: selectedElement.deviceWallpaperImageUrl || '',
                            }}
                            onChange={(partial) => {
                              const next: Partial<PlogElement> = {};
                              if (partial.bgVariant !== undefined)
                                next.deviceWallpaperVariant = partial.bgVariant;
                              if (partial.bgColor !== undefined)
                                next.deviceWallpaperColor = partial.bgColor;
                              if (partial.gradientStart !== undefined)
                                next.deviceWallpaperGradientStart = partial.gradientStart;
                              if (partial.gradientEnd !== undefined)
                                next.deviceWallpaperGradientEnd = partial.gradientEnd;
                              if (partial.imageUrl !== undefined)
                                next.deviceWallpaperImageUrl = partial.imageUrl;
                              updateSelected(next);
                            }}
                            blurHint="留空默认使用当前样机截图作为高斯模糊壁纸。"
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* 7. 尺寸缩放、立体阴影与快捷居中 */}
                <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                          样机宽度 (宽 %)
                        </label>
                        <span className="text-[10px] font-mono font-bold text-white/75">
                          {selectedElement.widthPct ?? 46}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={Math.max(200, Math.ceil(selectedElement.widthPct ?? 46))}
                        step={1}
                        value={selectedElement.widthPct ?? 46}
                        onChange={(e) => {
                          const nextW = Number(e.target.value);
                          const nextEl: PlogElement = { ...selectedElement, widthPct: nextW };
                          const clamped = clampElementPositionByEstimate(nextEl, canvasAspect);
                          updateSelected({ widthPct: nextW, x: clamped.x, y: clamped.y });
                        }}
                        className="w-full accent-red-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5 block">
                        立体投影
                      </label>
                      <select
                        value={selectedElement.shadowLevel ?? 3}
                        onChange={(e) => updateSelected({ shadowLevel: Number(e.target.value) as any })}
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white/85 text-xs font-bold focus:outline-none"
                      >
                        <option value={0} className="bg-neutral-900 text-white">0 · 无投影</option>
                        <option value={1} className="bg-neutral-900 text-white">1 · 柔和微影</option>
                        <option value={2} className="bg-neutral-900 text-white">2 · 自然立体</option>
                        <option value={3} className="bg-neutral-900 text-white">3 · 影棚级深邃</option>
                        <option value={4} className="bg-neutral-900 text-white">4 · 强悬浮景深</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const w = selectedElement.widthPct ?? 46;
                        const targetX = Math.round(((100 - w) / 2) * 10) / 10;
                        const nextEl: PlogElement = { ...selectedElement, x: targetX };
                        const clamped = clampElementPositionByEstimate(nextEl, canvasAspect);
                        updateSelected({ x: clamped.x, y: clamped.y });
                      }}
                      className="py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-white/75 hover:text-white border border-white/[0.08] text-[11px] font-bold transition-colors"
                    >
                      水平居中对齐
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextEl: PlogElement = { ...selectedElement, rotation: 0, scale: 1 };
                        const clamped = clampElementPositionByEstimate(nextEl, canvasAspect);
                        updateSelected({ rotation: 0, scale: 1, x: clamped.x, y: clamped.y });
                      }}
                      className="py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-white/75 hover:text-white border border-white/[0.08] text-[11px] font-bold transition-colors"
                    >
                      重置旋转与缩放
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* === 6. 灵活拼图控件专属字段组 === */}
          {selectedElement.type === 'collage' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                <span className="text-[11px] font-bold text-white/75">支持独立子应用快速成图</span>
                <Link
                  href="/collage"
                  className="inline-flex items-center gap-1 text-[10px] font-black text-red-400 hover:text-red-300"
                >
                  <span>打开拼图工坊</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <CollageWidgetControls element={selectedElement} onChange={updateSelected} />
            </div>
          )}

          {/* === 7. 艺术收藏卡片专属字段组 === */}
          {selectedElement.type === 'artcard' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                <span className="text-[11px] font-bold text-white/75">支持独立子应用快速成图</span>
                <Link
                  href="/card"
                  className="inline-flex items-center gap-1 text-[10px] font-black text-red-400 hover:text-red-300"
                >
                  <span>打开卡片工坊</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
              <ArtCardWidgetControls element={selectedElement} onChange={updateSelected} />
            </div>
          )}
        </div>
      ) : (
        /* ============================================================
            模式 2：未选中控件时 → 渲染【精选控件库双列网格】
           ============================================================ */
        <div className="space-y-3.5">
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[10px] font-black text-zinc-400 dark:text-white/35 uppercase tracking-[0.16em]">
              <Component className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />
              <span>控件库 · {filteredWidgets.length}</span>
            </div>
            <span className="text-[10px] text-zinc-400 dark:text-white/30">点击添加</span>
          </div>

          {/* 分类筛选器 */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
            {WIDGET_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-black shadow-sm'
                      : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:bg-white/[0.04] dark:text-white/50 dark:hover:bg-white/[0.08] dark:hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* 控件按分类分组展示（每组双列紧凑卡片网格） */}
          <div className="space-y-4 max-h-[520px] overflow-y-auto pr-0.5">
            {(() => {
              const categoriesToShow =
                selectedCategory === 'all'
                  ? WIDGET_CATEGORIES.filter((c) => c.id !== 'all')
                  : WIDGET_CATEGORIES.filter((c) => c.id === selectedCategory);

              return categoriesToShow.map((cat) => {
                const items = STUDIO_WIDGETS.filter((w) => w.category === cat.id);
                if (items.length === 0) return null;

                return (
                  <div key={cat.id} className="space-y-2">
                    {selectedCategory === 'all' && (
                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-[10px] font-bold text-zinc-500 dark:text-white/50 tracking-wide">
                          {cat.label}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400 dark:text-white/30">
                          {items.length}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      {items.map((widget) => {
                        const isJustAdded = justAddedId === widget.id;
                        return (
                          <div
                            key={widget.id}
                            title={widget.description}
                            onClick={() => handleAddWidget(widget)}
                            className={`group p-2 rounded-xl border transition-all cursor-pointer relative overflow-hidden flex flex-col gap-1.5 ${
                              isJustAdded
                                ? 'border-emerald-500/60 bg-emerald-50 dark:bg-emerald-500/[0.08] ring-1 ring-emerald-500/30'
                                : 'border-zinc-200 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-white/[0.02] hover:bg-white dark:hover:bg-white/[0.06] hover:border-zinc-300 dark:hover:border-white/20'
                            }`}
                          >
                            {/* 微型实时预览框（自适应缩放防溢出） */}
                            <div className="h-[68px] w-full rounded-lg bg-zinc-100 dark:bg-black/40 border border-zinc-200/80 dark:border-white/[0.05] overflow-hidden flex items-center justify-center">
                              <div className="scale-[0.72] origin-center shrink-0 pointer-events-none">
                                {widget.renderPreview(themeColors)}
                              </div>
                            </div>

                            {/* 底部标题 + 快捷加号 */}
                            <div className="flex items-center justify-between gap-1 px-0.5">
                              <span className="text-[11px] font-bold text-zinc-800 dark:text-white/90 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors truncate">
                                {widget.name}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddWidget(widget);
                                }}
                                aria-label={`添加 ${widget.name}`}
                                className={`w-5 h-5 rounded-md shrink-0 transition-all flex items-center justify-center ${
                                  isJustAdded
                                    ? 'bg-emerald-500 text-white shadow-sm'
                                    : 'bg-zinc-200/80 text-zinc-600 dark:bg-white/[0.08] dark:text-white/70 group-hover:bg-zinc-900 group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black'
                                }`}
                              >
                                {isJustAdded ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Plus className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* ============================================================
          画布比例选择（始终保留在底部，便于快速调整整体尺寸）
         ============================================================ */}
      <div className="pt-3 border-t border-white/[0.06]">
        <CanvasSizeControl />
      </div>
    </div>
  );
};

export const WidgetGallery = TemplateGallery;
