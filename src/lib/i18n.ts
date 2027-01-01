import { CadenceStatus, ComputedModelLine, LineLifecycle } from './cadence';

export type Locale = 'en' | 'zh' | 'ja';

const LOCALE_STORAGE_KEY = 'modelwatch-locale';

export function normalizeLocaleParam(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (lower === 'zh' || lower.startsWith('zh-')) return 'zh';
  if (lower === 'ja' || lower === 'jp' || lower.startsWith('ja-')) return 'ja';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return null;
}

export function detectInitialLocale(): Locale {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = normalizeLocaleParam(params.get('lang'));
    if (fromUrl) return fromUrl;

    const fromStorage = normalizeLocaleParam(localStorage.getItem(LOCALE_STORAGE_KEY));
    if (fromStorage) return fromStorage;
  } catch {
    // ignore
  }
  return 'en';
}

export function persistLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore
  }
  document.documentElement.lang =
    locale === 'zh' ? 'zh-Hant' : locale === 'ja' ? 'ja' : 'en';
}

export const UI_STRINGS = {
  en: {
    sitePath: '~/modelwatch',
    siteTitle: 'AI Model Release Cadence',
    siteSubtitle: 'Days since last release & historical refresh cycles across major AI labs',
    viewCards: 'Cards',
    viewTable: 'Table',
    viewTimeline: 'Timeline',
    allLabs: 'All',
    searchPlaceholder: 'Filter models or labs…',
    sortByCompany: 'Group by Lab',
    sortByRefreshDue: 'Refresh Expected Soonest',
    sortByNewest: 'Newest Releases',
    sortByOldest: 'Longest Since Release',
    sortByFastest: 'Fastest Cycle',
    telemetryTracks: 'tracks',
    telemetryLabs: 'labs',
    telemetryJustReleased: 'released ≤14d',
    telemetryRefreshWatch: 'in / past refresh window',
    telemetryClearFilter: 'Clear filter',
    telemetryVerified: 'Verified',
    daysUnitSingular: 'day',
    daysUnitPlural: 'days',
    daysSinceRelease: 'Current age',
    typicalCycle: 'Typical cycle',
    meanNote: (d: number) => `Mean: ${d}d`,
    typicalPinTitle: (d: number) => `Typical cycle: ${d}d`,
    priorReleases: 'Prior releases',
    daysActiveSub: 'Days active',
    firstReleaseNote: 'First release in track — no prior cycle yet',
    openWeightsTag: 'Open Weights',
    linkReleasePost: 'Release Post',
    linkShortPost: 'Post',
    showFewer: 'Collapse earlier',
    expandMore: (n: number) => `+ ${n} earlier ${n === 1 ? 'release' : 'releases'}`,
    tracksCount: (n: number) => `${n} ${n === 1 ? 'track' : 'tracks'}`,
    tableColLab: 'Lab',
    tableColTrack: 'Model Line',
    tableColModel: 'Current Model & Benchmarks',
    tableColDays: 'Age',
    tableColTypical: 'Typical',
    tableColComparison: 'Age vs. Typical',
    tableColCadence: 'Refresh Stage',
    timelineCurrentChip: 'Current',
    timelineToday: 'Today',
    timelineDaysAgo: (d: number) => `${d}d ago`,
    emptyTitle: 'No matching AI model tracks',
    emptyBody: 'Clear your search filter or select All labs to view every lineage.',
    emptyReset: 'Show All Models',
    footerMethodology: (asOf: string, releases: number, companies: number) =>
      `As of ${asOf} · Typical cycle = rolling median of up to 5 recent intervals per line (${releases} verified releases across ${companies} labs).`,
    footerSourceLabel: 'GitHub',
  },
  zh: {
    sitePath: '~/modelwatch',
    siteTitle: 'AI 模型發佈與更新週期',
    siteSubtitle: '追蹤各大 AI 實驗室模型距今發佈天數與歷史更新節奏',
    viewCards: '卡片',
    viewTable: '總覽表',
    viewTimeline: '時間軸',
    allLabs: '全部',
    searchPlaceholder: '搜尋模型或實驗室…',
    sortByCompany: '依實驗室分組',
    sortByRefreshDue: '最接近更新優先',
    sortByNewest: '最新發佈優先',
    sortByOldest: '最久未更新優先',
    sortByFastest: '更新最頻繁優先',
    telemetryTracks: '條模型線',
    telemetryLabs: '間實驗室',
    telemetryJustReleased: '近 14 天新發佈',
    telemetryRefreshWatch: '進入或超過更新週期',
    telemetryClearFilter: '清除篩選',
    telemetryVerified: '資料核對',
    daysUnitSingular: '天',
    daysUnitPlural: '天',
    daysSinceRelease: '距今發佈',
    typicalCycle: '慣例週期',
    meanNote: (d: number) => `平均 ${d} 天`,
    typicalPinTitle: (d: number) => `慣例週期：${d} 天`,
    priorReleases: '歷代版本',
    daysActiveSub: '在位天數',
    firstReleaseNote: '此產品線首發版本，尚無歷史週期',
    openWeightsTag: '開源權重',
    linkReleasePost: '官方公告',
    linkShortPost: '公告',
    showFewer: '收合早期版本',
    expandMore: (n: number) => `+ 展開另 ${n} 個早期版本`,
    tracksCount: (n: number) => `${n} 條產品線`,
    tableColLab: '實驗室',
    tableColTrack: '模型產品線',
    tableColModel: '目前版本與評測',
    tableColDays: '發佈天數',
    tableColTypical: '慣例週期',
    tableColComparison: '目前 vs. 慣例',
    tableColCadence: '更新節奏',
    timelineCurrentChip: '目前版本',
    timelineToday: '今日',
    timelineDaysAgo: (d: number) => `${d} 天前`,
    emptyTitle: '找不到符合條件的模型產品線',
    emptyBody: '請清除關鍵字或切換回「全部」實驗室。',
    emptyReset: '顯示全部模型',
    footerMethodology: (asOf: string, releases: number, companies: number) =>
      `統計基準：${asOf} · 慣例週期採各產品線近 5 次版本間隔之中位數，避免單次極端間隔扭曲預期（涵蓋 ${companies} 間實驗室、${releases} 筆官方發佈紀錄）。`,
    footerSourceLabel: 'GitHub',
  },
  ja: {
    sitePath: '~/modelwatch',
    siteTitle: 'AIモデルのリリース・更新周期',
    siteSubtitle: '主要AIラボの最新モデル経過日数と過去の更新サイクルを一覧比較',
    viewCards: 'カード',
    viewTable: '一覧表',
    viewTimeline: 'タイムライン',
    allLabs: 'すべて',
    searchPlaceholder: 'モデル・ラボ検索…',
    sortByCompany: 'ラボ別に表示',
    sortByRefreshDue: '更新時期が近い順',
    sortByNewest: '新しいリリース順',
    sortByOldest: '経過日数が長い順',
    sortByFastest: '更新サイクルが短い順',
    telemetryTracks: '系列',
    telemetryLabs: 'ラボ',
    telemetryJustReleased: '14日以内に公開',
    telemetryRefreshWatch: '更新期・周期超過',
    telemetryClearFilter: '絞り込み解除',
    telemetryVerified: '最終確認',
    daysUnitSingular: '日',
    daysUnitPlural: '日',
    daysSinceRelease: '経過日数',
    typicalCycle: '標準周期',
    meanNote: (d: number) => `平均 ${d}日`,
    typicalPinTitle: (d: number) => `標準周期：${d}日`,
    priorReleases: '歴代モデル',
    daysActiveSub: '現役日数',
    firstReleaseNote: '初回リリースのため過去周期データなし',
    openWeightsTag: 'オープンウェイト',
    linkReleasePost: '公式発表',
    linkShortPost: '公式',
    showFewer: '過去の履歴を折りたたむ',
    expandMore: (n: number) => `+ 過去 ${n} 件のリリースを表示`,
    tracksCount: (n: number) => `${n} 系列`,
    tableColLab: 'ラボ',
    tableColTrack: 'モデル系列',
    tableColModel: '現行モデル・ベンチマーク',
    tableColDays: '経過日数',
    tableColTypical: '標準周期',
    tableColComparison: '経過 / 標準',
    tableColCadence: '更新ステージ',
    timelineCurrentChip: '現行',
    timelineToday: '本日',
    timelineDaysAgo: (d: number) => `${d}日前`,
    emptyTitle: '一致するモデル系列が見つかりません',
    emptyBody: '検索キーワードを消去するか、「すべて」のラボを選択してください。',
    emptyReset: 'すべてのモデルを表示',
    footerMethodology: (asOf: string, releases: number, companies: number) =>
      `集計基準日：${asOf} · 標準周期＝各系列の直近最大5回の更新間隔の中央値（極端な外れ値の影響を抑える算出法／${companies}ラボ・公式リリース${releases}件を検証済み）。`,
    footerSourceLabel: 'GitHub',
  },
} as const;

