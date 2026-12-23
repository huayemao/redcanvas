'use client';

import React, { useRef } from 'react';
import { CollageLayoutId, PlogElement } from '../../types';
import { COLLAGE_LAYOUTS, resolveCollageLayout } from '../plog/CollageWidgetBlock';
import { Upload, Trash2, ArrowUp, ArrowDown, Plus } from 'lucide-react';
import { CollapsibleSection } from '@/components/ui/collapsible';

interface CollageWidgetControlsProps {
  element: PlogElement;
  onChange: (partial: Partial<PlogElement>) => void;
}

export const CollageWidgetControls: React.FC<CollageWidgetControlsProps> = ({
  element,
  onChange,
}) => {
  const multiUploadRef = useRef<HTMLInputElement>(null);
  const layoutId: CollageLayoutId = element.collageLayout || '2x2';
  const images = element.collageImages || [];
  const { cells } = resolveCollageLayout(element);

  const handleMultiUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.readAsDataURL(file);
          })
      )
    ).then((urls) => {
      const valid = urls.filter(Boolean);
      if (valid.length > 0) {
        onChange({ collageImages: [...images, ...valid] });
      }
    });
    e.target.value = '';
  };

  const replaceImageAt = (index: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (!url) return;
      const next = [...images];
      next[index] = url;
      onChange({ collageImages: next });
    };
    reader.readAsDataURL(file);
  };

  const moveImage = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    const tmp = next[index];
    next[index] = next[target];
    next[target] = tmp;
    onChange({ collageImages: next });
  };

  const removeImage = (index: number) => {
    onChange({ collageImages: images.filter((_, i) => i !== index) });
  };

  return (
    <div className="space-y-4">
      {/* 1. 布局预设 + 自定义行列 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
            拼图布局 · Layout
          </label>
          <span className="text-[10px] font-mono text-white/35">{cells.length} 格</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {COLLAGE_LAYOUTS.map((l) => {
            const active = layoutId === l.id;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => onChange({ collageLayout: l.id })}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                  active
                    ? 'border-red-500 bg-red-500/15 text-white shadow-sm'
                    : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {l.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() =>
              onChange({
                collageLayout: 'custom',
                collageCols: element.collageCols ?? 2,
                collageRows: element.collageRows ?? 2,
              })
            }
            className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition-all ${
              layoutId === 'custom'
                ? 'border-red-500 bg-red-500/15 text-white shadow-sm'
                : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            自定义行列
          </button>
        </div>

        {layoutId === 'custom' && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/[0.06]">
              <div className="flex items-center justify-between text-[10px] font-bold text-white/55 mb-1">
                <span>列数 (Cols)</span>
                <span className="font-mono text-white">{element.collageCols ?? 2}</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={element.collageCols ?? 2}
                onChange={(e) => onChange({ collageCols: Number(e.target.value) })}
                className="w-full accent-red-500"
              />
            </div>
            <div className="bg-white/[0.03] p-2.5 rounded-xl border border-white/[0.06]">
              <div className="flex items-center justify-between text-[10px] font-bold text-white/55 mb-1">
                <span>行数 (Rows)</span>
                <span className="font-mono text-white">{element.collageRows ?? 2}</span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={element.collageRows ?? 2}
                onChange={(e) => onChange({ collageRows: Number(e.target.value) })}
                className="w-full accent-red-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* 2 & 3. 比例、圆角与底框（次要参数折叠收纳） */}
      <CollapsibleSection title="比例、圆角与底框颜色" hint="高级设置">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5">
            整体比例
          </label>
          <div className="grid grid-cols-3 gap-1">
            {(['1:1', '3:4', '4:3', '9:16', '16:9'] as const).map((asp) => (
              <button
                key={asp}
                type="button"
                onClick={() => onChange({ collageAspect: asp })}
                className={`py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                  (element.collageAspect || '1:1') === asp
                    ? 'bg-red-500 text-white'
                    : 'bg-white/[0.04] text-white/55 hover:text-white'
                }`}
              >
                {asp}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-black text-white/40 uppercase tracking-widest mb-1.5">
            图片填充
          </label>
          <div className="grid grid-cols-2 gap-1">
            {(
              [
                { id: 'cover', label: '裁切铺满' },
                { id: 'contain', label: '完整保留' },
              ] as const
            ).map((fit) => (
              <button
                key={fit.id}
                type="button"
                onClick={() => onChange({ objectFit: fit.id })}
                className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                  (element.objectFit || 'cover') === fit.id
                    ? 'bg-red-500 text-white'
                    : 'bg-white/[0.04] text-white/55 hover:text-white'
                }`}
              >
                {fit.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Padding / Gap / 圆角 精细调节 */}
      <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <div className="flex items-center justify-between text-[10px] font-bold text-white/55 mb-1">
              <span>内边距 Padding</span>
              <span className="font-mono text-white/80">{element.collagePadding ?? 12}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={48}
              step={1}
              value={element.collagePadding ?? 12}
              onChange={(e) => onChange({ collagePadding: Number(e.target.value) })}
              className="w-full accent-red-500"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-[10px] font-bold text-white/55 mb-1">
              <span>格子间距 Gap</span>
              <span className="font-mono text-white/80">{element.collageGap ?? 8}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={36}
              step={1}
              value={element.collageGap ?? 8}
              onChange={(e) => onChange({ collageGap: Number(e.target.value) })}
              className="w-full accent-red-500"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-[10px] font-bold text-white/55 mb-1">
              <span>单格圆角</span>
              <span className="font-mono text-white/80">{element.collageCellRadius ?? 8}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={32}
              step={1}
              value={element.collageCellRadius ?? 8}
              onChange={(e) => onChange({ collageCellRadius: Number(e.target.value) })}
              className="w-full accent-red-500"
            />
          </div>
          <div>
            <div className="flex items-center justify-between text-[10px] font-bold text-white/55 mb-1">
              <span>外框圆角</span>
              <span className="font-mono text-white/80">{element.borderRadius ?? 16}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={48}
              step={1}
              value={element.borderRadius ?? 16}
              onChange={(e) => onChange({ borderRadius: Number(e.target.value) })}
              className="w-full accent-red-500"
            />
          </div>
        </div>

        {/* 拼图底色 */}
        <div className="flex items-center justify-between gap-2 bg-white/[0.03] px-3 py-2 rounded-xl border border-white/[0.06]">
          <span className="text-[11px] font-bold text-white/70">底框背景色</span>
          <div className="flex items-center gap-1.5">
            {['#ffffff', '#f5f4f0', '#18181b', '#000000', 'transparent'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onChange({ bgColor: c })}
                className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${
                  (element.bgColor || '#ffffff') === c ? 'border-red-500 scale-110' : 'border-white/20'
                }`}
                style={{
                  background:
                    c === 'transparent'
                      ? 'repeating-conic-gradient(#555 0% 25%, #222 0% 50%) 50% / 8px 8px'
                      : c,
                }}
                title={c === 'transparent' ? '透明' : c}
              />
            ))}
            <input
              type="color"
              value={
                (element.bgColor || '#ffffff').startsWith('#') ? element.bgColor || '#ffffff' : '#ffffff'
              }
              onChange={(e) => onChange({ bgColor: e.target.value })}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
            />
          </div>
        </div>
      </div>
      </CollapsibleSection>

      {/* 4. 拼图照片管理 */}
      <div className="space-y-2 pt-2 border-t border-white/[0.06]">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">
            拼图照片 ({images.length}/{cells.length})
          </label>
          <button
            type="button"
            onClick={() => multiUploadRef.current?.click()}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500 hover:bg-red-600 text-white text-[10px] font-black transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>批量添加图片</span>
          </button>
          <input
            ref={multiUploadRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleMultiUpload}
            className="hidden"
          />
        </div>

        {images.length === 0 ? (
          <button
            type="button"
            onClick={() => multiUploadRef.current?.click()}
            className="w-full py-5 rounded-xl border border-dashed border-white/15 bg-white/[0.02] hover:bg-white/[0.05] text-white/50 hover:text-white text-xs font-bold flex flex-col items-center gap-1.5 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>点击上传多张照片填满宫格</span>
          </button>
        ) : (
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {images.map((url, idx) => (
              <div
                key={`${idx}-${url.slice(0, 24)}`}
                className="flex items-center gap-2 p-1.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
              >
                <span className="text-[10px] font-mono text-white/35 w-4 text-center">{idx + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt=""
                  className="w-9 h-9 rounded-lg object-cover border border-white/10 shrink-0"
                />
                <label className="flex-1 text-[10px] font-bold text-white/60 hover:text-white cursor-pointer truncate">
                  点击替换照片
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) replaceImageAt(idx, f);
                      e.target.value = '';
                    }}
                  />
                </label>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, -1)}
                    className="p-1 rounded-md text-white/45 hover:text-white disabled:opacity-20"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => moveImage(idx, 1)}
                    className="p-1 rounded-md text-white/45 hover:text-white disabled:opacity-20"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="p-1 rounded-md text-white/45 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
