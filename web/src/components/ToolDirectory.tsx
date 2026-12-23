import { useEffect, useMemo, useState } from 'react';
import {
  Combine,
  EyeOff,
  FileImage,
  FileInput,
  FileOutput,
  Image,
  Layers,
  Minimize2,
  PenLine,
  PenTool,
  ScanText,
  Scissors,
  Search,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import {
  TOOL_CATEGORIES,
  TOOLS,
  getCoreTools,
  getToolHref,
  type Lang,
  type ToolCategoryId,
  type ToolEntry,
} from '../data/tools';

interface Props {
  lang: Lang;
}

const COPY = {
  en: {
    mobileSearchTrigger: 'Search 75 tools...',
    coreHeading: 'Most used tools',
    coreSubheading: 'Direct entry into the eight everyday PDF tasks.',
    directoryHeading: 'Complete directory',
    allCategories: 'All',
    toolsCount: (n: number) => `${n} tools`,
    noResultsTitle: 'No matching tools found',
    noResultsBody: 'Try a shorter keyword such as merge, jpg, password, compress, or ocr.',
    resetFilters: 'Show all 75 tools',
  },
  tr: {
    mobileSearchTrigger: '75 araç içinde ara...',
    coreHeading: 'En sık kullanılan araçlar',
    coreSubheading: 'Günlük PDF işleri için sekiz temel araca doğrudan erişin.',
    directoryHeading: 'Tüm araç dizini',
    allCategories: 'Tümü',
    toolsCount: (n: number) => `${n} araç`,
    noResultsTitle: 'Eşleşen araç bulunamadı',
    noResultsBody: 'Birleştir, jpg, şifre, sıkıştır veya ocr gibi daha kısa bir kelime deneyin.',
    resetFilters: '75 aracın tamamını göster',
  },
} as const;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seal focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

const CATEGORY_ICONS: Record<ToolCategoryId, LucideIcon> = {
  'organize-pages': Layers,
  'convert-from-pdf': FileOutput,
  'convert-to-pdf': FileInput,
  'compress-optimize': Minimize2,
  'edit-annotate': PenLine,
  'security-inspect': ShieldCheck,
};

const TOOL_ICONS: Record<string, LucideIcon> = {
  'merge-pdf': Combine,
  'split-pdf': Scissors,
  'pdf-to-png': Image,
  'pdf-to-jpg': FileImage,
  'ocr-pdf': ScanText,
  'jpg-to-pdf': FileInput,
  'png-to-pdf': FileInput,
  'compress-pdf': Minimize2,
  'sign-pdf': PenTool,
  'protect-pdf': ShieldCheck,
  'redact-pdf': EyeOff,
  'auto-redact': EyeOff,
};

function getToolIcon(tool: ToolEntry): LucideIcon {
  return TOOL_ICONS[tool.slug] ?? CATEGORY_ICONS[tool.category];
}

export function ToolDirectory({ lang }: Props) {
  const c = COPY[lang];

  const [activeCategory, setActiveCategory] = useState<'all' | ToolCategoryId>('all');

  useEffect(() => {
    const cat = new URLSearchParams(window.location.search).get('cat');
    if (cat && TOOL_CATEGORIES.some((item) => item.id === cat)) {
      setActiveCategory(cat as ToolCategoryId);
    }
  }, []);

  const coreTools = useMemo(() => getCoreTools(), []);

  const categoryCounts = useMemo(() => {
    const counts = new Map<ToolCategoryId, number>();
    for (const tool of TOOLS) {
      counts.set(tool.category, (counts.get(tool.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredTools = useMemo(() => {
    return TOOLS.filter((tool) => activeCategory === 'all' || tool.category === activeCategory);
  }, [activeCategory]);

  const groupedCategories = useMemo(() => {
    const categoriesToShow =
      activeCategory === 'all'
        ? TOOL_CATEGORIES
        : TOOL_CATEGORIES.filter((cat) => cat.id === activeCategory);

    return categoriesToShow
      .map((cat) => ({
        category: cat,
        tools: filteredTools.filter((t) => t.category === cat.id),
      }))
      .filter((group) => group.tools.length > 0);
  }, [activeCategory, filteredTools]);

  return (
    <div className="space-y-6 sm:space-y-12">
      {/* Mobile-only quick search trigger */}
      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent('gspdf:open-palette', { cancelable: true }))}
        className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-hairline bg-surface px-3.5 text-sm text-ink-muted hover:border-seal transition-colors cursor-pointer md:hidden ${FOCUS_RING}`}
      >
        <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.75} />
        <span>{c.mobileSearchTrigger}</span>
      </button>

      {/* Core 8 Tools Showcase (hidden while a category filter is active) */}
      {activeCategory === 'all' && (
        <section aria-labelledby="core-tools-heading">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2
              id="core-tools-heading"
              className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
            >
              {c.coreHeading}
            </h2>
            <p className="hidden text-sm text-ink-muted sm:block">{c.coreSubheading}</p>
          </div>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
            {coreTools.map((tool) => {
              const Icon = getToolIcon(tool);
              return (
                <li key={tool.slug} className="min-w-0">
                  <a
                    href={getToolHref(tool.slug, lang)}
                    className={`group flex min-h-[76px] sm:h-[96px] flex-col justify-start rounded-xl sm:rounded-md border border-hairline bg-surface p-3.5 active:bg-buff/30 hover:border-seal hover:bg-buff/20 transition-colors ${FOCUS_RING}`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5 sm:items-start sm:justify-between sm:gap-2">
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-buff/50 text-seal sm:hidden"
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[15px] sm:text-sm font-semibold leading-5 text-ink group-hover:text-seal transition-colors">
                        {tool[lang].name}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-[18px] text-ink-muted">
                      {tool[lang].summary}
                    </p>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 6-Category Full-Width 3-Column Directory */}
      <section aria-labelledby="directory-heading" className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-hairline pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="directory-heading"
              className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink"
            >
              {c.directoryHeading}
            </h2>
            <span className="text-xs font-medium text-ink-muted tabular-nums">
              {c.toolsCount(filteredTools.length)}
            </span>
          </div>

          {/* Single-row category tabs at >= 1024px; clean horizontal scroll on smaller viewports */}
          <div
            role="tablist"
            aria-label={c.directoryHeading}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1 lg:mx-0 lg:px-0 lg:overflow-visible lg:pb-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-medium sm:min-h-0 sm:rounded-sm sm:px-3 sm:py-1.5 sm:text-xs transition-colors cursor-pointer ${FOCUS_RING} ${
                activeCategory === 'all'
                  ? 'border-seal bg-seal text-on-seal'
                  : 'border-hairline bg-surface text-ink-muted hover:border-seal hover:text-ink'
              }`}
            >
              {c.allCategories}{' '}
              <span className="tabular-nums opacity-80">({TOOLS.length})</span>
            </button>
            {TOOL_CATEGORIES.map((cat) => {
              const count = categoryCounts.get(cat.id) ?? 0;
              const isSelected = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-medium sm:min-h-0 sm:rounded-sm sm:px-3 sm:py-1.5 sm:text-xs transition-colors cursor-pointer ${FOCUS_RING} ${
                    isSelected
                      ? 'border-seal bg-seal text-on-seal'
                      : 'border-hairline bg-surface text-ink-muted hover:border-seal hover:text-ink'
                  }`}
                >
                  {cat[lang].shortName}{' '}
                  <span className="tabular-nums opacity-80">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {groupedCategories.length === 0 ? (
          <div className="rounded-md border border-hairline bg-surface p-8 text-center">
            <p className="text-base font-semibold text-ink">{c.noResultsTitle}</p>
            <p className="mt-1 text-sm text-ink-muted">{c.noResultsBody}</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
              }}
              className={`mt-4 inline-flex items-center rounded-sm border border-seal bg-seal px-4 py-2 text-xs font-medium text-on-seal hover:bg-seal-hover transition-colors cursor-pointer ${FOCUS_RING}`}
            >
              {c.resetFilters}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {groupedCategories.map(({ category, tools }) => (
              <div key={category.id} className="space-y-4 py-5 first:pt-2 sm:py-8">
                {/* Full-width compact category header row */}
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-ink">
                      {category[lang].name}
                    </h3>
                    <span className="rounded-xs bg-buff/70 px-2 py-0.5 text-xs font-medium text-ink-muted tabular-nums">
                      {c.toolsCount(tools.length)}
                    </span>
                  </div>
                  <p className="text-sm text-ink-muted">{category[lang].description}</p>
                </div>

                {/* Full-width balanced 3-column grid */}
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
                  {tools.map((tool) => {
                    const Icon = getToolIcon(tool);
                    return (
                      <li key={tool.slug} className="min-w-0">
                        <a
                          href={getToolHref(tool.slug, lang)}
                          className={`group flex min-h-[76px] sm:h-[96px] flex-col justify-start rounded-xl sm:rounded-md border border-hairline bg-surface p-3.5 active:bg-buff/30 hover:border-seal hover:bg-buff/20 transition-colors ${FOCUS_RING}`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5 sm:items-start sm:justify-between sm:gap-2">
                            <span
                              aria-hidden="true"
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-buff/50 text-seal sm:hidden"
                            >
                              <Icon className="h-4 w-4" strokeWidth={1.75} />
                            </span>
                            <span className="min-w-0 flex-1 truncate text-[15px] sm:text-sm font-semibold leading-5 text-ink group-hover:text-seal transition-colors">
                              {tool[lang].name}
                            </span>
                          </div>
                          <span className="mt-1.5 line-clamp-2 text-xs leading-[18px] text-ink-muted">
                            {tool[lang].summary}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