const ZH_TIER_LABELS: Record<string, string> = {
  'Apex Frontier': '頂尖旗艦',
  'Frontier Reasoning': '前沿推理',
  Frontier: '前沿旗艦',
  'Frontier MoE': '前沿 MoE',
  'Open Frontier': '開源前沿',
  'Open Frontier MoE': '開源前沿 MoE',
  'Open Flagship': '開源旗艦',
  'Open Enterprise MoE': '企業級開源 MoE',
  'Balanced Workhorse': '均衡主力',
  'High-Speed Workhorse': '高速主力',
  'Workhorse & Omni': '主力與全模態',
  'Enterprise Workhorse': '企業級主力',
  'Enterprise Agentic': '企業級代理',
  'Fast & Compact': '輕快高效',
  'Fast Reasoning': '高速推理',
  'Fast Open MoE': '輕快開源 MoE',
  'Fast Tier': '高速輕量',
  'Ultra-Low-Cost': '超低成本',
  'Compact Open Weights': '輕量開源權重',
  'Code & Security': '程式與資安',
  'Reasoning & Code': '推理與程式',
  'Dedicated Reasoning': '專用推理',
  'Voice & Live API': '語音與即時互動',
  'Voice & Speech': '語音與對話',
  'Speech & Audio': '語音與音訊',
  'Multimodal Embeddings': '多模態嵌入',
  'Image & Video Gen': '影像與影片生成',
  'Interactive World Model': '互動世界模型',
  'Music Generation': '音樂生成',
  'Decision & Classification': '決策與分類',
  'Document Intelligence': '文件智慧',
  'Open Weights': '開源權重',
  'Classic Open Weights': '經典開源權重',
  'Mythos Apex Tier': 'Mythos 頂尖層級',
};

