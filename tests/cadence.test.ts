import { describe, expect, it } from 'vitest';
import catalogJson from '../src/data/models.json';
import {
  addDaysIso,
  computeCatalogMetrics,
  computeMedianRounded,
  daysBetweenIso,
  getTodayUtcIso,
  ModelCatalog,
  parseUtcDayNumber,
} from '../src/lib/cadence';
import {
  localizeCurrentHighlights,
  localizeDate,
  localizeLineName,
  localizeMonthYear,
  localizeStatus,
  localizeTierLabel,
  normalizeLocaleParam,
} from '../src/lib/i18n';
import { resolveModelLinks } from '../src/lib/links';
import {
  filterAndSortLines,
  FilterState,
  renderCardsView,
  renderMatrixView,
  renderTimelineView,
} from '../src/ui/render';
import { validateCatalog } from '../scripts/validate-data.mjs';

describe('UTC calendar date math', () => {
  it('computes exact integer days across DST transitions and leap years', () => {
    expect(daysBetweenIso('2024-02-28', '2024-03-01')).toBe(2); // 2024 leap year
    expect(daysBetweenIso('2025-02-28', '2025-03-01')).toBe(1);
    expect(daysBetweenIso('2026-03-07', '2026-03-09')).toBe(2); // US DST spring forward
    expect(daysBetweenIso('2026-10-31', '2026-11-02')).toBe(2); // US DST fall back
    expect(addDaysIso('2026-09-22', 50)).toBe('2026-11-11');
  });

  it('rejects impossible calendar dates', () => {
    expect(() => parseUtcDayNumber('2026-02-29')).toThrow();
    expect(() => parseUtcDayNumber('2026-13-01')).toThrow();
    expect(() => parseUtcDayNumber('2026/11/11')).toThrow();
  });
});

describe('Cadence engine & outlier resistance', () => {
  it('uses rolling 5-cycle median so single early gaps or 7-day point patches do not distort typical cadence', () => {
    // Example: Claude Opus intervals [444, 75, 111, 73, 70, 42, 57, 60]
    const intervals = [444, 75, 111, 73, 70, 42, 57, 60];
    const recentFive = intervals.slice(-5); // [73, 70, 42, 57, 60]
    expect(computeMedianRounded(recentFive)).toBe(60);

    // Example: GPT Sol recent 5 with a 7-day point release [84, 49, 77, 75, 7] -> median 75
    expect(computeMedianRounded([84, 49, 77, 75, 7])).toBe(75);
  });

  it('prevents consolidated lines from inflating active overdue alerts', () => {
    const { lines, summary } = computeCatalogMetrics(
      catalogJson as ModelCatalog,
      '2026-11-11'
    );

    const llama = lines.find((l) => l.id === 'meta-llama')!;
    expect(llama.daysSinceRelease).toBe(585);
    expect(llama.status).toBe('consolidated');

    const overdueActive = lines.filter((l) => l.status === 'overdue');
    expect(overdueActive.every((l) => l.lifecycle === 'active')).toBe(true);
    expect(summary.overdueCount).toBe(overdueActive.length);
  });

  it('supports deterministic time-travel via asOf date', () => {
    const octSnapshot = computeCatalogMetrics(
      catalogJson as ModelCatalog,
      '2026-10-15'
    );
    const geminiPro = octSnapshot.lines.find((l) => l.id === 'google-gemini-pro')!;
    // On Oct 15, 2026, Gemini 4 Argon (2026-10-13) was current (2 days old), before Carbon (2026-11-10)
    expect(geminiPro.currentRelease.version).toBe('Gemini 4 Argon');
    expect(geminiPro.daysSinceRelease).toBe(2);
    expect(geminiPro.status).toBe('just-released');
  });

  it('never hides verified live releases across UTC / APAC / Americas timezone midnight boundaries', () => {
    // 2026-11-16T03:36:29Z is Nov 15 19:36 PST, Nov 16 03:36 UTC, and Nov 16 11:36 CST (Hangzhou)
    expect(getTodayUtcIso(new Date('2026-11-16T03:36:29Z'))).toBe('2026-11-16');

    const futureApacCatalog: ModelCatalog = {
      ...(catalogJson as ModelCatalog),
      lines: (catalogJson as ModelCatalog).lines.map((line) =>
        line.id === 'qwen-max'
          ? {
              ...line,
              releases: [
                ...line.releases,
                {
                  version: 'Qwen-Test-APAC-Midnight',
                  releasedAt: '2099-01-02',
                  highlights: 'Simulated UTC+8 midnight launch ahead of Americas local date.',
                  sourceUrl: 'https://qwen.ai',
                },
              ],
            }
          : line
      ),
    };

    // Live mode (no explicit asOf override) must never filter out shipped catalog entries
    const liveSnapshot = computeCatalogMetrics(futureApacCatalog);
    const qwenMaxLive = liveSnapshot.lines.find((l) => l.id === 'qwen-max')!;
    expect(qwenMaxLive.currentRelease.version).toBe('Qwen-Test-APAC-Midnight');
    expect(qwenMaxLive.daysSinceRelease).toBe(0);
    expect(qwenMaxLive.status).toBe('just-released');
  });
});

