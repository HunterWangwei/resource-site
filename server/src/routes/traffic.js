// =====================================================================
// Traffic 控制器：流量统计、IP 封禁检查（含公开埋点）
// =====================================================================
const express = require('express');
const { query, queryOne } = require('../db');
const { parsePage, tableResult, ok, getClientIp } = require('../util');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

// 公开埋点：前端上报访问
router.get('/Report', async (req, res) => {
  const pagePath = String(req.query.pagePath || req.query.path || '');
  const referer = String(req.headers.referer || '');
  const ua = String(req.headers['user-agent'] || '');
  const ip = getClientIp(req);
  try {
    await query('INSERT INTO traffic_stat (ip, path, referer, ua) VALUES (?,?,?,?)', [ip, pagePath, referer, ua]);
    // 每日统计聚合
    const day = new Date().toISOString().slice(0, 10);
    const exist = await queryOne('SELECT id FROM traffic_daily WHERE day = ?', [day]);
    if (exist) {
      await query('UPDATE traffic_daily SET pv = pv + 1 WHERE day = ?', [day]);
    } else {
      await query('INSERT INTO traffic_daily (day, pv, uv, ip_count) VALUES (?,1,1,1)', [day]);
    }
  } catch (e) {
    // 埋点失败不影响业务
  }
  res.status(204).end();
});

// 公开接口：检查 IP 是否被封禁
router.get('/CheckIpBan', async (req, res) => {
  const ip = getClientIp(req);
  const banned = await queryOne('SELECT id FROM traffic_ipban WHERE ip = ? LIMIT 1', [ip]);
  res.json({ banned: !!banned, ip });
});

// ===== 以下为后台管理接口 =====
router.use(requireLogin);

router.get('/TrafficPageList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM traffic_stat')).c;
  const list = await query('SELECT * FROM traffic_stat ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.get('/TrafficDailyList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM traffic_daily')).c;
  const list = await query('SELECT * FROM traffic_daily ORDER BY day DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.get('/TrafficIpList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const rows = await query(`
    SELECT ip, COUNT(*) AS visit_count, MAX(visit_time) AS last_time 
    FROM traffic_stat GROUP BY ip ORDER BY visit_count DESC LIMIT ? OFFSET ?`, [limit, offset]);
  const total = (await queryOne('SELECT COUNT(DISTINCT ip) c FROM traffic_stat')).c;
  res.json(tableResult(total, rows));
});

router.get('/IPBanList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM traffic_ipban')).c;
  const list = await query('SELECT * FROM traffic_ipban ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveIPBan', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE traffic_ipban SET ip=?, reason=? WHERE id=?', [b.ip, b.reason, b.id]);
  } else {
    await query('INSERT INTO traffic_ipban (ip, reason) VALUES (?,?)', [b.ip, b.reason]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delIPBan', async (req, res) => {
  await query('DELETE FROM traffic_ipban WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

module.exports = router;
