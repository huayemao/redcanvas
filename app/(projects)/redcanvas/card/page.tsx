'use client';

import React, { useState } from 'react';
import { PlogElement } from '../types';
import { ArtCardWidgetBlock } from '../components/plog/ArtCardWidgetBlock';
import { ArtCardWidgetControls } from '../components/studio/ArtCardWidgetControls';
import {
  WidgetStandaloneShell,
  type StandaloneFrameConfig,
} from '../components/standalone/WidgetStandaloneShell';
import type { ThemeStyleId } from '../lib/themeStyle';

const INITIAL_CARD: PlogElement = {
  id: 'standalone-artcard',
  type: 'artcard',
  content: '艺术收藏卡片',
  x: 0,
  y: 0,
  zIndex: 1,
  artCardStyle: 'poster',
  artCardPadding: 16,
  artCardImageRadius: 16,
  artCardImageAspect: '4:5',
  artCardShowGrain: true,
  imageUrl: '/screenshot.png',
  bgColor: '#262523',
  color: '#ece8df',
  accentColor: '#d6d0c4',
  borderRadius: 24,
  shadowLevel: 3,
};

export default function ArtCardSubAppPage() {
  const [element, setElement] = useState<PlogElement>(INITIAL_CARD);
  const [themeStyle, setThemeStyle] = useState<ThemeStyleId>('default');
  const [frame, setFrame] = useState<StandaloneFrameConfig>({
    bgType: 'color',
    bgColor: '#09090b',
    gradientStart: '#1e1b4b',
    gradientEnd: '#312e81',
    framePadding: 36,
    frameRadius: 0,
    cardWidth: 360,
  });

  const handleUpdate = (partial: Partial<PlogElement>) => {
    setElement((prev) => ({ ...prev, ...partial }));
  };

  return (
    <WidgetStandaloneShell
      activeApp="card"
      title="RedCanvas · 收藏卡片工坊"
      subtitle="三栏杂志 / 复古海报 / 社交动态 / 竖排古诗 / 暖橘编辑 / 古典画册 · 控件 + 外框一键出图"
      exportFileName={`redcanvas-card-${element.artCardStyle || 'poster'}`}
      themeStyle={themeStyle}
      onThemeStyleChange={setThemeStyle}
      frame={frame}
      onFrameChange={(p) => setFrame((prev) => ({ ...prev, ...p }))}
      controls={<ArtCardWidgetControls element={element} onChange={handleUpdate} />}
      renderWidget={(effectiveBg) => (
        <ArtCardWidgetBlock
          element={element}
          effectiveBg={effectiveBg}
          themeStyle={themeStyle}
        />
      )}
    />
  );
}
