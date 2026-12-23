'use client';

import React, { useEffect, useState } from 'react';
import { DeviceModel, PlogElement } from '../types';
import { DeviceWidgetBlock } from '../components/plog/DeviceWidgetBlock';
import {
  DEVICE_MODEL_OPTIONS,
  DeviceStandaloneControls,
} from '../components/studio/DeviceStandaloneControls';
import {
  WidgetStandaloneShell,
  type StandaloneFrameConfig,
} from '../components/standalone/WidgetStandaloneShell';
import type { ThemeStyleId } from '../lib/themeStyle';

const INITIAL_DEVICE: PlogElement = {
  id: 'standalone-device',
  type: 'device',
  content: '设备样机',
  x: 0,
  y: 0,
  zIndex: 1,
  deviceModel: 'iphone-pro',
  deviceFinish: 'space-black',
  deviceOrientation: 'portrait',
  deviceShowNotch: true,
  deviceSafeArea: true,
  deviceShowStatusBar: true,
  deviceScreenBgMode: 'auto',
  deviceStatusTheme: 'auto',
  deviceShowHomeBar: true,
  deviceShowGlare: false,
  deviceTimeText: '9:41',
  deviceWindowUrl: 'redcanvas.app',
  deviceWindowAspect: '16:10',
  imageUrl: '/screenshot.png',
  objectFit: 'contain',
  shadowLevel: 3,
};

function defaultWidthForModel(model: DeviceModel, orientation?: 'portrait' | 'landscape'): number {
  if (model === 'iphone-pro') return orientation === 'landscape' ? 540 : 280;
  if (model === 'ipad-pro') return orientation === 'landscape' ? 540 : 380;
  return 560;
}

export default function DeviceSubAppPage() {
  const [element, setElement] = useState<PlogElement>(INITIAL_DEVICE);
  const [themeStyle, setThemeStyle] = useState<ThemeStyleId>('default');
  const [frame, setFrame] = useState<StandaloneFrameConfig>({
    bgType: 'gradient',
    bgColor: '#f5f4f0',
    gradientStart: '#e2e8f0',
    gradientEnd: '#cbd5e1',
    framePadding: 44,
    frameRadius: 24,
    cardWidth: 280,
  });

  // 支持从模板商店携带 ?model= 直达对应机型
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const model = params.get('model') as DeviceModel | null;
    if (model && DEVICE_MODEL_OPTIONS.some((m) => m.id === model)) {
      setElement((prev) => ({
        ...prev,
        deviceModel: model,
        deviceOrientation: 'portrait',
      }));
      setFrame((prev) => ({
        ...prev,
        cardWidth: defaultWidthForModel(model, 'portrait'),
      }));
    }
  }, []);

  // 支持 Ctrl+V 直接粘贴屏幕截图
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.includes('image')) {
          const blob = item.getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onload = () => {
              const url = String(reader.result || '');
              if (url) setElement((prev) => ({ ...prev, imageUrl: url }));
            };
            reader.readAsDataURL(blob);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const handleUpdate = (partial: Partial<PlogElement>) => {
    setElement((prev) => {
      const next = { ...prev, ...partial };
      if (partial.deviceModel !== undefined || partial.deviceOrientation !== undefined) {
        setFrame((f) => ({
          ...f,
          cardWidth: defaultWidthForModel(
            next.deviceModel || 'iphone-pro',
            next.deviceOrientation
          ),
        }));
      }
      return next;
    });
  };

  const themeGradient =
    frame.bgType === 'gradient'
      ? { start: frame.gradientStart, end: frame.gradientEnd }
      : { start: frame.bgColor || '#cbd5e1', end: frame.gradientEnd || '#94a3b8' };

  return (
    <WidgetStandaloneShell
      activeApp="device"
      title="RedCanvas · 设备样机工坊"
      subtitle="iPhone / MacBook / iPad / Studio Display / macOS 窗口 · 套壳 + 外框一键成图"
      exportFileName={`redcanvas-device-${element.deviceModel || 'iphone-pro'}`}
      themeStyle={themeStyle}
      onThemeStyleChange={setThemeStyle}
      frame={frame}
      onFrameChange={(p) => setFrame((prev) => ({ ...prev, ...p }))}
      controls={
        <DeviceStandaloneControls
          element={element}
          themeGradient={themeGradient}
          onChange={handleUpdate}
        />
      }
      renderWidget={() => (
        <DeviceWidgetBlock
          element={element}
          themeGradient={themeGradient}
          themeStyle={themeStyle}
        />
      )}
    />
  );
}
