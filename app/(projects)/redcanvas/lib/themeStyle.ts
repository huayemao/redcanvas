export type ThemeStyleId = 'default' | 'flat';

export interface ThemeStyleMeta {
  id: ThemeStyleId;
  name: string;
  enName: string;
  description: string;
}

export const THEME_STYLES: ThemeStyleMeta[] = [
  {
    id: 'default',
    name: '精致柔和',
    enName: 'SOFT',
    description: '细腻投影、柔和毛玻璃与微透描边，层次立体',
  },
  {
    id: 'flat',
    name: '扁平插画',
    enName: 'FLAT',
    description: '零投影、清晰实线描边与纯色色块，简约鲜明',
  },
];

/**
 * 扁平插画风下统一的线条描边色：
 * 浅底画布使用沉稳墨黑线条，深底画布使用温润米白线条。
 */
export function resolveFlatInkColor(isDarkBg: boolean): string {
  return isDarkBg ? '#f5f1e8' : '#18181b';
}

/**
 * 判断颜色字符串是否为默认/半透明占位描边色，
 * 以便扁平风格在用户未主动自定义描边色时自动切换为清晰的实线描边。
 */
export function isSubtleBorderColor(color?: string): boolean {
  if (!color) return true;
  const s = color.trim().toLowerCase();
  if (s === 'transparent' || s === 'none') return true;
  if (s.startsWith('rgba(')) {
    const parts = s.slice(5, -1).split(',').map((p) => Number(p.trim()));
    if (parts.length === 4 && Number.isFinite(parts[3]) && parts[3] <= 0.45) {
      return true;
    }
  }
  return false;
}

/** 扁平风下返回 'none'，默认风返回原阴影值 */
export function themeShadow(
  themeStyle: ThemeStyleId | undefined,
  defaultShadow: string
): string {
  return themeStyle === 'flat' ? 'none' : defaultShadow;
}
