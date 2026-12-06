// =====================================================================
// 生成后台 CRUD 页面（一次性脚本）
// =====================================================================
const fs = require('fs');
const path = require('path');

const outDir = 'C:/Users/Administrator/Desktop/Cursor/六合资料站复刻/server/src/public/admin/pages';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

// 通用列操作模板
const OP_COLS = `{ fixed:'right', title:'操作', width:150, align:'center', toolbar:'#opBar' }`;
const OP_BAR = `<script type="text/html" id="opBar">
  <a class="layui-btn layui-btn-xs" lay-event="edit">编辑</a>
  <a class="layui-btn layui-btn-danger layui-btn-xs" lay-event="del">删除</a>
</script>`;

function page(file, title, cfg) {
  const cols = cfg.cols.map(c => {
    if (typeof c === 'string') return c;
    const { field, label, width, extra } = c;
    return `{ field:'${field}', title:'${label}', ${width ? `width:${width},` : ''} align:'center' ${extra || ''} }`;
  }).join(',');
  const fields = cfg.fields.map(f => {
    if (typeof f === 'string') return `{name:'${f}',label:'${f}'}`;
    return JSON.stringify(f);
  }).join(',');
  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${title}</title>
<link rel="stylesheet" href="/layui/css/layui.css" media="all">
</head>
<body style="padding:0;">
<script src="/layui/layui.js"></script>
<script>
window.PAGE_CFG = {
  title: '${title}',
  listUrl: '${cfg.listUrl}',
  saveUrl: '${cfg.saveUrl}',
  delUrl: '${cfg.delUrl}',
  searchField: ${cfg.searchField ? `'${cfg.searchField}'` : 'null'},
  searchPlaceholder: '${cfg.searchPlaceholder || ''}',
  addText: '${cfg.addText || '新增'}',
  formArea: ${JSON.stringify(cfg.formArea || ['500px','520px'])},
  cols: [${cols}, ${OP_COLS}],
  fields: [${fields}]
};
</script>
${OP_BAR}
<script src="/admin/common.js"></script>
</body>
</html>`;
  fs.writeFileSync(path.join(outDir, file), html, 'utf8');
  console.log('generated', file);
}

// ================= 页面配置 =================

// 彩种列表
page('game.html', '彩种列表', {
  listUrl: '/CMS/GameList', saveUrl: '/CMS/saveGame', delUrl: '/CMS/delGame',
  searchField: 'FName', searchPlaceholder: '彩种名称/编码',
  cols: [
    { field: 'id', label: 'ID', width: 80 },
    { field: 'game_no', label: '编码', width: 100 },
    { field: 'game_name', label: '名称', width: 120 },
    { field: 'FOpenTime', label: '开奖日期' },
    { field: 'FStartTime', label: '开始刷新', width: 110 },
    { field: 'FEndTime', label: '结束刷新', width: 110 },
    { field: 'sort', label: '排序', width: 80 },
    { field: 'enable', label: '0显示1隐藏', width: 110 },
  ],
  fields: [
    { name: 'game_no', label: '编码' },
    { name: 'game_name', label: '名称' },
    { name: 'FOpenTime', label: '开奖日期' },
    { name: 'FStartTime', label: '开始刷新' },
    { name: 'FEndTime', label: '结束刷新' },
    { name: 'sort', label: '排序(小靠前)' },
    { name: 'enable', label: '0显示1隐藏' },
    { name: 'api_url', label: '采集源URL' },
  ]
});

// 开奖时间
page('opentime.html', '开奖时间', {
  listUrl: '/CMS/OpenTimeList', saveUrl: '/CMS/saveOpenTime', delUrl: '/CMS/delOpenTime',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'game_no', label: '彩种编码', width: 100 },
    { field: 'game_name', label: '彩种名称', width: 120 },
    { field: 'week_day', label: '开奖星期' },
    { field: 'open_time', label: '开奖时间' },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'game_no', label: '彩种编码' },
    { name: 'game_name', label: '彩种名称' },
    { name: 'week_day', label: '开奖星期' },
    { name: 'open_time', label: '开奖时间' },
    { name: 'sort', label: '排序' },
  ]
});

// 开奖数据：自定义页面（支持双击行内编辑 + 同步开奖），不由此脚本生成
// page('opendata.html', ...)  ← 已改为手写页面 pages/opendata.html

// 私彩开奖
page('handopen.html', '私彩开奖', {
  listUrl: '/CMS/HandOpenList', saveUrl: '/CMS/saveHandOpen', delUrl: '/CMS/delHandOpen',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'game_no', label: '彩种编码', width: 100 },
    { field: 'game_name', label: '彩种名称', width: 120 },
    { field: 'action_no', label: '期号', width: 110 },
    { field: 'lottery_no', label: '开奖号码', width: 180 },
    { field: 'action_time', label: '开奖时间', width: 170 },
  ],
  fields: [
    { name: 'game_no', label: '彩种编码' },
    { name: 'game_name', label: '彩种名称' },
    { name: 'action_no', label: '期号' },
    { name: 'lottery_no', label: '开奖号码' },
    { name: 'action_time', label: '开奖时间' },
  ]
});

// 资料内容 (CMS)
page('cms.html', '彩票资料', {
  listUrl: '/CMS/CMSList', saveUrl: '/CMS/saveCMS', delUrl: '/CMS/delCMS',
  searchField: 'actionNo', searchPlaceholder: '期号',
  extraWhere: `() => ({ FType: new URLSearchParams(location.search).get('FType') || '' })`,
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'type_no', label: '类型编号', width: 90 },
    { field: 'type_name', label: '类型名称', width: 140 },
    { field: 'action_no', label: '期号', width: 110 },
    { field: 'title', label: '标题' },
    { field: 'author', label: '作者', width: 100 },
    { field: 'status', label: '0显示1隐藏', width: 110 },
  ],
  fields: [
    { name: 'type_no', label: '类型编号' },
    { name: 'type_name', label: '类型名称' },
    { name: 'action_no', label: '期号' },
    { name: 'title', label: '标题' },
    { name: 'author', label: '作者/来源' },
    { name: 'content', label: '内容', type: 'textarea' },
    { name: 'image', label: '图片地址' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ],
  formArea: ['600px', '600px']
});

// 手动资料
page('cmssd.html', '主页手动资料', {
  listUrl: '/CMS/CMSList', saveUrl: '/CMS/saveCMS', delUrl: '/CMS/delCMS',
  searchField: 'actionNo', searchPlaceholder: '期号',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'type_name', label: '类型名称', width: 140 },
    { field: 'action_no', label: '期号', width: 110 },
    { field: 'title', label: '标题' },
    { field: 'author', label: '作者', width: 100 },
  ],
  fields: [
    { name: 'type_no', label: '类型编号' },
    { name: 'type_name', label: '类型名称' },
    { name: 'action_no', label: '期号' },
    { name: 'title', label: '标题' },
    { name: 'content', label: '内容', type: 'textarea' },
    { name: 'image', label: '图片地址' },
  ],
  formArea: ['600px', '560px']
});

// 生肖年份
page('lunar.html', '生肖年份', {
  listUrl: '/CMS/LunarList', saveUrl: '/CMS/saveLunar', delUrl: '/CMS/delOpenTime',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'year', label: '年份', width: 120 },
    { field: 'zodiac', label: '生肖', width: 120 },
    { field: 'remark', label: '备注' },
  ],
  fields: [
    { name: 'year', label: '年份' },
    { name: 'zodiac', label: '生肖' },
    { name: 'remark', label: '备注' },
  ]
});

// 号码生肖
page('shengxiao.html', '号码生肖', {
  listUrl: '/CMS/ShengXiaoList', saveUrl: '/CMS/saveShengXiao', delUrl: '/CMS/delOpenTime',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'year', label: '年份', width: 120 },
    { field: 'zodiac', label: '生肖', width: 120 },
    { field: 'numbers', label: '对应号码' },
  ],
  fields: [
    { name: 'year', label: '年份' },
    { name: 'zodiac', label: '生肖' },
    { name: 'numbers', label: '对应号码(逗号分隔)' },
  ]
});

// 号码五行
page('wuxing.html', '号码五行', {
  listUrl: '/CMS/WuXingList', saveUrl: '/CMS/saveWuXing', delUrl: '/CMS/delOpenTime',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'element', label: '五行', width: 120 },
    { field: 'numbers', label: '对应号码' },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'element', label: '五行' },
    { name: 'numbers', label: '对应号码(逗号分隔)' },
    { name: 'sort', label: '排序' },
  ]
});

// 类目管理
page('cmstype.html', '类目管理', {
  listUrl: '/Systeam/CMSTypeList', saveUrl: '/Systeam/saveCMSType', delUrl: '/Systeam/delCMSType',
  searchField: 'FName', searchPlaceholder: '类目名称',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'parent_id', label: '父级ID', width: 90 },
    { field: 'type_no', label: '类型编号', width: 90 },
    { field: 'name', label: '名称', width: 200 },
    { field: 'sort', label: '排序', width: 80 },
    { field: 'status', label: '0启用1停用', width: 110 },
  ],
  fields: [
    { name: 'parent_id', label: '父级ID(0顶级)' },
    { name: 'type_no', label: '类型编号' },
    { name: 'name', label: '名称' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0启用1停用' },
  ]
});

// 公告
page('notice.html', '公告中心', {
  listUrl: '/Systeam/NoticeList', saveUrl: '/Systeam/saveNotice', delUrl: '/Systeam/delNotice',
  searchField: 'FName', searchPlaceholder: '公告标题',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'title', label: '标题' },
    { field: 'is_top', label: '置顶', width: 80 },
    { field: 'sort', label: '排序', width: 80 },
    { field: 'status', label: '0显示1隐藏', width: 110 },
    { field: 'create_time', label: '创建时间', width: 170 },
  ],
  fields: [
    { name: 'title', label: '标题' },
    { name: 'content', label: '内容', type: 'textarea' },
    { name: 'is_top', label: '0普通1置顶' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ],
  formArea: ['600px', '520px']
});

// 微信号
page('wxlist.html', '微信号管理', {
  listUrl: '/Systeam/WxList', saveUrl: '/Systeam/saveWx', delUrl: '/Systeam/delWx',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'wx_id', label: '微信号', width: 140 },
    { field: 'name', label: '备注名称', width: 140 },
    { field: 'tip', label: '文案' },
    { field: 'sort', label: '排序', width: 80 },
    { field: 'status', label: '0显示1隐藏', width: 110 },
  ],
  fields: [
    { name: 'wx_id', label: '微信号' },
    { name: 'name', label: '备注名称' },
    { name: 'image', label: '二维码图片' },
    { name: 'tip', label: '展示文案' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ]
});

// 企业微信
page('qywxlist.html', '企业微信管理', {
  listUrl: '/Systeam/QyWxList', saveUrl: '/Systeam/saveQyWx', delUrl: '/Systeam/delQyWx',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'wx_id', label: '企业微信号', width: 140 },
    { field: 'name', label: '备注名称', width: 140 },
    { field: 'tip', label: '文案' },
    { field: 'sort', label: '排序', width: 80 },
    { field: 'status', label: '0显示1隐藏', width: 110 },
  ],
  fields: [
    { name: 'wx_id', label: '企业微信号' },
    { name: 'name', label: '备注名称' },
    { name: 'image', label: '二维码图片' },
    { name: 'tip', label: '展示文案' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ]
});

// 导航
page('daohang.html', '导航管理', {
  listUrl: '/Systeam/daohangList', saveUrl: '/Systeam/saveNav', delUrl: '/Systeam/delNav',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'name', label: '名称', width: 160 },
    { field: 'url', label: '跳转地址' },
    { field: 'sort', label: '排序', width: 80 },
    { field: 'status', label: '0显示1隐藏', width: 110 },
  ],
  fields: [
    { name: 'name', label: '名称' },
    { name: 'url', label: '跳转地址' },
    { name: 'icon', label: '图标' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ]
});

// 白名单
page('baimingdan.html', '前端白名单', {
  listUrl: '/Systeam/baimingdanList', saveUrl: '/Systeam/saveWhitelist', delUrl: '/Systeam/delWhitelist',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'domain', label: '域名/IP' },
    { field: 'remark', label: '备注' },
    { field: 'status', label: '状态', width: 80 },
  ],
  fields: [
    { name: 'domain', label: '域名/IP' },
    { name: 'remark', label: '备注' },
    { name: 'status', label: '状态' },
  ]
});

// 分享地址
page('fenxiang.html', '分享地址', {
  listUrl: '/Systeam/FenxiangList', saveUrl: '/Systeam/saveShare', delUrl: '/Systeam/delShare',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'title', label: '标题', width: 160 },
    { field: 'url', label: '分享地址' },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'title', label: '标题' },
    { name: 'url', label: '分享地址' },
    { name: 'remark', label: '备注' },
    { name: 'sort', label: '排序' },
  ]
});

// 广告寻宝
page('ggzhutu.html', '广告寻宝', {
  listUrl: '/Systeam/GGList', saveUrl: '/Systeam/saveGG', delUrl: '/Systeam/delGG',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'title', label: '标题', width: 160 },
    { field: 'image', label: '图片' },
    { field: 'url', label: '跳转' },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'title', label: '标题' },
    { name: 'image', label: '图片地址' },
    { name: 'url', label: '跳转地址' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ]
});

// 年份生肖图
page('shengxiaotu.html', '年份生肖图', {
  listUrl: '/Systeam/shengxiaotuList', saveUrl: '/Systeam/saveYearZodiac', delUrl: '/Systeam/delYearZodiac',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'year', label: '年份', width: 120 },
    { field: 'zodiac', label: '生肖', width: 120 },
    { field: 'image', label: '生肖图' },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'year', label: '年份' },
    { name: 'zodiac', label: '生肖' },
    { name: 'image', label: '生肖图地址' },
    { name: 'sort', label: '排序' },
  ]
});

// 用户管理
page('usermanage.html', '用户列表', {
  listUrl: '/Systeam/UserList', saveUrl: '/Systeam/saveUser', delUrl: '/Systeam/delUser',
  searchField: 'FName', searchPlaceholder: '用户名/昵称',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'username', label: '用户名', width: 130 },
    { field: 'nickname', label: '昵称', width: 130 },
    { field: 'security_code', label: '安全码', width: 130 },
    { field: 'role', label: '角色', width: 90 },
    { field: 'status', label: '0启用1禁用', width: 100 },
    { field: 'last_login_time', label: '最后登录', width: 170 },
  ],
  fields: [
    { name: 'username', label: '用户名' },
    { name: 'password', label: '密码(留空不改)' },
    { name: 'nickname', label: '昵称' },
    { name: 'security_code', label: '安全码' },
    { name: 'role', label: '角色(1管理员)' },
    { name: 'status', label: '0启用1禁用' },
  ]
});

// 用户日志
page('userlog.html', '用户日志', {
  listUrl: '/Systeam/UserLogList', saveUrl: '/Systeam/saveUser', delUrl: '/Systeam/delUser',
  addText: '',
  cols: [
    { field: 'id', label: 'ID', width: 80 },
    { field: 'username', label: '用户名', width: 130 },
    { field: 'action', label: '操作', width: 200 },
    { field: 'ip', label: 'IP', width: 140 },
    { field: 'create_time', label: '时间', width: 170 },
  ],
  fields: []
});

// IP锁定
page('iplock.html', 'IP锁定管理', {
  listUrl: '/Traffic/IPBanList', saveUrl: '/Traffic/saveIPBan', delUrl: '/Traffic/delIPBan',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'ip', label: 'IP', width: 160 },
    { field: 'reason', label: '原因' },
    { field: 'create_time', label: '时间', width: 170 },
  ],
  fields: [
    { name: 'ip', label: 'IP' },
    { name: 'reason', label: '原因' },
  ]
});

// 机器人
page('telegram.html', '机器人', {
  listUrl: '/Systeam/RobotList', saveUrl: '/Systeam/saveRobot', delUrl: '/Systeam/delRobot',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'bot_token', label: 'Bot Token' },
    { field: 'chat_id', label: 'Chat ID', width: 150 },
    { field: 'enable', label: '0关1开', width: 90 },
    { field: 'remark', label: '备注' },
  ],
  fields: [
    { name: 'bot_token', label: 'Bot Token' },
    { name: 'chat_id', label: 'Chat ID' },
    { name: 'enable', label: '0关1开' },
    { name: 'remark', label: '备注' },
  ]
});

// 图库列表
page('forumtuku.html', '图库列表', {
  listUrl: '/CMS/ForumtukuList', saveUrl: '/CMS/saveForumtuku', delUrl: '/CMS/delForumtuku',
  searchField: 'FName', searchPlaceholder: '标题',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'title', label: '标题', width: 180 },
    { field: 'image', label: '图片' },
    { field: 'category', label: '分类', width: 100 },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'title', label: '标题' },
    { name: 'image', label: '图片地址' },
    { name: 'url', label: '跳转地址' },
    { name: 'category', label: '分类' },
    { name: 'forum_id', label: '所属论坛ID' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ]
});

// 模板列表
page('templatelist.html', '模板列表', {
  listUrl: '/CMS/TemplateList', saveUrl: '/CMS/saveTemplate', delUrl: '/CMS/delTemplate',
  searchField: 'FName', searchPlaceholder: '模板名称',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'name', label: '名称', width: 160 },
    { field: 'type', label: '类型', width: 120 },
    { field: 'remark', label: '备注' },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'name', label: '名称' },
    { name: 'type', label: '类型' },
    { name: 'content', label: '内容(HTML)', type: 'textarea' },
    { name: 'remark', label: '备注' },
    { name: 'sort', label: '排序' },
  ],
  formArea: ['600px', '560px']
});

// 流量统计
page('trafficpage.html', '流量统计', {
  listUrl: '/Traffic/TrafficPageList', saveUrl: '/Traffic/saveIPBan', delUrl: '/Traffic/delIPBan',
  addText: '',
  cols: [
    { field: 'id', label: 'ID', width: 80 },
    { field: 'ip', label: 'IP', width: 140 },
    { field: 'path', label: '页面' },
    { field: 'visit_time', label: '时间', width: 170 },
  ],
  fields: []
});

// 每日统计
page('trafficdaily.html', '每日统计', {
  listUrl: '/Traffic/TrafficDailyList', saveUrl: '/Traffic/saveIPBan', delUrl: '/Traffic/delIPBan',
  addText: '',
  cols: [
    { field: 'day', label: '日期', width: 140 },
    { field: 'pv', label: 'PV', width: 120 },
    { field: 'uv', label: 'UV', width: 120 },
    { field: 'ip_count', label: 'IP数', width: 120 },
  ],
  fields: []
});

// 访客IP分析
page('trafficip.html', '访客IP分析', {
  listUrl: '/Traffic/TrafficIpList', saveUrl: '/Traffic/saveIPBan', delUrl: '/Traffic/delIPBan',
  addText: '',
  cols: [
    { field: 'ip', label: 'IP', width: 160 },
    { field: 'visit_count', label: '访问次数', width: 120 },
    { field: 'last_time', label: '最后访问', width: 170 },
  ],
  fields: []
});

// 同步开奖
page('tongbu.html', '同步开奖', {
  listUrl: '/CMS/GameList', saveUrl: '/CMS/saveGame', delUrl: '/CMS/delGame',
  searchField: 'FName', searchPlaceholder: '彩种',
  addText: '同步开奖',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'game_no', label: '编码', width: 100 },
    { field: 'game_name', label: '名称', width: 120 },
    { field: 'api_url', label: '采集源地址' },
    { field: 'enable', label: '0显示1隐藏', width: 110 },
  ],
  fields: []
});

// 图库生成
page('tukubuild.html', '图库生成', {
  listUrl: '/CMS/ForumList', saveUrl: '/CMS/saveForum', delUrl: '/CMS/delForum',
  searchField: 'FName', searchPlaceholder: '论坛名称',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'name', label: '论坛名称', width: 160 },
    { field: 'url', label: '地址' },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'name', label: '论坛名称' },
    { name: 'url', label: '地址' },
    { name: 'icon', label: '图标' },
    { name: 'desc', label: '描述' },
    { name: 'category', label: '分类' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ]
});

// 新增模板
page('addtemplate.html', '新增模板', {
  listUrl: '/CMS/TemplateList', saveUrl: '/CMS/saveTemplate', delUrl: '/CMS/delTemplate',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'name', label: '名称', width: 160 },
    { field: 'type', label: '类型', width: 120 },
    { field: 'remark', label: '备注' },
  ],
  fields: [
    { name: 'name', label: '名称' },
    { name: 'type', label: '类型' },
    { name: 'content', label: '内容(HTML)', type: 'textarea' },
    { name: 'remark', label: '备注' },
  ],
  formArea: ['600px', '560px']
});

// 菜单管理
page('menunav.html', '菜单管理', {
  listUrl: '/Systeam/MenuList', saveUrl: '/Systeam/saveMenu', delUrl: '/Systeam/delMenu',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'parent_id', label: '父级ID', width: 90 },
    { field: 'title', label: '名称', width: 160 },
    { field: 'url', label: '地址' },
    { field: 'icon', label: '图标', width: 140 },
    { field: 'sort', label: '排序', width: 80 },
  ],
  fields: [
    { name: 'parent_id', label: '父级ID(0顶级)' },
    { name: 'title', label: '名称' },
    { name: 'url', label: '地址' },
    { name: 'icon', label: '图标' },
    { name: 'sort', label: '排序' },
    { name: 'status', label: '0显示1隐藏' },
  ]
});

// 系统设置（自定义页面）
page('sysconfig.html', '系统设置', {
  listUrl: '/Systeam/getSysConfig', saveUrl: '/Systeam/saveSysConfig', delUrl: '/Systeam/saveSysConfig',
  addText: '',
  cols: [
    { field: 'id', label: 'ID', width: 70 },
    { field: 'FSiteName', label: '网站名称', width: 160 },
    { field: 'FSiteURL', label: '网站地址' },
    { field: 'Websitestatus', label: '0正常1维护', width: 110 },
  ],
  fields: []
});

console.log('DONE');