describe('Catalog data quality & filter behavior', () => {
  it('passes all strict catalog invariants', () => {
    const validation = validateCatalog(catalogJson);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it('filters and sorts tracks accurately', () => {
    const { lines } = computeCatalogMetrics(
      catalogJson as ModelCatalog,
      '2026-11-11'
    );

    const baseFilter: FilterState = {
      query: '',
      companyId: 'anthropic',
      category: 'all',
      access: 'all',
      statusFilter: 'all',
      sort: 'newest',
      view: 'cards',
      hideConsolidated: false,
    };

    const anthropicNewest = filterAndSortLines(lines, baseFilter);
    expect(anthropicNewest.map((l) => l.id)).toEqual([
      'anthropic-fable', // 2d
      'anthropic-haiku', // 35d
      'anthropic-sonnet', // 44d
      'anthropic-opus', // 50d
    ]);

    const { summary } = computeCatalogMetrics(
      catalogJson as ModelCatalog,
      '2026-11-11'
    );
    const countFor = (statusFilter: FilterState['statusFilter']) =>
      filterAndSortLines(lines, {
        ...baseFilter,
        companyId: 'all',
        statusFilter,
      }).length;

    expect(countFor('just-released')).toBe(summary.justReleasedCount);
    expect(countFor('safe')).toBe(
      summary.justReleasedCount + summary.freshCount + summary.midCycleCount
    );
    expect(countFor('fresh-mid')).toBe(summary.freshCount + summary.midCycleCount);
    expect(countFor('watch')).toBe(summary.dueSoonCount + summary.overdueCount);
    expect(countFor('consolidated')).toBe(summary.consolidatedCount);
  });

  it('uses refresh-timing labels (never hardware-buying labels) and resolves valid AA & Arena URLs for every release', () => {
    const { lines } = computeCatalogMetrics(
      catalogJson as ModelCatalog,
      '2026-11-12'
    );

    const known404ProviderUrls = new Set([
      'https://artificialanalysis.ai/providers/alibaba',
      'https://artificialanalysis.ai/providers/microsoft',
      'https://artificialanalysis.ai/providers/nvidia',
      'https://artificialanalysis.ai/providers/moonshot',
    ]);

    for (const line of lines) {
      expect(line.statusLabel).not.toMatch(/caution|overdue|buy/i);
      expect(line.refreshExpectation.length).toBeGreaterThan(3);

      for (const rel of line.releasesChronological) {
        const links = resolveModelLinks(line, rel);
        expect(links.officialUrl.startsWith('https://')).toBe(true);
        expect(links.artificialAnalysisUrl.startsWith('https://artificialanalysis.ai/')).toBe(true);
        expect(known404ProviderUrls.has(links.artificialAnalysisUrl)).toBe(false);
        expect(links.arenaUrl.startsWith('https://arena.ai/')).toBe(true);
      }
    }

    const currentLines = computeCatalogMetrics(
      catalogJson as ModelCatalog,
      '2026-12-03'
    ).lines;
    for (const lineId of ['google-gemini-transcribe', 'microsoft-transcribe']) {
      const transcribe = currentLines.find((line) => line.id === lineId)!;
      expect(resolveModelLinks(transcribe, transcribe.currentRelease).artificialAnalysisUrl).toBe(
        'https://artificialanalysis.ai/speech-to-text'
      );
    }

    for (const [lineId, artificialAnalysisUrl, arenaUrl] of [
      [
        'meta-muse-image',
        'https://artificialanalysis.ai/image/models',
        'https://arena.ai/leaderboard/text-to-image',
      ],
      [
        'meta-muse-video',
        'https://artificialanalysis.ai/video/models',
        'https://arena.ai/leaderboard/text-to-video',
      ],
    ]) {
      const line = currentLines.find((candidate) => candidate.id === lineId)!;
      expect(resolveModelLinks(line, line.currentRelease)).toMatchObject({
        artificialAnalysisUrl,
        arenaUrl,
      });
    }
  });

  it('provides complete Chinese (zh) and Japanese (ja) localization and supports CJK search queries', () => {
    const { lines, companies, summary } = computeCatalogMetrics(catalogJson as ModelCatalog);

    expect(normalizeLocaleParam('ja')).toBe('ja');
    expect(normalizeLocaleParam('jp')).toBe('ja');
    expect(normalizeLocaleParam('JA-JP')).toBe('ja');
    expect(normalizeLocaleParam('zh-Hant')).toBe('zh');
    expect(normalizeLocaleParam('en-US')).toBe('en');
    expect(normalizeLocaleParam('de')).toBeNull();

    expect(localizeDate('2026-12-09', 'ja')).toBe('2026年12月9日');
    expect(localizeMonthYear('2026-12-09', 'ja')).toBe('2026.12');

    for (const line of lines) {
      const zhName = localizeLineName(line, 'zh');
      const zhTier = localizeTierLabel(line.tierLabel, 'zh');
      const zhDesc = localizeCurrentHighlights(line, 'zh');
      const zhStatus = localizeStatus(
        line.status,
        line.lifecycle,
        line.daysSinceRelease,
        line.typicalCycleDays,
        'zh'
      );

      expect(zhName.length).toBeGreaterThan(2);
      expect(zhName).not.toBe(line.name);
      expect(/[\u4e00-\u9fff]/.test(zhTier)).toBe(true);
      expect(/[\u4e00-\u9fff]/.test(zhDesc)).toBe(true);
      expect(/[\u4e00-\u9fff]/.test(zhStatus.label)).toBe(true);
      expect(/[\u4e00-\u9fff]/.test(zhStatus.expectation)).toBe(true);

      const jaName = localizeLineName(line, 'ja');
      const jaTier = localizeTierLabel(line.tierLabel, 'ja');
      const jaDesc = localizeCurrentHighlights(line, 'ja');
      const jaStatus = localizeStatus(
        line.status,
        line.lifecycle,
        line.daysSinceRelease,
        line.typicalCycleDays,
        'ja'
      );

      expect(jaName.length).toBeGreaterThan(2);
      expect(jaName).not.toBe(line.name);
      expect(/[\u3040-\u30ff\u4e00-\u9fff]/.test(jaName)).toBe(true);
      expect(/[\u3040-\u30ff\u4e00-\u9fff]/.test(jaTier)).toBe(true);
      expect(/[\u3040-\u30ff]/.test(jaDesc)).toBe(true);
      expect(/[\u3040-\u30ff\u4e00-\u9fff]/.test(jaStatus.label)).toBe(true);
      expect(/[\u3040-\u30ff\u4e00-\u9fff]/.test(jaStatus.expectation)).toBe(true);
    }

    const baseFilter: FilterState = {
      query: '',
      companyId: 'all',
      category: 'all',
      access: 'all',
      statusFilter: 'all',
      sort: 'company',
      view: 'cards',
      hideConsolidated: false,
    };

    const zhOpenMatches = filterAndSortLines(lines, { ...baseFilter, query: '開源' });
    expect(zhOpenMatches.length).toBeGreaterThan(10);

    const jaOpenMatches = filterAndSortLines(lines, { ...baseFilter, query: 'オープン' });
    expect(jaOpenMatches.length).toBeGreaterThan(10);

    const jaSpeechMatches = filterAndSortLines(lines, { ...baseFilter, query: '音声認識' });
    expect(jaSpeechMatches.length).toBeGreaterThanOrEqual(2);

    const matrixHtml = renderMatrixView(lines, 'ja');
    const cardsHtml = renderCardsView(lines, companies, baseFilter, new Set(), 'ja');
    const timelineHtml = renderTimelineView(lines, summary.asOfDate, 'ja');
    expect(matrixHtml).toContain('現行モデル・ベンチマーク');
    expect(cardsHtml).toContain('標準周期');
    expect(timelineHtml).toContain('公式発表');
  });
});
