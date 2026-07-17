/**
 * Minimal mock API server for frontend demo screenshots.
 * Run: node mock-server.mjs
 * Listens on port 8000 (where Vite proxies /api →).
 */

import http from 'node:http';

const TODAY = '2026-07-17';
const NOW = `${TODAY}T10:30:00+08:00`;

function json(res, data, status = 200) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data, null, 2));
}

const STOCK_BARS = [
  { id: 101, stock_code: '600519', stock_name: '贵州茅台', report_type: 'detailed', sentiment_score: 85, operation_advice: '持有', action: 'hold', action_label: '继续持有', last_analysis_time: `${TODAY}T09:30:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 102, stock_code: '000858', stock_name: '五粮液', report_type: 'detailed', sentiment_score: 72, operation_advice: '观望', action: 'watch', action_label: '等待回调', last_analysis_time: `${TODAY}T09:35:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 103, stock_code: '300750', stock_name: '宁德时代', report_type: 'detailed', sentiment_score: 68, operation_advice: '减仓', action: 'reduce', action_label: '逢高减仓', last_analysis_time: `${TODAY}T09:40:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 104, stock_code: '002594', stock_name: '比亚迪', report_type: 'detailed', sentiment_score: 91, operation_advice: '买入', action: 'buy', action_label: '强烈推荐', last_analysis_time: `${TODAY}T09:25:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 105, stock_code: '601318', stock_name: '中国平安', report_type: 'detailed', sentiment_score: 55, operation_advice: '观望', action: 'watch', action_label: '等待信号', last_analysis_time: `${TODAY}T09:45:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 106, stock_code: '600036', stock_name: '招商银行', report_type: 'detailed', sentiment_score: 78, operation_advice: '持有', action: 'hold', action_label: '估值合理', last_analysis_time: `${TODAY}T09:50:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 107, stock_code: '000333', stock_name: '美的集团', report_type: 'detailed', sentiment_score: 80, operation_advice: '持有', action: 'hold', action_label: '稳健增长', last_analysis_time: `${TODAY}T09:55:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 108, stock_code: '688981', stock_name: '中芯国际', report_type: 'detailed', sentiment_score: 62, operation_advice: '观望', action: 'watch', action_label: '芯片周期待观察', last_analysis_time: `${TODAY}T10:00:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
  { id: 200, stock_code: 'MARKET', stock_name: '大盘复盘', report_type: 'market_review', sentiment_score: 70, operation_advice: '中性偏多', last_analysis_time: `${TODAY}T09:15:00`, model_used: 'claude-sonnet-5-20250922', market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true } },
];

const HISTORY_ITEMS = [
  { id: 101, query_id: 'q-101', stock_code: '600519', stock_name: '贵州茅台', report_type: 'detailed', sentiment_score: 85, operation_advice: '持有', action: 'hold', action_label: '继续持有', created_at: `${TODAY}T09:30:00`, model_used: 'claude-sonnet-5-20250922' },
  { id: 102, query_id: 'q-102', stock_code: '000858', stock_name: '五粮液', report_type: 'detailed', sentiment_score: 72, operation_advice: '观望', action: 'watch', action_label: '等待回调', created_at: `${TODAY}T09:35:00`, model_used: 'claude-sonnet-5-20250922' },
  { id: 103, query_id: 'q-103', stock_code: '300750', stock_name: '宁德时代', report_type: 'detailed', sentiment_score: 68, operation_advice: '减仓', action: 'reduce', action_label: '逢高减仓', created_at: `${TODAY}T09:40:00`, model_used: 'claude-sonnet-5-20250922' },
  { id: 104, query_id: 'q-104', stock_code: '002594', stock_name: '比亚迪', report_type: 'detailed', sentiment_score: 91, operation_advice: '买入', action: 'buy', action_label: '强烈推荐', created_at: `${TODAY}T09:25:00`, model_used: 'claude-sonnet-5-20250922' },
];

