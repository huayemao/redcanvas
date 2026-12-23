// ============================================================================
//  Markdown 数学公式支持（MathJax v4，按需从 CDN 懒加载）
//  - GFM 已在下方 mdRenderer 构造时启用（gfm: true, breaks: true）
//  - 块级公式：$$ ... $$（独占段落）；行内公式：$ ... $
//  - MathJax v4 的 CSS + JS 仅在首次渲染含公式的文本框时注入 <head>，避免全局加载
//  - v4 原生支持 display 公式自动折行（displayOverflow:'linebreak'），长公式按
//    容器宽度在关系符/运算符处换行，这是选它而非 KaTeX 的决定性原因
// ============================================================================
import { Marked } from 'marked';

// CDN 多源回退：国内镜像优先（jsdelivr/unpkg 在大陆网络或带广告拦截插件的浏览器里常被墙/拦截，
// 单源失败会导致公式永远停留在占位态）
const MATHJAX_SOURCES = [
  'https://registry.npmmirror.com/mathjax/4.1.3/files/tex-chtml.js',
  'https://cdn.jsdelivr.net/npm/mathjax@4/tex-chtml.js',
  'https://unpkg.com/mathjax@4/tex-chtml.js',
];

/** 注入单个 CDN 源；resolve(true)=脚本执行且 startup 完成，resolve(false)=失败/超时 */
function injectMathJaxScript(src: string, timeoutMs = 12000): Promise<boolean> {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      s.remove();
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), timeoutMs);
    s.onload = () => {
      // 脚本加载完成 ≠ startup 完成；tex2chtml 需等 startup.promise
      const mj = (window as unknown as { MathJax?: { startup?: { promise?: Promise<void> } } }).MathJax;
      if (mj?.startup?.promise) mj.startup.promise.then(() => finish(true), () => finish(true));
      else finish(true);
    };
    s.onerror = () => finish(false);
    document.head.appendChild(s);
  });
}

let mathJaxLoadPromise: Promise<void> | null = null;
export function ensureMathJaxLoaded(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  // 只有 tex2chtmlPromise + getMetricsFor 都可用才算真正就绪：
  // window.MathJax 在脚本加载完成前只是我们挂的配置对象，
  // 若此处误判为已就绪会短路返回，导致排版流程拿不到库、公式永久停留在占位态
  const ready = (window as unknown as {
    MathJax?: { tex2chtmlPromise?: unknown; getMetricsFor?: unknown };
  }).MathJax;
  if (
    ready &&
    typeof ready.tex2chtmlPromise === 'function' &&
    typeof ready.getMetricsFor === 'function'
  ) {
    return Promise.resolve();
  }
  if (mathJaxLoadPromise) return mathJaxLoadPromise;
  mathJaxLoadPromise = (async () => {
    // MathJax 配置必须在脚本加载前挂到 window.MathJax：
    // - startup.typeset:false 关闭自动扫描页面排版，全部走 tex2chtml 手动转换
    // - output.displayOverflow:'linebreak' 开启超宽 display 公式自动折行
    // - options.enableMenu:false 关闭右键菜单，画布内不打扰交互
    if (!(window as unknown as { MathJax?: unknown }).MathJax) {
      (window as unknown as { MathJax?: unknown }).MathJax = {
        startup: { typeset: false },
        output: {
          displayOverflow: 'linebreak',
          linebreaks: { inline: true, width: '100%', lineleading: 0.2 },
        },
        options: { enableMenu: false },
      };
    }
    // 依次尝试各 CDN 源，一个成功即返回
    for (const src of MATHJAX_SOURCES) {
      if (await injectMathJaxScript(src)) return;
    }
    // 全部失败：清掉配置对象避免污染后续判断；渲染端检测不到库会回退为原文占位
    delete (window as unknown as { MathJax?: unknown }).MathJax;
  })();
  return mathJaxLoadPromise;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"]/g, (c) =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&quot;',
  );
}