const ZH_LINE_NAMES: Record<string, string> = {
  'openai-flagship': 'GPT 旗艦系列 (Astra / Pro)',
  'openai-voyager': 'GPT Voyager 前沿系列',
  'openai-sol': 'GPT Sol 推理系列',
  'openai-terra': 'GPT Terra 均衡系列',
  'openai-luna': 'GPT Luna / Mini 輕快系列',
  'openai-codex-cyber': 'GPT Codex 與 Cyber 專精系列',
  'openai-realtime': 'GPT Realtime 即時語音',
  'openai-oss': 'GPT-OSS 開源系列',
  'anthropic-fable': 'Claude Fable / Mythos 頂尖系列',
  'anthropic-opus': 'Claude Opus 旗艦系列',
  'anthropic-sonnet': 'Claude Sonnet 主力系列',
  'anthropic-haiku': 'Claude Haiku 輕快系列',
  'google-gemini-pro': 'Gemini 旗艦系列 (Pro / Argon / Carbon)',
  'google-gemini-neon': 'Gemini Neon 前沿推理系列',
  'google-gemini-flash': 'Gemini Flash / Hydrogen / Helium 高速主力系列',
  'google-gemini-flash-lite': 'Gemini Flash-Lite 輕量系列',
  'google-gemini-live': 'Gemini Live 與全雙工即時互動系列',
  'google-gemini-transcribe': 'Gemini Transcribe 語音轉錄系列',
  'google-gemma': 'Gemma 開源系列',
  'google-nano-banana': 'Nano Banana 與 Omni 影音生成',
  'google-genie': 'Genie 互動世界模型',
  'google-lyria': 'Lyria 音樂生成系列',
  'google-gemini-decision': 'Gemini 決策模型',
  'google-gemini-titanium': 'Gemini Titanium 資安防禦模型',
  'xai-grok-flagship': 'Grok 旗艦系列',
  'xai-grok-fast': 'Grok Fast / Mini 系列',
  'xai-grok-voice': 'Grok Voice 語音系列',
  'meta-muse-frontier': 'Muse 旗艦系列 (Spark / Wonder / Ember)',
  'meta-muse-image': 'Muse Image 影像生成系列',
  'meta-muse-video': 'Muse Video 影片生成系列',
  'meta-muse-voice': 'Muse Realtime Voice 即時語音系列',
  'meta-muse-open': 'Muse Open 開源系列',
  'meta-llama': 'Llama 經典開源系列',
  'deepseek-v-pro': 'DeepSeek V 系列旗艦',
  'deepseek-v-flash': 'DeepSeek V 系列 Flash',
  'deepseek-r-series': 'DeepSeek R 系列推理',
  'qwen-max': 'Qwen Max 旗艦系列',
  'qwen-open': 'Qwen 開源權重系列',
  'qwen-plus-flash': 'Qwen Plus 與 Flash 系列',
  'qwen-audio': 'Qwen Audio 語音系列',
  'qwen-image': 'Qwen Image 影像生成系列',
  'mistral-large': 'Mistral 旗艦系列 (Large / Flash)',
  'mistral-workhorse': 'Mistral Nano / Medium / Small 系列',
  'mistral-voxtral': 'Voxtral 語音系列',
  'mistral-embed': 'Mistral 多模態嵌入系列',
  'moonshot-kimi': 'Kimi K 系列',
  'moonshot-kimi-flash': 'Kimi Flash 輕快系列',
  'zai-glm-flagship': 'GLM 旗艦系列',
  'zai-glm-flash': 'GLM Flash 與 Turbo 系列',
  'minimax-m': 'MiniMax M 系列',
  'microsoft-mai': 'Microsoft MAI 系列',
  'microsoft-transcribe': 'Microsoft MAI Transcribe 語音轉錄系列',
  'microsoft-phi': 'Microsoft Phi 與 Aion 輕量開源系列',
  'nvidia-nemotron': 'NVIDIA Nemotron 開源系列',
  'cohere-command': 'Cohere Command 企業系列',
  'cohere-transcribe': 'Cohere Transcribe 語音轉錄系列',
  'cohere-parse': 'Cohere Parse 文件解析系列',
};

const ZH_LIFECYCLE_NOTES: Record<string, string> = {
  'xai-grok-fast':
    '獨立 Fast 型號已於 2026 年 5 月退役，推理強度分級已直接整合至 Grok 4.6+ 主線模型。',
  'meta-llama':
    'Meta 於 2026 年將開源重心轉向新一代 Muse Open 系列（Muse Glimmer 與 Muse Spark Open）。',
  'deepseek-r-series':
    '深度思考模式已直接整合至 DeepSeek V3.1、V3.2 與 V4 Pro/Flash，目前尚未單獨發佈 R2。',
};

