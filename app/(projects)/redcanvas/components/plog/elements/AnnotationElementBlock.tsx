'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  AnnotationTailAlign,
  AnnotationTailDirection,
  PlogElement as PlogElementType,
} from '../../../types';
import { resolveFontClass, shadowOf } from '../elementUtils';
import { getColorLuminance, parseRgbColor } from '../../../lib/svgRecolor';
import {
  isSubtleBorderColor,
  resolveFlatInkColor,
  type ThemeStyleId,
} from '../../../lib/themeStyle';

interface AnnotationElementBlockProps {
  element: PlogElementType;
  fontClassName: string;
  textInlines: React.CSSProperties;
  effectiveBg?: string;
  themeStyle?: ThemeStyleId;
}

const SVG_PAD = 20;

const SVG_DROP_SHADOWS: Record<number, string> = {
  0: 'none',
  1: 'drop-shadow(0 2px 4px rgba(0,0,0,0.10))',
  2: 'drop-shadow(0 6px 14px rgba(0,0,0,0.16))',
  3: 'drop-shadow(0 16px 32px rgba(0,0,0,0.24))',
  4: 'drop-shadow(0 26px 48px rgba(0,0,0,0.34))',
};

function dropShadowOf(level: number | undefined): string {
  const clamped = Math.max(0, Math.min(4, level ?? 2));
  return SVG_DROP_SHADOWS[clamped] || 'none';
}

function resolveEdgeOffset(
  edgeLen: number,
  radius: number,
  halfBase: number,
  align: AnnotationTailAlign
): number {
  const minPos = radius + halfBase;
  const maxPos = edgeLen - radius - halfBase;
  if (minPos >= maxPos) return edgeLen / 2;

  let raw = edgeLen / 2;
  if (align === 'start') {
    raw = Math.min(edgeLen / 2, minPos + 8);
  } else if (align === 'end') {
    raw = Math.max(edgeLen / 2, maxPos - 8);
  }
  return Math.max(minPos, Math.min(maxPos, raw));
}

/**
 * 生成一体化的圆角气泡 + 三角形箭头 SVG Path（顺时针闭合路径）：
 * - 支持上下左右 4 个正方向（top / bottom / left / right），并可调节边上落点（靠前 / 居中 / 靠后）
 * - 支持四角 45° 斜向箭头（top-left / top-right / bottom-left / bottom-right），三角尖端真实斜向伸出
 * - 支持无箭头模式（none）
 * - 单条闭合路径同时承载背景填充与描边，半透明底色无重叠暗斑，三角根部无割裂横线
 */