// 用 MathJax 把 TeX 渲染成 HTML 占位结构。
// —— MathJax v4 废弃了 <script type="math/tex"> DOM 扫描，不再支持 script 占位。
// 新方案：把 TeX 原文 + display 标记以 data 属性形式挂到 .math-block / .math-inline
// 包装器上，DOM 挂载后 typesetMathInElement() 直接调用官方推荐的
// MathJax.tex2chtmlPromise() + getMetricsFor() API，按实测容器宽度渲染并折行。
// 仍保留 .math-pending 子节点作为视觉占位（暗淡斜体原文），渲染成功后由
// typesetMathInElement 移除；失败时保留原文给用户看，避免"凭空消失"。
function renderMath(tex: string, displayMode: boolean): string {
  // TeX 写入 data 属性：必须 HTML 转义（尤其双引号 " 会截断属性值）
  const texAttr = escapeHtml(tex);
  // .math-pending 内容：同样转义（放入 text 节点上下文，&<> 必须转义）
  const visible = escapeHtml(tex);
  const displayStr = displayMode ? 'true' : 'false';
  if (displayMode) {
    return (
      `<div class="math-block" data-mj-tex="${texAttr}" data-mj-display="${displayStr}">` +
      `<span class="math-pending">${visible}</span>` +
      `</div>`
    );
  }
  return (
    `<span class="math-inline" data-mj-tex="${texAttr}" data-mj-display="${displayStr}">` +
    `<span class="math-pending">${visible}</span>` +
    `</span>`
  );
}

/** 正在排版中的 root 容器 Promise 映射，让并发调用共享同一 Promise */
const _typesettingPromises = new WeakMap<HTMLElement, Promise<void>>();

// MathJax v4 全局对象的扩展类型（仅取本文件需要用到的字段，避免与真实 MathJax 类型冲突）
type MathJaxAPI = {
  tex2chtmlPromise: (tex: string, options?: { display?: boolean }) => Promise<HTMLElement>;
  getMetricsFor: (el: Element, display: boolean) => Record<string, unknown>;
  startup: {
    promise?: Promise<void>;
    document?: {
      clear: () => void;
      updateDocument: () => void;
    };
  };
};

/**
 * 对 root 内所有 .math-block / .math-inline[data-mj-tex] 占位执行真实渲染。
 * 共享 Promise 避免同一容器并发排版引发状态机冲突。
 */
export async function typesetMathInElement(root: HTMLElement): Promise<void> {
  if (typeof window === 'undefined') return;
  if (_typesettingPromises.has(root)) {
    return _typesettingPromises.get(root)!;
  }

  const promise = (async () => {
    const wrappers = root.querySelectorAll<HTMLElement>(
      '.math-block[data-mj-tex], .math-inline[data-mj-tex]',
    );
    if (wrappers.length === 0) return;

    type Job = {
      wrapper: HTMLElement;
      tex: string;
      display: boolean;
      pending: Element | null;
    };
    const jobs: Job[] = [];
    wrappers.forEach((w) => {
      const tex = w.dataset.mjTex;
      if (!tex) return;
      const display = w.dataset.mjDisplay === 'true';
      delete w.dataset.mjTex;
      delete w.dataset.mjDisplay;
      const pending = w.querySelector('.math-pending');
      jobs.push({ wrapper: w, tex, display, pending });
    });
    if (jobs.length === 0) return;

    try {
      await ensureMathJaxLoaded();
      const mj = (window as unknown as { MathJax?: MathJaxAPI }).MathJax;
      if (!mj || typeof mj.tex2chtmlPromise !== 'function') {
        jobs.forEach(({ wrapper, tex, display }) => {
          wrapper.dataset.mjTex = tex;
          wrapper.dataset.mjDisplay = display ? 'true' : 'false';
        });
        return;
      }

      for (const job of jobs) {
        try {
          const metrics =
            typeof mj.getMetricsFor === 'function'
              ? mj.getMetricsFor(job.wrapper, job.display)
              : {};
          const mjx = await mj.tex2chtmlPromise(job.tex, {
            ...metrics,
            display: job.display,
          });
          if (job.pending && job.pending.parentNode === job.wrapper) {
            job.wrapper.removeChild(job.pending);
          } else if (job.pending) {
            job.pending.remove();
          }
          job.wrapper.appendChild(mjx);
          mj.startup.document?.clear();
          mj.startup.document?.updateDocument();
        } catch (err) {
          job.wrapper.dataset.mjTex = job.tex;
          job.wrapper.dataset.mjDisplay = job.display ? 'true' : 'false';
          if (typeof console !== 'undefined' && 'debug' in console) {
            // eslint-disable-next-line no-console
            console.debug('[MathJax] 单条公式渲染失败：', job.tex, err);
          }
        }
      }
    } catch {
      jobs.forEach(({ wrapper, tex, display }) => {
        wrapper.dataset.mjTex = tex;
        wrapper.dataset.mjDisplay = display ? 'true' : 'false';
      });
    }
  })();

  _typesettingPromises.set(root, promise);
  try {
    await promise;
  } finally {
    _typesettingPromises.delete(root);
  }
}

