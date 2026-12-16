// Small read-only system panel. Tizen systeminfo is optional: preview mode still works.
(function () {
  'use strict';

  var started = Date.now();

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function session() {
    var s = Math.max(0, Math.floor((Date.now() - started) / 1000));
    return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  }

  function capabilities() {
    try {
      var info = window.tizen && window.tizen.systeminfo;
      return info && info.getCapabilities ? (info.getCapabilities() || {}) : {};
    } catch (e) { return {}; }
  }

  function prop(key, done) {
    var info = window.tizen && window.tizen.systeminfo;
    if (!info || !info.getPropertyValue) { done(null); return; }
    try {
      info.getPropertyValue(key, function (value) { done(value || null); }, function () { done(null); });
    } catch (e) { done(null); }
  }

  function collect(done) {
    var caps = capabilities(), version = caps.tizenVersion || caps.version || '';
    var out = {
      ip: '—', network: '—', signal: '', cpu: '', session: session(),
      tizen: version ? 'Tizen ' + version : 'Tizen', model: caps.model || ''
    };
    prop('NETWORK', function (net) {
      if (net) {
        out.ip = net.ipAddress || net.ip || '—';
        out.network = net.networkType || (net.macAddress ? 'Connected' : '—');
        var s = net.signalStrength;
        if (typeof s === 'number') out.signal = s < 0 ? Math.round(s) + ' dBm' : Math.round(s) + '%';
      }
      prop('CPU', function (cpu) {
        var load = cpu && (cpu.usage != null ? cpu.usage : cpu.load);
        if (typeof load === 'number') out.cpu = Math.round(load) + '%';
        done(out);
      });
    });
  }

  function chip(icon, label, value) {
    return '<span class="dash-chip">' + icon + '<em>' + esc(label) + '</em><b>' + esc(value) + '</b></span>';
  }

  function render(el, info, weatherText, count, tr) {
    if (!el) return;
    var I = window.TVIcons || { ui: {} };
    var rows = [[I.ui.chip, tr('IP'), info.ip], [I.ui.wifi, tr('Network'), info.network]];
    if (info.signal) rows.push([I.ui.wifi, tr('Signal'), info.signal]);
    if (info.cpu) rows.push([I.ui.bolt, tr('CPU'), info.cpu]);
    rows.push([I.ui.bolt, tr('Session'), info.session]);
    rows.push([I.ui.chip, tr('Tizen'), info.tizen]);
    rows.push([I.ui.grid, tr('Apps on Home'), String(count)]);
    rows.push([I.ui.chip, tr('Build'), (window.TV_HOME_CONFIG && window.TV_HOME_CONFIG.version) || '']);
    if (weatherText) rows.push([I.ui.forecast, tr('Weather'), weatherText]);
    el.innerHTML = rows.map(function (r) { return chip(r[0], r[1], r[2]); }).join('');
  }

  function details(info, weatherText, count, tr) {
    var rows = [
      [tr('IP address'), info.ip], [tr('Network'), info.network],
      [tr('Signal'), info.signal || tr('Not available')], [tr('CPU'), info.cpu || tr('Not available')],
      [tr('Session'), info.session], [tr('Tizen'), info.tizen],
      [tr('Model'), info.model || tr('Not available')], [tr('Apps on Home'), String(count)],
      [tr('Weather'), weatherText || tr('Not available')]
    ];
    return rows.map(function (r) {
      return '<div class="sys-item"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
    }).join('');
  }

  window.TVDashboard = { collect: collect, render: render, details: details, session: session };
})();