export function buildAnnotationBubblePath(
  w: number,
  h: number,
  baseRadius: number,
  dir: AnnotationTailDirection,
  align: AnnotationTailAlign
): string {
  const maxR = Math.max(0, Math.min(w / 2, h / 2));
  let r = Math.min(baseRadius, maxR);

  // 正方向尺寸：底边半宽 th，向外伸出高度 td
  const isHorizontalEdge = dir === 'top' || dir === 'bottom';
  const isVerticalEdge = dir === 'left' || dir === 'right';
  const edgeLen = isHorizontalEdge ? w : h;
  const th = Math.min(7, Math.max(3.5, edgeLen * 0.22));
  const td = 8;

  if (isHorizontalEdge || isVerticalEdge) {
    // 若对应边较短，适度收敛圆角以留出三角底边空间
    r = Math.min(r, Math.max(4, (edgeLen - th * 2) / 2));
    r = Math.min(r, maxR);
  }

  // 四角 45° 斜向三角参数：沿相邻两条边各截取 cb，尖端向角外 45° 延伸 (ce, ce)
  const cb = Math.min(14, Math.max(6, Math.min(w, h) - r));
  const ce = 6.5;

  const f = (n: number) => Math.round(n * 100) / 100;
  const segs: string[] = [];

  // 起点：顶边左端（若左上斜角则从 (cb, 0) 出发，否则从 (r, 0) 出发）
  const startX = dir === 'top-left' ? cb : r;
  segs.push(`M ${f(startX)} 0`);

  // ===== 1. 顶边 (左 → 右) =====
  if (dir === 'top') {
    const cx = resolveEdgeOffset(w, r, th, align);
    segs.push(`L ${f(cx - th)} 0`);
    segs.push(`L ${f(cx)} ${f(-td)}`);
    segs.push(`L ${f(cx + th)} 0`);
  }
  const topEndX = dir === 'top-right' ? w - cb : w - r;
  segs.push(`L ${f(topEndX)} 0`);

  // ===== 2. 右上角 =====
  if (dir === 'top-right') {
    segs.push(`L ${f(w + ce)} ${f(-ce)}`);
    segs.push(`L ${f(w)} ${f(cb)}`);
  } else if (r > 0) {
    segs.push(`A ${f(r)} ${f(r)} 0 0 1 ${f(w)} ${f(r)}`);
  }

  // ===== 3. 右边 (上 → 下) =====
  if (dir === 'right') {
    const cy = resolveEdgeOffset(h, r, th, align);
    segs.push(`L ${f(w)} ${f(cy - th)}`);
    segs.push(`L ${f(w + td)} ${f(cy)}`);
    segs.push(`L ${f(w)} ${f(cy + th)}`);
  }
  const rightEndY = dir === 'bottom-right' ? h - cb : h - r;
  segs.push(`L ${f(w)} ${f(rightEndY)}`);

  // ===== 4. 右下角 =====
  if (dir === 'bottom-right') {
    segs.push(`L ${f(w + ce)} ${f(h + ce)}`);
    segs.push(`L ${f(w - cb)} ${f(h)}`);
  } else if (r > 0) {
    segs.push(`A ${f(r)} ${f(r)} 0 0 1 ${f(w - r)} ${f(h)}`);
  }

  // ===== 5. 底边 (右 → 左) =====
  if (dir === 'bottom') {
    const cx = resolveEdgeOffset(w, r, th, align);
    segs.push(`L ${f(cx + th)} ${f(h)}`);
    segs.push(`L ${f(cx)} ${f(h + td)}`);
    segs.push(`L ${f(cx - th)} ${f(h)}`);
  }
  const bottomEndX = dir === 'bottom-left' ? cb : r;
  segs.push(`L ${f(bottomEndX)} ${f(h)}`);

  // ===== 6. 左下角 =====
  if (dir === 'bottom-left') {
    segs.push(`L ${f(-ce)} ${f(h + ce)}`);
    segs.push(`L 0 ${f(h - cb)}`);
  } else if (r > 0) {
    segs.push(`A ${f(r)} ${f(r)} 0 0 1 0 ${f(h - r)}`);
  }

  // ===== 7. 左边 (下 → 上) =====
  if (dir === 'left') {
    const cy = resolveEdgeOffset(h, r, th, align);
    segs.push(`L 0 ${f(cy + th)}`);
    segs.push(`L ${f(-td)} ${f(cy)}`);
    segs.push(`L 0 ${f(cy - th)}`);
  }
  const leftEndY = dir === 'top-left' ? cb : r;
  segs.push(`L 0 ${f(leftEndY)}`);

  // ===== 8. 左上角 =====
  if (dir === 'top-left') {
    segs.push(`L ${f(-ce)} ${f(-ce)}`);
    segs.push(`L ${f(cb)} 0`);
  } else if (r > 0) {
    segs.push(`A ${f(r)} ${f(r)} 0 0 1 ${f(r)} 0`);
  }

  segs.push('Z');
  return segs.join(' ');
}

/**
 * 说明提示框：气泡式注释卡片，三角形箭头支持正方向（上/下/左/右）与斜角方向（左上/右上/左下/右下）及无箭头
 * - 有 bgColor → 卡片模式（一体化 SVG 气泡背景 + 描边 + 箭头 + 阴影）
 * - 无 bgColor → 融入背景（仅文字）
 */
