'use client';

import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, Upload } from 'lucide-react';

interface ImagePickerFieldProps {
  value: string;
  onChange: (v: string) => void;
  /** 仅文件加载（拖放/点击）成功时触发；URL 输入不触发 */
  onFileLoaded?: (url: string) => void;
  placeholder?: string;
}

/**
 * 项目通用图片选择器：
 * - 已有图片时展示缩略图预览，支持点击/拖放替换
 * - 支持手动粘贴图片 URL
 */
export const ImagePickerField: React.FC<ImagePickerFieldProps> = ({
  value,
  onChange,
  onFileLoaded,
  placeholder,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const readFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    // SVG 转存为 data URL：刷新后仍有效（blob URL 会失效），且便于识别并支持前景色染色
    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => {
        const url = String(reader.result || '');
        onChange(url);
        onFileLoaded?.(url);
      };
      reader.readAsDataURL(file);
      return;
    }
    const url = URL.createObjectURL(file);
    onChange(url);
    onFileLoaded?.(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) readFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readFile(file);
  };

  return (
    <div className="space-y-2">
      {/* 拖放 / 点击区 */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative flex items-center gap-3 w-full h-24 px-3 rounded-2xl border-2 border-dashed cursor-pointer transition-all group ${
          dragOver
            ? 'border-red-400 bg-red-500/10'
            : 'border-white/[0.1] bg-white/[0.02] hover:border-white/[0.25] hover:bg-white/[0.04]'
        }`}
      >
        {/* 缩略图 / 占位图标 */}
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-white/[0.08] bg-white/[0.04] flex items-center justify-center">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              className="w-full h-full object-cover"
              draggable={false}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-white/30" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-white/60 group-hover:text-white/85 transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{dragOver ? '松开以上传' : '点击或拖放图片到此'}</span>
          </div>
          <p className="mt-0.5 text-[10px] text-white/35 truncate">
            {value ? '已加载 · 拖放新图可替换' : '支持 PNG / JPG / WebP / GIF / SVG'}
          </p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* 手动粘贴 URL */}
      <div>
        <label className="block text-[10px] font-bold text-white/50 mb-1 tracking-wide">
          <span className="inline-flex items-center gap-1">
            <Link2 className="w-3 h-3" />
            图片 URL
          </span>
        </label>
        <input
          type="text"
          value={value}
          placeholder={placeholder || '/screenshot.png 或 https://...'}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/85 text-xs focus:outline-none focus:border-white/20"
        />
      </div>
    </div>
  );
};
