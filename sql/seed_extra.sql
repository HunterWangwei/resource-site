-- =====================================================================
-- 补充种子数据：分享地址、广告、白名单、年份生肖图、图库、模板
-- =====================================================================
SET NAMES utf8mb4;
USE `jcvip`;

-- 分享地址
INSERT INTO `sys_share` (`title`,`url`,`remark`,`sort`,`status`) VALUES
('六合彩图库论坛','http://127.0.0.1:5173','主站',1,0),
('开奖记录','http://127.0.0.1:5173/record','开奖记录页',2,0),
('走势图','http://127.0.0.1:5173/zoushi','走势图页',3,0),
('图库','http://127.0.0.1:5173/gallery','图库页',4,0),
('彩票助手','http://127.0.0.1:5173/lottery-helper','助手页',5,0);

-- 广告寻宝
INSERT INTO `sys_gg` (`title`,`image`,`url`,`sort`,`status`) VALUES
('六合宝典','','http://127.0.0.1:5173',1,0),
('彩库图库','','http://127.0.0.1:5173/gallery',2,0),
('走势分析','','http://127.0.0.1:5173/zoushi',3,0);

-- 前端白名单
INSERT INTO `sys_whitelist` (`domain`,`remark`,`status`) VALUES
('127.0.0.1','本地开发',0),
('localhost','本地开发',0),
('204.0.57.174','原目标前端',0);

-- 年份生肖图（真实生肖年份）
INSERT INTO `cms_yearzodiac` (`year`,`zodiac`,`image`,`sort`) VALUES
(2026,'马','',1),
(2025,'蛇','',2),
(2024,'龙','',3),
(2023,'兔','',4),
(2022,'虎','',5),
(2021,'牛','',6),
(2020,'鼠','',7);

-- 图库列表（各论坛对应的图库入口）
INSERT INTO `cms_forumtuku` (`title`,`image`,`url`,`category`,`forum_id`,`sort`,`status`) VALUES
('118图库','','http://127.0.0.1:5173/gallery','图库',7,1,0),
('彩库图库','','http://127.0.0.1:5173/gallery','图库',11,2,0),
('澳门大三巴图库','','http://127.0.0.1:5173/gallery','图库',3,3,0),
('财神论坛图库','','http://127.0.0.1:5173/gallery','图库',1,4,0),
('通天论坛图库','','http://127.0.0.1:5173/gallery','图库',2,5,0),
('神算子论坛图库','','http://127.0.0.1:5173/gallery','图库',4,6,0),
('刘伯温论坛图库','','http://127.0.0.1:5173/gallery','图库',6,7,0),
('六合宝典图库','','http://127.0.0.1:5173/gallery','图库',12,8,0);

-- 模板
INSERT INTO `cms_template` (`name`,`type`,`content`,`remark`,`sort`,`status`) VALUES
('默认资料模板','cms','<div class="cms-content"><h3>{title}</h3><div class="cms-body">{content}</div></div>','资料内容展示模板',1,0),
('默认图库模板','gallery','<div class="gallery-item"><img src="{image}"><p>{title}</p></div>','图库展示模板',2,0);

-- 机器人（占位，用户可自行填写 token）
INSERT INTO `sys_robot` (`bot_token`,`chat_id`,`enable`,`remark`) VALUES
('','',0,'Telegram 机器人（未配置）');

-- 开奖时间（补充澳门/新澳门，基于真实开奖时间 21:32）
DELETE FROM `cms_opentime`;
INSERT INTO `cms_opentime` (`game_no`,`game_name`,`week_day`,`open_time`,`sort`) VALUES
('hk6','香港六合彩','星期二、四、六','21:30',1),
('am6','澳门六合彩','每天','21:32',2),
('xam6','新澳门六合彩','每天','20:30',3);
