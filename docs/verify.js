// The browser reads only a ZIP matching this release's size. No upload is needed.
(() => {
  const panel = document.querySelector('#verify');
  function reveal() {
    if (location.hash === '#verify') panel.open = true;
  }
  reveal();
  addEventListener('hashchange', reveal);
  for (const link of document.querySelectorAll('a[href="#verify"]')) {
    link.addEventListener('click', () => { panel.open = true; });
  }

  if (!window.crypto?.subtle || !File.prototype.arrayBuffer) return;
  const input = panel.querySelector('input');
  const result = panel.querySelector('output');
  const size = Number(panel.querySelector('data').value);
  const expected = panel.querySelector('.sha256').textContent.trim().toLowerCase();
  if (!Number.isSafeInteger(size) || size < 1 || !/^[0-9a-f]{64}$/.test(expected)) return;

  input.closest('label').hidden = false;
  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) {
      result.textContent = '';
      return;
    }
    if (file.size !== size) {
      result.textContent = '大小不符。请确认选中的是本页版本的完整补丁 ZIP。';
      return;
    }
    result.textContent = '正在核对 SHA-256…';
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      if (input.files[0] !== file) return;
      const actual = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      result.textContent = actual === expected
        ? '校验通过，文件与本页发布的补丁一致。'
        : 'SHA-256 不符。请先不要运行，重新下载本页的补丁。';
    } catch {
      if (input.files[0] === file) result.textContent = '读取失败，请重新选择文件或手动核对 SHA-256。';
    }
  });
})();
