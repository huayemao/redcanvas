'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { ArtCardStyleId, PlogElement as PlogElementType, SHADOW_PRESETS } from '../../types';
import { resolveFontClass, mixColorAlpha } from './elementUtils';
import { mdRenderer, ensureMathBlockParagraph, typesetMathInElement } from './mathRender';
import { getColorLuminance, parseRgbColor } from '../../lib/svgRecolor';
import {
  isSubtleBorderColor,
  resolveFlatInkColor,
  themeShadow,
  type ThemeStyleId,
} from '../../lib/themeStyle';

/** 卡片内紧凑 Markdown 渲染器（复用完整编辑器的 mdRenderer：支持 GFM、高亮 ==...==、着色 [字]{#hex}、::强调:: 与数学公式） */
const CardMarkdownText: React.FC<{
  content: string;
  accentColor: string;
  textColor: string;
  isFlat: boolean;
  className?: string;
  style?: React.CSSProperties;
}> = ({ content, accentColor, textColor, isFlat, className = '', style }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef<string>('');

  const html = useMemo(() => {
    if (!content) return '';
    try {
      return mdRenderer.parse(ensureMathBlockParagraph(content), { async: false }) as string;
    } catch {
      return content;
    }
  }, [content]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || lastHtmlRef.current === html) return;
    lastHtmlRef.current = html;
    root.innerHTML = html;
    if (root.querySelector('[data-mj-tex]')) {
      void typesetMathInElement(root);
    }
  }, [html]);

  const hlBg = isFlat ? mixColorAlpha(accentColor, 0.85) : mixColorAlpha(accentColor, 0.28);
  const hlColor = isFlat
    ? getColorLuminance(parseRgbColor(accentColor) || [37, 99, 235]) > 0.55
      ? '#111827'
      : '#ffffff'
    : 'inherit';

  const cssVars = {
    '--lt-accent': accentColor,
    '--lt-emphasis': textColor,
    '--lt-hl-bg': hlBg,
    '--lt-hl-color': hlColor,
  } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      style={{ ...cssVars, ...style }}
      className={[
        '[&>p]:my-0.5 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0',
        '[&_strong]:font-black [&_em]:italic',
        '[&_ul]:list-disc [&_ul]:pl-4 [&_ul]:my-1 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:my-1',
        '[&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:bg-current/10 [&_code]:text-[0.9em]',
        '[&_mark.rc-hl]:px-1 [&_mark.rc-hl]:py-0.5 [&_mark.rc-hl]:rounded-[3px] [&_mark.rc-hl:not(.rc-hl-custom)]:bg-[var(--lt-hl-bg)] [&_mark.rc-hl:not(.rc-hl-custom)]:text-[var(--lt-hl-color)]',
        '[&_.rc-accent]:text-[var(--lt-accent)] [&_.rc-accent]:font-bold',
        className,
      ].join(' ')}
    />
  );
};

export interface ArtCardStylePreset {
  id: ArtCardStyleId;
  name: string;
  tagline: string;
  bgColor: string;
  color: string;
  accentColor: string;
  artCardTitle: string;
  artCardBody: string;
  artCardMeta: string;
  artCardTags: string[];
  artCardFooterLeft: string;
  artCardFooterCenter: string;
  artCardFooterRight: string;
}

