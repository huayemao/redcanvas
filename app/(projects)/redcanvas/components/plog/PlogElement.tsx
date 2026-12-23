'use client';

import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { motion, useMotionValue, useDragControls } from 'framer-motion';
import {
  PlogElement as PlogElementType,
  ExtractedColors,
} from '../../types';
import { usePlogStore } from '../../store/usePlogStore';
import { parseRgbColor, getColorLuminance } from '../../lib/svgRecolor';
import { clampPositionWithSize } from '../../lib/elementBounds';
import type { ThemeStyleId } from '../../lib/themeStyle';
import { TimestampBlock } from './TimestampBlock';
import { HeadlineWidgetBlock } from './HeadlineWidgetBlock';
import { MemoWidgetBlock } from './MemoWidgetBlock';
import { StackWidgetBlock } from './StackWidgetBlock';
import { DeviceWidgetBlock } from './DeviceWidgetBlock';
import { CollageWidgetBlock } from './CollageWidgetBlock';
import { ArtCardWidgetBlock } from './ArtCardWidgetBlock';
import { ElementToolbar } from './ElementToolbar';
import {
  ImageElementBlock,
  AssetElementBlock,
  TextElementBlock,
  BadgeElementBlock,
  AnnotationElementBlock,
  StickerElementBlock,
  TagElementBlock,
} from './elements';

interface ElementActions {
  setSelectedElementId?: (id: string | null) => void;
  updateElement?: (id: string, partial: Partial<PlogElementType>) => void;
  removeElement?: (id: string) => void;
}

interface PlogElementProps {
  element: PlogElementType;
  containerRef: React.RefObject<HTMLDivElement | null>;
  fontClassName?: string;
  /** 画布底层真实颜色（用于透明 SVG 中空切片与阴影调色的衬底基色） */
  canvasBg?: string;
  /** 画布正文主文字颜色（用于 SVG 图片 'currentColor' 跟随正文模式） */
  canvasTextColor?: string;
  /** 外部注入 actions（Studio 场景传 useStudioStore 的 actions；Plog 场景留空走内部 usePlogStore） */
  actions?: ElementActions;
  /** 外部指定当前选中的元素 id（Studio 场景）；优先级高于内部 usePlogStore.selectedElementId */
  selectedId?: string | null;
  /** 智能配色方案（Studio 场景传入；未传则回退到 element.color 硬编码） */
  extractedColors?: ExtractedColors | null;
  /** 图文主题渐变（供设备样机屏幕默认壁纸层跟随主题色） */
  themeGradient?: { start: string; end: string };
  /** 整体图文主题风格：default (精致柔和) | flat (扁平插画) */
  themeStyle?: ThemeStyleId;
  /** 点击抓手中的"编辑"按钮时回调（移动端打开属性抽屉） */
  onEditElement?: () => void;
  /** 拖拽过程中实时通知画布辅助居中线显隐 */
  onGuidesChange?: (guides: { vertical: boolean; horizontal: boolean }) => void;
}

const CENTER_SNAP_THRESHOLD_PX = 8;

