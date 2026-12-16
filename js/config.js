// Edit these and reinstall (tools/install.sh) to change location or defaults.
window.TV_HOME_CONFIG = {
  version: '1.1.0',
  // Weather location. Find coordinates at https://open-meteo.com/en/docs (search a city).
  location: { name: 'Aye', latitude: 50.22471, longitude: 5.30064 },
  locale: 'en-GB',
  weatherRefreshMinutes: 15,
  // Tiles pinned first, in this order. List installed app IDs with:
  //   ~/tizen-studio/tools/sdb -s <tv-ip>:26101 shell 0 vd_applist   (use the app_tizen_id lines)
  // `name` and `icon` are optional and override what the TV reports.
  // Inputs are not apps: give them an `input.*` id and a `source`.
  homeApps: [
    // { id: 'org.tizen.netflix-app', name: 'Netflix' },
    // { id: 'input.hdmi1', name: 'Game console', icon: 'css/app-icons/hdmi.svg', source: { type: 'HDMI', number: 1 } },
    // { id: 'input.hdmi2', name: 'HDMI 2', icon: 'css/app-icons/hdmi.svg', source: { type: 'HDMI', number: 2 } }
  ],
  // Discover HDMI inputs from the TV and add them automatically.
  autoInputs: true,
  // Quick-launch dock at the very bottom. Unknown ids fall back to the name/icon below.
  // Source tiles only appear when that input is actually connected.
  dockApps: [
    { id: '111299001912', name: 'YouTube' },
    { id: '3201907018807', name: 'Netflix' },
    { id: '3201910019365', name: 'Prime Video' },
    { id: '3201901017640', name: 'Disney+' },
    { id: 'input.hdmi1', name: 'HDMI 1', icon: 'css/app-icons/hdmi.svg', source: { type: 'HDMI', number: 1 } },
    { id: 'input.hdmi2', name: 'HDMI 2', icon: 'css/app-icons/hdmi.svg', source: { type: 'HDMI', number: 2 } },
    { id: '3202010022079', name: 'Browser' }
  ],
  // Apps whose id or name contains one of these come first, in this order.
  favoriteOrder: [
    'netflix', 'youtube', 'prime', 'amazon', 'apple', 'disney', 'hbo', 'max',
    'hulu', 'peacock', 'spotify', 'twitch', 'plex', 'jellyfin', 'browser'
  ],
  // language: 'en-GB' or 'pt-PT'. hidden: [] shows every installed app on first run;
  // null hides everything not listed in homeApps. Viewers can change all of these in Settings.
  defaults: { language: 'en-GB', unit: 'C', clock: '24', scenery: 'auto', effects: true, neon: true, hidden: [] }
};
