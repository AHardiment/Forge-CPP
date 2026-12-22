// Apply the saved colour theme before first paint so light mode never flashes dark.
(function () {
  try {
    var raw = localStorage.getItem('forge:progress:v1');
    var parsed = raw ? JSON.parse(raw) : null;
    var theme = parsed && parsed.state && parsed.state.settings && parsed.state.settings.theme;
    if (theme === 'light') {
      var root = document.documentElement;
      root.classList.remove('dark');
      root.classList.add('light');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#f6f7fb');
    }
  } catch (error) {
    /* Storage blocked or malformed. Keep the dark default. */
  }
})();
