'use client';

import React from 'react';
import { CollageLayoutId, PlogElement as PlogElementType, SHADOW_PRESETS } from '../../types';
import { getColorLuminance, parseRgbColor } from '../../lib/svgRecolor';
import {
  isSubtleBorderColor,
  resolveFlatInkColor,
  themeShadow,
  type ThemeStyleId,
} from '../../lib/themeStyle';

export interface CollageCellSpec {
  colSpan?: number;
  rowSpan?: number;
}

export interface CollageLayoutDef {
  id: CollageLayoutId;
  label: string;
  cols: number;
  rows: number;
  cells: CollageCellSpec[];
}

export const COLLAGE_LAYOUTS: CollageLayoutDef[] = [
  { id: '2x2', label: '四宫格', cols: 2, rows: 2, cells: Array.from({ length: 4 }, () => ({})) },
  { id: '3x3', label: '九宫格', cols: 3, rows: 3, cells: Array.from({ length: 9 }, () => ({})) },
  { id: '1x2', label: '左右双拼', cols: 2, rows: 1, cells: [{}, {}] },
  { id: '2x1', label: '上下双拼', cols: 1, rows: 2, cells: [{}, {}] },
  { id: '1+2', label: '左一右二', cols: 2, rows: 2, cells: [{ rowSpan: 2 }, {}, {}] },
  { id: '2+1', label: '上二下一', cols: 2, rows: 2, cells: [{}, {}, { colSpan: 2 }] },
  { id: '1x3', label: '横向三拼', cols: 3, rows: 1, cells: [{}, {}, {}] },
  { id: '3x1', label: '竖向三拼', cols: 1, rows: 3, cells: [{}, {}, {}] },
  { id: '2x3', label: '六宫格(竖)', cols: 2, rows: 3, cells: Array.from({ length: 6 }, () => ({})) },
  { id: '3x2', label: '六宫格(横)', cols: 3, rows: 2, cells: Array.from({ length: 6 }, () => ({})) },
];

export function resolveCollageLayout(element: PlogElementType): {
  cols: number;
  rows: number;
  cells: CollageCellSpec[];
} {
  const layoutId = element.collageLayout || '2x2';
  if (layoutId === 'custom') {
    const cols = Math.max(1, Math.min(5, Math.round(element.collageCols ?? 2)));
    const rows = Math.max(1, Math.min(5, Math.round(element.collageRows ?? 2)));
    return {
      cols,
      rows,
      cells: Array.from({ length: cols * rows }, () => ({})),
    };
  }
  const found = COLLAGE_LAYOUTS.find((l) => l.id === layoutId) || COLLAGE_LAYOUTS[0];
  return { cols: found.cols, rows: found.rows, cells: found.cells };
}

function isRemoteUrl(url?: string): boolean {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

interface CollageWidgetBlockProps {
  element: PlogElementType;
  effectiveBg?: string;
  themeStyle?: ThemeStyleId;
}

export const CollageWidgetBlock: React.FC<CollageWidgetBlockProps> = ({
  element,
  effectiveBg,
  themeStyle = 'default',
}) => {
  const isFlat = themeStyle === 'flat';
  const isDarkBg = effectiveBg
    ? getColorLuminance(parseRgbColor(effectiveBg) || [245, 245, 245]) < 0.45
    : false;
  const flatInk = resolveFlatInkColor(isDarkBg);

  const { cols, rows, cells } = resolveCollageLayout(element);
  const images = element.collageImages || [];
  const gap = element.collageGap ?? 8;
  const padding = element.collagePadding ?? 12;
  const cellRadius = element.collageCellRadius ?? 8;
  const outerRadius = element.borderRadius ?? 16;
  const bgColor = element.bgColor || '#ffffff';
  const objectFit = element.objectFit || 'cover';
  const aspect = element.collageAspect || '1:1';
  const aspectCss =
    aspect === '3:4'
      ? '3 / 4'
      : aspect === '4:3'
      ? '4 / 3'
      : aspect === '9:16'
      ? '9 / 16'
      : aspect === '16:9'
      ? '16 / 9'
      : '1 / 1';

  const borderWidth = isFlat
    ? element.borderWidth === 0
      ? 0
      : Math.max(2, element.borderWidth ?? 2)
    : element.borderWidth ?? 0;
  const borderColor = isFlat
    ? isSubtleBorderColor(element.borderColor)
      ? flatInk
      : element.borderColor || flatInk
    : element.borderColor || 'rgba(0,0,0,0.08)';
  const shadow = themeShadow(themeStyle, SHADOW_PRESETS[element.shadowLevel ?? 2] || 'none');

  const isDarkCard = getColorLuminance(parseRgbColor(bgColor) || [255, 255, 255]) < 0.45;
  const cellPlaceholderBg = isDarkCard ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.06)';
  const cellPlaceholderText = isDarkCard ? 'rgba(255,255,255,0.35)' : 'rgba(15,23,42,0.32)';

  return (
    <div
      className="w-full select-none overflow-hidden box-border"
      style={{
        aspectRatio: aspectCss,
        padding: `${padding}px`,
        backgroundColor: bgColor,
        borderRadius: `${outerRadius}px`,
        border: borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : undefined,
        boxShadow: shadow,
      }}
    >
      <div
        className="w-full h-full grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          gap: `${gap}px`,
        }}
      >
        {cells.map((cell, idx) => {
          const url = images[idx];
          return (
            <div
              key={idx}
              className="relative w-full h-full overflow-hidden flex items-center justify-center"
              style={{
                gridColumn: cell.colSpan ? `span ${cell.colSpan}` : undefined,
                gridRow: cell.rowSpan ? `span ${cell.rowSpan}` : undefined,
                borderRadius: `${cellRadius}px`,
                backgroundColor: url ? 'transparent' : cellPlaceholderBg,
                border: isFlat ? `1.5px solid ${isDarkCard ? 'rgba(255,255,255,0.22)' : '#18181b'}` : undefined,
              }}
            >
              {url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={url}
                  crossOrigin={isRemoteUrl(url) ? 'anonymous' : undefined}
                  alt=""
                  className="w-full h-full block"
                  style={{ objectFit }}
                  draggable={false}
                />
              ) : (
                <div
                  className="flex flex-col items-center justify-center gap-1 text-[10px] font-mono font-bold select-none"
                  style={{ color: cellPlaceholderText }}
                >
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