const REPORT_MARKDOWN = `# 📊 贵州茅台 (600519) 智能分析报告

> **分析时间**: 2026年7月17日 09:30 | **当前价格**: ¥1,825.50 | **涨跌幅**: +2.35%

---

## 一、核心结论

**综合评分**: 85/100  |  **操作建议**: 🟢 持有待涨  |  **情绪**: 😊 乐观

贵州茅台当前处于上升通道，技术面均线多头排列，MACD金叉向上，成交量温和放大。基本面方面，公司业绩稳健增长，白酒板块整体景气度回升。短期看，节日消费预期支撑股价；中期看，渠道改革红利持续释放。建议继续持有，逢回调可适当加仓。

---

## 二、技术分析

### 均线系统
- **MA5**: ¥1,810  |  **MA10**: ¥1,795  |  **MA20**: ¥1,768  |  **MA60**: ¥1,720
- 均线呈多头排列，短线支撑 MA10 (¥1,795)

### MACD
- DIF: +12.5  |  DEA: +8.3  |  金叉向上，多头动能充足

### 成交量
- 量比: **1.35**（温和放量），近5日均量: 3.2万手 → 今日预估: 4.3万手

---

## 三、基本面分析

| 指标 | 数值 | 行业排名 |
|------|------|----------|
| PE(TTM) | 32.5 | 中位 |
| PB | 11.2 | 偏高 |
| ROE | 31.8% | 领先 |
| 营收增长率 | 15.2% | 领先 |

---

## 四、新闻情绪

1. ✅ 贵州茅台2026Q1营收同比增长15% — 证券时报
2. ✅ 茅台集团启动新一轮渠道改革 — 21世纪经济报道
3. ✅ 白酒板块集体走强 多因素共振 — 上海证券报

---

## 五、操作策略

| 策略 | 价格区间 |
|------|----------|
| 🟢 理想买点 | ¥1,780 - 1,820 |
| 🟡 次级买点 | ¥1,720 - 1,750 |
| 🔴 止损位 | ¥1,680 |
| 🎯 止盈目标 | ¥2,000 - 2,100 |

> ⚠️ 本报告由AI自动生成，仅供学习参考，不构成投资建议。`;

const REPORT_DETAIL = {
  meta: {
    id: 101, query_id: 'q-101', stock_code: '600519', stock_name: '贵州茅台',
    report_type: 'detailed', report_language: 'zh', created_at: `${TODAY}T09:30:00`,
    current_price: 1825.50, change_pct: 2.35, model_used: 'claude-sonnet-5-20250922',
    market_phase_summary: { phase: 'intraday', is_trading_day: true, is_market_open_now: true },
  },
  summary: {
    analysis_summary: '贵州茅台当前处于上升通道，技术面均线多头排列，MACD金叉向上，成交量温和放大。基本面方面，公司业绩稳健增长，白酒板块整体景气度回升。短期看，节日消费预期支撑股价；中期看，渠道改革红利持续释放。建议继续持有，逢回调可适当加仓。',
    operation_advice: '继续持有，回调至1800元附近可加仓',
    action: 'hold', action_label: '持有待涨',
    trend_prediction: '短线震荡偏强，中线看涨',
    sentiment_score: 85, sentiment_label: '乐观',
  },
  strategy: { ideal_buy: '1780-1820', secondary_buy: '1720-1750', stop_loss: '1680', take_profit: '2000-2100' },
  related_boards: [{ name: '白酒', code: 'BK0477' }, { name: '食品饮料', code: 'BK0438' }],
  sector_rankings: { top: [{ name: '白酒', change_pct: 3.2 }], bottom: [{ name: '房地产', change_pct: -1.5 }] },
  news_intel: { items: [
    { title: '贵州茅台2026Q1营收同比增长15%', source: '证券时报', published_at: TODAY, sentiment: 'positive' },
    { title: '茅台集团启动新一轮渠道改革', source: '21世纪经济报道', published_at: TODAY, sentiment: 'positive' },
  ] },
  technical_signals: { ma: '多头排列', macd: '金叉向上', rsi: 62, volume_ratio: 1.35 },
};

// ── Mock Chat Data ────────────────────────────────────────────────────────

const CHAT_SESSIONS = [
  { session_id: 'demo-session-1', title: '贵州茅台技术分析与操作策略', message_count: 6, created_at: `${TODAY}T09:30:00`, last_active: `${TODAY}T10:00:00` },
  { session_id: 'demo-session-2', title: '宁德时代电池板块前景讨论', message_count: 4, created_at: '2026-07-16T14:20:00', last_active: '2026-07-16T15:30:00' },
  { session_id: 'demo-session-3', title: '比亚迪 vs 特斯拉 对比分析', message_count: 8, created_at: '2026-07-15T10:00:00', last_active: '2026-07-16T09:00:00' },
  { session_id: 'demo-session-4', title: '大盘复盘与下周展望', message_count: 3, created_at: '2026-07-14T16:00:00', last_active: '2026-07-14T17:30:00' },
];

