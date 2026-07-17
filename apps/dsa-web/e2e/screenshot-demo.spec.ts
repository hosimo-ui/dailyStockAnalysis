/**
 * Demo screenshot capture script.
 * Mocks all backend APIs so we can capture frontend screenshots without a running backend.
 *
 * Usage:
 *   npx playwright test e2e/screenshot-demo.spec.ts --project=chromium
 *
 * Output: apps/dsa-web/test-results/demo-screenshots/
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, type Page } from '@playwright/test';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(currentDir, '..');
const outputDir = path.resolve(webRoot, 'test-results', 'demo-screenshots');

// Ensure output directory exists before tests start.
mkdirSync(outputDir, { recursive: true });

// ─── Mock helpers ───────────────────────────────────────────────────────────

const TODAY_SH = '2026-07-17';
const NOW_ISO = `${TODAY_SH}T10:30:00+08:00`;

function json(body: unknown, status = 200) {
  return { status, contentType: 'application/json', body: JSON.stringify(body) };
}

/** Mock all backend APIs. Set `withData = true` for rich financial data. */
async function mockAllApis(page: Page, withData: boolean) {
  // ── Auth (must succeed or auth error page appears) ──────────────────────
  await page.route('**/api/v1/auth/status', async (route) => {
    await route.fulfill(json({
      auth_enabled: false,
      logged_in: false,
      password_set: false,
      password_changeable: false,
      setup_state: 'no_password',
    }));
  });

  // ── System / Setup ──────────────────────────────────────────────────────
  await page.route('**/api/v1/system/config/setup/status', async (route) => {
    await route.fulfill(json({
      is_complete: true,
      checks: [
        { key: 'llm', title: 'LLM 配置', required: true, status: 'ok' },
        { key: 'data_source', title: '数据源配置', required: true, status: 'ok' },
        { key: 'notification', title: '通知配置', required: false, status: 'ok' },
      ],
    }));
  });

  // ── Agent / Skills ──────────────────────────────────────────────────────
  await page.route('**/api/v1/agent/skills', async (route) => {
    await route.fulfill(json({
      skills: withData ? [
        {
          id: 'strategy_default',
          name: '默认策略',
          description: '综合分析，包含技术面、基本面、新闻情绪等多维度评估',
        },
        {
          id: 'strategy_technical',
          name: '技术分析策略',
          description: '侧重K线形态、均线系统、MACD等技术指标分析',
        },
        {
          id: 'strategy_value',
          name: '价值投资策略',
          description: '侧重PE/PB估值、ROE、现金流等基本面分析',
        },
      ] : [],
    }));
  });

  // ── Watchlist ───────────────────────────────────────────────────────────
  await page.route('**/api/v1/stocks/watchlist', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill(json({
        stock_codes: withData
          ? ['600519', '000858', '300750', '002594', '601318', '600036', '000333', '688981']
          : [],
      }));
    } else {
      // POST add/remove
      await route.fulfill(json({ stock_codes: [] }));
    }
  });

  // ── History / Stock Bars ────────────────────────────────────────────────
  await page.route('**/api/v1/history/stocks**', async (route) => {
    if (!withData) {
      await route.fulfill(json({ total: 0, items: [] }));
      return;
    }
    const stockBars = [
      { id: 101, stock_code: '600519', stock_name: '贵州茅台', report_type: 'detailed', sentiment_score: 85, operation_advice: '持有', action: 'hold', action_label: '继续持有', last_analysis_time: `${TODAY_SH}T09:30:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 102, stock_code: '000858', stock_name: '五粮液', report_type: 'detailed', sentiment_score: 72, operation_advice: '观望', action: 'watch', action_label: '等待回调', last_analysis_time: `${TODAY_SH}T09:35:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 103, stock_code: '300750', stock_name: '宁德时代', report_type: 'detailed', sentiment_score: 68, operation_advice: '减仓', action: 'reduce', action_label: '逢高减仓', last_analysis_time: `${TODAY_SH}T09:40:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 104, stock_code: '002594', stock_name: '比亚迪', report_type: 'detailed', sentiment_score: 91, operation_advice: '买入', action: 'buy', action_label: '强烈推荐', last_analysis_time: `${TODAY_SH}T09:25:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 105, stock_code: '601318', stock_name: '中国平安', report_type: 'detailed', sentiment_score: 55, operation_advice: '观望', action: 'watch', action_label: '等待信号', last_analysis_time: `${TODAY_SH}T09:45:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 106, stock_code: '600036', stock_name: '招商银行', report_type: 'detailed', sentiment_score: 78, operation_advice: '持有', action: 'hold', action_label: '估值合理', last_analysis_time: `${TODAY_SH}T09:50:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 107, stock_code: '000333', stock_name: '美的集团', report_type: 'detailed', sentiment_score: 80, operation_advice: '持有', action: 'hold', action_label: '稳健增长', last_analysis_time: `${TODAY_SH}T09:55:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 108, stock_code: '688981', stock_name: '中芯国际', report_type: 'detailed', sentiment_score: 62, operation_advice: '观望', action: 'watch', action_label: '芯片周期待观察', last_analysis_time: `${TODAY_SH}T10:00:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
      { id: 200, stock_code: 'MARKET', stock_name: '大盘复盘', report_type: 'market_review', sentiment_score: 70, operation_advice: '中性偏多', last_analysis_time: `${TODAY_SH}T09:15:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
    ];
    await route.fulfill(json({ total: stockBars.length, items: stockBars }));
  });

  // ── History List ────────────────────────────────────────────────────────
  await page.route('**/api/v1/history**', async (route) => {
    if (route.request().method() !== 'GET') {
      await route.fulfill(json({ deleted: 1 }));
      return;
    }
    if (!withData) {
      await route.fulfill(json({ total: 0, page: 1, limit: 20, items: [] }));
      return;
    }
    // Return today's history items for the "today" tab.
    const items = [
      { id: 101, query_id: 'q-101', stock_code: '600519', stock_name: '贵州茅台', report_type: 'detailed', sentiment_score: 85, operation_advice: '持有', action: 'hold', action_label: '继续持有', created_at: `${TODAY_SH}T09:30:00`, model_used: 'claude-sonnet-5-20250922' },
      { id: 102, query_id: 'q-102', stock_code: '000858', stock_name: '五粮液', report_type: 'detailed', sentiment_score: 72, operation_advice: '观望', action: 'watch', action_label: '等待回调', created_at: `${TODAY_SH}T09:35:00`, model_used: 'claude-sonnet-5-20250922' },
      { id: 103, query_id: 'q-103', stock_code: '300750', stock_name: '宁德时代', report_type: 'detailed', sentiment_score: 68, operation_advice: '减仓', action: 'reduce', action_label: '逢高减仓', created_at: `${TODAY_SH}T09:40:00`, model_used: 'claude-sonnet-5-20250922' },
      { id: 104, query_id: 'q-104', stock_code: '002594', stock_name: '比亚迪', report_type: 'detailed', sentiment_score: 91, operation_advice: '买入', action: 'buy', action_label: '强烈推荐', created_at: `${TODAY_SH}T09:25:00`, model_used: 'claude-sonnet-5-20250922' },
    ];
    await route.fulfill(json({ total: items.length, page: 1, limit: 20, items }));
  });

  // ── History Detail (analysis report) ────────────────────────────────────
  await page.route('**/api/v1/history/*/markdown', async (route) => {
    await route.fulfill(json({
      content: withData ? MOCK_REPORT_MARKDOWN : '# 暂无报告内容',
    }));
  });
  await page.route('**/api/v1/history/*/news', async (route) => {
    await route.fulfill(json({ total: 0, items: [] }));
  });
  await page.route('**/api/v1/history/*/diagnostics', async (route) => {
    await route.fulfill(json({ steps: [], total_duration_ms: 0 }));
  });
  await page.route('**/api/v1/history/*/flow', async (route) => {
    await route.fulfill(json({ nodes: [], edges: [] }));
  });
  // History detail (the report itself)
  await page.route('**/api/v1/history/*', async (route) => {
    if (route.request().method() !== 'GET') {
      await route.fulfill(json({ deleted: 1 }));
      return;
    }
    if (!withData) {
      await route.fulfill(json({ error: 'not_found', message: '记录不存在' }, 404));
      return;
    }
    await route.fulfill(json({
      meta: {
        id: 101,
        query_id: 'q-101',
        stock_code: '600519',
        stock_name: '贵州茅台',
        report_type: 'detailed',
        report_language: 'zh',
        created_at: `${TODAY_SH}T09:30:00`,
        current_price: 1825.50,
        change_pct: 2.35,
        model_used: 'claude-sonnet-5-20250922',
        market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true },
      },
      summary: {
        analysis_summary: '贵州茅台当前处于上升通道，技术面均线多头排列，MACD金叉向上，成交量温和放大。基本面方面，公司业绩稳健增长，白酒板块整体景气度回升。短期看，五一节前消费预期支撑股价；中期看，渠道改革红利持续释放。建议继续持有，逢回调可适当加仓。',
        operation_advice: '继续持有，回调至1800元附近可加仓',
        action: 'hold',
        action_label: '持有待涨',
        trend_prediction: '短线震荡偏强，中线看涨',
        sentiment_score: 85,
        sentiment_label: '乐观',
      },
      strategy: {
        ideal_buy: '1780-1820',
        secondary_buy: '1720-1750',
        stop_loss: '1680',
        take_profit: '2000-2100',
      },
      related_boards: [
        { name: '白酒', code: 'BK0477' },
        { name: '食品饮料', code: 'BK0438' },
      ],
      sector_rankings: {
        top: [
          { name: '白酒', change_pct: 3.2 },
          { name: '食品饮料', change_pct: 2.8 },
        ],
        bottom: [
          { name: '房地产', change_pct: -1.5 },
          { name: '钢铁', change_pct: -0.8 },
        ],
      },
      news_intel: {
        items: [
          { title: '贵州茅台2026Q1营收同比增长15%', source: '证券时报', url: '#', published_at: TODAY_SH, sentiment: 'positive' },
          { title: '茅台集团启动新一轮渠道改革', source: '21世纪经济报道', url: '#', published_at: TODAY_SH, sentiment: 'positive' },
          { title: '白酒板块集体走强 多因素共振', source: '上海证券报', url: '#', published_at: TODAY_SH, sentiment: 'positive' },
        ],
      },
      technical_signals: {
        ma: '多头排列',
        macd: '金叉向上',
        rsi: 62,
        kdj: '偏多',
        volume_ratio: 1.35,
      },
    }));
  });

  // ── Analysis / Tasks ────────────────────────────────────────────────────
  await page.route('**/api/v1/analysis/tasks**', async (route) => {
    await route.fulfill(json({ tasks: [] }));
  });
  await page.route('**/api/v1/analysis/tasks/stream**', async (route) => {
    // SSE stream – just hang (no backend to push events).
    await route.fulfill({ status: 200, body: '' });
  });

  // ── Stocks / Autocomplete ──────────────────────────────────────────────
  await page.route('**/api/v1/stocks/autocomplete**', async (route) => {
    await route.fulfill(json({
      items: withData ? [
        { stock_code: '600519', stock_name: '贵州茅台', market: 'SH' },
        { stock_code: '000858', stock_name: '五粮液', market: 'SZ' },
      ] : [],
    }));
  });

  // ── Portfolio / Backtest / Alerts / Usage / Screening (catch-all) ──────
  const emptyResponses: Record<string, unknown> = {
    '**/api/v1/portfolio/**': { accounts: [], total_market_value: 0 },
    '**/api/v1/backtest/**': withData ? { results: [], performance: { total_return: 0, sharpe: 0, max_drawdown: 0 }, status: 'idle' } : { status: 'idle' },
    '**/api/v1/alerts/**': { rules: [], total: 0 },
    '**/api/v1/usage/**': { total_tokens: withData ? 1250000 : 0, daily_usage: withData ? [{ date: TODAY_SH, tokens: 85000, cost: 2.35 }] : [], models: [] },
    '**/api/v1/decision-signals/**': { signals: [], total: 0 },
    '**/api/v1/alphasift/**': { status: 'idle', results: [] },
    '**/api/v1/agent/sessions**': { sessions: [] },
    '**/api/v1/system/scheduler/status**': { running: false, next_run: null, last_run: null },
    '**/api/v1/system/config**': { config_version: '1', items: [] },
  };

  for (const [urlPattern, body] of Object.entries(emptyResponses)) {
    await page.route(urlPattern, async (route) => {
      await route.fulfill(json(body));
    });
  }
}

// ─── Rich mock report markdown ─────────────────────────────────────────────

const MOCK_REPORT_MARKDOWN = `# 📊 贵州茅台 (600519) 智能分析报告

> **分析时间**: 2026年7月17日 09:30
> **分析模型**: Claude Sonnet 5
> **当前价格**: ¥1,825.50  **涨跌幅**: +2.35%

---

## 一、核心结论

**综合评分**: 85/100  |  **操作建议**: 🟢 持有待涨  |  **情绪**: 😊 乐观

贵州茅台当前处于上升通道，技术面均线多头排列，MACD金叉向上，成交量温和放大。基本面方面，公司业绩稳健增长，白酒板块整体景气度回升。

---

## 二、技术分析

### 均线系统
- **MA5**: ¥1,810  |  **MA10**: ¥1,795  |  **MA20**: ¥1,768  |  **MA60**: ¥1,720
- 均线呈多头排列，短线支撑 MA10 (¥1,795)

### MACD
- DIF: +12.5  |  DEA: +8.3  |  柱状线: 正值扩大
- **金叉向上**，多头动能充足

### KDJ
- K: 68  |  D: 55  |  J: 94
- 偏多格局，J值接近超买区但暂无顶背离

### 成交量
- 量比: **1.35**（温和放量）
- 近5日均量: 3.2万手 → 今日预估: 4.3万手

---

## 三、基本面分析

| 指标 | 数值 | 行业排名 |
|------|------|----------|
| PE(TTM) | 32.5 | 中位 |
| PB | 11.2 | 偏高 |
| ROE | 31.8% | 领先 |
| 营收增长率 | 15.2% | 领先 |
| 股息率 | 1.45% | 中位 |

---

## 四、新闻情绪分析

1. ✅ **贵州茅台2026Q1营收同比增长15%** — 证券时报
2. ✅ **茅台集团启动新一轮渠道改革** — 21世纪经济报道
3. ✅ **白酒板块集体走强 多因素共振** — 上海证券报

> 近期新闻情绪偏向正面，无重大负面舆情。

---

## 五、板块与概念

- **所属板块**: 白酒（BK0477）、食品饮料（BK0438）
- **板块排名**: 白酒板块今日涨幅 3.2%，行业排名第1
- **概念标签**: 消费升级、核心资产、MSCI成分、上证50

---

## 六、操作策略

| 策略 | 价格区间 | 说明 |
|------|----------|------|
| 🟢 理想买点 | ¥1,780 - 1,820 | 回调至均线支撑附近 |
| 🟡 次级买点 | ¥1,720 - 1,750 | 深度回调至MA60附近 |
| 🔴 止损位 | ¥1,680 | 跌破前低止损 |
| 🎯 止盈目标 | ¥2,000 - 2,100 | 前期高点附近 |

---

## ⚠️ 风险提示

> 本报告由AI自动生成，仅供学习参考，不构成投资建议。股市有风险，投资需谨慎。请结合自身情况独立判断。
`;

// ─── Tests ─────────────────────────────────────────────────────────────────

test.describe.configure({ mode: 'serial' });

// ── Round 1: Empty state screenshots ─────────────────────────────────────

test.describe('Empty State Screenshots (no data)', () => {
  test('01_home_empty - 首页空状态', async ({ page }) => {
    await mockAllApis(page, false);
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForSelector('[data-testid="home-dashboard"]', { timeout: 15_000 });
    await page.waitForTimeout(2_000);
    await page.screenshot({
      path: path.join(outputDir, '01_home_empty.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('02_chat_empty - AI问股空状态', async ({ page }) => {
    await mockAllApis(page, false);
    await page.goto('/chat', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForSelector('[data-testid="chat-workspace"]', { timeout: 15_000 });
    await page.waitForTimeout(1_500);
    await page.screenshot({
      path: path.join(outputDir, '02_chat_empty.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('03_portfolio_empty - 投资组合空状态', async ({ page }) => {
    await mockAllApis(page, false);
    await page.goto('/portfolio', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForSelector('h1, h2, [role="heading"]', { timeout: 15_000 });
    await page.waitForTimeout(1_500);
    await page.screenshot({
      path: path.join(outputDir, '03_portfolio_empty.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('04_backtest_empty - 历史回测空状态', async ({ page }) => {
    await mockAllApis(page, false);
    await page.goto('/backtest', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.getByPlaceholder('按股票代码筛选（留空表示全部）').waitFor({ timeout: 15_000 });
    await page.waitForTimeout(1_500);
    await page.screenshot({
      path: path.join(outputDir, '04_backtest_empty.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('05_settings - 系统设置', async ({ page }) => {
    await mockAllApis(page, false);
    await page.goto('/settings', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.getByRole('heading', { name: '系统设置', exact: true }).waitFor({ timeout: 15_000 });
    await page.waitForTimeout(1_500);
    await page.screenshot({
      path: path.join(outputDir, '05_settings.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });
});

// ── Round 2: Rich data screenshots ───────────────────────────────────────

test.describe('Data-Rich Screenshots (with mock financial data)', () => {
  test('06_home_with_data - 首页含股票数据', async ({ page }) => {
    await mockAllApis(page, true);
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForSelector('[data-testid="home-dashboard"]', { timeout: 15_000 });
    await page.waitForTimeout(2_500);
    await page.screenshot({
      path: path.join(outputDir, '06_home_with_data.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('07_home_report_detail - 首页含分析报告详情', async ({ page }) => {
    await mockAllApis(page, true);
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForSelector('[data-testid="home-dashboard"]', { timeout: 15_000 });
    await page.waitForTimeout(2_000);

    // Click on the first stock bar item (贵州茅台) to load the report.
    // The stock bars are rendered in the history sidebar.
    const maoTaiButton = page.locator('button', { hasText: '贵州茅台' }).first();
    try {
      await maoTaiButton.click({ timeout: 5_000 });
      await page.waitForTimeout(3_000);
    } catch {
      // If clicking fails, just take what we have.
    }

    await page.screenshot({
      path: path.join(outputDir, '07_home_report_detail.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('08_home_with_report_full - 首页报告+全屏', async ({ page }) => {
    await mockAllApis(page, true);
    // Use a larger viewport for a full-width screenshot.
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForSelector('[data-testid="home-dashboard"]', { timeout: 15_000 });
    await page.waitForTimeout(2_000);

    // Try clicking 贵州茅台 to show its report
    const maoBtn = page.locator('button', { hasText: '贵州茅台' }).first();
    try {
      await maoBtn.click({ timeout: 5_000 });
      await page.waitForTimeout(3_000);
    } catch { /* ignore */ }

    await page.screenshot({
      path: path.join(outputDir, '08_home_report_full.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('09_portfolio_with_data - 投资组合含数据', async ({ page }) => {
    await mockAllApis(page, true);
    await page.goto('/portfolio', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.waitForSelector('h1, h2, [role="heading"]', { timeout: 15_000 });
    await page.waitForTimeout(2_000);
    await page.screenshot({
      path: path.join(outputDir, '09_portfolio_with_data.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('10_usage_with_data - Token用量含数据', async ({ page }) => {
    await mockAllApis(page, true);
    await page.goto('/usage', { waitUntil: 'domcontentloaded', timeout: 30_000 });
    await page.getByRole('heading', { name: 'Token 用量监控', exact: true }).waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2_000);
    await page.screenshot({
      path: path.join(outputDir, '10_usage_with_data.png'),
      fullPage: true,
      animations: 'disabled',
    });
  });
});