export const PlogElement: React.FC<PlogElementProps> = ({
  element,
  containerRef,
  fontClassName = '',
  canvasBg,
  canvasTextColor,
  actions,
  selectedId,
  extractedColors = null,
  themeGradient,
  themeStyle = 'default',
  onEditElement,
  onGuidesChange,
}) => {
  const plogStore = usePlogStore();
  const effectiveBg =
    element.bgColor && element.bgColor !== 'transparent'
      ? element.bgColor
      : canvasBg || plogStore.bgColor || '#ffffff';

  // 计算当前画布的正文基色（用于 SVG 图片 'currentColor' 跟随正文模式）
  const fallbackTextColor =
    extractedColors?.textPrimary ||
    extractedColors?.textSecondary ||
    (getColorLuminance(parseRgbColor(effectiveBg) || [15, 23, 42]) < 0.45 ? '#F7F3EC' : '#111827');
  const resolvedTextColor = canvasTextColor || fallbackTextColor;

  // 有效前景色：若设为 'currentColor' 则跟随正文文字颜色
  const effectiveFg = element.fgColor === 'currentColor' ? resolvedTextColor : element.fgColor;

  const setSelectedElementId: NonNullable<ElementActions['setSelectedElementId']> =
    actions?.setSelectedElementId ?? plogStore.setSelectedElementId;
  const updateElement: NonNullable<ElementActions['updateElement']> =
    actions?.updateElement ?? plogStore.updateElement;
  const removeElement: NonNullable<ElementActions['removeElement']> =
    actions?.removeElement ?? plogStore.removeElement;

  // 选中判定：显式 selectedId prop > 外部注入了 actions（由外部 selectedId 负责）> 内部 usePlogStore
  const effSelectedId =
    selectedId !== undefined
      ? selectedId
      : actions?.setSelectedElementId !== undefined
      ? null
      : plogStore.selectedElementId;

  const isSelected = effSelectedId === element.id;

  // ========== 拖拽 ==========
  // 使用 motion value 绑定 style.x 和 style.y，实现拖拽过程中的随手 1:1 线性移动。
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragStartRectRef = useRef<DOMRect | null>(null);
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [toolbarOffset, setToolbarOffset] = useState<{ left: number; top: number }>({
    left: 4,
    top: 4,
  });

  // 当 store 中的 element.x / element.y 更新时，在 layout 时同步重置 motion value 为 0
  // 确保 DOM left/top 更新与 transform x/y 清零在同一帧完成，杜绝一帧闪烁/弹跳
  useLayoutEffect(() => {
    dragX.set(0);
    dragY.set(0);
  }, [element.x, element.y, dragX, dragY]);

  // 元素向左/上溢出画布时，动态内缩选中操作条位置，确保抓手与删除按钮始终在画布可见区域内
  useLayoutEffect(() => {
    if (!isSelected) return;
    const container = containerRef.current;
    const node = elementRef.current;
    if (!container || !node || element.rotation) {
      setToolbarOffset((prev) => (prev.left === 4 && prev.top === 4 ? prev : { left: 4, top: 4 }));
      return;
    }
    const baseW = container.offsetWidth;
    const baseH = container.offsetHeight;
    const elW = node.offsetWidth;
    const elH = node.offsetHeight;
    if (baseW <= 0 || baseH <= 0 || elW <= 0 || elH <= 0) return;

    const scale = Math.max(0.1, element.scale || 1);
    const visualLeft = (element.x / 100) * baseW + (elW * (1 - scale)) / 2;
    const visualTop = (element.y / 100) * baseH + (elH * (1 - scale)) / 2;

    const nextLeft =
      visualLeft < 0
        ? Math.max(4, Math.min(Math.max(4, elW - 72), Math.round((-visualLeft) / scale + 4)))
        : 4;
    const nextTop =
      visualTop < 0
        ? Math.max(4, Math.min(Math.max(4, elH - 28), Math.round((-visualTop) / scale + 4)))
        : 4;

    setToolbarOffset((prev) =>
      prev.left === nextLeft && prev.top === nextTop ? prev : { left: nextLeft, top: nextTop }
    );
  }, [
    isSelected,
    containerRef,
    element.x,
    element.y,
    element.widthPct,
    element.heightPct,
    element.scale,
    element.rotation,
    element.content,
  ]);

  // 移动端检测：移动端仅允许通过抓手（ElementToolbar 里的 Move 图标）拖动，避免误触。
  // 桌面端保持"抓任意位置即可拖动"的体验。lg 断点（1024px）与项目其它 lg:hidden 对齐。
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // dragControls：让抓手通过 onPointerDown → dragControls.start 发起拖拽
  const dragControls = useDragControls();
  const lastSnapRef = useRef<{ dx: number | null; dy: number | null }>({ dx: null, dy: null });
  const lastGuidesRef = useRef<{ vertical: boolean; horizontal: boolean }>({
    vertical: false,
    horizontal: false,
  });

  const emitGuides = (vertical: boolean, horizontal: boolean) => {
    if (
      lastGuidesRef.current.vertical !== vertical ||
      lastGuidesRef.current.horizontal !== horizontal
    ) {
      lastGuidesRef.current = { vertical, horizontal };
      onGuidesChange?.({ vertical, horizontal });
    }
  };

  useEffect(() => {
    return () => {
      if (lastGuidesRef.current.vertical || lastGuidesRef.current.horizontal) {
        onGuidesChange?.({ vertical: false, horizontal: false });
      }
    };
  }, [onGuidesChange]);

  const handleDragStart = () => {
    lastSnapRef.current = { dx: null, dy: null };
    if (containerRef.current) {
      dragStartRectRef.current = containerRef.current.getBoundingClientRect();
    }
  };

  const handleDrag = (_: unknown, info: { offset?: { x?: number; y?: number } }) => {
    const rect = containerRef.current?.getBoundingClientRect() ?? dragStartRectRef.current;
    const baseW = containerRef.current?.offsetWidth || rect?.width || 0;
    const baseH = containerRef.current?.offsetHeight || rect?.height || 0;
    const elW = elementRef.current?.offsetWidth || 0;
    const elH = elementRef.current?.offsetHeight || 0;
    if (baseW <= 0 || baseH <= 0 || elW <= 0 || elH <= 0) return;

    const rawOffsetX = info?.offset?.x ?? 0;
    const rawOffsetY = info?.offset?.y ?? 0;

    // 元素中心相对画布中心的偏移（transform-origin 默认 50% 50%，缩放/旋转不改变中心点）
    const baseCenterX = (element.x / 100) * baseW + elW / 2;
    const baseCenterY = (element.y / 100) * baseH + elH / 2;
    const curCenterX = baseCenterX + rawOffsetX;
    const curCenterY = baseCenterY + rawOffsetY;

    const snapV = Math.abs(curCenterX - baseW / 2) <= CENTER_SNAP_THRESHOLD_PX;
    const snapH = Math.abs(curCenterY - baseH / 2) <= CENTER_SNAP_THRESHOLD_PX;

    if (snapV) {
      const snapDx = baseW / 2 - baseCenterX;
      lastSnapRef.current.dx = snapDx;
      dragX.set(snapDx);
    } else {
      lastSnapRef.current.dx = null;
    }

    if (snapH) {
      const snapDy = baseH / 2 - baseCenterY;
      lastSnapRef.current.dy = snapDy;
      dragY.set(snapDy);
    } else {
      lastSnapRef.current.dy = null;
    }

    emitGuides(snapV, snapH);
  };

  const handleDragEnd = (_: unknown, info: { offset?: { x?: number; y?: number } }) => {
    const rect = containerRef.current?.getBoundingClientRect() ?? dragStartRectRef.current;
    // MotionConfig transformPagePoint 已将屏幕位移还原为桌面端逻辑像素，因此分母优先使用画布未缩放的 offsetWidth/offsetHeight
    const baseW = containerRef.current?.offsetWidth || rect?.width || 0;
    const baseH = containerRef.current?.offsetHeight || rect?.height || 0;
    emitGuides(false, false);
    const snappedDx = lastSnapRef.current.dx;
    const snappedDy = lastSnapRef.current.dy;
    lastSnapRef.current = { dx: null, dy: null };
    if (baseW <= 0 || baseH <= 0) return;

    // 吸附命中时优先使用居中偏移值，否则使用累积逻辑像素位移
    const offsetX = snappedDx ?? info?.offset?.x ?? dragX.get();
    const offsetY = snappedDy ?? info?.offset?.y ?? dragY.get();

    const deltaXPercent = (offsetX / baseW) * 100;
    const deltaYPercent = (offsetY / baseH) * 100;

    // 只有真的位移了才更新（避免无意义 set 触发重渲染/持久化）
    if (Math.abs(deltaXPercent) >= 0.01 || Math.abs(deltaYPercent) >= 0.01) {
      const elW = elementRef.current?.offsetWidth || 0;
      const elH = elementRef.current?.offsetHeight || 0;
      const wPct = elW > 0 ? (elW / baseW) * 100 : (element.widthPct ?? 20);
      const hPct = elH > 0 ? (elH / baseH) * 100 : (element.heightPct ?? 10);

      const { x: newX, y: newY } = clampPositionWithSize(
        element.x + deltaXPercent,
        element.y + deltaYPercent,
        wPct,
        hPct,
        element.scale ?? 1,
        element.rotation ?? 0,
        baseW / baseH
      );

      if (newX !== element.x || newY !== element.y) {
        updateElement(element.id, { x: newX, y: newY });
      } else {
        dragX.set(0);
        dragY.set(0);
      }
    } else {
      dragX.set(0);
      dragY.set(0);
    }
  };

  // ========== 通用 wrapper 样式 ==========
  const isImageLike = element.type === 'image' || element.type === 'asset';
  const hasRatio = isImageLike && element.aspectRatio !== undefined && element.aspectRatio > 0;

  const wrapperStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${element.x}%`,
    top: `${element.y}%`,
    zIndex: element.zIndex,
    minWidth: isImageLike
      ? '80px'
      : element.type === 'longtext'
      ? '120px'
      : element.type === 'annotation'
      ? '100px'
      : element.type === 'timestamp'
      ? '120px'
      : element.type === 'stack'
      ? '130px'
      : element.type === 'device'
      ? '110px'
      : element.type === 'collage' || element.type === 'artcard'
      ? '140px'
      : '48px',
    minHeight: isImageLike
      ? '60px'
      : element.type === 'longtext'
      ? '80px'
      : element.type === 'annotation'
      ? '56px'
      : element.type === 'timestamp'
      ? '60px'
      : '20px',
  };
  if (element.widthPct !== undefined) {
    wrapperStyle.width = `${element.widthPct}%`;
  } else if (element.type === 'stack') {
    wrapperStyle.width = '44%';
  } else if (element.type === 'device') {
    wrapperStyle.width = '46%';
  } else if (element.type === 'collage') {
    wrapperStyle.width = '72%';
  } else if (element.type === 'artcard') {
    wrapperStyle.width = '64%';
  }
  if (element.heightPct !== undefined) {
    if (
      !hasRatio &&
      element.type !== 'stack' &&
      element.type !== 'device' &&
      element.type !== 'collage' &&
      element.type !== 'artcard'
    ) {
      wrapperStyle.height = `${element.heightPct}%`;
    }
  }
  if (hasRatio) {
    wrapperStyle.aspectRatio = `${element.aspectRatio}`;
  }

  const selectedClass = isSelected ? 'ring-2 ring-red-500' : '';

  // ========== 文字公共 inline style ==========
  const textInlines: React.CSSProperties = {};
  if (element.color) textInlines.color = element.color;
  if (element.fontSize) textInlines.fontSize = `${element.fontSize}px`;
  if (element.fontWeight) textInlines.fontWeight = element.fontWeight;
  if (element.letterSpacing !== undefined) textInlines.letterSpacing = `${element.letterSpacing}em`;
  if (element.lineHeight) textInlines.lineHeight = element.lineHeight;
  if (element.textAlign) textInlines.textAlign = element.textAlign;

  const renderElementContent = () => {
    switch (element.type) {
      case 'image':
        return (
          <ImageElementBlock
            element={element}
            effectiveFg={effectiveFg}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
            onRecoverImageUrl={(dataUrl) => updateElement(element.id, { imageUrl: dataUrl })}
          />
        );
      case 'asset':
        return (
          <AssetElementBlock
            element={element}
            effectiveFg={effectiveFg}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
            onRecoverImageUrl={(dataUrl) => updateElement(element.id, { imageUrl: dataUrl })}
          />
        );
      case 'text':
      case 'longtext':
        return (
          <TextElementBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            extractedColors={extractedColors}
            effectiveBg={effectiveBg}
            canvasTextColor={resolvedTextColor}
            themeStyle={themeStyle}
          />
        );
      case 'badge':
        return (
          <BadgeElementBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            extractedColors={extractedColors}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      case 'annotation':
        return (
          <AnnotationElementBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      case 'sticker':
        return (
          <StickerElementBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      case 'tag':
        return (
          <TagElementBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      case 'timestamp':
        return (
          <TimestampBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            themeStyle={themeStyle}
          />
        );
      case 'headline':
        return (
          <HeadlineWidgetBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            themeStyle={themeStyle}
          />
        );
      case 'memo':
        return (
          <MemoWidgetBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      case 'stack':
        return (
          <StackWidgetBlock
            element={element}
            textInlines={textInlines}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      case 'device':
        return (
          <DeviceWidgetBlock
            element={element}
            themeGradient={themeGradient}
            themeStyle={themeStyle}
            onImageFallback={(id, dataUrl) => updateElement(id, { imageUrl: dataUrl })}
          />
        );
      case 'collage':
        return (
          <CollageWidgetBlock
            element={element}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      case 'artcard':
        return (
          <ArtCardWidgetBlock
            element={element}
            fontClassName={fontClassName}
            textInlines={textInlines}
            effectiveBg={effectiveBg}
            themeStyle={themeStyle}
          />
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      ref={elementRef}
      drag
      dragListener={!isMobile}
      dragControls={dragControls}
      dragMomentum={false}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedElementId(element.id);
      }}
      style={{
        ...wrapperStyle,
        x: dragX,
        y: dragY,
        scale: element.scale || 1,
        rotate: element.rotation || 0,
      }}
      className={`cursor-grab active:cursor-grabbing group select-none transition-shadow ${selectedClass}`}
    >
      {renderElementContent()}

      {isSelected && (
        <ElementToolbar
          offset={toolbarOffset}
          onEditElement={onEditElement}
          onRemove={() => removeElement(element.id)}
          onDragStart={(e) => dragControls.start(e)}
        />
      )}
    </motion.div>
  );
};