const ZH_CURRENT_HIGHLIGHTS: Record<string, string> = {
  'openai-flagship':
    '具備 105 萬 token 上下文，新增原生音訊理解、模型自主選段的影片檢視，以及最長 24 小時的持續推理，強化複雜程式開發、設計與研究工作。',
  'openai-voyager':
    '透過 Voyager 限定計畫提供的前沿模型，專攻晶片設計、GPU 核心最佳化、大型軟體工程、機器人與科學研究。',
  'openai-sol': '1.05M 上下文推理與程式開發主力（$2/$10 每百萬 token），專為日常軟體工程與多代理大規模協作打造。',
  'openai-terra': '升級視覺推理、精準電腦操作（Computer Use）與自然寫作能力。',
  'openai-luna': '導入 GPT-6 世代訓練技術的高速、低成本輕量首選。',
  'openai-codex-cyber':
    'OpenAI 目前最強的資安研究模型，可發掘漏洞、分析並直接修補二進位檔，且會主動重新測試自身修補的穩健性。',
  'openai-realtime': '加入原生全雙工即時視訊、更強的語音推理、10 種全新多語 API 語音，以及可調整回應時機的 speech_eagerness。',
  'openai-oss': 'OpenAI 自 GPT-2 以來首度發佈的 Apache 2.0 開源權重推理模型。',
  'anthropic-fable': '輸出速度提升高達 30%，同時降低每百萬 token 計費成本。',
  'anthropic-opus':
    '維持相同價格，顯著強化複雜程式開發、視覺與空間理解、模擬、視覺化及深度知識工作。',
  'anthropic-sonnet':
    '維持相同價格，提供更清晰的日常回應，並提升大量程式開發、報告、審查與錯誤修復工作的可靠度。',
  'anthropic-haiku': '5.5 世代極速輕量模型，專為平行子代理與即時互動打造。',
  'google-gemini-pro': 'DeepMind 最強推理旗艦正式全面開放（GA），專攻長程代理與科學研究。',
  'google-gemini-neon': '定位介於 Carbon 與 Hydrogen 之間，具備 1M 統一上下文與四段推理深度，適合高頻複雜程式工程、知識工作與科學任務。',
  'google-gemini-flash': 'Gemini 4 Hydrogen 的 GA 後繼型號，具備 100 萬 token 上下文、五段推理深度與自動影片處理，並強化高吞吐代理、電腦操作與程式開發。',
  'google-gemini-flash-lite': '超高吞吐量、極低單價預設模型，承接原 2.5 Flash 流量。',
  'google-gemini-live':
    'Gemini Live 1 正式 GA，提供 70 多種語言、可調整的背景推理與 2,000 多種預設語音；Live Duplex 1 則加入可自然插話、回應附和並持續觀看 1 FPS 影像的全雙工影音互動。',
  'google-gemini-transcribe': '支援最長 8 小時錄音、93 種語言、逐字時間戳記與 8 人說話者分離；Live 版本提供 88 種語言的低延遲串流轉錄。',
  'google-gemma': '單張 GPU 即可部署的 12B 統一多模態開源架構。',
  'google-nano-banana': '支援原生 Alpha 透明背景、圖層拆解、物件分割與可編輯分層 SVG，並可直接升頻至 8K。',
  'google-genie': '可即時操控的 720p 互動世界生成模型，以 24 fps 串流畫面並同步產生立體聲音訊。',
  'google-lyria': '可生成與編輯最長約 5 分鐘的 48 kHz 立體聲完整歌曲，支援器樂音訊參考、多輪段落與單一音軌編輯，並自動嵌入 SynthID 與 C2PA 來源資訊。',
  'google-gemini-decision': '單次推論可針對最長 262,144 token 的文字、影像、影片、音訊與 PDF 評估最多 1,000 個是／否、單選或量表問題，以零輸出 token 回傳校準機率與信心分數。',
  'google-gemini-titanium':
    '僅向通過審核的 Fairwind Beacon 夥伴提供，專攻漏洞發現與修補、逆向工程、授權滲透測試及資安營運的端到端前沿模型。',
  'xai-grok-flagship':
    '1.8 兆參數的迴圈式 Transformer 測試版，主攻程式開發、工程、數學、科學與長時程代理任務。',
  'xai-grok-voice': '第三代高擬真多模態即時語音對話架構。',
  'meta-muse-frontier': 'Muse Ember 1.1 強化代理、程式設計與多模態工作，單次任務成本約減半，並支援更高效率的 100 萬 token 長上下文。',
  'meta-muse-image':
    'Meta 最強影像生成模型，可依文字與最多 10 張參考圖生成、編輯或組合最多 10 張高解析影像，強化清晰文字、人物與產品一致性。',
  'meta-muse-video':
    '可依文字及影像、影片或音訊參考生成 4 至 30 秒、720p、24 fps 且含同步音訊的影片，支援續接鏡頭、編輯與角色一致性。',
  'meta-muse-voice':
    '即時語音對語音模型，支援非同步代理委派、200 多種預設語音與 70 多種訓練語言，並可調整回應時機、人格及說話風格。',
  'meta-muse-open':
    '30B 密集多模態開源權重模型，可在單張消費級 GPU 或 Mac／PC 本機執行代理與程式開發，並支援 100 萬 token 上下文。',
  'deepseek-v-pro': '完整開放權重的 DeepSeek V4 Pro 正式版旗艦檢查點。',
  'deepseek-v-flash':
    'DeepSeek-V4.1-Flash-1214 透過平行工具呼叫縮短長時程代理任務的端到端時間，並提升程式設計、電腦操作與研究數學能力。',
  'qwen-max': '通義千問 Qwen4 世代多模態旗艦正式全面開放（GA），整合圖文與影片理解、深度推理與複雜代理任務執行。',
  'qwen-open': '採用 35B 總參數、每 token 約激活 3B 的 Apache 2.0 多模態稀疏 MoE，原生支援 100 萬 token 上下文與長時程代理任務。',
  'qwen-plus-flash': '支援文字、視覺、音訊與影片即時理解的全模態 Flash 模型。',
  'qwen-audio':
    '整合批次與串流語音辨識、說話者分離、多語文字轉語音與原生全雙工即時互動，並支援重疊語音、情境詞彙及前景／背景代理協作。',
  'qwen-image':
    '統一支援文字生圖與影像編輯，單次可使用最多 10 張參考圖，在超過 100 輪編輯中維持像素級一致性，並支援透明 RGBA 輸出與多語文字描繪。',
  'mistral-large': '422B 總參數、24B 激活的多模態開源權重 MoE 預覽，兼顧前沿智慧、速度與代理及程式開發成本。',
  'mistral-workhorse': '95B 總參數、7B 激活的多模態開源權重 MoE 預覽，可在單張 Hopper GPU 上執行高效率推理、程式開發與資安防禦。',
  'mistral-voxtral':
    'Voxtral 3.1 同步更新 Mini 與 Small 轉錄、Mini 即時轉錄及 Mini TTS 模型版本。',
  'mistral-embed': '1.24B 開源權重模型，將影像、影片與多語文字統一映射至 1,024 維共享嵌入空間。',
  'moonshot-kimi': '名列開源榜首的 K3.1 Pro 代理與程式開發旗艦權重模型。',
  'moonshot-kimi-flash':
    '具備 100 萬 token 上下文與原生影像、影片輸入，針對日常程式開發、研究、瀏覽器操作與高吞吐代理提供更快、更低成本的推理。',
  'zai-glm-flagship': '首款 Loop Transformer 旗艦，將 GLM-5 的 28 層重複運算兩輪，在不增加參數下強化 100 萬 token 長上下文程式開發與推理。',
  'zai-glm-flash': '搭配 GLM-5.3 推出的高吞吐量輕快版模型。',
  'minimax-m': '2.74 兆參數（每個 token 激活 66B）的原生多模態 MoE，具備 100 萬 token 上下文、MSA2 稀疏注意力與前沿程式開發及代理能力。',
  'microsoft-mai': 'Ignite 2026 發佈 MAI Code 2、Code 2 Flash 與 MAI Cyber 2 Flash（輸出成本大降 86%），全面進駐 Copilot 與 MDASH。',
  'microsoft-transcribe': '公開預覽涵蓋 65 種語言，支援最多 10,000 個偏好關鍵字與說話者分離，一小時音訊可於 6 秒內完成轉錄。',
  'microsoft-phi': '採 MIT 授權的 2.3B Windows 裝置端小型語言模型，支援 32K 上下文、多語生成與工具呼叫。',
  'nvidia-nemotron':
    '採 4B 參數的開源權重循環式 GDP／注意力混合架構，支援 256K 上下文，可按請求調整 1 至 4 輪共享層運算，在同一檢查點彈性換取更強推理能力。',
  'cohere-command': '採用 Apache 2.0 授權的 218B 稀疏 MoE，支援 48 種語言與視覺輸入。',
  'cohere-transcribe': '採 Apache 2.0 授權的 2B 與 450M 開源權重語音辨識模型，支援 14 種語言、逐字時間戳記與自動語言偵測，英文錯誤率降低 30%。',
  'cohere-parse':
    '可將合約、申報資料、掃描檔與手機拍攝文件轉為乾淨 Markdown，支援 80 種語言，吞吐量接近 Parse 5.0 的四倍，並提升表格與劣化文件的解析準確度。',
};

