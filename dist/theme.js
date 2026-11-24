(() => {
  const key = 'suhbat.theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem(key); } catch { /* Theme still works when storage is unavailable. */ }
  const valid = value => value === 'dark' || value === 'light';
  function apply() {
    const theme = valid(preference) ? preference : system.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121728' : '#6c52e7');
    window.dispatchEvent(new Event('suhbat-theme-change'));
  }
  window.SuhbatTheme = {
    toggle() {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, preference); } catch { /* Keep the selected theme for this page. */ }
      apply();
    }
  };
  system.addEventListener('change', () => { if (!valid(preference)) apply(); });
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) { preference = event.newValue; apply(); } });
  apply();
})();
