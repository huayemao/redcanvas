'use client';

import React from 'react';
import { StudioTab, useStudioStore } from '../../store/useStudioStore';
import { Component, Palette, Layers } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * 基于 shadcn/ui Tabs 定制的编辑器主导航（已移除废弃的「文案」Tab）
 */
export const SidebarHeader: React.FC = () => {
  const { activeTab, setActiveTab } = useStudioStore();

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => setActiveTab(v as StudioTab)}
      className="w-full"
    >
      <TabsList>
        <TabsTrigger value="templates">
          <Component className="w-3.5 h-3.5 shrink-0" />
          <span>控件</span>
        </TabsTrigger>
        <TabsTrigger value="canvas">
          <Palette className="w-3.5 h-3.5 shrink-0" />
          <span>配色</span>
        </TabsTrigger>
        <TabsTrigger value="elements">
          <Layers className="w-3.5 h-3.5 shrink-0" />
          <span>元素</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
};