export const ART_CARD_PRESETS: ArtCardStylePreset[] = [
  {
    id: 'magazine',
    name: '三栏杂志卡',
    tagline: '极简白纸 · 三栏图鉴',
    bgColor: '#f5f4f0',
    color: '#2c2925',
    accentColor: '#78716c',
    artCardTitle: 'Texture',
    artCardBody:
      'We rode the wind and waves to distant shores in search of quiet inspiration. Living up to every gentle expectation.',
    artCardMeta: 'Benefits:\nPromotes calm\nRestores focus\nGentle light',
    artCardTags: ['Calcium carbonate · 碳酸钙', 'Moonlight · 月光', 'Sea salt · 海盐'],
    artCardFooterLeft: 'Benefits:',
    artCardFooterCenter: 'Texture',
    artCardFooterRight: 'ARCHIVE',
  },
  {
    id: 'poster',
    name: '复古海报卡',
    tagline: '炭黑卡纸 · 胶囊标签阵',
    bgColor: '#262523',
    color: '#ece8df',
    accentColor: '#d6d0c4',
    artCardTitle: 'A\nGalaxy Adrift',
    artCardBody: '',
    artCardMeta: 'EDITION 01',
    artCardTags: ['Dahlia', 'Red Candle', 'Script', 'Musk', 'Basil Leaves', 'Diamond Dust', 'Sandalwood', 'Laurel', 'Velvet'],
    artCardFooterLeft: '',
    artCardFooterCenter: '',
    artCardFooterRight: '',
  },
  {
    id: 'social',
    name: '复古动态卡',
    tagline: '莫兰迪绿 · 社交配文',
    bgColor: '#4a5a54',
    color: '#f1f3ef',
    accentColor: '#e2e8e4',
    artCardTitle: '1666 Like',
    artCardBody:
      'A quiet breeze moves across the silver field. Where shadows fall and light yields, the world feels wide and unhurried.',
    artCardMeta: '3 days ago · See Translation',
    artCardTags: [],
    artCardFooterLeft: '3 days ago',
    artCardFooterCenter: '',
    artCardFooterRight: 'See Translation',
  },
  {
    id: 'poetry',
    name: '竖排古诗卡',
    tagline: '藏青靛蓝 · 竖排线框',
    bgColor: '#243150',
    color: '#eae6dc',
    accentColor: '#9fb0d4',
    artCardTitle: '卜算子',
    artCardBody: '我住长江头，\n君住长江尾。\n日日思君不见君，\n共饮长江水。\n只愿君心似我心，\n定不负相思意。',
    artCardMeta: '宋 · 李之仪',
    artCardTags: [],
    artCardFooterLeft: '宋词选录',
    artCardFooterCenter: '',
    artCardFooterRight: '拾光印记',
  },
  {
    id: 'editorial',
    name: '暖橘编辑卡',
    tagline: '暖橘色块 · 对话与大题',
    bgColor: '#f58b60',
    color: '#1b1411',
    accentColor: '#1b1411',
    artCardTitle: 'The Last\nGrowth\nRing',
    artCardBody:
      '"Touch the grain. Is it still warm?"\n"Time leaves every quiet season inside the rings."\n"Where do you go when the forest turns still?"',
    artCardMeta: 'How long can we endure this?',
    artCardTags: [],
    artCardFooterLeft: '',
    artCardFooterCenter: '',
    artCardFooterRight: '',
  },
  {
    id: 'classic',
    name: '古典画册卡',
    tagline: '暗金棕底 · 徽章排版',
    bgColor: '#4c3214',
    color: '#f3dfb8',
    accentColor: '#e5a82e',
    artCardTitle: 'The Sacred',
    artCardBody:
      'On the tenth day after stillness fell over the city, golden light gathered upon the ancient frame, quiet and enduring.',
    artCardMeta: 'Devotion · and · hope',
    artCardTags: [],
    artCardFooterLeft: 'The',
    artCardFooterCenter: 'sacred',
    artCardFooterRight: 'rational',
  },
];