const JA_TIER_LABELS: Record<string, string> = {
  'Apex Frontier': '最上位フラッグシップ',
  'Frontier Reasoning': 'フロンティア推論',
  Frontier: 'フラッグシップ',
  'Frontier MoE': 'フロンティア MoE',
  'Open Frontier': 'オープン・フロンティア',
  'Open Frontier MoE': 'オープン・フロンティア MoE',
  'Open Flagship': 'オープン・フラッグシップ',
  'Open Enterprise MoE': '企業向けオープン MoE',
  'Balanced Workhorse': 'バランス型主力',
  'High-Speed Workhorse': '高速主力モデル',
  'Workhorse & Omni': '主力・オムニモーダル',
  'Enterprise Workhorse': '企業向け主力',
  'Enterprise Agentic': '企業向けエージェント',
  'Fast & Compact': '高速・コンパクト',
  'Fast Reasoning': '高速推論',
  'Fast Open MoE': '高速オープン MoE',
  'Fast Tier': '高速軽量クラス',
  'Ultra-Low-Cost': '超低コスト',
  'Compact Open Weights': '軽量オープンウェイト',
  'Code & Security': 'コード・セキュリティ',
  'Reasoning & Code': '推論・コーディング',
  'Dedicated Reasoning': '特化型推論',
  'Voice & Live API': '音声・リアルタイム API',
  'Voice & Speech': '音声・対話',
  'Speech & Audio': '音声・オーディオ',
  'Multimodal Embeddings': 'マルチモーダル埋め込み',
  'Image & Video Gen': '画像・動画生成',
  'Interactive World Model': '対話型ワールドモデル',
  'Music Generation': '音楽生成',
  'Decision & Classification': '判定・分類',
  'Document Intelligence': '文書解析',
  'Open Weights': 'オープンウェイト',
  'Classic Open Weights': '従来オープンウェイト',
  'Mythos Apex Tier': 'Mythos 最上位クラス',
};

const JA_LINE_NAMES: Record<string, string> = {
  'openai-flagship': 'GPT フラッグシップ (Astra / Pro)',
  'openai-voyager': 'GPT Voyager フロンティア',
  'openai-sol': 'GPT Sol 推論シリーズ',
  'openai-terra': 'GPT Terra 主力シリーズ',
  'openai-luna': 'GPT Luna / Mini 軽量シリーズ',
  'openai-codex-cyber': 'GPT Codex & Cyber 特化シリーズ',
  'openai-realtime': 'GPT Realtime 音声シリーズ',
  'openai-oss': 'GPT-OSS オープンシリーズ',
  'anthropic-fable': 'Claude Fable / Mythos 最上位シリーズ',
  'anthropic-opus': 'Claude Opus フラッグシップ',
  'anthropic-sonnet': 'Claude Sonnet 主力シリーズ',
  'anthropic-haiku': 'Claude Haiku 高速シリーズ',
  'google-gemini-pro': 'Gemini フラッグシップ (Pro / Argon / Carbon)',
  'google-gemini-neon': 'Gemini Neon 先端推論シリーズ',
  'google-gemini-flash': 'Gemini Flash / Hydrogen / Helium 高速主力',
  'google-gemini-flash-lite': 'Gemini Flash-Lite 軽量シリーズ',
  'google-gemini-live': 'Gemini Live・全二重リアルタイム対話',
  'google-gemini-transcribe': 'Gemini Transcribe 音声認識',
  'google-gemma': 'Gemma オープンシリーズ',
  'google-nano-banana': 'Nano Banana & Omni 画像・動画生成',
  'google-genie': 'Genie 対話型ワールドモデル',
  'google-lyria': 'Lyria 音楽生成シリーズ',
  'google-gemini-decision': 'Gemini 判定モデル',
  'google-gemini-titanium': 'Gemini Titanium サイバー防御モデル',
  'xai-grok-flagship': 'Grok フラッグシップ',
  'xai-grok-fast': 'Grok Fast / Mini シリーズ',
  'xai-grok-voice': 'Grok Voice 音声シリーズ',
  'meta-muse-frontier': 'Muse フラッグシップ (Spark / Wonder / Ember)',
  'meta-muse-image': 'Muse Image 画像生成シリーズ',
  'meta-muse-video': 'Muse Video 動画生成シリーズ',
  'meta-muse-voice': 'Muse Realtime Voice リアルタイム音声',
  'meta-muse-open': 'Muse Open オープンシリーズ',
  'meta-llama': 'Llama オープンシリーズ',
  'deepseek-v-pro': 'DeepSeek Vシリーズ フラッグシップ',
  'deepseek-v-flash': 'DeepSeek Vシリーズ Flash',
  'deepseek-r-series': 'DeepSeek Rシリーズ 推論',
  'qwen-max': 'Qwen Max フラッグシップ',
  'qwen-open': 'Qwen オープンウェイト',
  'qwen-plus-flash': 'Qwen Plus & Flash シリーズ',
  'qwen-audio': 'Qwen Audio 音声シリーズ',
  'qwen-image': 'Qwen Image 画像生成シリーズ',
  'mistral-large': 'Mistral フラッグシップ (Large / Flash)',
  'mistral-workhorse': 'Mistral Nano / Medium / Small シリーズ',
  'mistral-voxtral': 'Voxtral 音声シリーズ',
  'mistral-embed': 'Mistral マルチモーダル埋め込み',
  'moonshot-kimi': 'Kimi Kシリーズ',
  'moonshot-kimi-flash': 'Kimi Flash 軽量シリーズ',
  'zai-glm-flagship': 'GLM フラッグシップ',
  'zai-glm-flash': 'GLM Flash & Turbo シリーズ',
  'minimax-m': 'MiniMax Mシリーズ',
  'microsoft-mai': 'Microsoft MAI シリーズ',
  'microsoft-transcribe': 'Microsoft MAI Transcribe 音声認識',
  'microsoft-phi': 'Microsoft Phi & Aion 軽量オープン',
  'nvidia-nemotron': 'NVIDIA Nemotron オープンシリーズ',
  'cohere-command': 'Cohere Command 企業向けシリーズ',
  'cohere-transcribe': 'Cohere Transcribe 音声認識',
  'cohere-parse': 'Cohere Parse 文書解析シリーズ',
};

