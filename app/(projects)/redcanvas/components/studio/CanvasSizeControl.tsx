'use client';

import React, { useState, useEffect } from 'react';
import { useStudioStore } from '../../store/useStudioStore';
import { ExportSize } from '../../types';
import { CUSTOM_SIZE_PRESETS } from '../../lib/canvasSize';
import { ArrowLeftRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CanvasSizeControlProps {
  customOnly?: boolean;
  compact?: boolean;
}

const RATIO_OPTIONS: { size: ExportSize; label: string }[] = [
  { size: '3:4', label: '3:4' },
  { size: '1:1', label: '1:1' },
  { size: '9:16', label: '9:16' },
  { size: '4:3', label: '4:3' },
  { size: '16:9', label: '16:9' },
  { size: 'custom', label: '自定义' },
];

export const CanvasSizeControl: React.FC<CanvasSizeControlProps> = ({
  customOnly = false,
  compact = false,
}) => {
  const {
    aspectRatio,
    setAspectRatio,
    customWidth,
    customHeight,
    setCustomSize,
    floatingElements,
    images,
  } = useStudioStore();

  const [rawW, setRawW] = useState<string>(String(customWidth || 1080));
  const [rawH, setRawH] = useState<string>(String(customHeight || 1440));
  const [editingW, setEditingW] = useState(false);
  const [editingH, setEditingH] = useState(false);

  useEffect(() => {
    if (!editingW) setRawW(String(customWidth || 1080));
  }, [customWidth, editingW]);

  useEffect(() => {
    if (!editingH) setRawH(String(customHeight || 1440));
  }, [customHeight, editingH]);

  const commitWidth = (valStr: string) => {
    const n = Number(valStr);
    const clamped =
      Number.isFinite(n) && n >= 1 ? Math.min(10000, Math.round(n)) : customWidth || 1080;
    setRawW(String(clamped));
    setCustomSize(clamped, customHeight || 1440);
  };

  const commitHeight = (valStr: string) => {
    const n = Number(valStr);
    const clamped =
      Number.isFinite(n) && n >= 1 ? Math.min(10000, Math.round(n)) : customHeight || 1440;
    setRawH(String(clamped));
    setCustomSize(customWidth || 1080, clamped);
  };

  const handleSwap = () => {
    const nextW = customHeight || 1440;
    const nextH = customWidth || 1080;
    if (aspectRatio !== 'custom') setAspectRatio('custom');
    setCustomSize(nextW, nextH);
  };

  const handleMatchMainImage = () => {
    const imgEl = floatingElements.find((e) => e.type === 'image' && e.imageUrl);
    const ratio = imgEl?.aspectRatio;
    if (ratio && ratio > 0) {
      const baseW = 1080;
      const calcH = Math.max(200, Math.min(4800, Math.round(baseW / ratio)));
      setAspectRatio('custom');
      setCustomSize(baseW, calcH);
      return;
    }
    const url = imgEl?.imageUrl || images[0]?.url;
    if (!url || typeof window === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        const r = img.naturalWidth / img.naturalHeight;
        const baseW = 1080;
        const calcH = Math.max(200, Math.min(4800, Math.round(baseW / r)));
        setAspectRatio('custom');
        setCustomSize(baseW, calcH);
      }
    };
    img.src = url;
  };

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {!customOnly && (
        <div className="grid grid-cols-3 gap-1.5">
          {RATIO_OPTIONS.map((r) => {
            const active = aspectRatio === r.size;
            return (
              <Button
                key={r.size}
                type="button"
                variant={active ? 'default' : 'outline'}
                size="sm"
                onClick={() => setAspectRatio(r.size)}
              >
                {r.label}
              </Button>
            );
          })}
        </div>
      )}

      {(customOnly || aspectRatio === 'custom') && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              自定义宽高
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={handleMatchMainImage}
                title="按当前画布主图比例自动设置画布尺寸"
              >
                <Sparkles className="w-3 h-3 text-red-500" />
                <span>跟随主图</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="xs"
                onClick={handleSwap}
                title="互换宽高"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>互换</span>
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-zinc-400 pointer-events-none">
                宽
              </span>
              <Input
                type="number"
                min={1}
                max={10000}
                value={rawW}
                onFocus={() => setEditingW(true)}
                onChange={(e) => {
                  const val = e.target.value;
                  setRawW(val);
                  const n = Number(val);
                  if (Number.isFinite(n) && n >= 1) {
                    setCustomSize(Math.min(10000, Math.round(n)), customHeight || 1440);
                  }
                }}
                onBlur={(e) => {
                  setEditingW(false);
                  commitWidth(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                }}
                placeholder="1080"
                className="pl-7 pr-2 font-mono font-semibold text-center"
              />
            </div>

            <span className="text-zinc-400 font-semibold text-xs">×</span>

            <div className="flex-1 relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-medium text-zinc-400 pointer-events-none">
                高
              </span>
              <Input
                type="number"
                min={1}
                max={10000}
                value={rawH}
                onFocus={() => setEditingH(true)}
                onChange={(e) => {
                  const val = e.target.value;
                  setRawH(val);
                  const n = Number(val);
                  if (Number.isFinite(n) && n >= 1) {
                    setCustomSize(customWidth || 1080, Math.min(10000, Math.round(n)));
                  }
                }}
                onBlur={(e) => {
                  setEditingH(false);
                  commitHeight(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                }}
                placeholder="1440"
                className="pl-7 pr-2 font-mono font-semibold text-center"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {CUSTOM_SIZE_PRESETS.map((p) => {
              const isMatched =
                Math.abs((customWidth || 1080) / (customHeight || 1440) - p.width / p.height) < 0.008;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    if (aspectRatio !== 'custom') setAspectRatio('custom');
                    setCustomSize(p.width, p.height);
                  }}
                  title={p.subLabel}
                  className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors border cursor-pointer ${
                    isMatched
                      ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                      : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
