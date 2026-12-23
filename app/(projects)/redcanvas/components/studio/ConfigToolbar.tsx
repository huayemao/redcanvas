'use client';

import React, { useState } from 'react';
import {
  Download,
  Upload,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Images,
  Loader2,
  ChevronDown,
  FileText,
  PenLine,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useConfigTransfer } from './useConfigTransfer';
import { useStudioStore } from '../../store/useStudioStore';
import { getDefaultExportName } from '../../lib/namingUtils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';

interface ConfigToolbarProps {
  onExportPng?: () => void;
  isPngExporting?: boolean;
  onExportAllPng?: () => void;
}

/**
 * 基于 shadcn/ui 重构的导入/导出工具栏（模板商店同款清爽双模式设计）
 */
export const ConfigToolbar: React.FC<ConfigToolbarProps> = ({
  onExportPng,
  isPngExporting,
  onExportAllPng,
}) => {
  const {
    fileRef,
    toast,
    busy,
    hasImageAssets,
    handleExportConfig,
    handleImportClick,
    handleFileChange,
  } = useConfigTransfer();
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const pageCount = useStudioStore((s) => s.pages.length);
  const customExportName = useStudioStore((s) => s.customExportName);
  const setCustomExportName = useStudioStore((s) => s.setCustomExportName);
  const autoExportConfig = useStudioStore((s) => s.autoExportConfig);
  const setAutoExportConfig = useStudioStore((s) => s.setAutoExportConfig);
  const getExportName = useStudioStore((s) => s.getExportName);
  const pages = useStudioStore((s) => s.pages);
  const currentPageId = useStudioStore((s) => s.currentPageId);
  const floatingElements = useStudioStore((s) => s.floatingElements);
  const title = useStudioStore((s) => s.title);

  const defaultExportName = getDefaultExportName({
    pages,
    currentPageId,
    floatingElements,
    title,
    customExportName: '',
  });
  const effectiveExportName = getExportName();

  return (
    <>
      <div className="flex items-center gap-2 mb-3">
        {/* 导出下拉按钮 */}
        <div className="relative flex-1">
          <Button
            type="button"
            variant="outline"
            onClick={() => setExportMenuOpen((v) => !v)}
            disabled={busy || isPngExporting}
            className="w-full h-9 rounded-xl border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
          >
            {busy || isPngExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{busy || isPngExporting ? '处理中…' : '导出'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
                exportMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </Button>

          {exportMenuOpen && !(busy || isPngExporting) && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setExportMenuOpen(false)} />
              <div className="absolute top-full left-0 w-[290px] sm:w-[320px] mt-1.5 z-50 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-[0_12px_40px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)] overflow-hidden">
                {/* 文件命名区 */}
                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                      <PenLine className="w-3 h-3 text-red-500" />
                      导出命名
                    </span>
                    {customExportName ? (
                      <button
                        type="button"
                        onClick={() => setCustomExportName('')}
                        className="text-[10px] font-medium text-zinc-400 hover:text-red-500 transition-colors flex items-center gap-0.5 cursor-pointer"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        恢复默认
                      </button>
                    ) : (
                      <span className="text-[10px] text-zinc-400">默认首图最大文本</span>
                    )}
                  </div>
                  <Input
                    value={customExportName}
                    onChange={(e) => setCustomExportName(e.target.value)}
                    placeholder={defaultExportName || 'redcanvas'}
                    className="font-medium"
                  />
                  <div className="flex items-center justify-between text-[10px] text-zinc-400">
                    <span className="truncate max-w-[190px]" title={`${effectiveExportName}.png`}>
                      预览：<span className="font-mono text-zinc-600 dark:text-zinc-300">{effectiveExportName}.png</span>
                    </span>
                    <span className="text-red-500 font-medium shrink-0">
                      {customExportName ? '已自定义' : '自动'}
                    </span>
                  </div>
                </div>

                <Separator />

                {/* 备份开关 */}
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-zinc-50/70 dark:bg-zinc-900/50">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ShieldCheck
                      className={`w-3.5 h-3.5 shrink-0 ${
                        autoExportConfig ? 'text-emerald-500' : 'text-zinc-400'
                      }`}
                    />
                    <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300 truncate">
                      导出图片时一并备份配置
                    </span>
                  </div>
                  <Switch
                    checked={autoExportConfig}
                    onCheckedChange={setAutoExportConfig}
                  />
                </div>

                <Separator />

                {/* 操作列表 */}
                <div className="p-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      handleExportConfig();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-left cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-zinc-500 dark:text-zinc-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        导出配置
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {hasImageAssets ? 'ZIP · 含图片资源' : 'JSON · 纯配置'}
                      </div>
                    </div>
                  </button>

                  {onExportPng && (
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportPng();
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-left cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4 text-red-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          导出当前页图片
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          高清 PNG{autoExportConfig ? ' · 一并备份配置' : ' · 2.5x'}
                        </div>
                      </div>
                    </button>
                  )}

                  {onExportAllPng && pageCount > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        onExportAllPng();
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors text-left cursor-pointer"
                    >
                      <Images className="w-4 h-4 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          导出全部页面（{pageCount} 页）
                        </div>
                        <div className="text-[10px] text-zinc-400">
                          逐页高清 PNG{autoExportConfig ? ' + 项目配置包' : ''} · 打包 ZIP
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* 导入按钮 */}
        <Button
          type="button"
          variant="outline"
          onClick={handleImportClick}
          disabled={busy}
          title="从 JSON 或 ZIP 文件恢复配置"
          className="flex-1 h-9 rounded-xl border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>导入</span>
        </Button>

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json,application/zip,.zip,application/x-zip-compressed"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-xl shadow-lg text-xs font-semibold border ${
            toast.kind === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/15 dark:border-emerald-400/30 dark:text-emerald-200'
              : 'bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/15 dark:border-rose-400/30 dark:text-rose-200'
          }`}
        >
          {toast.kind === 'ok' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.msg}</span>
        </div>
      )}
    </>
  );
};
