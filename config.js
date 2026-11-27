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