const JA_LIFECYCLE_NOTES: Record<string, string> = {
  'xai-grok-fast':
    '単体の Fast モデルは2026年5月に廃止され、推論強度の切り替え機能として主力の Grok 4.6 以降へ統合されました。',
  'meta-llama':
    'Meta は2026年よりオープンウェイト開発の主軸を新世代の Muse Open シリーズ（Muse Glimmer・Muse Spark Open）へ移行しました。',
  'deepseek-r-series':
    '深い思考モードは DeepSeek V3.1・V3.2 および V4 Pro/Flash に直接統合されており、単体の R2 は未公開です。',
};

const JA_CURRENT_HIGHLIGHTS: Record<string, string> = {
  'openai-flagship':
    '105万トークンのコンテキストに加え、音声のネイティブ理解、モデル主導の動画区間解析、最大24時間の持続推論に対応し、複雑なコーディング・設計・調査を強化。',
  'openai-voyager':
    'Voyager 限定プログラムで提供され、半導体設計、GPUカーネル最適化、大規模ソフトウェア開発、ロボティクス、科学研究に特化した先端モデル。',
  'openai-sol':
    '105万トークン対応の推論・コーディング主力モデル（100万トークンあたり$2/$10）。日常のソフトウェア開発や大規模マルチエージェント連携に最適。',
  'openai-terra':
    '視覚推論、高精度なコンピュータ操作（Computer Use）、自然な文章生成能力を強化。',
  'openai-luna':
    'GPT-6 世代の学習技術を導入し、応答速度とコスト効率を大幅に高めた軽量モデル。',
  'openai-codex-cyber':
    'OpenAI 最強のサイバーセキュリティ研究モデル。脆弱性の発見、バイナリ解析、修正、修正内容の耐性再検証に対応。',
  'openai-realtime':
    'ネイティブな全二重ライブ映像、強化された音声推論、API向けの新しい多言語音声10種、応答タイミングを調整する speech_eagerness を追加。',
  'openai-oss':
    'GPT-2 以来初となる OpenAI 公式の Apache 2.0 オープンウェイト推論言語モデル。',
  'anthropic-fable':
    'トークン単価を引き下げつつ、出力生成速度を最大30%高速化した最上位モデル。',
  'anthropic-opus':
    '価格を据え置きながら、複雑なコーディング、視覚・空間認識、シミュレーション、可視化、高度な知識作業を大幅に強化。',
  'anthropic-sonnet':
    '価格を据え置き、日常対話をより明瞭にし、大量のコーディング、レポート、レビュー、バグ修正の信頼性を向上。',
  'anthropic-haiku':
    'サブエージェント並列実行やリアルタイム処理向けに設計された5.5世代の高速モデル。',
  'google-gemini-pro':
    '長時間自律エージェントや科学研究に強い DeepMind 最高峰の推論フラッグシップが API 一般提供（GA）。',
  'google-gemini-neon':
    'フロンティア級の推論力と高速な処理完了を両立し、高頻度の複雑な開発・知識労働・科学タスクに最適化。',
  'google-gemini-flash':
    'Gemini 4 Hydrogen の GA 後継で、100万トークンのコンテキスト、5段階の思考レベル、自動動画処理を備え、高スループットなエージェント、コンピュータ操作、コーディングを強化。',
  'google-gemini-flash-lite':
    '従来の 2.5 Flash トラフィックを引き継ぐ、高スループット・超低コストの標準軽量モデル。',
  'google-gemini-live':
    'Gemini Live 1 が GA となり、70以上の言語、調整可能なバックグラウンド推論、2,000種超の音声に対応。Live Duplex 1 は自然な相づち・割り込みと 1 FPS 映像を伴う連続全二重の音声・映像対話を追加。',
  'google-gemini-transcribe':
    '最大8時間・93言語の音声を文字起こしし、単語単位のタイムスタンプと8話者の分離に対応。Live版は88言語を低遅延でストリーミング認識。',
  'google-gemma':
    '単一 GPU で稼働する12Bサイズに統合型マルチモーダル構造を収めたオープンウェイトモデル。',
  'google-nano-banana':
    'ネイティブ透過アルファ、レイヤー分解、物体セグメンテーション、編集可能な階層SVG出力、8K直接アップスケールに対応。',
  'google-genie':
    '同期ステレオ音声付きで 720p・24fps の世界をリアルタイム操作・生成できる対話型ワールドモデル。',
  'google-lyria':
    '最大約5分の48 kHzステレオ楽曲を生成・編集し、インスト音源の参照、複数ターンでのセクション／ステム編集、SynthIDとC2PAの自動付与に対応。',
  'google-gemini-decision':
    '最大262,144トークンのテキスト・画像・動画・音声・PDFに対し、1回の推論で最大1,000件の二択・選択・ルーブリック評価を処理し、出力トークンなしで校正済み確率と信頼度を返す。',
  'google-gemini-titanium':
    '審査済みの Fairwind Beacon パートナー向けに提供され、脆弱性の発見・修正、リバースエンジニアリング、認可済み侵入テスト、セキュリティ運用を一貫して支援する最先端モデル。',
  'xai-grok-flagship':
    '1.8兆パラメータのループ型Transformerベータ版で、コーディング、工学、数学、科学、長期エージェント作業に重点。',
  'xai-grok-fast':
    '200万トークンコンテキストを備えた低遅延ツール呼び出し特化エージェントモデル。',
  'xai-grok-voice':
    '表現力豊かな第3世代マルチモーダル・リアルタイム音声対話アーキテクチャ。',
  'meta-muse-frontier':
    'エージェント、コーディング、マルチモーダル性能を向上しつつタスク当たりコストを約半減し、100万トークン長文処理も効率化。',
  'meta-muse-image':
    'Meta 最上位の画像生成モデル。テキストと最大10枚の参照画像から高解像度画像を最大10枚生成・編集・合成し、文字描画と人物・商品の一貫性を強化。',
  'meta-muse-video':
    'テキストと画像・動画・音声の参照から、同期音声付きの4〜30秒・720p・24fps動画を生成し、ショット継続、編集、キャラクター一貫性に対応。',
  'meta-muse-voice':
    '非同期のエージェント委譲、200種類超のプリセット音声、70以上の学習言語に対応し、応答タイミングや人格・話し方を調整できるリアルタイム音声対音声モデル。',
  'meta-muse-open':
    '30Bの高密度マルチモーダル・オープンウェイトモデル。単一のコンシューマーGPUやMac／PCでローカル動作し、エージェント型コーディングと100万トークン文脈に対応。',
  'meta-llama':
    'Scout で最大1,000万トークンのコンテキストに対応するネイティブマルチモーダル MoE モデル。',
  'deepseek-v-pro':
    '完全オープンウェイトで一般公開された DeepSeek V4 Pro フラッグシップチェックポイント。',
  'deepseek-v-flash':
    'DeepSeek-V4.1-Flash-1214 は並列ツール呼び出しで長時間エージェントタスクの完了時間を短縮し、コーディング、コンピューター操作、研究数学の性能を向上。',
  'deepseek-r-series':
    '思考精度と JSON 構造化出力を強化し、ハルシネーション率を低減した推論特化モデル。',
  'qwen-max':
    'Alibaba の Qwen4 世代マルチモーダル・フラッグシップが世界の Model Studio エンドポイントで一般提供開始。',
  'qwen-open':
    '総35B・活性3Bの Apache 2.0 マルチモーダル MoE。ネイティブ100万トークン文脈と長期エージェント推論に対応。',
  'qwen-plus-flash':
    'テキスト・画像・音声・動画をリアルタイム理解するオムニモーダル Flash モデル。',
  'qwen-audio':
    'バッチ／ストリーミング音声認識、話者分離、多言語TTS、ネイティブ全二重Live対話を統合し、重複発話、文脈語彙、前景・背景エージェント連携に対応。',
  'qwen-image':
    '画像生成と編集を統合し、最大10枚の参照画像、100回超の反復編集でのピクセル単位の一貫性、透過RGBA出力、多言語文字描画に対応。',
  'mistral-large':
    '総422B・活性24Bのマルチモーダル・オープンウェイト MoE プレビュー。先端性能、速度、エージェント／コーディングのコスト効率を両立。',
  'mistral-workhorse':
    '総95B・活性7Bのマルチモーダル・オープンウェイト MoE プレビュー。単一 Hopper GPU で効率的な推論、コーディング、サイバー防御を実行。',
  'mistral-voxtral':
    'Voxtral 3.1として、Mini／Small文字起こし、Miniリアルタイム文字起こし、Mini TTSを同時更新。',
  'mistral-embed':
    '画像・動画・多言語テキストを共通の1,024次元埋め込み空間へ統合する1.24Bオープンウェイトモデル。',
  'moonshot-kimi':
    'オープンウェイト首位クラスの評価を獲得した K3.1 Pro エージェント・開発向けフラッグシップ。',
  'moonshot-kimi-flash':
    '100万トークン文脈と画像・動画入力を備え、日常のコーディング、調査、ブラウザ操作、高スループットなエージェント処理を高速・低コスト化。',
  'zai-glm-flagship':
    '28層を2反復再利用する初の Loop Transformer フラッグシップ。パラメータを増やさず100万トークン長文開発と推論を深化。',
  'zai-glm-flash':
    'GLM-5.3 と対になる高スループット・低遅延の軽量モデル。',
  'minimax-m':
    '総2.74兆（活性66B）のネイティブマルチモーダル MoE。100万トークン文脈と MSA2 疎アテンションで最前線の開発・エージェント性能を実現。',
  'microsoft-mai':
    'Ignite 2026 で発表された MAI Code 2 / Code 2 Flash / Cyber 2 Flash（出力コスト86%減）スイート。Copilot と MDASH に展開。',
  'microsoft-transcribe':
    '65言語対応の音声認識パブリックプレビュー。キーワード補正と話者分離を備え、1時間の音声を6秒未満で処理。',
  'microsoft-phi':
    'MIT ライセンスの Windows オンデバイス向け 2.3B 軽量モデル。32K 文脈、多言語生成、ツール呼び出しに対応。',
  'nvidia-nemotron':
    '4Bパラメータのオープンウェイト循環型GDP・アテンション混合モデル。256K文脈に対応し、共有層を1〜4回反復して単一チェックポイントで推論性能と計算量を調整可能。',
  'cohere-command':
    'Apache 2.0 ライセンスで公開された48言語・視覚入力対応の218B 疎 MoE モデル。',
  'cohere-transcribe':
    'Apache 2.0 公開の 2B / 450M 音声認識モデル。14言語で単語単位タイムスタンプと自動言語判定を備え、英語誤認識率を30%削減。',
  'cohere-parse':
    '契約書・申告書・スキャン・スマートフォン撮影文書をクリーンな Markdown へ変換し、80言語対応、Parse 5.0 比で約4倍のスループット、表・劣化文書の解析精度向上を実現。',
};

