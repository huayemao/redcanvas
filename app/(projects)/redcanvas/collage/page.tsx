'use client';

import React, { useEffect, useState } from 'react';
import { CollageLayoutId, PlogElement } from '../types';
import { COLLAGE_LAYOUTS, CollageWidgetBlock } from '../components/plog/CollageWidgetBlock';
import { CollageWidgetControls } from '../components/studio/CollageWidgetControls';
import {
  WidgetStandaloneShell,
  type StandaloneFrameConfig,
} from '../components/standalone/WidgetStandaloneShell';
import type { ThemeStyleId } from '../lib/themeStyle';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

const INITIAL_COLLAGE: PlogElement = {
  id: 'standalone-collage',
  type: 'collage',
  content: '拼图工坊',
  x: 0,
  y: 0,
  zIndex: 1,
  collageLayout: '2x2',
  collageImages: ['/screenshot.png', '/mockup_scene.webp', '/laptop-scene.webp', '/screenshot.png'],
  collageGap: 10,
  collagePadding: 14,
  collageCellRadius: 10,
  collageAspect: '1:1',
  borderRadius: 20,
  bgColor: '#ffffff',
  objectFit: 'cover',
  shadowLevel: 3,
};

export default function CollageSubAppPage() {
  const [element, setElement] = useState<PlogElement>(INITIAL_COLLAGE);
  const [themeStyle, setThemeStyle] = useState<ThemeStyleId>('default');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const layout = params.get('layout') as CollageLayoutId | null;
    if (layout && (layout === 'custom' || COLLAGE_LAYOUTS.some((l) => l.id === layout))) {
      setElement((prev) => ({ ...prev, collageLayout: layout }));
    }
  }, []);
  const [frame, setFrame] = useState<StandaloneFrameConfig>({
    bgType: 'color',
    bgColor: '#09090b',
    gradientStart: '#e2e8f0',
    gradientEnd: '#cbd5e1',
    framePadding: 32,
    frameRadius: 0,
    cardWidth: 460,
  });

  const handleUpdate = (partial: Partial<PlogElement>) => {
    setElement((prev) => ({ ...prev, ...partial }));
  };

  const handleQuickAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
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
        setElement((prev) => ({
          ...prev,
          collageImages: [...(prev.collageImages || []), ...valid],
        }));
      }
    });
    e.target.value = '';
  };

  return (
    <WidgetStandaloneShell
      activeApp="collage"
      title="RedCanvas · 拼图工坊"
      subtitle="四宫格 / 九宫格 / 异形拼图 / 自定义行列 · 控件 + 外框一键出图"
      exportFileName={`redcanvas-collage-${element.collageLayout || '2x2'}`}
      themeStyle={themeStyle}
      onThemeStyleChange={setThemeStyle}
      frame={frame}
      onFrameChange={(p) => setFrame((prev) => ({ ...prev, ...p }))}
      primaryControls={
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              拼图照片
            </div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              已添加 {(element.collageImages || []).length} 张照片
            </div>
          </div>
          <label className="cursor-pointer shrink-0">
            <Button type="button" variant="brand" size="sm" asChild>
              <span>
                <Plus className="w-3.5 h-3.5" />
                添加图片
              </span>
            </Button>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleQuickAddImages}
              className="hidden"
            />
          </label>
        </div>
      }
      controls={<CollageWidgetControls element={element} onChange={handleUpdate} />}
      renderWidget={(effectiveBg) => (
        <CollageWidgetBlock
          element={element}
          effectiveBg={effectiveBg}
          themeStyle={themeStyle}
        />
      )}
    />
  );
}
