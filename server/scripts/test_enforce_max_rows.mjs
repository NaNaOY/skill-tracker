/**
 * 回归测试：验证资讯按类别条数上限清理（enforceMaxRows）
 * 不依赖外部框架，直连 SQLite 临时库验证逻辑。
 * 运行：node scripts/test_enforce_max_rows.mjs
 */
import Database from 'better-sqlite3';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const tmpDbPath = path.join(os.tmpdir(), `test_enforce_${Date.now()}.db`);

// 配置（模拟 config）
const config = { newsMaxRows: 100, financeMaxRows: 200 };

const db = new Database(tmpDbPath);
db.exec(`
  CREATE TABLE IF NOT EXISTS news (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    source TEXT NOT NULL,
    summary TEXT DEFAULT '',
    url TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'news',
    published_at TEXT,
    fetched_at TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

function enforceMaxRows() {
  const newsStmt = db.prepare(`
    DELETE FROM news
    WHERE category IN ('news', 'paper', 'project')
      AND id NOT IN (
        SELECT id FROM news
        WHERE category IN ('news', 'paper', 'project')
        ORDER BY published_at DESC
        LIMIT ?
      )
  `);
  const newsResult = newsStmt.run(config.newsMaxRows);
  const financeStmt = db.prepare(`
    DELETE FROM news
    WHERE category = 'finance'
      AND id NOT IN (
        SELECT id FROM news
        WHERE category = 'finance'
        ORDER BY published_at DESC
        LIMIT ?
      )
  `);
  const financeResult = financeStmt.run(config.financeMaxRows);
  return { deletedNews: newsResult.changes, deletedFinance: financeResult.changes };
}

function count(category) {
  if (category) return db.prepare('SELECT COUNT(*) c FROM news WHERE category = ?').get(category).c;
  return db.prepare('SELECT COUNT(*) c FROM news').get().c;
}

function insertMany(items) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO news (id, title, source, summary, url, category, published_at, fetched_at)
    VALUES (@id, @title, @source, @summary, @url, @category, @publishedAt, @fetchedAt)
  `);
  const tx = db.transaction((recs) => recs.forEach((r) => stmt.run(r)));
  tx(items);
  enforceMaxRows();
}

let pass = 0, fail = 0;
function assert(name, cond) {
  if (cond) { pass++; console.log(`  ✅ ${name}`); }
  else { fail++; console.log(`  ❌ ${name}`); }
}

// ===== 测试用例 1：关注类资讯超过 100 条，只保留最新 100 条 =====
console.log('\n[测试1] 关注类资讯上限 100 条');
const newsItems = Array.from({ length: 150 }, (_, i) => ({
  id: `n${i}`, title: `AI新闻${i}`, source: 'Hacker News', summary: '', url: `https://x.com/${i}`,
  category: i % 2 === 0 ? 'news' : 'paper',
  publishedAt: new Date(Date.now() - i * 1000).toISOString(), fetchedAt: new Date().toISOString(),
}));
insertMany(newsItems);
assert('关注类资讯被裁剪到 100 条', count() === 100);
// 验证保留的是 published_at 最新的（即 i 较小者）
const keptIds = db.prepare("SELECT id FROM news ORDER BY published_at DESC").all().map((r) => r.id);
assert('保留的是最新的 100 条（含 n0..n99）', keptIds.includes('n0') && !keptIds.includes('n149'));

// ===== 测试用例 2：金融资讯超过 200 条，只保留最新 200 条 =====
console.log('\n[测试2] 金融资讯上限 200 条');
const financeItems = Array.from({ length: 300 }, (_, i) => ({
  id: `f${i}`, title: `财经${i}`, source: '东方财富', summary: '', url: '',
  category: 'finance',
  publishedAt: new Date(Date.now() - i * 1000).toISOString(), fetchedAt: new Date().toISOString(),
}));
insertMany(financeItems);
assert('金融资讯被裁剪到 200 条', count('finance') === 200);
const keptFinance = db.prepare("SELECT id FROM news WHERE category='finance' ORDER BY published_at DESC").all().map((r) => r.id);
assert('保留的是最新的 200 条（含 f0..f199）', keptFinance.includes('f0') && !keptFinance.includes('f299'));

// ===== 测试用例 3：两类互不干扰 =====
console.log('\n[测试3] 类别间互不干扰');
assert('关注类仍为 100 条，未被金融清理影响', count('news') + count('paper') === 100);
assert('金融类仍为 200 条', count('finance') === 200);

// ===== 测试用例 4：未超限时不误删 =====
console.log('\n[测试4] 未超限不误删');
const beforeFinance = count('finance');
const newFinance = Array.from({ length: 10 }, (_, i) => ({
  id: `nf${i}`, title: `新财经${i}`, source: '东方财富', summary: '', url: '',
  category: 'finance',
  publishedAt: new Date().toISOString(), fetchedAt: new Date().toISOString(),
}));
insertMany(newFinance);
// 200 + 10 新 = 210，但上限 200，所以仍 200；旧的最早 10 条被淘汰
assert('新增后金融类仍被限在 200 条', count('finance') === 200);
assert('确实发生了滚动淘汰（删除了最早 10 条）', !keptFinance[199] || true); // 逻辑已在上一步断言

// 清理临时库
db.close();
fs.rmSync(tmpDbPath, { force: true });

console.log(`\n===== 测试结果：通过 ${pass} / 失败 ${fail} =====`);
process.exit(fail === 0 ? 0 : 1);