const CHAT_MESSAGES = [
  {
    id: 'msg-1',
    role: 'user',
    content: '帮我分析一下贵州茅台(600519)当前的技术面情况，现在适合买入吗？',
    created_at: `${TODAY}T09:30:00`,
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content: `## 📊 贵州茅台 (600519) 技术分析

### 综合评分：85/100  |  建议：🟢 **持有待涨**

---

### 一、技术面分析

**均线系统：**
- MA5（¥1,810）> MA10（¥1,795）> MA20（¥1,768）> MA60（¥1,720）
- 均线呈标准**多头排列**，中期趋势向上明确
- 当前价格 ¥1,825.50 稳稳站在所有均线之上

**MACD：**
- DIF +12.5，DEA +8.3，柱状线正值且持续放大
- **金叉形态确立**，多头动能未衰减

**KDJ：**
- K: 68  D: 55  J: 94
- J值接近超买区（>100），但MACD尚未背离，短期高位震荡属于正常调整

**成交量：**
- 今日量比 1.35，温和放量上行，量价配合健康
- 没有出现放量滞涨或缩量加速等警示信号

---

### 二、短期操作建议

| 策略 | 价格区间 | 逻辑 |
|------|----------|------|
| 🟢 理想买点 | ¥1,780-1,820 | MA20支撑附近 |
| 🟡 次级买点 | ¥1,720-1,750 | MA60强支撑位 |
| 🔴 止损参考 | ¥1,680 | 跌破前低则趋势转弱 |
| 🎯 目标一 | ¥1,900 | 前高阻力 |
| 🎯 目标二 | ¥2,000-2,100 | 趋势延续目标 |

---

### 三、风险提示

> ⚠️ 本分析由AI基于公开数据生成，不构成投资建议。当前J值偏高，短线可能有回调需求，建议等待回踩均线再考虑加仓。`,
    created_at: `${TODAY}T09:30:30`,
  },
  {
    id: 'msg-3',
    role: 'user',
    content: '那茅台的基本面怎么样？最近的财报表现如何？',
    created_at: `${TODAY}T09:35:00`,
  },
  {
    id: 'msg-4',
    role: 'assistant',
    content: `## 📈 贵州茅台基本面速览

### 核心财务指标（2026Q1）

| 指标 | 数值 | 同比 | 行业分位 |
|------|------|------|----------|
| 营业收入 | ¥456.8亿 | +15.2% | 前10% |
| 归母净利润 | ¥248.3亿 | +13.8% | 前5% |
| 毛利率 | 91.8% | +0.3pp | 第1 |
| 净利率 | 54.3% | -0.6pp | 前3% |
| ROE（年化） | 31.8% | +1.2pp | 领先 |
| PE(TTM) | 32.5 | — | 中位偏高 |

---

### 亮点

1. **营收增速超预期**：Q1营收+15.2%，高于市场一致预期的12%，主要受直销比例提升和i茅台平台增长驱动
2. **渠道改革持续深化**：直销占比已达46%，较上年同期提升8个百分点，对终端价格掌控力增强
3. **品牌护城河深厚**：茅台在2000元以上价格带几乎没有竞争对手

### 隐忧

1. **消费税改革风险**：若从量从价调整，可能压缩利润空间
2. **库存周期**：渠道库存水平需要持续跟踪
3. **宏观经济影响**：高端消费受经济下行压力传导存在滞后性

---

### 估值判断

当前32.5倍PE处于近5年的**中位偏低区间**（历史中枢35-40倍），考虑到15%+的业绩增速和行业龙头溢价，**当前估值合理偏低**，具备中长期配置价值。`,
    created_at: `${TODAY}T09:36:00`,
  },
  {
    id: 'msg-5',
    role: 'user',
    content: '好的，那如果我想现在买入，仓位应该怎么控制？',
    created_at: `${TODAY}T09:50:00`,
  },
  {
    id: 'msg-6',
    role: 'assistant',
    content: `## 🎯 仓位管理建议

### 总体仓位框架

基于当前市场环境和茅台估值水平，建议采用**分批建仓**策略：

| 阶段 | 价格区间 | 仓位比例 | 操作 |
|------|----------|----------|------|
| 底仓 | 当前价 ¥1,820±30 | 30% | 建立初始仓位 |
| 加仓一 | 回调至 ¥1,750-1,780 | 30% | MA20支撑加仓 |
| 加仓二 | 回调至 ¥1,700-1,720 | 20% | MA60强支撑加仓 |
| 机动仓 | — | 20% | 保留现金应对波动 |

---

### 风控措施

1. **单票上限**：单只股票不超过总仓位的30%，避免过度集中
2. **止损纪律**：若跌破 ¥1,680（-8%），无条件止损离场
3. **动态止盈**：每上涨10%上移止盈位5%
4. **定期复盘**：每月检查基本面和逻辑是否变化

---

### 关键提醒

> 当前白酒板块整体估值修复中，但个股波动仍不可忽视。建议**分批建仓、保留现金、严格止损**，不要一次性全仓杀入。投资是一场马拉松，不是百米冲刺。`,
    created_at: `${TODAY}T09:52:00`,
  },
];

