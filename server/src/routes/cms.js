// =====================================================================
// CMS 控制器：彩票管理 / 彩票资料 / 手动资料 / 模板 / 图库 / 流量
// =====================================================================
const express = require('express');
const path = require('path');
const { query, queryOne } = require('../db');
const { parsePage, tableResult, ok, fail } = require('../util');
const { requireLogin } = require('../middleware/auth');
const https = require('https');
const http = require('http');

const router = express.Router();
router.use(requireLogin);

// ===== 页面路由 =====
const pages = {
  '/Game': 'game.html',
  '/OpenTime': 'opentime.html',
  '/OpenData': 'opendata.html',
  '/OpenDataxin': 'opendata.html',
  '/HandOpen': 'handopen.html',
  '/CMS': 'cms.html',
  '/CMSSD': 'cmssd.html',
  '/LunarNewYearDate': 'lunar.html',
  '/ShengXiaoSimple': 'shengxiao.html',
  '/WuXingSimple': 'wuxing.html',
  '/Tongbu': 'tongbu.html',
  '/TemplateList': 'templatelist.html',
  '/AddTemplate': 'addtemplate.html',
  '/Forumtuku': 'forumtuku.html',
  '/Forum': 'forum.html',
  '/Video': 'video.html',
  '/TukuBuild': 'tukubuild.html',
  '/TrafficPage': 'trafficpage.html',
  '/TrafficDaily': 'trafficdaily.html',
  '/TrafficIPBan': 'trafficipban.html',
  '/TrafficIp': 'trafficip.html'
};
for (const [route, file] of Object.entries(pages)) {
  router.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, `../public/admin/pages/${file}`));
  });
}

// =====================================================================
// 彩种管理
// =====================================================================
router.get('/GameList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const kw = String(req.query.FName || req.body.FName || '').trim();
  let where = 'WHERE 1=1', params = [];
  if (kw) { where += ' AND (game_no LIKE ? OR game_name LIKE ?)'; params.push(`%${kw}%`, `%${kw}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM cms_game ${where}`, params)).c;
  const list = await query(`SELECT * FROM cms_game ${where} ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/updateFGames', async (req, res) => {
  const { FID, Ffield, Fvalue } = req.body;
  const map = {
    gameNo: 'game_no', gameName: 'game_name',
    FOpenTime: 'FOpenTime', FStartTime: 'FStartTime', FEndTime: 'FEndTime',
    sort: 'sort', enable: 'enable', api_url: 'api_url'
  };
  const col = map[Ffield];
  if (!col) return res.json(fail('非法字段'));
  await query(`UPDATE cms_game SET ${col} = ? WHERE id = ?`, [Fvalue, FID]);
  res.json(ok({}, '更新成功'));
});

router.post('/saveGame', async (req, res) => {
  const b = req.body;
  const v = {
    game_no: b.game_no || '', game_name: b.game_name || '',
    FOpenTime: b.FOpenTime || '', FStartTime: b.FStartTime || '', FEndTime: b.FEndTime || '',
    api_url: b.api_url || ''
  };
  if (b.id) {
    await query('UPDATE cms_game SET game_no=?, game_name=?, FOpenTime=?, FStartTime=?, FEndTime=?, sort=?, enable=?, api_url=? WHERE id=?',
      [v.game_no, v.game_name, v.FOpenTime, v.FStartTime, v.FEndTime, b.sort || 0, b.enable || 0, v.api_url, b.id]);
  } else {
    await query('INSERT INTO cms_game (game_no, game_name, FOpenTime, FStartTime, FEndTime, sort, enable, api_url) VALUES (?,?,?,?,?,?,?,?)',
      [v.game_no, v.game_name, v.FOpenTime, v.FStartTime, v.FEndTime, b.sort || 0, b.enable || 0, v.api_url]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delGame', async (req, res) => {
  await query('DELETE FROM cms_game WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// =====================================================================
// 开奖数据
// =====================================================================
router.get('/OpenDataList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const gameNo = String(req.query.gameNo || req.body.gameNo || '').trim();
  const actionNo = String(req.query.actionNo || req.body.actionNo || '').trim();
  let where = 'WHERE 1=1', params = [];
  if (gameNo) { where += ' AND game_no = ?'; params.push(gameNo); }
  if (actionNo) { where += ' AND action_no LIKE ?'; params.push(`%${actionNo}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM cms_opendata ${where}`, params)).c;
  const list = await query(`SELECT * FROM cms_opendata ${where} ORDER BY action_time DESC, id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/updateFData', async (req, res) => {
  const { FID, Ffield, Fvalue } = req.body;
  const map = {
    lotteryNo: 'lottery_no', actionTime: 'action_time',
    actionNo: 'action_no', states: 'states', gameNo: 'game_no'
  };
  const col = map[Ffield];
  if (!col) return res.json(fail('非法字段'));
  await query(`UPDATE cms_opendata SET ${col} = ? WHERE id = ?`, [Fvalue, FID]);
  res.json(ok({}, '更新成功'));
});