export function localizeTierLabel(tierLabel: string, locale: Locale): string {
  if (locale === 'en') return tierLabel;
  if (locale === 'ja') return JA_TIER_LABELS[tierLabel] ?? tierLabel;
  return ZH_TIER_LABELS[tierLabel] ?? tierLabel;
}

export function localizeLineName(line: ComputedModelLine, locale: Locale): string {
  if (locale === 'en') return line.name;
  if (locale === 'ja') return JA_LINE_NAMES[line.id] ?? line.name;
  return ZH_LINE_NAMES[line.id] ?? line.name;
}

export function localizeCurrentHighlights(line: ComputedModelLine, locale: Locale): string {
  if (locale === 'en') {
    return line.lifecycleNote ?? line.currentRelease.highlights;
  }
  if (locale === 'ja') {
    if (line.lifecycleNote && JA_LIFECYCLE_NOTES[line.id]) {
      return JA_LIFECYCLE_NOTES[line.id];
    }
    return JA_CURRENT_HIGHLIGHTS[line.id] ?? line.lifecycleNote ?? line.currentRelease.highlights;
  }
  if (line.lifecycleNote && ZH_LIFECYCLE_NOTES[line.id]) {
    return ZH_LIFECYCLE_NOTES[line.id];
  }
  return ZH_CURRENT_HIGHLIGHTS[line.id] ?? line.lifecycleNote ?? line.currentRelease.highlights;
}

