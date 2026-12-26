/** LINEログインとサーバー通信。画面側は CCB_API.start() と CCB_API.call() だけを使う。 */
(() => {
  const C = window.CCB_CONFIG, KEY = 'ccb.session';
  let token = '';
  const save = t => { token = t; try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch (e) { /* 保存できなくても動作に影響なし */ } };
  const fail = (code, message) => Object.assign(new Error(message), { code });
  const uid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);

  async function post(body) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 40000);
    let res;
    try {
      // text/plain にすると事前確認の通信が発生せず、Apps Script で受け取れる
      res = await fetch(C.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: ctl.signal });
      res = await res.json();
    } catch (e) {
      throw fail('NETWORK', '通信できませんでした。電波の良い場所でもう一度お試しください。');
    } finally { clearTimeout(timer); }
    if (!res.ok) throw fail(res.code, res.message);
    return res;
  }

  async function login() {
    const d = liff.getDecodedIDToken();
    if (!d || d.exp * 1000 < Date.now() + 10000) {
      if (liff.isInClient()) throw fail('RELOGIN', 'ログインの有効期限が切れました。この画面を閉じて、LINEからもう一度開いてください。');
      liff.logout();
      liff.login({ redirectUri: location.href.split('#')[0] });
      return new Promise(() => {}); // LINEのログイン画面へ移動する
    }
    const r = await post({ action: 'login', idToken: liff.getIDToken() });
    save(r.data.token);
    return r;
  }

  window.CCB_API = {
    async start() {
      if (!/^https:\/\/script\.google\.com\//.test(C.API_URL)) throw fail('SETUP', 'config.js の設定がまだ終わっていません。');
      try { await liff.init({ liffId: C.LIFF_ID }); }
      catch (e) { throw fail('LIFF', 'LINEログインを開始できませんでした。LINEアプリから開き直してください。'); }
      if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href.split('#')[0] }); return new Promise(() => {}); }
      return login();
    },
    async call(action, data) {
      const body = { action, data, requestId: uid() };
      try { return await post({ ...body, token }); }
      catch (e) {
        if (e.code === 'AUTH') { await login(); return post({ ...body, token }); }
        if (e.code === 'NETWORK') return post({ ...body, token }); // 同じ requestId なので二重登録にならない
        throw e;
      }
    },
  };
})();