router.post('/DelData', async (req, res) => {
  await query('DELETE FROM cms_opendata WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

router.get('/getGameNo', async (req, res) => {
  const list = await query('SELECT * FROM cms_game WHERE enable = 0 ORDER BY sort ASC, id ASC');
  res.json(ok(list));
});

// 手动录入 / 更新开奖数据
router.post('/saveOpenData', async (req, res) => {
  const b = req.body;
  const gameNo = String(b.game_no || '').trim();
  const actionNo = String(b.action_no || '').trim();
  if (!gameNo || !actionNo) return res.json(fail('彩种和期号必填'));
  const game = await queryOne('SELECT * FROM cms_game WHERE game_no = ?', [gameNo]);
  if (!game) return res.json(fail('彩种编码不存在'));
  const lotteryNo = String(b.lottery_no || '').trim();
  const actionTime = b.action_time ? String(b.action_time) : null;
  const states = String(b.states || '已开奖');
  const exist = await queryOne('SELECT id FROM cms_opendata WHERE game_no=? AND action_no=?', [gameNo, actionNo]);
  if (exist) {
    await query('UPDATE cms_opendata SET lottery_no=?, action_time=?, states=? WHERE id=?',
      [lotteryNo, actionTime, states, exist.id]);
  } else {
    await query('INSERT INTO cms_opendata (gid, game_no, game_name, action_no, lottery_no, action_time, states) VALUES (?,?,?,?,?,?,?)',
      [game.id, gameNo, game.game_name, actionNo, lotteryNo, actionTime, states]);
  }
  res.json(ok({}, exist ? '已更新该期开奖' : '已新增该期开奖'));
});

// =====================================================================
// 开奖时间
// =====================================================================
router.get('/OpenTimeList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM cms_opentime')).c;
  const list = await query('SELECT * FROM cms_opentime ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveOpenTime', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE cms_opentime SET game_no=?, game_name=?, week_day=?, open_time=?, sort=? WHERE id=?',
      [b.game_no || '', b.game_name || '', b.week_day || '', b.open_time || '', b.sort || 0, b.id]);
  } else {
    await query('INSERT INTO cms_opentime (game_no, game_name, week_day, open_time, sort) VALUES (?,?,?,?,?)',
      [b.game_no || '', b.game_name || '', b.week_day || '', b.open_time || '', b.sort || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delOpenTime', async (req, res) => {
  await query('DELETE FROM cms_opentime WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// =====================================================================
// 私彩开奖
// =====================================================================
router.get('/HandOpenList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM cms_handopen')).c;
  const list = await query('SELECT * FROM cms_handopen ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveHandOpen', async (req, res) => {
  const b = req.body;
  await query('INSERT INTO cms_handopen (game_no, game_name, action_no, lottery_no, action_time) VALUES (?,?,?,?,?)',
    [b.game_no || '', b.game_name || '', b.action_no || '', b.lottery_no || '', b.action_time || null]);
  res.json(ok({}, '保存成功'));
});

router.post('/delHandOpen', async (req, res) => {
  await query('DELETE FROM cms_handopen WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// =====================================================================
// 资料分类 & 类型（按分类组织）
// =====================================================================
router.get('/CmsCategories', async (req, res) => {
  const rows = await query(`
    SELECT IFNULL(NULLIF(category,''),'未分类') AS category, COUNT(*) AS count
    FROM cms_type WHERE status = 0
    GROUP BY IFNULL(NULLIF(category,''),'未分类')
    ORDER BY count DESC`);
  res.json(ok(rows));
});

router.get('/CmsTypesByCategory', async (req, res) => {
  const category = String(req.query.category || '').trim();
  let where = 'WHERE status = 0', params = [];
  if (category && category !== '全部') {
    if (category === '未分类') where += " AND (category = '' OR category IS NULL)";
    else { where += ' AND category = ?'; params.push(category); }
  }
  const rows = await query(`SELECT id, type_no, name, category, sort FROM cms_type ${where} ORDER BY sort ASC, id ASC`, params);
  res.json(ok(rows));
});

router.get('/CmsTypeSearch', async (req, res) => {
  const kw = String(req.query.kw || '').trim();
  if (!kw) return res.json(ok([]));
  const rows = await query(
    'SELECT id, type_no, name, category, sort FROM cms_type WHERE status = 0 AND (name LIKE ? OR type_no = ?) ORDER BY sort ASC LIMIT 50',
    [`%${kw}%`, parseInt(kw, 10) || 0]
  );
  res.json(ok(rows));
});

// =====================================================================
// 彩票资料内容
// =====================================================================
router.get('/CMSList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const FType = parseInt(req.query.FType || req.body.FType || 0, 10);
  const actionNo = String(req.query.actionNo || req.body.actionNo || '').trim();
  let where = 'WHERE 1=1', params = [];
  if (FType) { where += ' AND type_no = ?'; params.push(FType); }
  if (actionNo) { where += ' AND action_no LIKE ?'; params.push(`%${actionNo}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM cms_content ${where}`, params)).c;
  const list = await query(`SELECT * FROM cms_content ${where} ORDER BY action_no DESC, sort ASC, id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveCMS', async (req, res) => {
  const b = req.body;
  const v = {
    type_no: b.type_no || 0, type_name: b.type_name || '',
    game_no: b.game_no || '', action_no: b.action_no || '',
    title: b.title || '', content: b.content || '',
    image: b.image || '', author: b.author || ''
  };
  if (b.id) {
    await query('UPDATE cms_content SET type_no=?, type_name=?, game_no=?, action_no=?, title=?, content=?, image=?, author=?, sort=?, status=? WHERE id=?',
      [v.type_no, v.type_name, v.game_no, v.action_no, v.title, v.content, v.image, v.author, b.sort || 0, b.status || 0, b.id]);
  } else {
    await query('INSERT INTO cms_content (type_no, type_name, game_no, action_no, title, content, image, author, sort, status) VALUES (?,?,?,?,?,?,?,?,?,?)',
      [v.type_no, v.type_name, v.game_no, v.action_no, v.title, v.content, v.image, v.author, b.sort || 0, b.status || 0]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delCMS', async (req, res) => {
  await query('DELETE FROM cms_content WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

router.post('/AddCMSByPeriod', async (req, res) => {
  const { FType, actionNo, gameNo } = req.body;
  if (!FType || !actionNo) return res.json(fail('缺少参数'));
  const t = await queryOne('SELECT * FROM cms_type WHERE type_no = ?', [FType]);
  const typeName = t ? t.name : '';
  const exist = await queryOne('SELECT id FROM cms_content WHERE type_no=? AND action_no=? LIMIT 1', [FType, actionNo]);
  if (exist) return res.json(fail('该期号已存在资料'));
  await query('INSERT INTO cms_content (type_no, type_name, game_no, action_no, title, content, author, status) VALUES (?,?,?,?,?,?,?,0)',
    [FType, typeName, gameNo || '', actionNo, `${typeName} - ${actionNo}期`, '', '']);
  res.json(ok({}, '生成成功'));
});

router.post('/GenerateCMSByPeriod', async (req, res) => {
  const { actionNo, gameNo } = req.body;
  if (!actionNo) return res.json(fail('缺少期号'));
  const types = await query('SELECT * FROM cms_type WHERE status = 0');
  let cnt = 0;
  for (const t of types) {
    const exist = await queryOne('SELECT id FROM cms_content WHERE type_no=? AND action_no=? LIMIT 1', [t.type_no, actionNo]);
    if (exist) continue;
    await query('INSERT INTO cms_content (type_no, type_name, game_no, action_no, title, content, author, status) VALUES (?,?,?,?,?,?,?,0)',
      [t.type_no, t.name, gameNo || '', actionNo, `${t.name} - ${actionNo}期`, '', '']);
    cnt++;
  }
  res.json(ok({ count: cnt }, `已生成 ${cnt} 条资料`));
});

router.post('/DeleteCMSByPeriod', async (req, res) => {
  const { actionNo, FType } = req.body;
  if (FType) {
    await query('DELETE FROM cms_content WHERE type_no=? AND action_no=?', [FType, actionNo]);
  } else {
    await query('DELETE FROM cms_content WHERE action_no=?', [actionNo]);
  }
  res.json(ok({}, '删除成功'));
});

router.post('/DeleteRepeatCMSByPeriod', async (req, res) => {
  const { actionNo } = req.body;
  await query(`DELETE c1 FROM cms_content c1 JOIN cms_content c2
    ON c1.type_no = c2.type_no AND c1.action_no = c2.action_no AND c1.id > c2.id
    WHERE c1.action_no = ?`, [actionNo]);
  res.json(ok({}, '去重完成'));
});

// =====================================================================
// 生肖 / 五行
// =====================================================================
router.get('/LunarList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM cms_shengxiao')).c;
  const list = await query('SELECT * FROM cms_shengxiao ORDER BY year DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveLunar', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE cms_shengxiao SET year=?, zodiac=?, remark=? WHERE id=?', [b.year || 0, b.zodiac || '', b.remark || '', b.id]);
  } else {
    await query('INSERT INTO cms_shengxiao (year, zodiac, remark) VALUES (?,?,?)', [b.year || 0, b.zodiac || '', b.remark || '']);
  }
  res.json(ok({}, '保存成功'));
});

router.get('/ShengXiaoList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM cms_shengxiao_num')).c;
  const list = await query('SELECT * FROM cms_shengxiao_num ORDER BY year DESC, id ASC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveShengXiao', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE cms_shengxiao_num SET year=?, zodiac=?, numbers=? WHERE id=?', [b.year || 0, b.zodiac || '', b.numbers || '', b.id]);
  } else {
    await query('INSERT INTO cms_shengxiao_num (year, zodiac, numbers) VALUES (?,?,?)', [b.year || 0, b.zodiac || '', b.numbers || '']);
  }
  res.json(ok({}, '保存成功'));
});

router.get('/WuXingList', async (req, res) => {
  const rows = await query('SELECT * FROM cms_wuxing ORDER BY sort ASC, id ASC');
  res.json(tableResult(rows.length, rows));
});

router.post('/saveWuXing', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE cms_wuxing SET element=?, numbers=?, sort=? WHERE id=?', [b.element || '', b.numbers || '', b.sort || 0, b.id]);
  } else {
    await query('INSERT INTO cms_wuxing (element, numbers, sort) VALUES (?,?,?)', [b.element || '', b.numbers || '', b.sort || 0]);
  }
  res.json(ok({}, '保存成功'));
});

// =====================================================================
// 同步开奖
// =====================================================================
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    const req = mod.get(url, {
      timeout: 25000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
      }
    }, (r) => {
      let body = '';
      r.on('data', (c) => (body += c));
      r.on('end', () => resolve(body));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
  });
}

function normalizePeriod(turn, fallbackYear) {
  const t = String(turn || '').trim();
  if (/^\d{1,4}$/.test(t) && t.length < 7) {
    return String(fallbackYear) + t.padStart(3, '0');
  }
  return t;
}

function parseOpenData(text, game) {
  let json = null;
  try { json = JSON.parse(text); } catch (e) { return []; }
  if (!json) return [];

  const nowYear = new Date().getFullYear();
  const rows = [];
  const data = json.data;

  // 格式A：历史数组
  if (Array.isArray(data)) {
    for (const it of data) {
      const turn = it.turn || it.expect || it.action_no || '';
      let nums = [];
      if (Array.isArray(it.numbers)) {
        nums = it.numbers.map(n => (typeof n === 'object' ? n.num : n)).map(String).filter(Boolean);
      } else if (it.lottery_no || it.opencode || it.code) {
        nums = String(it.lottery_no || it.opencode || it.code).split(/[+,，\s]+/).filter(Boolean);
      }
      const openTime = it.openTime || it.open_time || it.actionTime || it.action_time || '';
      if (!turn || !nums.length) continue;
      let actionTime = null;
      if (openTime) {
        actionTime = /^\d{4}-\d{2}-\d{2}$/.test(openTime) ? `${openTime} ${game.FEndTime || '21:30'}:00` : openTime;
      }
      rows.push({
        action_no: normalizePeriod(turn, openTime ? String(openTime).slice(0, 4) : nowYear),
        lottery_no: nums.join(','),
        action_time: actionTime,
        states: '已开奖'
      });
    }
  }
  // 格式B：最新一期
  else if (data && data.last_data) {
    const d = data.last_data;
    const nums = [];
    for (let i = 1; i <= 7; i++) {
      if (d['code' + i] !== undefined && d['code' + i] !== null) nums.push(String(d['code' + i]));
    }
    if (d.expect && nums.length) {
      const openTime = d.openTime || d.open_time || '';
      rows.push({
        action_no: normalizePeriod(d.expect, openTime ? String(openTime).slice(0, 4) : nowYear),
        lottery_no: nums.join(','),
        action_time: openTime ? (/^\d{4}-\d{2}-\d{2}$/.test(openTime) ? `${openTime} ${game.FEndTime || '21:30'}:00` : openTime) : null,
        states: '已开奖'
      });
    }
  }
  // 格式C：data.list / data.rows
  else if (data && (data.list || data.rows)) {
    for (const it of (data.list || data.rows)) {
      const turn = it.actionNo || it.issue || it.expect || it.qihao || it.turn || '';
      const numsRaw = it.lotteryNo || it.opencode || it.code || it.number || it.numbers || '';
      const nums = Array.isArray(numsRaw) ? numsRaw.map(n => (typeof n === 'object' ? n.num : n)) : String(numsRaw).split(/[+,，\s]+/);
      const openTime = it.actionTime || it.opentime || it.openTime || it.open_time || '';
      if (!turn || !nums.filter(Boolean).length) continue;
      rows.push({
        action_no: normalizePeriod(turn, openTime ? String(openTime).slice(0, 4) : nowYear),
        lottery_no: nums.filter(Boolean).map(String).join(','),
        action_time: openTime || null,
        states: it.states || '已开奖'
      });
    }
  }

  return rows.filter(r => r.action_no && r.lottery_no);
}

router.post('/syncOpenData', async (req, res) => {
  const gameNo = String(req.body.gameNo || '').trim();
  const games = gameNo
    ? await query('SELECT * FROM cms_game WHERE game_no = ?', [gameNo])
    : await query("SELECT * FROM cms_game WHERE enable = 0 AND api_url != ''");
  if (!games.length) {
    return res.json(fail(gameNo ? '该彩种不存在' : '没有已配置采集源的彩种，请先在「采集源URL」填入接口地址'));
  }
  const pending = games.filter(g => g.api_url);
  if (!pending.length) {
    return res.json(fail('该彩种未配置采集源URL，无法同步；可先用「手动录入开奖」'));
  }
  let synced = 0, failed = 0, errMsg = '';
  for (const g of pending) {
    try {
      const year = new Date().getFullYear();
      const url = g.api_url.replace(/\{year\}/g, String(year));
      const data = await fetchUrl(url);
      const results = parseOpenData(data, g);
      if (!results.length) { failed++; errMsg = '返回数据为空或格式不识别'; continue; }
      for (const r of results) {
        const exist = await queryOne('SELECT id FROM cms_opendata WHERE game_no=? AND action_no=?', [g.game_no, r.action_no]);
        if (exist) continue;
        await query('INSERT INTO cms_opendata (gid, game_no, game_name, action_no, lottery_no, action_time, states) VALUES (?,?,?,?,?,?,?)',
          [g.id, g.game_no, g.game_name, r.action_no, r.lottery_no, r.action_time, r.states]);
        synced++;
      }
    } catch (e) {
      failed++;
      errMsg = e.message;
      console.error('同步失败', g.game_no, e.message);
    }
  }
  let msg = `同步完成，新增 ${synced} 条`;
  if (failed) msg += `；${failed} 个彩种失败${errMsg ? '（' + errMsg + '）' : ''}`;
  res.json(ok({ synced, failed }, msg));
});

// =====================================================================
// 论坛导航
// =====================================================================
router.get('/ForumList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const kw = String(req.query.FName || req.body.FName || '').trim();
  let where = 'WHERE 1=1', params = [];
  if (kw) { where += ' AND (name LIKE ? OR category LIKE ?)'; params.push(`%${kw}%`, `%${kw}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM cms_forum ${where}`, params)).c;
  const list = await query(`SELECT * FROM cms_forum ${where} ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveForum', async (req, res) => {
  const b = req.body;
  const v = {
    name: b.name || '', url: b.url || '', icon: b.icon || '',
    desc: b.desc || '', category: b.category || '',
    sort: b.sort || 0, status: b.status || 0
  };
  if (b.id) {
    await query('UPDATE cms_forum SET name=?, url=?, icon=?, `desc`=?, category=?, sort=?, status=? WHERE id=?',
      [v.name, v.url, v.icon, v.desc, v.category, v.sort, v.status, b.id]);
  } else {
    await query('INSERT INTO cms_forum (name, url, icon, `desc`, category, sort, status) VALUES (?,?,?,?,?,?,?)',
      [v.name, v.url, v.icon, v.desc, v.category, v.sort, v.status]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delForum', async (req, res) => {
  await query('DELETE FROM cms_forum WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// =====================================================================
// 视频管理（forumtuku 中 category='video'）
// =====================================================================
router.get('/VideoList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const kw = String(req.query.FName || req.body.FName || '').trim();
  let where = "WHERE category = 'video'", params = [];
  if (kw) { where += ' AND title LIKE ?'; params.push(`%${kw}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM cms_forumtuku ${where}`, params)).c;
  const list = await query(`SELECT * FROM cms_forumtuku ${where} ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveVideo', async (req, res) => {
  const b = req.body;
  const v = {
    title: b.title || '', image: b.image || '', url: b.url || '',
    sort: b.sort || 0, status: b.status || 0
  };
  if (b.id) {
    await query("UPDATE cms_forumtuku SET title=?, image=?, url=?, sort=?, status=? WHERE id=? AND category='video'",
      [v.title, v.image, v.url, v.sort, v.status, b.id]);
  } else {
    await query("INSERT INTO cms_forumtuku (title, image, url, category, forum_id, sort, status) VALUES (?,?,?,'video',0,?,?)",
      [v.title, v.image, v.url, v.sort, v.status]);
  }
  res.json(ok({}, '保存成功'));
});

// =====================================================================
// 图库列表
// =====================================================================
router.get('/ForumtukuList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const kw = String(req.query.FName || req.body.FName || '').trim();
  let where = "WHERE category <> 'video'", params = [];
  if (kw) { where += ' AND title LIKE ?'; params.push(`%${kw}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM cms_forumtuku ${where}`, params)).c;
  const list = await query(`SELECT * FROM cms_forumtuku ${where} ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveForumtuku', async (req, res) => {
  const b = req.body;
  const v = {
    title: b.title || '', image: b.image || '', url: b.url || '',
    category: b.category || '', forum_id: b.forum_id || 0,
    sort: b.sort || 0, status: b.status || 0
  };
  if (b.id) {
    await query('UPDATE cms_forumtuku SET title=?, image=?, url=?, category=?, forum_id=?, sort=?, status=? WHERE id=?',
      [v.title, v.image, v.url, v.category, v.forum_id, v.sort, v.status, b.id]);
  } else {
    await query('INSERT INTO cms_forumtuku (title, image, url, category, forum_id, sort, status) VALUES (?,?,?,?,?,?,?)',
      [v.title, v.image, v.url, v.category, v.forum_id, v.sort, v.status]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delForumtuku', async (req, res) => {
  await query('DELETE FROM cms_forumtuku WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// =====================================================================
// 模板管理（接口名 TemplateDataList，避免与页面路由 /TemplateList 冲突）
// =====================================================================
router.get('/TemplateDataList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const kw = String(req.query.FName || req.body.FName || '').trim();
  let where = 'WHERE 1=1', params = [];
  if (kw) { where += ' AND name LIKE ?'; params.push(`%${kw}%`); }
  const total = (await queryOne(`SELECT COUNT(*) c FROM cms_template ${where}`, params)).c;
  const list = await query(`SELECT * FROM cms_template ${where} ORDER BY sort ASC, id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveTemplate', async (req, res) => {
  const b = req.body;
  const v = {
    name: b.name || '', type: b.type || '', content: b.content || '',
    remark: b.remark || '', sort: b.sort || 0, status: b.status || 0
  };
  if (b.id) {
    await query('UPDATE cms_template SET name=?, type=?, content=?, remark=?, sort=?, status=? WHERE id=?',
      [v.name, v.type, v.content, v.remark, v.sort, v.status, b.id]);
  } else {
    await query('INSERT INTO cms_template (name, type, content, remark, sort, status) VALUES (?,?,?,?,?,?)',
      [v.name, v.type, v.content, v.remark, v.sort, v.status]);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delTemplate', async (req, res) => {
  await query('DELETE FROM cms_template WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

// =====================================================================
// 流量统计 / IP 封禁
// =====================================================================
router.get('/TrafficList', async (req, res) => {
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

router.get('/IPBanList', async (req, res) => {
  const { page, limit, offset } = parsePage(req);
  const total = (await queryOne('SELECT COUNT(*) c FROM traffic_ipban')).c;
  const list = await query('SELECT * FROM traffic_ipban ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
  res.json(tableResult(total, list));
});

router.post('/saveIPBan', async (req, res) => {
  const b = req.body;
  if (b.id) {
    await query('UPDATE traffic_ipban SET ip=?, reason=? WHERE id=?', [b.ip || '', b.reason || '', b.id]);
  } else {
    await query('INSERT INTO traffic_ipban (ip, reason) VALUES (?,?)', [b.ip || '', b.reason || '']);
  }
  res.json(ok({}, '保存成功'));
});

router.post('/delIPBan', async (req, res) => {
  await query('DELETE FROM traffic_ipban WHERE id = ?', [req.body.id]);
  res.json(ok({}, '删除成功'));
});

module.exports = router;