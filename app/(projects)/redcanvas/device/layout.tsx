import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '设备样机工坊 · iPhone / MacBook / iPad 套壳工具',
  description:
    'RedCanvas 设备样机工坊：内置 iPhone 16 Pro、MacBook Pro、iPad Pro、Studio Display 与 macOS 窗口 5 款高精度样机，支持 Ctrl+V 粘贴截图、完整显示壁纸层与高清导出。',
  keywords: ['设备样机', 'iPhone样机', 'MacBook样机', '截图套壳', 'Mockup', 'RedCanvas', '花野猫'],
  openGraph: {
    title: '设备样机工坊 · iPhone / MacBook / iPad 套壳工具 - RedCanvas',
    description: '5 款高精度设备样机，支持粘贴截图、完整显示壁纸层与一键高清导出。',
    type: 'website',
  },
};

export default function DeviceLayout({ children }: { children: React.ReactNode }) {
  return children;
}
