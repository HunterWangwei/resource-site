// =====================================================================
// 后台通用 CRUD 引擎
// 用法：页面里定义 window.PAGE_CFG 后引入本文件
// 注意：不能覆盖 document.body，否则会清掉页面内的 #opBar 模板
// =====================================================================
(function () {
  if (!window.PAGE_CFG) return;
  var cfg = window.PAGE_CFG;

  layui.use(['table', 'form', 'layer'], function () {
    var table = layui.table, form = layui.form, layer = layui.layer, $ = layui.$;

    // ---- 操作栏模板：页面没定义就内置一个 ----
    if (!document.getElementById('opBar')) {
      var tpl = document.createElement('script');
      tpl.type = 'text/html';
      tpl.id = 'opBar';
      tpl.textContent =
        '<a class="layui-btn layui-btn-xs" lay-event="edit">编辑</a>' +
        '<a class="layui-btn layui-btn-danger layui-btn-xs" lay-event="del">删除</a>';
      document.body.appendChild(tpl);
    }

    // ---- 构建页面骨架（append 到 body，不覆盖） ----
    var searchHtml = '';
    if (cfg.searchField) {
      searchHtml =
        '<div class="layui-form" style="padding:10px 20px 0;">' +
        '<div class="layui-form-item" style="display:flex;align-items:center;">' +
        '<input type="text" id="searchKw" placeholder="' + (cfg.searchPlaceholder || '搜索') + '" class="layui-input" style="width:220px;margin-right:10px;">' +
        '<button class="layui-btn layui-btn-normal" id="btnSearch">搜索</button>' +
        '<button class="layui-btn" id="btnAdd" style="margin-left:auto;">' + (cfg.addText || '新增') + '</button>' +
        '</div></div>';
    } else {
      searchHtml =
        '<div style="padding:10px 20px 0;display:flex;">' +
        '<button class="layui-btn" id="btnAdd" style="margin-left:auto;">' + (cfg.addText || '新增') + '</button>' +
        '</div>';
    }

    var wrap = document.createElement('div');
    wrap.innerHTML = searchHtml + '<table id="crudTable" lay-filter="crudTable" style="margin:10px 20px;"></table>';
    document.body.appendChild(wrap);

    // ---- 渲染表格 ----
    table.render({
      elem: '#crudTable',
      url: cfg.listUrl,
      method: 'get',
      where: function () {
        var w = {};
        if (cfg.searchField && $('#searchKw').length) w[cfg.searchField] = $('#searchKw').val();
        if (cfg.extraWhere) w = Object.assign(w, cfg.extraWhere());
        return w;
      },
      page: true,
      limit: 20,
      cols: [cfg.cols],
      toolbar: false
    });

    // ---- 搜索 ----
    if (cfg.searchField) {
      $('#btnSearch').on('click', function () { table.reload('crudTable'); });
      $('#searchKw').on('keydown', function (e) { if (e.keyCode === 13) table.reload('crudTable'); });
    }

    // ---- 打开表单弹窗 ----
    window.openCrudForm = function (data) {
      if (!cfg.fields || cfg.fields.length === 0) {
        layer.msg('该列表为只读数据，不支持新增/编辑', { icon: 2 });
        return;
      }
      var html = '<form class="layui-form" lay-filter="crudForm" style="padding:20px;">';
      (cfg.fields || []).forEach(function (f) {
        var val = data && data[f.name] !== undefined ? data[f.name] : (f.default || '');
        if (f.type === 'textarea') {
          html += '<div class="layui-form-item layui-form-text"><label class="layui-form-label">' + f.label + '</label>' +
            '<div class="layui-input-block"><textarea name="' + f.name + '" placeholder="' + f.label + '" class="layui-textarea">' + val + '</textarea></div></div>';
        } else {
          html += '<div class="layui-form-item"><label class="layui-form-label">' + f.label + '</label>' +
            '<div class="layui-input-block"><input type="text" name="' + f.name + '" value="' + val + '" placeholder="' + f.label + '" class="layui-input"></div></div>';
        }
      });
      html += '</form>';

      var layIndex = layer.open({
        type: 1,
        title: data ? '编辑' : '新增',
        area: cfg.formArea || ['500px', '520px'],
        content: html,
        btn: ['保存', '取消'],
        yes: function (index) {
          // 用弹窗自身的 DOM 容器取值（layui 的 layer 元素 id 不是 layui-layer{index}）
          var $lay = $('#layui-layer' + index);
          if (!$lay.length) {
            // 兜底：取当前最上层打开的 layer
            $lay = $('.layui-layer').last();
          }
          var $inputs = $lay.find('form [name]');
          if (!$inputs.length) {
            // 再兜底：全局查找可见的表单输入
            $inputs = $('form[lay-filter="crudForm"] [name]').filter(':visible');
          }
          var formData = {};
          $inputs.each(function () {
            formData[$(this).attr('name')] = $(this).val();
          });
          if (data && data.id) formData.id = data.id;
          $.post(cfg.saveUrl, formData, function (res) {
            if (res && res.code === 0) {
              layer.msg(res.msg || '保存成功', { icon: 1 });
              layer.close(index);
              table.reload('crudTable');
            } else {
              layer.msg((res && res.msg) || '保存失败', { icon: 2 });
            }
          }).fail(function () { layer.msg('网络错误', { icon: 2 }); });
        }
      });
    };

    // ---- 新增 ----
    $(document).on('click', '#btnAdd', function () { window.openCrudForm(null); });

    // ---- 行内操作（编辑 / 删除） ----
    table.on('tool(crudTable)', function (obj) {
      var data = obj.data;
      if (obj.event === 'edit') {
        if (!cfg.fields || cfg.fields.length === 0) {
          layer.msg('该列表为只读数据，不支持编辑', { icon: 2 });
          return;
        }
        window.openCrudForm(data);
      } else if (obj.event === 'del') {
        layer.confirm('确认删除该条数据？', { icon: 3, title: '提示' }, function (idx) {
          $.post(cfg.delUrl, { id: data.id }, function (res) {
            if (res && res.code === 0) {
              layer.msg('删除成功', { icon: 1 });
              table.reload('crudTable');
            } else {
              layer.msg((res && res.msg) || '删除失败', { icon: 2 });
            }
          }).fail(function () { layer.msg('网络错误', { icon: 2 }); });
          layer.close(idx);
        });
      }
    });
  });
})();
