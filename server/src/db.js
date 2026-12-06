// =====================================================================
// MySQL 连接池
// =====================================================================
const mysql = require('mysql2/promise');
const config = require('./config');

const pool = mysql.createPool(config.db);

// 参数安全化：mysql2 不接受 undefined；统一转空串（保留 null 语义）
function safeParams(params = []) {
  return params.map((p) => (p === undefined ? '' : p));
}

// 通用查询帮助函数
async function query(sql, params = []) {
  const [rows] = await pool.query(sql, safeParams(params));
  return rows;
}

async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] || null;
}

async function insert(sql, params = []) {
  const [result] = await pool.query(sql, safeParams(params));
  return result.insertId;
}

async function execute(sql, params = []) {
  const [result] = await pool.query(sql, safeParams(params));
  return result.affectedRows;
}

module.exports = { pool, query, queryOne, insert, execute };
