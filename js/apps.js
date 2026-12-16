// Installed apps via the Tizen Application API; a sample list when previewed in a desktop browser.
(function () {
  'use strict';

  var isTizen = typeof window.tizen !== 'undefined' && window.tizen.application;
  var homeApps = window.TV_HOME_CONFIG.homeApps;
  var autoInputs = !!window.TV_HOME_CONFIG.autoInputs;
  var inputMap = {};

  function tr(key, values) {
    if (window.TVI18n) return window.TVI18n.text(key, values);
    return key.replace('{name}', values ? values.name : '{name}');
  }

  function selfId() {
    try { return tizen.application.getCurrentApplication().appInfo.id; } catch (e) { return ''; }
  }

  function iconUrl(p) {
    if (!p) return '';
    return p.charAt(0) === '/' ? 'file://' + p : p;
  }

  function sampleIcon(name, fg, bg) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="216"><rect width="400" height="216" fill="' + bg +
      '"/><text x="200" y="126" font-family="Helvetica, Arial" font-weight="700" font-size="46" text-anchor="middle" fill="' +
      fg + '">' + name + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function inputApp(source) {
    var type = source.type || 'Input', n = source.number;
    var id = 'input.' + String(type).toLowerCase() + (n == null ? '' : n);
    return {
      id: id, name: type + (n == null ? '' : ' ' + n), icon: 'css/app-icons/hdmi.svg',
      source: { type: type, number: n }, input: true
    };
  }

  function connectedInputs() {
    inputMap = {};
    if (!autoInputs || !isTizen || !tizen.systeminfo || !tizen.systeminfo.getPropertyValue) {
      return Promise.resolve([]);
    }
    return new Promise(function (resolve) {
      try {
        tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (video) {
          var list = (video && video.connected) || [];
          var inputs = list.filter(function (s) { return !s.connected || s.connected === true; })
            .map(inputApp).filter(function (a) { return a.id.indexOf('input.hdmi') === 0; });
          inputs.forEach(function (a) { inputMap[a.id] = a; });
          resolve(inputs);
        }, function () { resolve([]); });
      } catch (e) { resolve([]); }
    });
  }

  var SAMPLE = [
    ['sample.netflix', 'Netflix', '#e50914', '#000000'], ['sample.youtube', 'YouTube', '#ff0033', '#ffffff'],
    ['sample.prime', 'Prime Video', '#ffffff', '#0f79f3'], ['sample.apple', 'Apple TV', '#ffffff', '#1c1c1e'],
    ['sample.disney', 'Disney+', '#ffffff', '#0b2a43'], ['sample.max', 'Max', '#ffffff', '#002be7'],
    ['sample.spotify', 'Spotify', '#1ed760', '#121212'], ['sample.browser', 'Browser', '#ffffff', '#2b5bd7'],
    ['sample.livetv', 'Live TV', '#ffffff', '#3a3f4b'], ['sample.player', 'Media Player', '#ffffff', '#c2410c'],
    ['sample.manual', 'User Guide', '#ffffff', '#334155']
  ];

  function list() {
    if (!isTizen) {
      if (homeApps.length) return Promise.resolve(homeApps.map(function (a) {
        return { id: a.id, name: a.name, icon: a.icon, source: a.source, sample: true };
      }));
      return Promise.resolve(SAMPLE.map(function (s) {
        return { id: s[0], name: s[1], icon: sampleIcon(s[1], s[2], s[3]), sample: true };
      }));
    }
    return new Promise(function (resolve, reject) {
      tizen.application.getAppsInfo(function (infos) {
        var me = selfId();
        var apps = infos.filter(function (a) {
          return a.id !== me && (a.show || homeApps.some(function (h) { return h.id === a.id; }));
        }).map(function (a) {
          var home = homeApps.filter(function (h) { return h.id === a.id; })[0];
          return { id: a.id, name: home ? home.name : a.name, icon: home ? home.icon : iconUrl(a.iconPath) };
        });
        connectedInputs().then(function (inputs) {
          var sources = homeApps.filter(function (a) { return a.source; }).slice();
          inputs.forEach(function (a) {
            if (!sources.some(function (s) { return s.id === a.id; })) sources.push(a);
          });
          if (autoInputs) sources = sources.filter(function (a) {
            return !a.source || inputs.some(function (i) { return i.id === a.id; });
          });
          resolve(apps.concat(sources));
        });
      }, function (err) { reject(new Error(err && err.message || 'Could not read installed apps')); });
    });
  }

  function launch(id) {
    if (!isTizen) return Promise.reject(new Error(tr('Preview mode: apps only open on the TV')));
    return new Promise(function (resolve, reject) {
      var input = inputMap[id] || homeApps.filter(function (a) { return a.id === id && a.source; })[0];
      if (input) {
        tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (video) {
          var source = video.connected.filter(function (s) {
            return s.type === input.source.type && s.number === input.source.number;
          })[0];
          if (!source) { reject(new Error(tr('{name} is not connected', { name: input.name }))); return; }
          try {
            tizen.tvwindow.setSource(source, function () {
              try { tizen.application.getCurrentApplication().hide(); resolve(); } catch (e) { reject(e); }
            }, reject, 'MAIN');
          } catch (e) { reject(e); }
        }, reject);
        return;
      }
      tizen.application.launch(id, resolve, function (err) { reject(new Error(err && err.message || 'launch failed')); });
    });
  }

  function exit() {
    if (isTizen) { try { tizen.application.getCurrentApplication().exit(); } catch (e) { /* already exiting */ } }
  }

  window.TVApps = { list: list, launch: launch, exit: exit, isTizen: !!isTizen, inputs: function () { return inputMap; } };
})();