/**
 * 等待 root 内的所有 MathJax 数学公式排版完毕（切页批量导出多页场景必备）
 * 轮询 + Await 确保没有一个公式处于 .math-pending 或未渲染状态，且排版后 DOM 布局稳定落地。
 */
export async function waitForMathInElement(root: HTMLElement, timeoutMs = 10000): Promise<void> {
  if (typeof window === 'undefined') return;

  const runTypeset = async () => {
    const pendingWrappers = root.querySelectorAll<HTMLElement>(
      '.math-block[data-mj-tex], .math-inline[data-mj-tex], .math-pending'
    );
    if (pendingWrappers.length === 0) return;

    const targets = new Set<HTMLElement>();
    pendingWrappers.forEach((w) => {
      const parent = w.closest<HTMLElement>('.prose-sm, .prose-base') || w.parentElement || w;
      targets.add(parent);
    });

    const tasks = Array.from(targets).map((t) => typesetMathInElement(t));
    await Promise.all(tasks);
  };

  const startTime = Date.now();
  while (Date.now() - startTime < timeoutMs) {
    await runTypeset();

    const remaining = root.querySelectorAll('.math-block[data-mj-tex], .math-inline[data-mj-tex], .math-pending');
    if (remaining.length === 0) {
      break;
    }
    await new Promise((r) => setTimeout(r, 60));
  }

  // 渲染完成后额外等待两帧，确保 DOM 布局与 MathJax 字体结构完全稳定落地
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
}

function pickContrastText(hex: string): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (full.length !== 6) return '#111827';
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.58 ? '#111827' : '#ffffff';
}

