const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load(tizen) {
  const icons = { ui: { chip: 'C', wifi: 'W', bolt: 'B', grid: 'G', forecast: 'F' } };
  const context = vm.createContext({ window: { tizen, TVIcons: icons } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/dashboard.js'), 'utf8'), context);
  return context.window.TVDashboard;
}

function collect(api) {
  return new Promise(resolve => api.collect(resolve));
}

test('system info is read from Tizen when available', async () => {
  const tizen = {
    systeminfo: {
      getCapabilities: () => ({ tizenVersion: '5.5', model: 'UE85AU7172UXXH' }),
      getPropertyValue: (key, ok) => {
        if (key === 'NETWORK') ok({ networkType: 'WIFI', ipAddress: '192.168.0.91', signalStrength: -48 });
        else if (key === 'CPU') ok({ usage: 17.6 });
        else ok(null);
      }
    }
  };
  const info = await collect(load(tizen));
  assert.equal(info.ip, '192.168.0.91');
  assert.equal(info.network, 'WIFI');
  assert.equal(info.signal, '-48 dBm');
  assert.equal(info.cpu, '18%');
  assert.equal(info.tizen, 'Tizen 5.5');
  assert.equal(info.model, 'UE85AU7172UXXH');
  assert.match(info.session, /^\d\d:\d\d$/);
});

test('preview mode still renders with safe fallbacks', async () => {
  const api = load(undefined);
  const info = await collect(api);
  let strip, grid;
  api.render({ set innerHTML(v) { strip = v; } }, info, '13° · Aye', 7, key => key);
  api.details(info, '', 0, key => key);
  assert.match(strip, /IP/);
  assert.match(strip, /13° · Aye/);
  assert.doesNotThrow(() => { grid = api.details(info, '', 0, key => key); });
  assert.match(grid, /Not available/);
});