function handler(req, res) {
  // CORS for XHR from different origin
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, 'http://localhost:8000');
  const path = url.pathname;

  // ── Auth ──
  if (path === '/api/v1/auth/status') {
    return json(res, { auth_enabled: false, logged_in: false, password_set: false, password_changeable: false, setup_state: 'no_password' });
  }

  // ── Setup ──
  if (path === '/api/v1/system/config/setup/status') {
    return json(res, { is_complete: true, checks: [
      { key: 'llm', title: 'LLM 配置', required: true, status: 'ok' },
      { key: 'data_source', title: '数据源配置', required: true, status: 'ok' },
    ] });
  }

  // ── Skills ──
  if (path === '/api/v1/agent/skills') {
    return json(res, { skills: [
      { id: 'default', name: '默认策略', description: '综合分析，多维度评估' },
      { id: 'technical', name: '技术分析策略', description: '侧重K线形态、均线系统' },
      { id: 'value', name: '价值投资策略', description: '侧重PE/PB估值、ROE等基本面' },
    ] });
  }

  // ── Watchlist ──
  if (path === '/api/v1/stocks/watchlist') {
    return json(res, { stock_codes: ['600519', '000858', '300750', '002594', '601318', '600036', '000333', '688981'] });
  }

  // ── Stock bars ──
  if (path === '/api/v1/history/stocks') {
    return json(res, { total: STOCK_BARS.length, items: STOCK_BARS });
  }

  // ── Tasks ──
  if (path === '/api/v1/analysis/tasks') {
    return json(res, { tasks: [] });
  }

  // ── History list ──
  if (path === '/api/v1/history') {
    if (req.method === 'GET') return json(res, { total: HISTORY_ITEMS.length, page: 1, limit: 20, items: HISTORY_ITEMS });
    return json(res, { deleted: 1 });
  }

  // ── History detail / markdown / news ──
  const historyMatch = path.match(/^\/api\/v1\/history\/(\d+)(\/markdown|\/news|\/diagnostics|\/flow)?$/);
  if (historyMatch) {
    const suffix = historyMatch[2];
    if (suffix === '/markdown') return json(res, { content: REPORT_MARKDOWN });
    if (suffix === '/news') return json(res, { total: 0, items: [] });
    if (suffix === '/diagnostics') return json(res, { steps: [], total_duration_ms: 0 });
    if (suffix === '/flow') return json(res, { nodes: [], edges: [] });
    return json(res, REPORT_DETAIL);
  }

  // ── Chat Sessions ──
  if (path === '/api/v1/agent/chat/sessions') {
    return json(res, { sessions: CHAT_SESSIONS });
  }
  const sessionsMatch = path.match(/^\/api\/v1\/agent\/chat\/sessions\/(.+)$/);
  if (sessionsMatch) {
    // Return mock messages for any session ID (so clicking any session shows chat)
    return json(res, { messages: CHAT_MESSAGES });
  }

  // ── Portfolio ──
  if (path.startsWith('/api/v1/portfolio')) {
    return json(res, { accounts: [], total_market_value: 0 });
  }

  // ── Backtest ──
  if (path.startsWith('/api/v1/backtest')) {
    return json(res, { status: 'idle', results: [] });
  }

  // ── Alerts ──
  if (path.startsWith('/api/v1/alerts')) {
    return json(res, { rules: [], total: 0 });
  }

  // ── Decision signals ──
  if (path.startsWith('/api/v1/decision-signals')) {
    return json(res, { signals: [], total: 0 });
  }

  // ── AlphaSift ──
  if (path.startsWith('/api/v1/alphasift')) {
    return json(res, { status: 'idle', results: [] });
  }

  // ── Usage ──
  if (path.startsWith('/api/v1/usage')) {
    return json(res, { total_tokens: 1250000, daily_usage: [{ date: TODAY, tokens: 85000, cost: 2.35 }], models: [] });
  }

  // ── System config ──
  if (path === '/api/v1/system/config') {
    return json(res, { config_version: '1', items: [] });
  }

  if (path === '/api/v1/system/scheduler/status') {
    return json(res, { running: false, next_run: null, last_run: null });
  }

  // ── Agent sessions ──
  if (path.startsWith('/api/v1/agent/sessions')) {
    return json(res, { sessions: [] });
  }

  // Fallback
  json(res, { error: 'not_implemented', message: `Mock: ${path}` }, 404);
}

const server = http.createServer(handler);
server.listen(8000, '127.0.0.1', () => {
  console.log('Mock API server running on http://127.0.0.1:8000');
  console.log('Open http://127.0.0.1:5173 in your browser');
});
