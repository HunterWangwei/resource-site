// =====================================================================
// 配置项
// =====================================================================
module.exports = {
  port: process.env.PORT || 5239,
  sessionSecret: process.env.SESSION_SECRET || 'jcvip-admin-secret-2026',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'jcvip',
    password: process.env.DB_PASSWORD || 'jcvip123456',
    database: process.env.DB_NAME || 'jcvip',
    waitForConnections: true,
    connectionLimit: 20,
    charset: 'utf8mb4'
  },
  // 开奖数据采集源（同步开奖功能使用）
  syncSource: process.env.SYNC_SOURCE || '',
  // 密码盐
  pwdSalt: 'jcvip@2026'
};
