// 煙圈看板設定（publishable key 本來就是公開用的，資料權限由資料庫控管）
window.YQ = {
  url: 'https://cvgfgvmtlusnovfhdkpw.supabase.co',
  key: 'sb_publishable_Q6PBnR6Ev4WTXeOEAea0Cw_bgsDxKuJ',
  linkKey: 'a4d7a173cf46a5e9782d8878c8ac938b'
};
window.yqRpc = async function (fn, args, token) {
  const r = await fetch(YQ.url + '/rest/v1/rpc/' + fn, {
    method: 'POST',
    headers: Object.assign({ 'apikey': YQ.key, 'Content-Type': 'application/json' }, token ? { 'Authorization': 'Bearer ' + token } : {}),
    body: JSON.stringify(args || {})
  });
  const txt = await r.text();
  let data = null; try { data = txt ? JSON.parse(txt) : null } catch (_) { data = txt }
  if (!r.ok) { const e = new Error((data && data.message) || ('HTTP ' + r.status)); e.status = r.status; e.data = data; throw e }
  return data;
};
// 表單送出：成功顯示「已送出」，失敗才退回複製的方式
// turnstile：Cloudflare Turnstile 的 site key（公開的），空白就先不驗證
YQ.turnstile = '';
window.yqSend = async function (kind, payload, token) {
  const r = await fetch(YQ.url + '/functions/v1/yq-submit', {
    method: 'POST',
    headers: { 'apikey': YQ.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: kind, payload: payload, token: token || '' })
  });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
};
function yqLoadTs() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (window._yqTs) return window._yqTs;
  window._yqTs = new Promise(function (ok, no) {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true; s.onload = function () { ok(window.turnstile) }; s.onerror = no;
    document.head.appendChild(s);
  });
  return window._yqTs;
}
if (YQ.turnstile) { try { yqLoadTs() } catch (_) {} }
window.yqDone = function (kind, result, fallbackHtml) {
  const app = document.getElementById('app');
  app.innerHTML = '<div class="done" style="text-align:center;padding:40px 10px"><div class="big" style="font-size:44px">⏳</div><h2>送出中…</h2><div id="yqts" style="display:flex;justify-content:center;margin-top:14px"></div></div>';
  window.scrollTo(0, 0);
  const ok = function () {
    app.innerHTML = '<div class="done" style="text-align:center;padding:40px 10px"><div class="big" style="font-size:48px">✅</div><h2>已送出，謝謝你！</h2><p style="color:#857b71;line-height:1.7">我已經收到了，不用再傳訊息給我。</p><button class="btn2" id="back" type="button" style="margin-top:18px">← 回去修改再送一次</button></div>';
  };
  const fail = function () {
    app.innerHTML = '<div style="background:#f6e7e3;color:#946f68;border-radius:12px;padding:10px 14px;margin:12px 0;font-size:14px">自動送出失敗了，麻煩複製下面的結果傳給我 🙏</div>' + fallbackHtml;
  };
  const go = function (token) { yqSend(kind, result, token).then(ok, fail) };
  if (!YQ.turnstile) return go('');
  yqLoadTs().then(function (ts) {
    ts.render('#yqts', { sitekey: YQ.turnstile, language: 'zh-tw', callback: go, 'error-callback': fail });
  }, fail);
};

// IG 私訊店家：連結直接開 IG 對話，點的同時把開場白複製起來
window.yqToast = function (t) {
  let e = document.getElementById('yqtoast');
  if (!e) { e = document.createElement('div'); e.id = 'yqtoast'; e.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:rgba(78,72,66,.95);color:#fff;padding:10px 16px;border-radius:12px;font-size:14px;z-index:9999;opacity:0;transition:opacity .2s;pointer-events:none;max-width:88vw;text-align:center'; document.body.appendChild(e); }
  e.textContent = t; e.style.opacity = '1'; clearTimeout(e._t); e._t = setTimeout(function () { e.style.opacity = '0' }, 2600);
};
window.yqDMUrl = function (ig) { return 'https://ig.me/m/' + encodeURIComponent(String(ig || '').replace(/^@/, '')) };
window.yqDMHtml = function (ig, shop) {
  if (!ig) return '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return '<a class="yqdm" href="' + esc(yqDMUrl(ig)) + '" target="_blank" rel="noopener" data-dm-shop="' + esc(shop) + '">'
    + '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg>'
    + 'IG 私訊店家</a>';
};
document.addEventListener('click', function (e) {
  const a = e.target.closest && e.target.closest('a.yqdm'); if (!a) return;
  const t = '嗨～我在「煙圈看板」看到' + (a.dataset.dmShop || '你們') + '，想問一下';
  try { navigator.clipboard && navigator.clipboard.writeText(t) } catch (_) { }
  yqToast('已複製開場白，在 IG 對話框貼上就能傳 ✨');
});
(function () {
  const s = document.createElement('style');
  s.textContent = '.yqdm{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:7px 13px;border-radius:999px;background:#4e4842;color:#f6f2ec!important;font-size:13px;text-decoration:none!important;letter-spacing:.03em;line-height:1.2}.yqdm:active{opacity:.85}.tx .yqdm{align-self:flex-start}.yqdm svg{flex:none}';
  (document.head || document.documentElement).appendChild(s);
})();

// 店家官網按鈕
window.yqWebHtml = function (url) {
  if (!url || !/^https?:\/\//i.test(url)) return '';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return '<a class="yqdm yqweb" href="' + esc(url) + '" target="_blank" rel="noopener">'
    + '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
    + '店家網站</a>';
};
window.yqLinksHtml = function (s) {
  const h = (window.yqDMHtml ? yqDMHtml(s.ig, s.name) : '') + yqWebHtml(s.web);
  return h ? '<div class="yqlinks">' + h + '</div>' : '';
};
(function () {
  const s = document.createElement('style');
  s.textContent = '.yqlinks{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.yqlinks .yqdm{margin-top:0}.yqweb{background:transparent;color:#4e4842!important;border:1px solid #cfc5b8}';
  (document.head || document.documentElement).appendChild(s);
})();