// 专用 Marked 实例：启用 GFM + 软换行，并注册数学公式 + 快捷高亮/着色扩展
export const mdRenderer = new Marked({ gfm: true, breaks: true });
mdRenderer.use({
  extensions: [
    {
      name: 'blockMath',
      level: 'block',
      // start：告诉 marked 块公式最早可能出现在哪里（辅助段落中断判断）
      start(src: string) {
        return src.indexOf('$$');
      },
      tokenizer(src: string) {
        const m = /^\s*\$\$([\s\S]+?)\$\$\s*(?:\n+|$)/.exec(src);
        if (!m) return undefined;
        return { type: 'blockMath', raw: m[0], text: m[1].trim() };
      },
      renderer(token) {
        return renderMath((token as unknown as { text: string }).text, true);
      },
    },
    {
      name: 'inlineMath',
      level: 'inline',
      start(src: string) {
        return src.indexOf('$');
      },
      tokenizer(src: string) {
        const m = /^\$([^\$\n]+?)\$(?!\d)/.exec(src);
        if (!m) return undefined;
        return { type: 'inlineMath', raw: m[0], text: m[1].trim() };
      },
      renderer(token) {
        return renderMath((token as unknown as { text: string }).text, false);
      },
    },
    // 行内荧光高亮：==文字== 或 ==文字=={#ffe066}
    {
      name: 'inlineHighlight',
      level: 'inline',
      start(src: string) {
        return src.indexOf('==');
      },
      tokenizer(src: string) {
        const m = /^==([^=\n]+?)==(?:\{(#[0-9a-fA-F]{3,6})\})?/.exec(src);
        if (!m) return undefined;
        return {
          type: 'inlineHighlight',
          raw: m[0],
          text: m[1],
          color: m[2] || '',
          tokens: this.lexer.inlineTokens(m[1]),
        };
      },
      renderer(token) {
        const t = token as unknown as { color: string; tokens: unknown[] };
        const inner = this.parser.parseInline(t.tokens as Parameters<typeof this.parser.parseInline>[0]);
        if (t.color) {
          const textColor = pickContrastText(t.color);
          return `<mark class="rc-hl rc-hl-custom" style="background-color:${escapeHtml(t.color)};color:${textColor};">${inner}</mark>`;
        }
        return `<mark class="rc-hl">${inner}</mark>`;
      },
    },
    // 行内强调色文字：::文字::（跟随当前图文主题强调色）
    {
      name: 'inlineAccent',
      level: 'inline',
      start(src: string) {
        return src.indexOf('::');
      },
      tokenizer(src: string) {
        const m = /^::([^:\n]+?)::/.exec(src);
        if (!m) return undefined;
        return {
          type: 'inlineAccent',
          raw: m[0],
          tokens: this.lexer.inlineTokens(m[1]),
        };
      },
      renderer(token) {
        const t = token as unknown as { tokens: unknown[] };
        const inner = this.parser.parseInline(t.tokens as Parameters<typeof this.parser.parseInline>[0]);
        return `<span class="rc-accent">${inner}</span>`;
      },
    },
    // 行内自定义文字颜色：[文字]{#ff2442}（不冲突普通 Markdown 链接 [文字](url)）
    {
      name: 'inlineColor',
      level: 'inline',
      start(src: string) {
        return src.indexOf('[');
      },
      tokenizer(src: string) {
        const m = /^\[([^\]\n]+?)\]\{(#[0-9a-fA-F]{3,6})\}/.exec(src);
        if (!m) return undefined;
        return {
          type: 'inlineColor',
          raw: m[0],
          color: m[2],
          tokens: this.lexer.inlineTokens(m[1]),
        };
      },
      renderer(token) {
        const t = token as unknown as { color: string; tokens: unknown[] };
        const inner = this.parser.parseInline(t.tokens as Parameters<typeof this.parser.parseInline>[0]);
        return `<span class="rc-color" style="color:${escapeHtml(t.color)};">${inner}</span>`;
      },
    },
  ],
});

/**
 * 保证块级公式 $$...$$ 前后有空行（独立成段）。
 * marked 的段落会一路吞文本直到空行，若 $$ 紧跟在普通文字行后（中间无空行），
 * 块级公式的自定义 tokenizer 根本没机会执行，导致整个公式被当纯文本逐行渲染。
 */
export function ensureMathBlockParagraph(src: string): string {
  const lines = src.split('\n');
  const out: string[] = [];
  let inMath = false; // 当前是否处于 $$ 块内部
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();
    if (!inMath && t.startsWith('$$')) {
      // 块开始：上一行非空则补空行隔断前面的文字
      if (out.length > 0 && out[out.length - 1].trim() !== '') out.push('');
      out.push(line);
      // 同一行成对闭合（$$...$$）：下一行非空则补空行
      const closedSameLine = t.length > 2 && t.endsWith('$$');
      if (closedSameLine) inMath = false;
      else inMath = true;
      if (!inMath && i + 1 < lines.length && lines[i + 1].trim() !== '') out.push('');
      continue;
    }
    if (inMath && t.endsWith('$$')) {
      // 块结束：下一行非空则补空行，防止公式块吞掉后续文字
      out.push(line);
      inMath = false;
      if (i + 1 < lines.length && lines[i + 1].trim() !== '') out.push('');
      continue;
    }
    out.push(line);
  }
  return out.join('\n');
}
