/** LINEログインとサーバー通信。画面側は CCB_API.start() と CCB_API.call() だけを使う。 */
(() => {
  const C = window.CCB_CONFIG, KEY = 'ccb.session';
  const DAY = 86400000;
  let token = '', ready = null;
  // ログインはこのスマホに30日間覚えておく。承認や利用停止は、毎回サーバーが確かめる
  const read = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  const save = t => { token = t; try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) { /* 保存できないスマホでは、開くたびにLINEで確認する */ } };
  const info = t => { try { const b = atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')); return { uid: /"uid":"([^"]+)"/.exec(b)[1], exp: +/"exp":(\d+)/.exec(b)[1] }; } catch (e) { return { uid: '', exp: 0 }; } };
  const init = () => (ready = ready || liff.init({ liffId: C.LIFF_ID }).catch(() => { ready = null; throw fail('LIFF', 'LINEログインを開始できませんでした。LINEアプリから開き直してください。'); }));
  const here = () => location.href.split(/[?#]/)[0];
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

  /** LINEの確認(1時間で切れる)を取り直す */
  function relogin() {
    if (!liff.isInClient()) { liff.logout(); throw fail('WEB', 'ログインの期限が切れました。もう一度開いて、LINEでログインしてください。'); }
    let last = 0;
    try { last = +sessionStorage.getItem('ccb.reopen') || 0; sessionStorage.setItem('ccb.reopen', Date.now()); } catch (e) { last = Date.now(); }
    if (Date.now() - last < 60000) throw fail('RELOGIN', 'ログインし直せませんでした。この画面を閉じて、LINEからもう一度開いてください。');
    location.replace('https://liff.line.me/' + C.LIFF_ID); // LINEの中で開き直すと、新しい確認がもらえる
    return new Promise(() => {});
  }
  async function login() {
    await init();
    if (!liff.isLoggedIn()) throw fail('WEB', 'LINEでログインしてください。'); // LINEの外で開いたとき。ボタンを押してもらってからログインする
    const d = liff.getDecodedIDToken();
    if (!d || d.exp * 1000 < Date.now() + 10000) return relogin();
    const r = await post({ action: 'login', idToken: liff.getIDToken() });
    save(r.data.token);
    return r;
  }
  /** 画面を出したあとで、別のLINEの人に替わっていないかを確かめ、期限を延ばす */
  async function renew() {
    try {
      await init();
      const d = liff.isLoggedIn() && liff.getDecodedIDToken(), s = info(token);
      if (!d) return;
      if (d.sub !== s.uid) { save(''); window.CCB_START(); return; }
      if (d.exp * 1000 > Date.now() + 10000 && s.exp - Date.now() < 29 * DAY) await login();
    } catch (e) { /* 延長は次に開いたときでよい */ }
  }

  window.CCB_API = {
    /** 覚えているログインがあれば、LINEの確認を待たずに使い始める */
    resume() { const old = read(), s = info(old); if (s.exp < Date.now() + 60000) return ''; token = old; setTimeout(renew, 0); return s.uid; },
    uid: () => info(token).uid,
    async webLogin() { await init(); liff.login({ redirectUri: here() }); return new Promise(() => {}); },
    async start() {
      if (!/^https:\/\/script\.google\.com\//.test(C.API_URL)) throw fail('SETUP', 'config.js の設定がまだ終わっていません。');
      const old = read();
      if (info(old).exp > Date.now() + 60000) {
        token = old;
        try { const r = await post({ action: 'me', token }); renew(); return r; }
        catch (e) { if (e.code !== 'AUTH') throw e; }
      }
      save('');
      return login();
    },
    async call(action, data) {
      const body = { action, data, requestId: uid() };
      try { return await post({ ...body, token }); }
      catch (e) {
        if (e.code === 'AUTH') { save(''); await login(); return post({ ...body, token }); }
        if (e.code === 'NETWORK') return post({ ...body, token }); // 同じ requestId なので二重登録にならない
        throw e;
      }
    },
  };
})();