function isRemoteUrl(url?: string): boolean {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

interface ArtCardWidgetBlockProps {
  element: PlogElementType;
  fontClassName?: string;
  textInlines?: React.CSSProperties;
  effectiveBg?: string;
  themeStyle?: ThemeStyleId;
}

export const ArtCardWidgetBlock: React.FC<ArtCardWidgetBlockProps> = ({
  element,
  fontClassName = '',
  textInlines,
  effectiveBg,
  themeStyle = 'default',
}) => {
  const isFlat = themeStyle === 'flat';
  const styleId: ArtCardStyleId = element.artCardStyle || 'poster';
  const preset = ART_CARD_PRESETS.find((p) => p.id === styleId) || ART_CARD_PRESETS[1];

  const bgColor = element.bgColor || preset.bgColor;
  const textColor = element.color || preset.color;
  const accentColor = element.accentColor || preset.accentColor;
  const padding = element.artCardPadding ?? 14;
  const outerRadius = element.borderRadius ?? 22;
  const imgRadius = element.artCardImageRadius ?? 14;
  const imgAspect = element.artCardImageAspect || '1:1';
  const aspectCss =
    imgAspect === '4:5'
      ? '4 / 5'
      : imgAspect === '3:4'
      ? '3 / 4'
      : imgAspect === '4:3'
      ? '4 / 3'
      : '1 / 1';

  const title = element.artCardTitle ?? preset.artCardTitle;
  const body = element.artCardBody ?? preset.artCardBody;
  const meta = element.artCardMeta ?? preset.artCardMeta;
  const tags = element.artCardTags && element.artCardTags.length > 0 ? element.artCardTags : preset.artCardTags;
  const footerLeft = element.artCardFooterLeft ?? preset.artCardFooterLeft;
  const footerCenter = element.artCardFooterCenter ?? preset.artCardFooterCenter;
  const footerRight = element.artCardFooterRight ?? preset.artCardFooterRight;
  const showGrain = element.artCardShowGrain !== false;
  const grainUrl =
    element.textureUrl !== undefined ? element.textureUrl : '/redcanvas/textures/paper-fibers.png';
  const grainOpacity = element.textureOpacity ?? 0.28;
  const isLightCard = getColorLuminance(parseRgbColor(bgColor) || [40, 40, 40]) >= 0.45;

  const isDarkCanvas = effectiveBg
    ? getColorLuminance(parseRgbColor(effectiveBg) || [20, 20, 20]) < 0.45
    : true;
  const flatInk = resolveFlatInkColor(isDarkCanvas);

  const borderWidth = isFlat
    ? element.borderWidth === 0
      ? 0
      : Math.max(2, element.borderWidth ?? 2)
    : element.borderWidth ?? 0;
  const borderColor = isFlat
    ? isSubtleBorderColor(element.borderColor)
      ? flatInk
      : element.borderColor || flatInk
    : element.borderColor || 'rgba(255,255,255,0.12)';
  const shadow = themeShadow(themeStyle, SHADOW_PRESETS[element.shadowLevel ?? 3] || 'none');

  const imgSrc = element.imageUrl || '/screenshot.png';
  const subtleLine = `${textColor}38`;

  return (
    <div
      className={`relative w-full select-none overflow-hidden flex flex-col box-border ${resolveFontClass(
        element.fontFamily,
        fontClassName
      )}`}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        padding: `${padding}px`,
        borderRadius: `${outerRadius}px`,
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : undefined,
        boxShadow: shadow,
        ...textInlines,
      }}
    >
      {/* 细腻纸张/胶片微颗粒质感（高密度细缩放 + 低对比柔光，克制不粗糙） */}
      {showGrain && !isFlat && grainUrl && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            backgroundImage: `url("${grainUrl}")`,
            backgroundRepeat: 'repeat',
            backgroundSize: '110px',
            mixBlendMode: isLightCard ? 'multiply' : 'soft-light',
            opacity: Math.min(0.65, grainOpacity * (isLightCard ? 0.55 : 0.85)),
          }}
        />
      )}

      {/* magazine 专属：卡片顶部装饰点 */}
      {styleId === 'magazine' && (
        <div className="relative z-10 flex items-center justify-between px-1 pb-2 opacity-60">
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: textColor }} />
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: textColor }} />
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: textColor }} />
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: textColor }} />
          </div>
        </div>
      )}

      {/* 上部照片视口 */}
      <div
        className="relative z-10 w-full overflow-hidden shrink-0"
        style={{
          aspectRatio: aspectCss,
          borderRadius: `${imgRadius}px`,
          border: isFlat ? `1.5px solid ${textColor}` : undefined,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          crossOrigin={isRemoteUrl(imgSrc) ? 'anonymous' : undefined}
          alt=""
          className="w-full h-full block"
          style={{ objectFit: element.objectFit || 'cover' }}
          draggable={false}
        />
      </div>

      {/* 下部排版区：按 6 种艺术卡版式切换 */}
      <div className="relative z-10 pt-3 flex-1 flex flex-col justify-between">
        {/* 1. 三栏杂志卡 (magazine) */}
        {styleId === 'magazine' && (
          <div className="grid grid-cols-3 gap-2.5 pt-1 text-[8px] leading-relaxed">
            <div className="space-y-1 opacity-80">
              <div className="font-serif font-bold text-[10px] mb-1">{footerLeft || 'Benefits:'}</div>
              <CardMarkdownText content={meta} accentColor={accentColor} textColor={textColor} isFlat={isFlat} />
            </div>
            <div className="text-center space-y-1.5">
              <CardMarkdownText
                content={title}
                accentColor={accentColor}
                textColor={textColor}
                isFlat={isFlat}
                className="font-serif font-bold text-[11px]"
              />
              {tags.slice(0, 4).map((t, i) => (
                <div key={i} className="opacity-75 leading-tight">
                  {t}
                </div>
              ))}
            </div>
            <div className="text-right opacity-80 leading-relaxed">
              <CardMarkdownText content={body} accentColor={accentColor} textColor={textColor} isFlat={isFlat} />
            </div>
          </div>
        )}

        {/* 2. 复古海报卡 (poster) */}
        {styleId === 'poster' && (
          <div className="space-y-2.5">
            <CardMarkdownText
              content={title}
              accentColor={accentColor}
              textColor={textColor}
              isFlat={isFlat}
              className="font-serif font-black text-[22px] leading-[1.02] tracking-tight"
            />
            {tags.length > 0 && (
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {tags.slice(0, 9).map((t, i) => (
                  <span
                    key={i}
                    className="px-1.5 py-0.5 rounded-full text-[7.5px] text-center truncate tracking-wide"
                    style={{
                      border: `1px solid ${subtleLine}`,
                      color: textColor,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. 复古社交动态卡 (social) */}
        {styleId === 'social' && (
          <div className="space-y-2">
            {/* 点赞 / 评论 / 分页点 / 收藏 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth="2">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                <span className="w-1 h-1 rounded-full bg-current opacity-40" />
                <span className="w-1 h-1 rounded-full bg-current opacity-40" />
                <span className="w-1 h-1 rounded-full bg-current opacity-40" />
              </div>
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
              </svg>
            </div>
            <CardMarkdownText
              content={title}
              accentColor={accentColor}
              textColor={textColor}
              isFlat={isFlat}
              className="text-[10px] font-black tracking-wide"
            />
            <CardMarkdownText
              content={body}
              accentColor={accentColor}
              textColor={textColor}
              isFlat={isFlat}
              className="text-[8.5px] leading-relaxed opacity-85"
            />
            <div className="flex items-center gap-2 pt-1 text-[7.5px] opacity-65">
              {footerLeft && (
                <span className="px-1.5 py-0.5 rounded-full" style={{ border: `1px solid ${subtleLine}` }}>
                  {footerLeft}
                </span>
              )}
              {footerRight && (
                <span className="px-1.5 py-0.5 rounded-full" style={{ border: `1px solid ${subtleLine}` }}>
                  {footerRight}
                </span>
              )}
            </div>
          </div>
        )}

        {/* 4. 竖排古诗卡 (poetry) */}
        {styleId === 'poetry' && (
          <div
            className="mt-1 p-2.5 flex items-stretch justify-between gap-2"
            style={{ border: `1px solid ${subtleLine}` }}
          >
            <div className="flex flex-col justify-between text-[7.5px] opacity-70 pr-2" style={{ borderRight: `1px solid ${subtleLine}` }}>
              <span className="font-serif tracking-widest" style={{ writingMode: 'vertical-rl' }}>
                {meta}
              </span>
              <span className="font-serif tracking-widest opacity-80" style={{ writingMode: 'vertical-rl' }}>
                {title}
              </span>
            </div>
            <div
              className="flex-1 flex items-center justify-center py-1 font-serif text-[11px] leading-[1.9] tracking-[0.2em]"
              style={{ writingMode: 'vertical-rl', maxHeight: '132px' }}
            >
              <CardMarkdownText content={body} accentColor={accentColor} textColor={textColor} isFlat={isFlat} />
            </div>
          </div>
        )}

        {/* 5. 暖橘编辑卡 (editorial) */}
        {styleId === 'editorial' && (
          <div className="grid grid-cols-2 gap-2 items-end pt-1">
            <CardMarkdownText
              content={body}
              accentColor={accentColor}
              textColor={textColor}
              isFlat={isFlat}
              className="text-[7.5px] leading-snug opacity-80 font-mono"
            />
            <div className="text-right flex flex-col items-end justify-end">
              {meta && <span className="text-[6.5px] opacity-65 mb-0.5">{meta}</span>}
              <CardMarkdownText
                content={title}
                accentColor={accentColor}
                textColor={textColor}
                isFlat={isFlat}
                className="font-serif font-black text-[18px] leading-[0.98] tracking-tight"
              />
            </div>
          </div>
        )}

        {/* 6. 古典画册卡 (classic) */}
        {styleId === 'classic' && (
          <div className="space-y-2.5 pt-0.5">
            <div className="flex items-center justify-between text-[7.5px] tracking-widest opacity-70 uppercase">
              <span>{footerLeft || 'The'}</span>
              <span>{footerCenter || 'sacred'}</span>
              <span>{footerRight || 'rational'}</span>
            </div>
            <div className="relative flex items-center justify-center py-1">
              <CardMarkdownText
                content={body}
                accentColor={accentColor}
                textColor={textColor}
                isFlat={isFlat}
                className="text-[9.5px] leading-relaxed font-serif text-center opacity-90"
              />
              {/* 中央金色古典徽章 */}
              <div
                className="absolute w-11 h-11 rounded-full flex items-center justify-center pointer-events-none"
                style={{ backgroundColor: accentColor, opacity: 0.92 }}
              >
                <svg viewBox="0 0 36 22" className="w-7 h-4" fill={bgColor}>
                  <path d="M18 1C9.5 1 2.8 6.5 1 11c1.8 4.5 8.5 10 17 10s15.2-5.5 17-10C33.2 6.5 26.5 1 18 1zm0 15.5c-3 0-5.5-2.5-5.5-5.5S15 5.5 18 5.5s5.5 2.5 5.5 5.5-2.5 5.5-5.5 5.5z" />
                  <circle cx="18" cy="11" r="2.6" fill={accentColor} />
                </svg>
              </div>
            </div>
            {meta && (
              <div className="text-center text-[7.5px] tracking-[0.2em] opacity-70">
                {meta}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
