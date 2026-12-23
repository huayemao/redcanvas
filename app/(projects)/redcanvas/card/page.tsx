'use client';

import React, { useEffect, useState } from 'react';
import { ArtCardStyleId, PlogElement } from '../types';
import { ArtCardWidgetBlock, ART_CARD_PRESETS } from '../components/plog/ArtCardWidgetBlock';
import { ArtCardWidgetControls } from '../components/studio/ArtCardWidgetControls';
import { ImagePickerField } from '../components/studio/ImagePickerField';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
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
  artCardImageAspect: '1:1',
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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const style = params.get('style') as ArtCardStyleId | null;
    const preset = style ? ART_CARD_PRESETS.find((p) => p.id === style) : null;
    if (preset) {
      setElement((prev) => ({
        ...prev,
        artCardStyle: preset.id,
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
      }));
    }
  }, []);
  const [frame, setFrame] = useState<StandaloneFrameConfig>({
    bgType: 'transparent',
    bgColor: '#09090b',
    gradientStart: '#1e1b4b',
    gradientEnd: '#312e81',
    framePadding: 16,
    frameRadius: 0,
    cardWidth: 360,
  });

  const handleUpdate = (partial: Partial<PlogElement>) => {
    setElement((prev) => ({ ...prev, ...partial }));
  };

  const currentStyleId = element.artCardStyle || 'poster';
  const currentPreset =
    ART_CARD_PRESETS.find((p) => p.id === currentStyleId) ||
    ART_CARD_PRESETS[1];
  const tagsText = (element.artCardTags ?? currentPreset.artCardTags).join(', ');
  const [tagsRaw, setTagsRaw] = useState(tagsText);
  const [editingTags, setEditingTags] = useState(false);

  useEffect(() => {
    if (!editingTags) setTagsRaw(tagsText);
  }, [tagsText, editingTags]);

  return (
    <WidgetStandaloneShell
      activeApp="card"
      title="RedCanvas · 收藏卡片工坊"
      subtitle="三栏杂志 / 复古海报 / 社交动态 / 竖排古诗 / 暖橘编辑 / 古典画册 · 控件 + 外框一键出图"
      exportFileName={`redcanvas-card-${currentStyleId}`}
      themeStyle={themeStyle}
      onThemeStyleChange={setThemeStyle}
      frame={frame}
      onFrameChange={(p) => setFrame((prev) => ({ ...prev, ...p }))}
      primaryControls={
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>卡片主图</Label>
            <ImagePickerField
              value={element.imageUrl || ''}
              placeholder="/screenshot.png 或 https://..."
              onChange={(url) => handleUpdate({ imageUrl: url })}
            />
          </div>

          <div className="space-y-1.5">
            <Label>主标题 / 标题栏</Label>
            <Textarea
              rows={2}
              value={element.artCardTitle ?? currentPreset.artCardTitle}
              onChange={(e) => handleUpdate({ artCardTitle: e.target.value })}
              placeholder="输入卡片主标题"
              className="min-h-[56px]"
            />
          </div>

          {currentStyleId !== 'poster' && (
            <div className="space-y-1.5">
              <Label>正文 / 诗句 / 配文（支持 Markdown）</Label>
              <Textarea
                rows={3}
                value={element.artCardBody ?? currentPreset.artCardBody}
                onChange={(e) => handleUpdate({ artCardBody: e.target.value })}
                placeholder="支持 **粗体** / ==高亮== / ::强调:: / [文字]{#ef4444}"
                className="font-mono"
              />
            </div>
          )}

          {(currentStyleId === 'poster' || currentStyleId === 'magazine') && (
            <div className="space-y-1.5">
              <Label>胶囊标签（中/英文逗号分隔）</Label>
              <Input
                value={editingTags ? tagsRaw : tagsText}
                onFocus={() => {
                  setTagsRaw(tagsText);
                  setEditingTags(true);
                }}
                onChange={(e) => {
                  const raw = e.target.value;
                  setTagsRaw(raw);
                  handleUpdate({
                    artCardTags: raw
                      .split(/[,，、]/)
                      .map((s) => s.trim())
                      .filter(Boolean),
                  });
                }}
                onBlur={() => setEditingTags(false)}
                placeholder="例如：标签1, 标签2, 标签3"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label>辅助注脚 / 署名</Label>
            <Input
              value={element.artCardMeta ?? currentPreset.artCardMeta}
              onChange={(e) => handleUpdate({ artCardMeta: e.target.value })}
              placeholder="例如：2026.12 · 花野猫"
            />
          </div>
        </div>
      }
      controls={
        <ArtCardWidgetControls
          element={element}
          onChange={handleUpdate}
          hidePrimaryContent
        />
      }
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
