'use client';

import React from 'react';
import { useStudioStore } from '../../store/useStudioStore';
import { SidebarHeader } from './SidebarHeader';
import { TemplateGallery } from './TemplateGallery';
import { CanvasControlTab } from './CanvasControlTab';
import { ElementsControlTab } from './ElementsControlTab';
import { ConfigToolbar } from './ConfigToolbar';
import { AnimatePresence, motion } from 'framer-motion';

interface StudioEditorProps {
  onExportPng?: () => void;
  isExporting?: boolean;
  onExportAllPng?: () => void;
}

export const StudioEditor: React.FC<StudioEditorProps> = ({
  onExportPng,
  isExporting,
  onExportAllPng,
}) => {
  const { activeTab } = useStudioStore();

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#141417] rounded-2xl border border-zinc-200 dark:border-white/[0.08] shadow-sm overflow-hidden transition-colors">
      {/* 存档 / 读档工具栏 */}
      <div className="px-4 pt-4">
        <ConfigToolbar
          onExportPng={onExportPng}
          isPngExporting={isExporting}
          onExportAllPng={onExportAllPng}
        />
      </div>

      {/* Tab Navigation Header */}
      <div className="px-4 pt-2 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
        <SidebarHeader />
      </div>

      {/* Tab Content Area */}
      <div className="flex-1 overflow-y-auto p-5 scroll-smooth min-h-[440px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'templates' && <TemplateGallery />}
            {activeTab === 'canvas' && <CanvasControlTab />}
            {activeTab === 'elements' && <ElementsControlTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