export const AnnotationElementBlock: React.FC<AnnotationElementBlockProps> = ({
  element,
  fontClassName,
  textInlines,
  effectiveBg,
  themeStyle = 'default',
}) => {
  const isFlat = themeStyle === 'flat';
  const isDarkBg = effectiveBg
    ? getColorLuminance(parseRgbColor(effectiveBg) || [245, 245, 245]) < 0.45
    : false;
  const flatInk = resolveFlatInkColor(isDarkBg);
  const hasCard = !!element.bgColor && element.bgColor !== 'transparent';
  const dir: AnnotationTailDirection = element.tailDirection ?? 'bottom-left';
  const align: AnnotationTailAlign = element.tailAlign ?? 'center';
  const cardRef = useRef<HTMLDivElement>(null);
  const [boxSize, setBoxSize] = useState<{ w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el || !hasCard) {
      setBoxSize(null);
      return;
    }

    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w > 0 && h > 0) {
        setBoxSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };

    measure();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [
    hasCard,
    element.content,
    element.fontSize,
    element.fontWeight,
    element.fontFamily,
    element.letterSpacing,
    element.lineHeight,
    element.widthPct,
    element.heightPct,
  ]);

  const borderColor = isFlat
    ? isSubtleBorderColor(element.borderColor)
      ? flatInk
      : element.borderColor || flatInk
    : element.borderColor || 'rgba(0,0,0,0.08)';
  const borderWidth = isFlat
    ? element.borderWidth === 0
      ? 0
      : Math.max(2, element.borderWidth ?? 2)
    : element.borderWidth ?? 1;
  const borderRadius = element.borderRadius ?? (isFlat ? 12 : 16);
  const useSvgBubble = hasCard && boxSize !== null && boxSize.w > 0 && boxSize.h > 0;
  const bubbleFilter = isFlat ? 'none' : dropShadowOf(element.shadowLevel ?? 2);

  return (
    <div className={`relative inline-block max-w-full ${element.heightPct ? 'h-full' : ''}`}>
      <div
        ref={cardRef}
        className={`relative text-xs font-medium leading-relaxed ${resolveFontClass(
          element.fontFamily,
          fontClassName
        )} ${hasCard ? 'px-4 py-2' : 'px-1 py-0.5'} ${element.heightPct ? 'h-full' : ''}`}
        style={{
          color: element.color || '#18181b',
          // 首帧测量前兜底样式；测量完成后改由底层一体化 SVG 承载背景、边框与阴影
          backgroundColor: hasCard && !useSvgBubble ? element.bgColor : 'transparent',
          borderRadius: hasCard && !useSvgBubble ? `${borderRadius}px` : undefined,
          border:
            hasCard && !useSvgBubble && borderWidth > 0
              ? `${borderWidth}px solid ${borderColor}`
              : undefined,
          boxShadow:
            hasCard && !useSvgBubble && !isFlat ? shadowOf(element.shadowLevel ?? 2) : 'none',
          ...textInlines,
        }}
      >
        {useSvgBubble && boxSize && (
          <svg
            aria-hidden="true"
            className="absolute pointer-events-none select-none"
            width={boxSize.w + SVG_PAD * 2}
            height={boxSize.h + SVG_PAD * 2}
            viewBox={`${-SVG_PAD} ${-SVG_PAD} ${boxSize.w + SVG_PAD * 2} ${boxSize.h + SVG_PAD * 2}`}
            style={{
              left: -SVG_PAD,
              top: -SVG_PAD,
              filter: bubbleFilter,
            }}
          >
            <path
              d={buildAnnotationBubblePath(boxSize.w, boxSize.h, borderRadius, dir, align)}
              fill={element.bgColor}
              stroke={borderWidth > 0 ? borderColor : 'none'}
              strokeWidth={borderWidth}
              strokeLinejoin="round"
            />
          </svg>
        )}
        <p className="relative z-10 whitespace-pre-wrap">{element.content}</p>
      </div>
    </div>
  );
};
