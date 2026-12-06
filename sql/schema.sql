-- =====================================================================
-- 六合彩图库论坛 / 嘉诚科技多合一系统 数据库结构
-- 目标数据库: MySQL 8.x (兼容 MariaDB 10.6+)
-- 字符集: utf8mb4
-- =====================================================================
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `jcvip` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `jcvip`;

-- ---------------------------------------------------------------------
-- 1. 管理员用户表 (用户管理)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username`    VARCHAR(50)  NOT NULL COMMENT '登录账号',
  `password`    VARCHAR(100) NOT NULL COMMENT '登录密码(密文)',
  `security_code` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '固定安全码',
  `google_secret` VARCHAR(64) NOT NULL DEFAULT '' COMMENT '谷歌验证密钥(空=不启用)',
  `nickname`    VARCHAR(50)  NOT NULL DEFAULT '' COMMENT '昵称',
  `role`        TINYINT      NOT NULL DEFAULT 1 COMMENT '角色:1管理员 2普通',
  `status`      TINYINT      NOT NULL DEFAULT 0 COMMENT '0启用 1禁用',
  `last_login_ip` VARCHAR(50) NOT NULL DEFAULT '',
  `last_login_time` DATETIME NULL,
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='管理员用户';

-- ---------------------------------------------------------------------
-- 2. 菜单表 (菜单管理)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_menu`;
CREATE TABLE `sys_menu` (
  `id`        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `parent_id` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '父级ID(0=顶级)',
  `title`     VARCHAR(50) NOT NULL COMMENT '菜单名称',
  `url`       VARCHAR(200) NOT NULL DEFAULT '' COMMENT '跳转地址',
  `icon`      VARCHAR(50) NOT NULL DEFAULT '' COMMENT '图标',
  `sort`      INT NOT NULL DEFAULT 0 COMMENT '排序(小靠前)',
  `status`    TINYINT NOT NULL DEFAULT 0 COMMENT '0显示 1隐藏',
  PRIMARY KEY (`id`),
  KEY `idx_parent` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='后台菜单';

-- ---------------------------------------------------------------------
-- 3. 系统设置表 (系统设置)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_config`;
CREATE TABLE `sys_config` (
  `id`            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `FSiteName`     VARCHAR(100) NOT NULL DEFAULT '六合彩图库论坛' COMMENT '网站名称',
  `FSiteURL`      VARCHAR(200) NOT NULL DEFAULT '' COMMENT '网站地址',
  `FKeyWords`     VARCHAR(500) NOT NULL DEFAULT '' COMMENT '关键词',
  `FDescription`  VARCHAR(500) NOT NULL DEFAULT '' COMMENT '描述',
  `FService`      VARCHAR(200) NOT NULL DEFAULT '' COMMENT '客服联系方式',
  `FAndroidUrl`   VARCHAR(200) NOT NULL DEFAULT '' COMMENT '安卓下载地址',
  `FiOSUrl`       VARCHAR(200) NOT NULL DEFAULT '' COMMENT '苹果下载地址',
  `FTJjs`         TEXT COMMENT '统计JS代码',
  `Websitestatus` TINYINT NOT NULL DEFAULT 0 COMMENT '0正常 1关闭(维护)',
  `FIsWX`         TINYINT NOT NULL DEFAULT 0 COMMENT '微信号开关 0关1开',
  `FIsQyWX`       TINYINT NOT NULL DEFAULT 0 COMMENT '企业微信开关 0关1开',
  `FIsGg`         TINYINT NOT NULL DEFAULT 0 COMMENT '公告开关 0关1开',
  `ImageToggle`   TINYINT NOT NULL DEFAULT 1 COMMENT '图片开关 0关1开',
  `FPingUrl`      VARCHAR(200) NOT NULL DEFAULT '/ping.txt' COMMENT '探活地址',
  `FMaintenanceTip` VARCHAR(500) NOT NULL DEFAULT '网站维护中，请稍后再来' COMMENT '维护提示',
  `update_time`   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统设置';

-- ---------------------------------------------------------------------
-- 4. 公告中心
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_notice`;
CREATE TABLE `sys_notice` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`       VARCHAR(200) NOT NULL COMMENT '公告标题',
  `content`     TEXT COMMENT '公告内容',
  `sort`        INT NOT NULL DEFAULT 0,
  `status`      TINYINT NOT NULL DEFAULT 0 COMMENT '0显示 1隐藏',
  `is_top`      TINYINT NOT NULL DEFAULT 0 COMMENT '0普通 1置顶',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='公告中心';

-- ---------------------------------------------------------------------
-- 5. 微信号管理
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_wx`;
CREATE TABLE `sys_wx` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `wx_id`    VARCHAR(50) NOT NULL DEFAULT '' COMMENT '微信号',
  `name`     VARCHAR(50) NOT NULL DEFAULT '' COMMENT '备注名称',
  `image`    VARCHAR(300) NOT NULL DEFAULT '' COMMENT '二维码图片',
  `tip`      VARCHAR(200) NOT NULL DEFAULT '' COMMENT '展示文案',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0 COMMENT '0显示 1隐藏',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='微信号管理';

-- ---------------------------------------------------------------------
-- 6. 企业微信管理
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_qywx`;
CREATE TABLE `sys_qywx` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `wx_id`    VARCHAR(50) NOT NULL DEFAULT '' COMMENT '企业微信号/群',
  `name`     VARCHAR(50) NOT NULL DEFAULT '' COMMENT '备注名称',
  `image`    VARCHAR(300) NOT NULL DEFAULT '' COMMENT '二维码图片',
  `tip`      VARCHAR(200) NOT NULL DEFAULT '' COMMENT '展示文案',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='企业微信管理';

-- ---------------------------------------------------------------------
-- 7. 导航管理
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_nav`;
CREATE TABLE `sys_nav` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`     VARCHAR(50) NOT NULL COMMENT '导航名称',
  `url`      VARCHAR(300) NOT NULL DEFAULT '' COMMENT '跳转地址',
  `icon`     VARCHAR(200) NOT NULL DEFAULT '' COMMENT '图标',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='导航管理';

-- ---------------------------------------------------------------------
-- 8. 前端白名单
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_whitelist`;
CREATE TABLE `sys_whitelist` (
  `id`      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `domain`  VARCHAR(200) NOT NULL COMMENT '域名/IP',
  `remark`  VARCHAR(200) NOT NULL DEFAULT '' COMMENT '备注',
  `status`  TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='前端白名单';

-- ---------------------------------------------------------------------
-- 9. 分享地址
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_share`;
CREATE TABLE `sys_share` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`    VARCHAR(100) NOT NULL COMMENT '标题',
  `url`      VARCHAR(300) NOT NULL DEFAULT '' COMMENT '分享地址',
  `remark`   VARCHAR(200) NOT NULL DEFAULT '',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分享地址';

-- ---------------------------------------------------------------------
-- 10. 机器人 (Telegram)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_robot`;
CREATE TABLE `sys_robot` (
  `id`          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `bot_token`   VARCHAR(200) NOT NULL DEFAULT '' COMMENT 'Bot Token',
  `chat_id`     VARCHAR(100) NOT NULL DEFAULT '' COMMENT 'Chat ID',
  `enable`      TINYINT NOT NULL DEFAULT 0 COMMENT '0关 1开',
  `remark`      VARCHAR(200) NOT NULL DEFAULT '',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='机器人';

-- ---------------------------------------------------------------------
-- 11. 类目 / 资料类型 (类目管理 + 彩票资料类型)
--     FType 即原系统 CMS 的 FType 参数 (48~320 等)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_type`;
CREATE TABLE `cms_type` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `parent_id` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '父类目(0=顶级)',
  `type_no`  INT NOT NULL DEFAULT 0 COMMENT '资料类型编号 FType',
  `name`     VARCHAR(100) NOT NULL COMMENT '名称',
  `category` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '分类(生肖类/绝杀类/平特复式/玄机解特等)',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0 COMMENT '0启用 1停用',
  PRIMARY KEY (`id`),
  KEY `idx_type_no` (`type_no`),
  KEY `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='类目/资料类型';

-- ---------------------------------------------------------------------
-- 12. 彩种列表 (彩票管理)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_game`;
CREATE TABLE `cms_game` (
  `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `game_no`    VARCHAR(50) NOT NULL COMMENT '彩种编码',
  `game_name`  VARCHAR(50) NOT NULL COMMENT '彩种名称',
  `FOpenTime`  VARCHAR(100) NOT NULL DEFAULT '' COMMENT '开奖日期说明',
  `FStartTime` VARCHAR(20) NOT NULL DEFAULT '' COMMENT '开始刷新时间',
  `FEndTime`   VARCHAR(20) NOT NULL DEFAULT '' COMMENT '结束刷新时间',
  `sort`       INT NOT NULL DEFAULT 0 COMMENT '越小越靠前',
  `enable`     TINYINT NOT NULL DEFAULT 0 COMMENT '0显示 1不显示',
  `api_url`    VARCHAR(300) NOT NULL DEFAULT '' COMMENT '开奖采集源地址',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_game_no` (`game_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='彩种列表';

-- ---------------------------------------------------------------------
-- 13. 开奖数据
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_opendata`;
CREATE TABLE `cms_opendata` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `gid`         INT UNSIGNED NOT NULL COMMENT '彩种ID',
  `game_no`     VARCHAR(50) NOT NULL COMMENT '彩种编码',
  `game_name`   VARCHAR(50) NOT NULL DEFAULT '' COMMENT '彩种名称',
  `action_no`   VARCHAR(50) NOT NULL COMMENT '期号',
  `lottery_no`  VARCHAR(200) NOT NULL DEFAULT '' COMMENT '开奖号码',
  `action_time` DATETIME NULL COMMENT '开奖时间',
  `states`      VARCHAR(20) NOT NULL DEFAULT '0' COMMENT '开奖状态',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_game_period` (`game_no`, `action_no`),
  KEY `idx_gid` (`gid`),
  KEY `idx_time` (`action_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='开奖数据';

-- ---------------------------------------------------------------------
-- 14. 开奖时间
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_opentime`;
CREATE TABLE `cms_opentime` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `game_no`  VARCHAR(50) NOT NULL COMMENT '彩种编码',
  `game_name` VARCHAR(50) NOT NULL DEFAULT '',
  `week_day` VARCHAR(20) NOT NULL DEFAULT '' COMMENT '开奖星期',
  `open_time` VARCHAR(20) NOT NULL DEFAULT '' COMMENT '开奖时间',
  `sort`     INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_game` (`game_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='开奖时间';

-- ---------------------------------------------------------------------
-- 15. 彩票资料内容 (CMS 资料, 按 FType + 期号)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_content`;
CREATE TABLE `cms_content` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `type_no`     INT NOT NULL COMMENT '资料类型编号 FType',
  `type_name`   VARCHAR(100) NOT NULL DEFAULT '' COMMENT '资料类型名称',
  `game_no`     VARCHAR(50) NOT NULL DEFAULT '' COMMENT '彩种编码',
  `action_no`   VARCHAR(50) NOT NULL DEFAULT '' COMMENT '期号',
  `title`       VARCHAR(200) NOT NULL DEFAULT '' COMMENT '标题',
  `content`     MEDIUMTEXT COMMENT '内容(HTML/文本)',
  `image`       VARCHAR(500) NOT NULL DEFAULT '' COMMENT '图片',
  `author`      VARCHAR(100) NOT NULL DEFAULT '' COMMENT '作者/来源',
  `sort`        INT NOT NULL DEFAULT 0,
  `status`      TINYINT NOT NULL DEFAULT 0 COMMENT '0显示 1隐藏',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_type_period` (`type_no`, `action_no`),
  KEY `idx_type` (`type_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='彩票资料内容';

-- ---------------------------------------------------------------------
-- 16. 私彩开奖 / 手动开奖
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_handopen`;
CREATE TABLE `cms_handopen` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `game_no`     VARCHAR(50) NOT NULL COMMENT '彩种编码',
  `game_name`   VARCHAR(50) NOT NULL DEFAULT '',
  `action_no`   VARCHAR(50) NOT NULL DEFAULT '' COMMENT '期号',
  `lottery_no`  VARCHAR(200) NOT NULL DEFAULT '' COMMENT '开奖号码',
  `action_time` DATETIME NULL,
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='私彩开奖';

-- ---------------------------------------------------------------------
-- 17. 生肖年份 (生肖年份/号码生肖配置)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_shengxiao`;
CREATE TABLE `cms_shengxiao` (
  `id`      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `year`    INT NOT NULL COMMENT '年份',
  `zodiac`  VARCHAR(10) NOT NULL COMMENT '生肖',
  `remark`  VARCHAR(100) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_year` (`year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='生肖年份';

-- 号码→生肖映射 (可配置)
DROP TABLE IF EXISTS `cms_shengxiao_num`;
CREATE TABLE `cms_shengxiao_num` (
  `id`      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `year`    INT NOT NULL COMMENT '年份',
  `zodiac`  VARCHAR(10) NOT NULL COMMENT '生肖',
  `numbers` VARCHAR(200) NOT NULL DEFAULT '' COMMENT '对应号码(逗号分隔)',
  PRIMARY KEY (`id`),
  KEY `idx_year` (`year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='号码生肖映射';

-- ---------------------------------------------------------------------
-- 18. 号码五行
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_wuxing`;
CREATE TABLE `cms_wuxing` (
  `id`      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `element` VARCHAR(10) NOT NULL COMMENT '五行',
  `numbers` VARCHAR(200) NOT NULL DEFAULT '' COMMENT '对应号码',
  `sort`    INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='号码五行';

-- ---------------------------------------------------------------------
-- 19. 年份生肖图
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_yearzodiac`;
CREATE TABLE `cms_yearzodiac` (
  `id`      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `year`    INT NOT NULL COMMENT '年份',
  `zodiac`  VARCHAR(10) NOT NULL DEFAULT '',
  `image`   VARCHAR(500) NOT NULL DEFAULT '' COMMENT '生肖图',
  `sort`    INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='年份生肖图';

-- ---------------------------------------------------------------------
-- 20. 论坛列表 (前端论坛聚合列表)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_forum`;
CREATE TABLE `cms_forum` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`     VARCHAR(100) NOT NULL COMMENT '论坛名称',
  `url`      VARCHAR(300) NOT NULL DEFAULT '' COMMENT '跳转地址',
  `icon`     VARCHAR(300) NOT NULL DEFAULT '' COMMENT '图标',
  `desc`     VARCHAR(200) NOT NULL DEFAULT '' COMMENT '描述',
  `category` VARCHAR(50) NOT NULL DEFAULT '' COMMENT '分类',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='论坛列表';

-- ---------------------------------------------------------------------
-- 21. 图库列表 (图库/图片)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_forumtuku`;
CREATE TABLE `cms_forumtuku` (
  `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`     VARCHAR(200) NOT NULL DEFAULT '' COMMENT '标题',
  `image`     VARCHAR(500) NOT NULL DEFAULT '' COMMENT '图片地址',
  `url`       VARCHAR(500) NOT NULL DEFAULT '' COMMENT '跳转地址',
  `category`  VARCHAR(50) NOT NULL DEFAULT '' COMMENT '分类',
  `forum_id`  INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '所属论坛',
  `sort`      INT NOT NULL DEFAULT 0,
  `status`    TINYINT NOT NULL DEFAULT 0,
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_forum` (`forum_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图库列表';

-- ---------------------------------------------------------------------
-- 22. 模板管理
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `cms_template`;
CREATE TABLE `cms_template` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`     VARCHAR(100) NOT NULL COMMENT '模板名称',
  `type`     VARCHAR(50) NOT NULL DEFAULT '' COMMENT '模板类型',
  `content`  MEDIUMTEXT COMMENT '模板内容(HTML)',
  `remark`   VARCHAR(200) NOT NULL DEFAULT '',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0,
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='模板';

-- ---------------------------------------------------------------------
-- 23. 广告寻宝
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `sys_gg`;
CREATE TABLE `sys_gg` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title`    VARCHAR(200) NOT NULL DEFAULT '',
  `image`    VARCHAR(500) NOT NULL DEFAULT '',
  `url`      VARCHAR(500) NOT NULL DEFAULT '',
  `sort`     INT NOT NULL DEFAULT 0,
  `status`   TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='广告寻宝';

-- ---------------------------------------------------------------------
-- 24. 流量统计
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `traffic_stat`;
CREATE TABLE `traffic_stat` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ip`         VARCHAR(50) NOT NULL DEFAULT '',
  `path`       VARCHAR(300) NOT NULL DEFAULT '' COMMENT '访问页面',
  `referer`    VARCHAR(500) NOT NULL DEFAULT '',
  `ua`         VARCHAR(500) NOT NULL DEFAULT '',
  `visit_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_time` (`visit_time`),
  KEY `idx_ip` (`ip`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='流量统计';

DROP TABLE IF EXISTS `traffic_daily`;
CREATE TABLE `traffic_daily` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `day`      DATE NOT NULL,
  `pv`       BIGINT NOT NULL DEFAULT 0,
  `uv`       BIGINT NOT NULL DEFAULT 0,
  `ip_count` BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_day` (`day`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='每日统计';

-- ---------------------------------------------------------------------
-- 25. IP 封禁管理
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `traffic_ipban`;
CREATE TABLE `traffic_ipban` (
  `id`       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ip`       VARCHAR(50) NOT NULL COMMENT 'IP',
  `reason`   VARCHAR(200) NOT NULL DEFAULT '',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_ip` (`ip`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='IP封禁';

-- ---------------------------------------------------------------------
-- 26. 用户日志
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `user_log`;
CREATE TABLE `user_log` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    INT UNSIGNED NOT NULL DEFAULT 0,
  `username`   VARCHAR(50) NOT NULL DEFAULT '',
  `action`     VARCHAR(200) NOT NULL DEFAULT '',
  `ip`         VARCHAR(50) NOT NULL DEFAULT '',
  `create_time` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户日志';

SET FOREIGN_KEY_CHECKS = 1;