export function localizeStatus(
  status: CadenceStatus,
  lifecycle: LineLifecycle,
  daysSinceRelease: number,
  typicalCycleDays: number | null,
  locale: Locale
): { label: string; expectation: string } {
  if (locale === 'en') {
    // Use precomputed English strings on ComputedModelLine when available; fallback here
    if (lifecycle === 'consolidated') {
      return { label: 'Superseded', expectation: 'Track succeeded' };
    }
    if (daysSinceRelease <= 14) {
      return {
        label: 'Just Released',
        expectation: typicalCycleDays !== null ? `Typical ~${typicalCycleDays}d` : 'Newly launched',
      };
    }
    if (typicalCycleDays === null) {
      return { label: 'First Release', expectation: 'No prior cycle' };
    }
    const delta = daysSinceRelease - typicalCycleDays;
    if (status === 'fresh') {
      return { label: 'Early Cycle', expectation: `~${Math.abs(delta)}d to refresh` };
    }
    if (status === 'mid-cycle') {
      return { label: 'Mid-Cycle', expectation: `~${Math.abs(delta)}d to refresh` };
    }
    if (status === 'due-soon') {
      const exp =
        delta < 0
          ? `~${Math.abs(delta)}d from ~${typicalCycleDays}d`
          : delta === 0
            ? `At ~${typicalCycleDays}d mark`
            : `+${delta}d past ~${typicalCycleDays}d`;
      return { label: 'Refresh Window', expectation: exp };
    }
    return {
      label: 'Past Typical Cycle',
      expectation: `+${delta}d past ~${typicalCycleDays}d`,
    };
  }

  if (locale === 'ja') {
    if (lifecycle === 'consolidated') {
      return { label: '統合済み', expectation: '後継系列へ移行' };
    }
    if (daysSinceRelease <= 14) {
      return {
        label: 'リリース直後',
        expectation: typicalCycleDays !== null ? `標準周期 約${typicalCycleDays}日` : '新規公開',
      };
    }
    if (typicalCycleDays === null) {
      return { label: '初代リリース', expectation: '過去周期なし' };
    }

    const delta = daysSinceRelease - typicalCycleDays;
    if (status === 'fresh') {
      return { label: '周期序盤', expectation: `次回目安まで約${Math.abs(delta)}日` };
    }
    if (status === 'mid-cycle') {
      return { label: '周期中盤', expectation: `次回目安まで約${Math.abs(delta)}日` };
    }
    if (status === 'due-soon') {
      const exp =
        delta < 0
          ? `~${typicalCycleDays}日周期まで残り約${Math.abs(delta)}日`
          : delta === 0
            ? `ちょうど標準~${typicalCycleDays}日目`
            : `標準~${typicalCycleDays}日を+${delta}日経過`;
      return { label: '更新目安期', expectation: exp };
    }
    return {
      label: '標準周期超過',
      expectation: `標準~${typicalCycleDays}日を+${delta}日超過`,
    };
  }

  // Traditional Chinese
  if (lifecycle === 'consolidated') {
    return { label: '已整合', expectation: '已由新系列接替' };
  }
  if (daysSinceRelease <= 14) {
    return {
      label: '剛發佈',
      expectation: typicalCycleDays !== null ? `慣例週期約 ${typicalCycleDays} 天` : '近期全新推出',
    };
  }
  if (typicalCycleDays === null) {
    return { label: '首發世代', expectation: '尚無歷史週期' };
  }

  const delta = daysSinceRelease - typicalCycleDays;
  if (status === 'fresh') {
    return { label: '週期初期', expectation: `距慣例更新約 ${Math.abs(delta)} 天` };
  }
  if (status === 'mid-cycle') {
    return { label: '週期中段', expectation: `距慣例更新約 ${Math.abs(delta)} 天` };
  }
  if (status === 'due-soon') {
    const exp =
      delta < 0
        ? `距 ~${typicalCycleDays} 天週期剩約 ${Math.abs(delta)} 天`
        : delta === 0
          ? `正處於 ~${typicalCycleDays} 天慣例點`
          : `已超過 ~${typicalCycleDays} 天慣例點 ${delta} 天`;
    return { label: '進入更新窗口', expectation: exp };
  }
  return {
    label: '超過慣例週期',
    expectation: `已超過 ~${typicalCycleDays} 天週期 ${delta} 天`,
  };
}

export function localizeDate(isoDate: string, locale: Locale): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (locale === 'zh' || locale === 'ja') {
    return `${y}年${m}月${d}日`;
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}, ${y}`;
}

export function localizeMonthYear(isoDate: string, locale: Locale): string {
  const [y, m] = isoDate.split('-');
  if (locale === 'zh' || locale === 'ja') {
    return `${y}.${m}`;
  }
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(m) - 1]} ${y}`;
}
