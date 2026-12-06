// =====================================================================
// 公开 API：供 Vue 前端调用
// =====================================================================
const express = require('express');
const { query, queryOne } = require('../db');
const { ok } = require('../util');
const { getClientIp } = require('../util');

const router = express.Router();

// 系统配置
router.get('/system/sysconfig', async (req, res) => {
  const cfg = await queryOne('SELECT * FROM sys_config ORDER BY id ASC LIMIT 1');
  const wx = await query('SELECT * FROM sys_wx WHERE status = 0 ORDER BY sort ASC LIMIT 10');
  const qywx = await query('SELECT * FROM sys_qywx WHERE status = 0 ORDER BY sort ASC LIMIT 10');
  res.json(ok({
    config: cfg || {},
    wx,
    qywx
  }));
});

// 系统配置（兼容 /system/sysconfig 无 /api 前缀与旧格式）
router.get('/sysconfig', async (req, res) => {
  const cfg = await queryOne('SELECT * FROM sys_config ORDER BY id ASC LIMIT 1');
  res.json(ok({ list: cfg ? [cfg] : [] }));
});

// 用户系统信息（兼容 user/getSysInfo）
router.get('/user/getSysInfo', async (req, res) => {
  const cfg = await queryOne('SELECT * FROM sys_config ORDER BY id ASC LIMIT 1');
  res.json(ok(cfg || {}));
});

// 论坛列表
router.get('/forum/list', async (req, res) => {
  const list = await query('SELECT * FROM cms_forum WHERE status = 0 ORDER BY sort ASC, id ASC');
  res.json(ok({ list }));
});

// 论坛详情
router.get('/forum/detail', async (req, res) => {
  const id = parseInt(req.query.id || 0, 10);
  const item = await queryOne('SELECT * FROM cms_forum WHERE id = ?', [id]);
  res.json(ok(item || {}));
});

// 开奖数据
router.get('/open/data', async (req, res) => {
  const gameNo = String(req.query.gameNo || req.query.game_no || '').trim();
  const limit = Math.min(100, parseInt(req.query.limit || 30, 10));
  let where = 'WHERE 1=1', params = [];
  if (gameNo) { where += ' AND game_no = ?'; params.push(gameNo); }
  const list = await query(`SELECT * FROM cms_opendata ${where} ORDER BY action_time DESC, id DESC LIMIT ?`, [...params, limit]);
  res.json(ok({ list }));
});

// 彩种列表
router.get('/game/list', async (req, res) => {
  const list = await query('SELECT * FROM cms_game WHERE enable = 0 ORDER BY sort ASC, id ASC');
  res.json(ok({ list }));
});

// 开奖时间
router.get('/open/time', async (req, res) => {
  const list = await query('SELECT * FROM cms_opentime ORDER BY sort ASC');
  res.json(ok({ list }));
});

// 公告列表
router.get('/notice/list', async (req, res) => {
  const list = await query('SELECT * FROM sys_notice WHERE status = 0 ORDER BY is_top DESC, sort ASC, id DESC LIMIT 50');
  res.json(ok({ list }));
});

// 导航列表
router.get('/nav/list', async (req, res) => {
  const list = await query('SELECT * FROM sys_nav WHERE status = 0 ORDER BY sort ASC');
  res.json(ok({ list }));
});

// 资料类型列表
router.get('/cms/types', async (req, res) => {
  const list = await query('SELECT * FROM cms_type WHERE status = 0 ORDER BY sort ASC, id ASC');
  res.json(ok({ list }));
});

// 资料内容（按类型 + 期号）
router.get('/cms/list', async (req, res) => {
  const typeNo = parseInt(req.query.typeNo || req.query.FType || 0, 10);
  const actionNo = String(req.query.actionNo || '').trim();
  const limit = Math.min(100, parseInt(req.query.limit || 30, 10));
  let where = 'WHERE 1=1', params = [];
  if (typeNo) { where += ' AND type_no = ?'; params.push(typeNo); }
  if (actionNo) { where += ' AND action_no = ?'; params.push(actionNo); }
  const list = await query(`SELECT * FROM cms_content ${where} ORDER BY action_no DESC, sort ASC, id DESC LIMIT ?`, [...params, limit]);
  res.json(ok({ list }));
});

// 图库列表
router.get('/gallery/list', async (req, res) => {
  const forumId = parseInt(req.query.forumId || 0, 10);
  const category = String(req.query.category || '').trim();
  const limit = Math.min(100, parseInt(req.query.limit || 50, 10));
  let where = 'WHERE status = 0', params = [];
  if (forumId) { where += ' AND forum_id = ?'; params.push(forumId); }
  if (category) { where += ' AND category = ?'; params.push(category); }
  const list = await query(`SELECT * FROM cms_forumtuku ${where} ORDER BY sort ASC, id DESC LIMIT ?`, [...params, limit]);
  res.json(ok({ list }));
});

// 广告寻宝
router.get('/gg/list', async (req, res) => {
  const list = await query('SELECT * FROM sys_gg WHERE status = 0 ORDER BY sort ASC');
  res.json(ok({ list }));
});

// 年份生肖图
router.get('/yearzodiac/list', async (req, res) => {
  const list = await query('SELECT * FROM cms_yearzodiac ORDER BY year DESC');
  res.json(ok({ list }));
});

// 生肖五行映射
router.get('/shengxiao/list', async (req, res) => {
  const list = await query('SELECT * FROM cms_shengxiao_num ORDER BY year DESC');
  res.json(ok({ list }));
});

router.get('/wuxing/list', async (req, res) => {
  const list = await query('SELECT * FROM cms_wuxing ORDER BY sort ASC');
  res.json(ok({ list }));
});

// 分享地址
router.get('/share/list', async (req, res) => {
  const list = await query('SELECT * FROM sys_share WHERE status = 0 ORDER BY sort ASC, id ASC');
  res.json(ok({ list }));
});

// 探活
router.get('/ping.txt', (req, res) => res.send('OK'));

module.exports = router;
