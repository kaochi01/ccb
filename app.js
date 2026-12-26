(() => {
'use strict';
const $ = s => document.querySelector(s), app = $('#app'), layer = $('#layer');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PATHS = {
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.500 2 7.500 6"/>',
  tool: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  pin: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  people: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500c.8-3.500 3.300-5 6.500-5s5.700 1.500 6.500 5M16 5a3.500 3.500 0 0 1 0 6.500M18 14.800c1.900.7 3 2.200 3.500 4.700"/>',
  memo: '<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>', plus: '<path d="M12 5v14M5 12h14"/>', share: '<path d="M12 15V4M8 7.500L12 4l4 3.500M5 12v7.500h14V12"/>', reload: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4.500h-4.500"/>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const COURT = '<svg class="court" viewBox="0 0 220 300" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><path d="M10 10h200v280H10zM25 10v280M195 10v280M10 28h200M10 272h200M10 104h200M10 196h200M110 10v94M110 196v94"/><path d="M2 150h216" stroke-dasharray="4 4"/></svg>';
const WD = '日月火水木金土';
const wd = d => new Date(d + 'T00:00:00Z').getUTCDay();
const wcls = n => (n === 0 ? 'sun' : n === 6 ? 'sat' : '');
const md = d => `${+d.slice(5, 7)}月${+d.slice(8, 10)}日`;
const mdw = d => `${md(d)}(${WD[wd(d)]})`;
const dt = s => (s ? `${mdw(s.slice(0, 10))} ${s.slice(11, 16)}` : '');
const place = p => [p.school, p.gym].filter(Boolean).join(' ');
const PHASE = { open: '募集中', before: '募集開始前', closed: '募集終了', ongoing: '開催中', finished: '終了', cancelled: '開催中止' };
const MY = { confirmed: ['参加確定', 'check'], offered: ['返事待ち', 'clock'], waiting: ['キャンセル待ち', 'clock'], none: ['未参加', ''] };
const CTYPE = { normal: '通常キャンセル', same_day: '当日キャンセル', admin: '管理者による修正', noshow: '欠席' };
const GST = { pending: '承認待ち', confirmed: '参加確定', waiting: 'キャンセル待ち', offered: '返事待ち' };
const hm = s => (s.slice(0, 10) === today() ? '今日 ' : mdw(s.slice(0, 10)) + ' ') + s.slice(11, 16);
const MSTAT = { active: '利用中', pending: '申請中', suspended: '利用停止中', rejected: '承認なし' };

const S = { me: null, tab: 'list', now: '', practices: null, from: '', ym: '', page: null, admin: null, aTab: 'practice', aPast: false, sheet: null };
const today = () => S.now.slice(0, 10);

const ms = s => Date.parse(s.slice(0, 16).replace(' ', 'T') + ':' + (s.slice(17, 19) || '00') + '+09:00');
let skew = 0; // スマホの時計のずれを、サーバーの時刻で補正する
const setNow = n => { S.now = n; skew = ms(n) - Date.now(); };
async function call(action, data) { const r = await CCB_API.call(action, data); setNow(r.now); return r.data; }
function remain(until) {
  const t = Math.max(0, Math.floor((ms(until) - Date.now() - skew) / 1000)), d = Math.floor(t / 86400), z = n => String(n).padStart(2, '0');
  return `${d ? d + '日 ' : ''}${z(Math.floor(t / 3600) % 24)}:${z(Math.floor(t / 60) % 60)}:${z(t % 60)}`;
}
const countdown = u => `<span class="num cd" role="timer" aria-live="off" data-cd="${esc(u)}">${remain(u)}</span>`;
const reached = new Set();
setInterval(() => document.querySelectorAll('[data-cd]').forEach(e => {
  const u = e.dataset.cd; e.textContent = remain(u);
  if (ms(u) - Date.now() - skew <= -1000 && !reached.has(u) && !document.hidden && !layer.innerHTML) { reached.add(u); load(S.tab, true); } // 期限が来たら結果を読み直す
}), 1000);
let toastTimer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3200); }

/* ---------- 部品 ---------- */
const tag = (cls, label, ic) => `<span class="tag ${cls}">${ic ? icon(ic) : ''}${label}</span>`;
const phaseTag = p => tag(p.phase === 'open' ? 'open_' : p.phase === 'cancelled' ? 'cancelled' : '', p.phase === 'open' && !p.room ? '満員・待ち受付中' : PHASE[p.phase], p.phase === 'cancelled' ? 'x' : '');
const live = p => !['cancelled', 'ongoing', 'finished'].includes(p.phase);
const heldTag = p => (p.phase === 'cancelled' || p.phase === 'finished' || p.decision === 'pending' ? '' : p.decision === 'held' ? tag('held', '開催決定') : '');
const myTag = (p, always) => (p.my === 'none' && !always ? '' : tag(p.my, p.my === 'waiting' ? `キャンセル待ち ${p.myOrder}番目` : MY[p.my][0], MY[p.my][1]));
const dateBox = d => `<div class="date"><span class="m num">${+d.slice(5, 7)}月</span><span class="d num">${+d.slice(8, 10)}</span><span class="w ${wcls(wd(d))}">${WD[wd(d)]}</span></div>`;
function seats(p) {
  const me = p.my === 'confirmed' ? p.count - 1 : -1;
  const cells = p.capacity <= 40 ? Array.from({ length: p.capacity }, (_, i) => `<i class="${i === me ? 'mine' : i < p.count ? 'on' : i < p.count + p.offered ? 'hold' : ''}"></i>`).join('')
    : `<i class="on" style="flex:${p.count}"></i><i style="flex:${p.capacity - p.count}"></i>`;
  const left = p.capacity - p.count - p.offered, need = p.min - p.count;
  const goal = !live(p) || p.decision === 'held' ? '' : p.decision === 'short' ? 'キャンセル待ちの人の返事を待っています' : need > 0 ? `あと${need}人で開催。締切まで ${countdown(p.decideAt)}` : `開催に必要な${p.min}人に届いています`;
  return `<div class="seats"><div class="bar" aria-hidden="true">${cells}</div><p><span><b class="num">${p.count}</b> / <span class="num">${p.capacity}</span>人</span><span>${left > 0 ? `あと${left}人` : p.waiting ? `満員・${p.waiting}人待ち` : '満員'}</span></p>${goal ? `<p class="goal">${goal}</p>` : ''}</div>`;
}
function actionBtn(p) {
  if (p.my === 'offered' && live(p)) return '';
  if (p.my !== 'none' && live(p))
    return `<button class="btn line" data-a="askCancel" data-id="${p.id}">${p.my === 'waiting' ? 'キャンセル待ちをやめる' : '参加をキャンセルする'}</button>`;
  if (p.my === 'none' && p.phase === 'open' && p.rejoinAt) return `<p class="sub">${hm(p.rejoinAt)} から、もう一度申し込めます</p>`;
  if (p.my === 'none' && p.phase === 'open' && S.limited && !(p.date === today() && p.room)) return `<p class="sub">${p.date === today() ? '空きが出ると申し込めます' : '練習当日に空きがあれば申し込めます'}</p>`;
  if (p.my === 'none' && p.phase === 'open') return p.room
    ? `<button class="btn" data-a="askJoin" data-id="${p.id}">参加する</button>`
    : `<button class="btn wait" data-a="askJoin" data-id="${p.id}">キャンセル待ちに登録</button>`;
  if (p.phase === 'before') return `<p class="sub">${dt(p.openAt)} から募集開始</p>`;
  return '';
}
/** 繰り上げの案内。期限までに「参加する・しない」を選んでもらう */
const offerBox = p => (live(p) ? p.offers : []).map(o => `<div class="offer"><b>席が空きました</b><p>${mdw(p.date)} ${p.start}〜 ${esc(p.title)}${o.guest ? `<br>ゲスト: ${esc(o.guest)}さんの分` : ''}</p><p class="due">返事の期限 ${hm(o.until)}</p><div class="two"><button class="btn" data-a="answer" data-w="${o.waitId}" data-yes="1">参加する</button><button class="btn line" data-a="askDecline" data-w="${o.waitId}" data-id="${p.id}">参加しない</button></div></div>`).join('');
const names = (l, q) => `<ul class="names">${l.map((x, i) => `<li class="${x.me ? 'me_' : ''}">${q ? `<span class="num">${i + 1}</span>` : ''}<span>${esc(x.name)}</span>${x.guest ? '<small>ゲスト</small>' : ''}${x.offered ? '<small>返事待ち</small>' : ''}</li>`).join('')}</ul>`;
/** LINEのトークを選んで送る。公式アカウントの通数は使わない */
const appUrl = () => { const c = window.CCB_CONFIG || {}; return /^[\w-]{8,}$/.test(c.LIFF_ID || '') ? '\nhttps://liff.line.me/' + c.LIFF_ID : ''; };
const share = (label, text, cls = 'line') => `<a class="btn ${cls}" href="https://line.me/R/share?text=${encodeURIComponent(text + appUrl())}" target="_blank" rel="noopener">${icon('share')}${label}</a>`;
const head = p => `【${S.me.circle}】${mdw(p.date)} ${p.start}〜${p.end}\n${p.title}\n${place(p)}`;
function mapBox(p) {
  const q = p.address || place(p), key = (window.CCB_CONFIG || {}).MAPS_EMBED_KEY;
  const link = /^https:\/\//.test(p.mapUrl) ? p.mapUrl : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const src = key ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&language=ja&q=${encodeURIComponent(q)}` : `https://maps.google.com/maps?hl=ja&z=16&output=embed&q=${encodeURIComponent(q)}`;
  return `<div class="map">${window.CCB_DEMO ? `<p>${icon('pin')}ここにGoogleマップが表示されます<br><small>デモの中では外部の地図を読み込めません</small></p>` : `<iframe src="${esc(src)}" title="${esc(place(p))}の地図" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`}</div><a class="btn line" style="margin-top:10px" href="${esc(link)}" target="_blank" rel="noopener">${icon('pin')}Google マップで開く</a>`;
}
const empty = (ic, t) => `<div class="empty">${icon(ic)}<p>${t}</p></div>`;
const loading = '<div class="spin"></div><p class="empty" style="padding:0">読み込んでいます</p>';
const avatar = (m, sm) => (/^https:\/\//.test(m.pic || '') ? `<img class="av ${sm ? 'sm' : ''}" src="${esc(m.pic)}" alt="">` : `<span class="av ${sm ? 'sm' : ''}" aria-hidden="true">${esc((m.name || m.lineName || '?').slice(0, 1))}</span>`);
const find = id => (S.practices || []).find(p => p.id === id) || (S.admin && S.admin.practices.find(p => p.id === id));

/* ---------- 画面 ---------- */
function viewList() {
  if (!S.practices) return loading;
  const up = S.practices.filter(p => p.phase !== 'finished' && p.date >= today());
  const nx = up.find(p => p.my === 'confirmed' && p.phase !== 'cancelled');
  return `<header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span><button data-a="reload" aria-label="最新の情報に更新">${icon('reload')}</button></div>
    <h1>次の参加予定</h1>${nx ? `<button class="next" data-a="detail" data-id="${nx.id}"><b>${md(nx.date)}<small>(${WD[wd(nx.date)]})</small> <span class="num" style="display:inline;font-size:inherit;color:inherit">${nx.start}</span></b><span>${esc(place(nx))}</span></button>`
      : '<div class="next"><b style="font-size:22px">まだありません</b><span>下の一覧から参加する練習を選んでください</span></div>'}</header>${S.practices.map(offerBox).join('')}${up.filter(p => p.phase === 'cancelled' && p.my === 'confirmed').map(p => `<div class="offer off"><b>中止になりました</b><p>${mdw(p.date)} ${p.start}〜 ${esc(p.title)}${p.reason ? `<br>${esc(p.reason)}` : ''}</p></div>`).join('')}
    <section class="sec"><h2>これからの練習</h2>${S.limited ? '<p class="note">いまは、練習当日に空きがあるときに申し込めます。詳しくは管理者に聞いてください。</p>' : ''}${up.length ? `<ul>${up.map(rowHtml).join('')}</ul>` : empty('cal', '予定されている練習はありません。<br>公開されるとここに表示されます。')}</section>`;
}
function rowHtml(p) {
  return `<li class="row">${dateBox(p.date)}<div><button class="open" data-a="detail" data-id="${p.id}"><span class="tags">${phaseTag(p)}${heldTag(p)}${myTag(p)}</span><h3>${esc(p.title)}</h3><span class="t num">${p.start}〜${p.end}</span><span class="v">${esc(place(p))}</span><span class="more">参加者・地図を見る${icon('right')}</span></button>
    ${p.phase === 'cancelled' ? (p.reason ? `<p class="sub">理由: ${esc(p.reason)}</p>` : '') : seats(p)}<div class="act">${actionBtn(p)}</div></div></li>`;
}
function dayMark(list) {
  const live = list.filter(p => p.phase !== 'cancelled');
  if (!live.length) return ['cancelled', 'x', '開催中止'];
  const k = ['confirmed', 'offered', 'waiting'].find(s => live.some(p => p.my === s)) || 'none';
  return [k, MY[k][1], MY[k][0]];
}
const mk = (c, ic) => `<span class="mk ${c}">${ic ? icon(ic) : ''}</span>`;
function viewCal() {
  if (!S.practices) return loading;
  const [y, m] = S.ym.split('-').map(Number), first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const inMonth = S.practices.filter(p => p.date.startsWith(S.ym));
  let g = [...WD].map((w, i) => `<span class="${wcls(i)}">${w}</span>`).join('') + '<div class="day"></div>'.repeat(first);
  for (let d = 1; d <= days; d++) {
    const ds = `${S.ym}-${String(d).padStart(2, '0')}`, l = inMonth.filter(p => p.date === ds), c = `day ${ds < today() ? 'past' : ''} ${ds === today() ? 'today' : ''}`;
    if (l.length) { const k = dayMark(l); g += `<button class="${c} has" data-a="day" data-d="${ds}" aria-label="${md(ds)} ${l.length}件 ${k[2]}"><em>${d}</em>${mk(k[0], k[1])}</button>`; }
    else g += `<div class="${c}"><em>${d}</em></div>`;
  }
  g += '<div class="day"></div>'.repeat((7 - ((first + days) % 7)) % 7);
  const plan = inMonth.filter(p => p.date >= today() && p.phase !== 'finished');
  return `<header class="head"><h1>練習カレンダー</h1></header><div class="cal"><div class="mon"><button class="ib" data-a="month" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${y}年 <span class="num">${m}</span>月</h2><button class="ib" data-a="month" data-n="1" aria-label="次の月">${icon('right')}</button></div>
    <div class="grid">${g}</div><div class="legend"><span>${mk('confirmed', 'check')}参加確定</span><span>${mk('waiting', 'clock')}キャンセル待ち</span><span>${mk('none')}未参加</span><span>${mk('cancelled', 'x')}開催中止</span></div></div>
    <section class="sec"><h2>${m}月の開催予定</h2>${plan.length ? plan.map(planHtml).join('') : empty('cal', S.ym < today().slice(0, 7) ? 'この月の練習はすべて終了しました。' : 'この月の開催予定はまだありません。')}</section>`;
}
const planHtml = p => `<button class="plan" data-a="detail" data-id="${p.id}">${dateBox(p.date)}<span><span class="tags">${p.phase === 'cancelled' ? phaseTag(p) : myTag(p, true) + heldTag(p)}</span><b>${esc(p.title)}</b><span class="sub"><span class="num">${p.start}〜${p.end}</span><span class="v">${esc(place(p))}</span></span></span>${icon('right')}</button>`;

const recList = l => (l.length ? `<ul class="hist">${l.slice(0, 30).map(e => `<li><span><b>${mdw(e.date)} ${esc(e.title)}</b><span class="sub">${dt(e.at)} ${e.type === 'noshow' ? '記録' : 'キャンセル'}</span></span><span class="sub">${CTYPE[e.type]}</span></li>`).join('')}</ul>` : '<p class="sub">記録はありません。</p>');
function viewMe() {
  const d = S.page; if (!d) return loading;
  const more = (l, f, none) => (l.length ? `<ul class="hist">${l.slice(0, 30).map(f).join('')}</ul>${l.length > 30 ? '<p class="sub">新しい30件を表示しています</p>' : ''}` : `<p class="sub" style="padding:12px 0">${none}</p>`);
  const past = d.joined.filter(e => e.phase === 'finished'), coming = d.joined.filter(e => !['finished', 'cancelled'].includes(e.phase)).reverse();
  const line = (e, t) => `<li><span><b>${mdw(e.date)} ${esc(e.title)}</b><span class="sub"><span class="num">${esc(e.time)}</span> ${esc(e.venue)}</span></span>${t}</li>`;
  return `<header class="head"><h1>マイページ</h1></header><div class="me">${avatar(S.me)}<div><b>${esc(S.me.name)}</b><span class="sub">LINE: ${esc(S.me.lineName)}</span><div class="tags" style="margin-top:6px">${tag('confirmed', MSTAT[S.me.status], 'check')}${S.me.admin ? tag('', '管理者') : ''}</div></div></div>
    ${d.rule.limited ? '<div class="sec"><p class="note">いまは、練習当日に空きがあるときに申し込めます。詳しくは管理者に聞いてください。</p></div>' : ''}
    <section class="sec"><h2>これからの参加予定</h2>${more(coming, e => line(e, tag('confirmed', '参加確定', 'check')), '参加予定の練習はありません。')}</section>
    <section class="sec"><h2>参加履歴</h2>${more(past, e => line(e, ''), 'まだ参加履歴はありません。')}</section>
    <section class="sec"><details class="rec"><summary>キャンセルなどの記録</summary><p class="sub">自分と管理者だけが見られます。当日キャンセルは${d.records.filter(r => r.type === 'same_day').length}回です。</p>${recList(d.records)}</details></section>`;
}

function viewAdmin() {
  const d = S.admin; if (!d) return `<header class="head"><h1>管理画面</h1></header>${loading}`;
  const n = d.members.filter(m => m.status === 'pending').length;
  const seg = [['practice', '練習'], ['member', 'メンバー'], ['venue', '会場'], ['setting', '設定']].map(([k, l]) => `<button role="tab" aria-selected="${S.aTab === k}" data-a="aTab" data-k="${k}">${l}${k === 'member' && n || k === 'practice' && d.guests.length ? `<span class="n">${k === 'member' ? n : d.guests.length}</span>` : ''}</button>`).join('');
  return `<header class="head"><h1>管理画面</h1><button class="ib" data-a="reload" aria-label="最新の情報に更新">${icon('reload')}</button></header><div class="seg" role="tablist">${seg}</div><section class="sec">${{ practice: aPractices, member: aMembers, venue: aVenues, setting: aSettings }[S.aTab](d)}</section>`;
}
function aPractices(d) {
  const isPast = p => p.phase === 'finished' || p.date < today();
  const l = d.practices.filter(p => isPast(p) === S.aPast); if (S.aPast) l.reverse();
  const gs = d.guests.map(g => `<div class="offer"><b>ゲスト申請: ${esc(g.name)}さん</b><p>${esc(g.practice)}<br>申請した人: ${esc(g.by)}さん${g.note ? `<br>${esc(g.note)}` : ''}</p>${g.full ? '<p class="due">満員のため、承認するとキャンセル待ちに入ります</p>' : ''}<div class="two"><button class="btn" data-a="guestOk" data-g="${g.id}">承認する</button><button class="btn line" data-a="askGuestNo" data-g="${g.id}" data-n="${esc(g.name)}">承認しない</button></div></div>`).join('');
  return `${gs ? `<div class="offers">${gs}</div>` : ''}<div class="bar2"><h2>${S.aPast ? '終了した練習' : 'これからの練習'}</h2><button class="btn s" data-a="editPractice">${icon('plus')}練習を作成</button></div>
    ${l.length ? l.map(p => `<button class="plan" data-a="aDetail" data-id="${p.id}">${dateBox(p.date)}<span><span class="tags">${p.published ? phaseTag(p) + heldTag(p) : tag('', '非公開')}${p.waiting ? tag('waiting', `待ち ${p.waiting}人`) : ''}</span><b>${esc(p.title)}</b><span class="sub"><span class="num">${p.start}〜${p.end}</span><span class="v">${esc(place(p))}</span></span></span><span class="num" style="font-size:18px">${p.count}/${p.capacity}</span></button>`).join('') : empty('cal', S.aPast ? '終了した練習はありません。' : '「練習を作成」から最初の練習を登録してください。')}
    <div class="stack"><button class="btn line" data-a="aPast">${S.aPast ? 'これからの練習を見る' : '終了した練習を見る'}</button></div>`;
}
function aMembers(d) {
  const g = (st, title, none) => { const l = d.members.filter(m => m.status === st); if (!l.length && !none) return ''; return `<h2 style="font-size:18px;margin-top:${st === 'pending' ? 0 : 28}px">${title} <span class="num">${l.length}</span>人</h2>${l.length ? l.map(m => `<button class="plan" style="grid-template-columns:42px 1fr auto" data-a="mDetail" data-id="${m.id}">${avatar(m, 1)}<span><b>${esc(m.name)}${m.admin ? ' <span class="tag">管理者</span>' : ''}</b><span class="sub">${st === 'pending' ? `${dt(m.appliedAt)} 申請` : m.rule.limited ? '当日の空き枠のみ' : `参加 ${m.joined}回`}</span></span>${icon('right')}</button>`).join('') : `<p class="sub" style="padding:8px 0">${none}</p>`}`; };
  return g('pending', '承認待ち', '新しい申請はありません。') + g('active', '利用中', '') + g('suspended', '利用停止中', '') + g('rejected', '承認しなかった申請', '');
}
function aVenues(d) {
  return `<div class="bar2"><h2>登録済みの会場</h2><button class="btn s" data-a="editVenue">${icon('plus')}会場を追加</button></div>${d.venues.length ? d.venues.map(v => `<button class="plan" style="grid-template-columns:1fr auto" data-a="editVenue" data-id="${v.id}"><span><b>${esc(place(v))}</b><span class="sub">${esc(v.address) || '住所は未登録'}</span></span>${icon('right')}</button>`).join('') : empty('pin', '会場を登録すると、練習を作るときに選ぶだけで済みます。')}`;
}

function aSettings(d) {
  const s = d.settings, n = (k, l, u, lo, hi, h = '') => `<label class="set"><span>${l}${h ? `<small>${h}</small>` : ''}</span><span><input id="s-${k}" name="${k}" type="number" inputmode="numeric" min="${lo}" max="${hi}" required value="${esc(s[k])}">${u}</span></label>`;
  const ST = { queued: '送信待ち', sending: '送信中', sent: '送信済み', failed: '送信できませんでした', skipped: '上限のため未送信' };
  return `<form data-f="settings"><h2>練習を作るときの初期値</h2>${n('defaultCapacity', '定員', '人', 1, 200)}${n('defaultMinCount', '最低開催人数', '人', 1, 200)}
    <h2>申し込みのルール</h2>${n('rejoinHours', 'キャンセル後の再申し込み', '時間後', 0, 72, '同じ練習に申し込めるまでの時間')}${n('offerHours', '繰り上げの返事を待つ時間', '時間', 1, 72, '前日まで')}${n('offerHoursSameDay', '繰り上げの返事を待つ時間', '時間', 1, 12, '練習当日')}${n('guestMax', 'ゲストの申請', '人まで', 0, 10, '1人が1回の練習に申請できる数')}
    <h2>当日の空き枠のみにする条件</h2>${n('sameDayLimit', '当日キャンセル', '回', 0, 50, '0にすると自動では制限しません')}${n('sameDayDays', '数える期間', '日間', 1, 365, '過ぎた分は数えず、自動で元に戻ります')}
    <h2>LINE通知</h2><p class="sub">メンバーには送りません。オンにすると、申請・当日の変更・自動中止を管理者だけに送ります。10分ごとに1通にまとめます。</p><label class="chk"><input id="s-notify" type="checkbox" name="notifyAdmin" ${s.notifyAdmin === 'on' ? 'checked' : ''}>管理者に通知する</label>${n('notifyMonthlyMax', '月の上限', '通', 1, 5000, '無料プランは月200通まで')}
    <p class="err" role="alert"></p><div class="stack"><button class="btn">設定を保存</button></div></form>
    ${d.notices.length ? `<h3 class="h">最近の通知</h3><ul class="hist">${d.notices.map(x => `<li><span><b>${esc(x.type)}</b><span class="sub">${dt(x.at)}<br>${esc(x.error || x.body)}</span></span><span class="sub">${ST[x.status]}</span></li>`).join('')}</ul>` : ''}`;
}

function viewGate() {
  const s = S.me.status, T = {
    new: ['参加申請', '管理者が確認したあと、練習に申し込めるようになります。'], pending: ['承認をお待ちください', `${esc(S.me.name)} さんの申請を受け付けました。管理者が確認しています。`],
    suspended: ['現在、利用が停止されています', '再開については管理者に連絡してください。'], rejected: ['参加申請は承認されませんでした', '心当たりがない場合は管理者に連絡してください。'] }[s];
  return `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span></div><h1>${T[0]}</h1><p>${T[1]}</p></header><div class="body">${s === 'new' ? `<form data-f="apply"><p class="sub">LINE「${esc(S.me.lineName)}」でログインしています</p>
    <label class="f"><span>お名前<small>参加者の一覧に表示されます。ニックネームでも可</small></span><input id="ap-name" name="name" required maxlength="30" autocomplete="name"></label><label class="f"><span>ひとこと<small>任意</small></span><textarea id="ap-msg" name="message" maxlength="200" placeholder="紹介者のお名前、経験年数など"></textarea></label><p class="err" role="alert"></p><div class="stack"><button class="btn">参加を申請する</button></div></form>`
    : `${S.me.reason ? `<p class="note bad">理由: ${esc(S.me.reason)}</p>` : ''}<div class="stack"><button class="btn line" data-a="recheck">最新の状態を確認する</button></div>`}</div></div>`;
}

function render() {
  if (S.me.status !== 'active') { app.innerHTML = viewGate(); return; }
  const tabs = [['list', '練習', 'list'], ['cal', 'カレンダー', 'cal'], ['me', 'マイページ', 'me']].concat(S.me.admin ? [['admin', '管理', 'tool']] : []);
  const pend = S.admin && (S.admin.guests.length || S.admin.members.some(m => m.status === 'pending'));
  app.innerHTML = `<main>${{ list: viewList, cal: viewCal, me: viewMe, admin: viewAdmin }[S.tab]()}</main><nav class="tab" aria-label="メニュー"><div>${tabs.map(([k, l, i]) => `<button data-a="tab" data-k="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${icon(i)}${l}${k === 'admin' && pend ? '<span class="dot"></span>' : ''}</button>`).join('')}</div></nav>`;
}

/* ---------- 下から出る画面 ---------- */
let lastFocus;
function openSheet(title, body) {
  $('#toast').classList.remove('on');
  if (!layer.innerHTML) lastFocus = document.activeElement;
  layer.innerHTML = `<div class="back" data-a="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><header><h2>${esc(title)}</h2><button class="ib" data-a="close" aria-label="閉じる">${icon('x')}</button></header>${body}</div></div>`;
  document.body.style.overflow = 'hidden'; $('.sheet').focus();
}
function closeSheet() { layer.innerHTML = ''; S.pid = null; document.body.style.overflow = ''; if (lastFocus && lastFocus.isConnected) lastFocus.focus(); }
/** 重要な操作の前の確認。opt.reason=true で理由の入力欄を出す */
function ask(title, body, label, cls, run, opt = {}) {
  S.run = run;
  openSheet(title, `${body}${opt.reason ? `<label class="f"><span>${opt.reason}<small>任意</small></span><input id="ask-reason" name="reason" maxlength="200"></label>` : ''}<p class="err" role="alert"></p><div class="stack"><button class="btn ${cls}" data-a="run">${label}</button><button class="btn line" data-a="${opt.back ? 'aDetail' : 'close'}" data-id="${opt.back || ''}">戻る</button></div>`);
}
const info = p => `<div class="info"><div>${icon('clock')}<p><b>${mdw(p.date)}</b><br><span class="num" style="font-size:18px">${p.start}〜${p.end}</span></p></div><div>${icon('pin')}<p>${esc(place(p))}${p.address ? `<br><span class="sub">${esc(p.address)}</span>` : ''}</p></div>${p.openAt || p.closeAt ? `<div>${icon('cal')}<p>募集期間<br><span class="sub">${p.openAt ? dt(p.openAt) : ''} 〜 ${p.closeAt ? dt(p.closeAt) : '練習開始まで'}</span></p></div>` : ''}${p.phase !== 'cancelled' ? `<div>${icon('people')}<p>最低${p.min}人で開催<br><span class="sub">${p.decision === 'held' ? '開催が決まりました' : p.decision === 'short' ? 'キャンセル待ちの人の返事で決まります' : `${dt(p.decideAt)} までに集まらなければ中止<br>残り ${countdown(p.decideAt)}`}</span></p></div>` : ''}${p.note ? `<div>${icon('memo')}<p>${esc(p.note)}</p></div>` : ''}</div>`;
const brief = p => `<p class="note"><b>${mdw(p.date)} ${p.start}〜${p.end}</b><br>${esc(p.title)}<br>${esc(place(p))}</p>`;
function sheetDetail(p) {
  openSheet(p.title, `<div class="tags">${phaseTag(p)}${heldTag(p)}${myTag(p, p.phase !== 'cancelled')}</div>${p.phase === 'cancelled' ? `<p class="note bad">この練習は中止になりました。${p.reason ? `<br>理由: ${esc(p.reason)}` : ''}</p>` : seats(p)}${offerBox(p)}<div class="stack">${actionBtn(p)}</div>${info(p)}
    ${p.phase === 'cancelled' ? '' : `<h3 class="h">参加者 <span class="num">${p.people.length}</span>人</h3>${p.people.length ? names(p.people) : '<p class="sub">まだいません。最初の1人になりませんか?</p>'}
    ${p.queue.length ? `<h3 class="h">キャンセル待ち <span class="num">${p.queue.length}</span>人</h3>${names(p.queue, 1)}<p class="note warn">キャンセル待ちの人がいます。参加できなくなったときは、LINEでも連絡してください。</p>` : ''}
    ${p.left.length ? `<h3 class="h">キャンセル <span class="num">${p.left.length}</span>人</h3><p class="sub" style="margin-top:4px">${p.left.map(esc).join('、')}</p>` : ''}
    ${p.myGuests.length ? `<h3 class="h">自分のゲスト</h3>${p.myGuests.map(g => `<div class="man"><b>${esc(g.name)}</b><span class="ops">${tag(g.state === 'confirmed' ? 'confirmed' : 'waiting', GST[g.state])}${live(p) ? `<button class="ib" data-a="askGuestOff" data-g="${g.id}" data-n="${esc(g.name)}" data-id="${p.id}" aria-label="${esc(g.name)}さんを取り消す">${icon('x')}</button>` : ''}</span></div>`).join('')}` : ''}
    ${p.phase === 'open' && !S.limited && p.myGuests.length < S.guestMax ? `<div class="stack"><button class="btn line" data-a="guestForm" data-id="${p.id}">${icon('plus')}ゲストを申請する</button></div>` : ''}`}
    <h3 class="h">会場の地図</h3>${mapBox(p)}${live(p) ? `<div class="stack">${share('この練習をLINEで送る', `${head(p)}\n${p.room ? `あと${p.capacity - p.count - p.offered}人参加できます` : 'キャンセル待ちを受け付けています'}`)}</div>` : ''}`);
}
async function sheetAdmin(id) {
  const p = S.admin.practices.find(x => x.id === id); if (!p) return closeSheet();
  S.pid = id;
  openSheet(p.title, `<div class="tags">${p.published ? phaseTag(p) + heldTag(p) : tag('', '非公開')}</div>${seats(p)}${p.autoOff ? `<div class="offer"><b>人数不足で自動中止になりました</b><p>参加予定だった人へ知らせてください。開催に変えることもできます。</p><div class="stack">${share('LINEで中止を知らせる', `${head(p)}\nこの練習は中止になりました。\n理由: ${p.reason}`, '')}<button class="btn line" data-a="askHold">中止を取り消して開催する</button></div></div>` : live(p) && p.published && p.decision !== 'held' && p.count < p.min ? `<div class="offer"><b>あと${p.min - p.count}人で開催</b><p>${p.decision === 'short' ? 'キャンセル待ちの人の返事を待っています。届かなければ' : `${hm(p.decideAt)} までに集まらなければ、`}自動で中止になります。</p><button class="btn line" data-a="askHold">人数に関わらず開催する</button></div>` : ''}<div id="parts">${loading}</div>`);
  try { S.parts = await call('admin.participants', { id }); if (S.pid === id) drawParts(p); }
  catch (e) { if ($('#parts')) $('#parts').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; }
}
function drawParts(p) {
  const d = S.parts, box = $('#parts'); if (!box) return;
  const on = p.phase !== 'cancelled', began = ['ongoing', 'finished'].includes(p.phase), used = new Set([...d.confirmed, ...d.waiting].map(x => x.memberId));
  const cand = S.admin.members.filter(m => m.status === 'active' && (!used.has(m.id) || d.waiting.some(w => w.memberId === m.id)));
  const rm = m => (on ? `<button class="ib" data-a="askRemove" data-e="${m.entryId || ''}" data-w="${m.waitId || ''}" data-n="${esc(m.name)}" aria-label="${esc(m.name)}さんを取り消す">${icon('x')}</button>` : '');
  box.innerHTML = `<h3 style="margin-top:20px">参加者 <span class="num">${d.confirmed.length}</span>人</h3>${d.confirmed.map(m => `<div class="man"><b>${esc(m.name)}</b><span class="ops">${m.guest ? tag('', 'ゲスト') : ''}${on && began ? `<button class="btn line s" data-a="noshow" data-e="${m.entryId}" data-on="${m.noshow ? '' : 1}">${m.noshow ? '欠席を取り消す' : '欠席にする'}</button>` : rm(m)}</span></div>`).join('') || '<p class="sub">まだ参加者はいません。</p>'}
    ${d.waiting.length ? `<h3 style="margin-top:24px">キャンセル待ち <span class="num">${d.waiting.length}</span>人</h3>${d.waiting.map((m, i) => `<div class="man"><span><b><span class="num">${i + 1}.</span> ${esc(m.name)}</b>${m.guest ? ' <span class="sub">ゲスト</span>' : ''}${m.until ? `<br><span class="sub">返事待ち ${hm(m.until)}まで</span>` : ''}</span><span class="ops">${on && !m.until && i && !d.waiting[i - 1].until ? `<button class="ib" data-a="move" data-w="${m.waitId}" data-dir="up" aria-label="${esc(m.name)}さんを1つ上へ">${icon('up')}</button>` : ''}${on && !m.until && i < d.waiting.length - 1 ? `<button class="ib" data-a="move" data-w="${m.waitId}" data-dir="down" aria-label="${esc(m.name)}さんを1つ下へ">${icon('down')}</button>` : ''}${rm(m)}</span></div>`).join('')}` : ''}
    ${d.cancelled.length ? `<h3 style="margin-top:24px">キャンセルの記録 <span class="num">${d.cancelled.length}</span>件</h3>${d.cancelled.map(c => `<div class="man"><span><b>${esc(c.name)}</b><br><span class="sub">${dt(c.at)}${c.reason ? ' ' + esc(c.reason) : ''}</span></span><span class="sub">${CTYPE[c.type]}</span></div>`).join('')}` : ''}
    ${on && cand.length ? `<label class="f"><span>参加者を追加<small>電話などで連絡を受けたとき</small></span><select id="add-m"><option value="">メンバーを選ぶ</option>${cand.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label><div class="stack"><button class="btn line" data-a="addMember">参加確定にする</button></div>` : ''}
    <p class="err" role="alert"></p>${info(p)}<div class="stack">${on && !began && p.published ? share('LINEで知らせる', p.decision === 'held' ? `${head(p)}\n開催が決まりました。参加${p.count}人` : `${head(p)}\n参加者を募集しています(現在${p.count}/${p.capacity}人)`) : ''}${on ? `<button class="btn" data-a="editPractice" data-id="${p.id}">練習内容を編集</button>` : ''}<div class="two">${on && p.phase !== 'finished' ? `<button class="btn lbad" data-a="askOff">中止にする</button>` : ''}<button class="btn lbad" data-a="askDel">削除する</button></div></div>`;
}
const fld = (label, name, type, val, x = '', small = '') => `<label class="f"><span>${label}${small ? `<small>${small}</small>` : ''}</span><input id="f-${name}" name="${name}" type="${type}" value="${esc(val)}" ${x}></label>`;
function sheetPractice(id) {
  const d = S.admin, p = id ? d.practices.find(x => x.id === id) : { date: '', start: '18:00', end: '21:00', capacity: d.settings.defaultCapacity, min: d.settings.defaultMinCount, published: true, title: '通常練習' };
  if (!d.venues.length) return openSheet('練習を作成', `<p class="note">先に会場を登録してください。一度登録すれば、次から選ぶだけで済みます。</p><div class="stack"><button class="btn" data-a="editVenue">会場を追加</button></div>`);
  const known = d.venues.some(v => v.id === p.venueId), local = s => (s || '').replace(' ', 'T');
  openSheet(id ? '練習を編集' : '練習を作成', `<form data-f="practice" data-id="${id || ''}">${fld('練習名', 'title', 'text', p.title, 'required maxlength="40"')}${fld('開催日', 'date', 'date', p.date, 'required')}<div class="two">${fld('開始', 'start', 'time', p.start, 'required')}${fld('終了', 'end', 'time', p.end, 'required')}</div>
    <label class="f"><span>会場</span><select id="f-venueId" name="venueId" required>${id && !known ? `<option value="${esc(p.venueId)}">${esc(place(p))}</option>` : ''}${id ? '' : '<option value="">選んでください</option>'}${d.venues.map(v => `<option value="${v.id}" ${v.id === p.venueId ? 'selected' : ''}>${esc(place(v))}</option>`).join('')}</select></label>
    <div class="two">${fld('定員', 'capacity', 'number', p.capacity, 'required min="1" max="200" inputmode="numeric"')}${fld('最低開催人数', 'min', 'number', p.min, 'required min="1" max="200" inputmode="numeric"')}</div>${fld('開催決定日時', 'decideAt', 'datetime-local', local(p.decideAt), '', '集まらなければ自動で中止。空欄なら前日の20時')}${fld('募集開始', 'openAt', 'datetime-local', local(p.openAt), '', '空欄なら公開後すぐ')}${fld('募集終了', 'closeAt', 'datetime-local', local(p.closeAt), '', '空欄なら練習開始まで')}
    <label class="f"><span>連絡事項<small>任意</small></span><textarea id="f-note" name="note" maxlength="500" placeholder="参加費、持ち物、集合場所など">${esc(p.note)}</textarea></label><label class="chk"><input id="f-published" type="checkbox" name="published" ${p.published ? 'checked' : ''}>メンバーに公開する</label><p class="err" role="alert"></p><div class="stack"><button class="btn">${id ? '変更を保存' : '練習を登録'}</button></div></form>`);
}
function sheetVenue(id) {
  const v = id ? S.admin.venues.find(x => x.id === id) : {};
  openSheet(id ? '会場を編集' : '会場を追加', `<form data-f="venue" data-id="${id || ''}">${fld('学校名・施設名', 'school', 'text', v.school, 'required maxlength="60"')}${fld('体育館名', 'gym', 'text', v.gym, 'maxlength="60"', '任意')}${fld('住所', 'address', 'text', v.address, 'maxlength="200"', '任意')}${fld('Google マップのリンク', 'mapUrl', 'url', v.mapUrl, 'maxlength="500" placeholder="https://maps.app.goo.gl/"', '空欄なら住所から作成')}<p class="err" role="alert"></p><div class="stack"><button class="btn">${id ? '変更を保存' : '会場を登録'}</button>${id ? `<button type="button" class="btn lbad" data-a="askArchive" data-id="${id}">一覧から外す</button>` : ''}</div></form>`);
}
function sheetMember(id) {
  const m = S.admin.members.find(x => x.id === id), past = S.admin.pastGuests, cnt = k => m.records.filter(r => r.type === k).length, b = (op, l, c) => `<button class="btn ${c}" data-a="askMember" data-id="${id}" data-op="${op}">${l}</button>`;
  openSheet(m.name, `<div class="me" style="padding:0 0 16px">${avatar(m)}<div><div class="tags">${tag(m.status === 'active' ? 'confirmed' : m.status === 'suspended' ? 'cancelled' : 'waiting', MSTAT[m.status])}${m.admin ? tag('', '管理者') : ''}</div><span class="sub">LINE: ${esc(m.lineName)}<br>${dt(m.appliedAt)} 申請</span></div></div>
    ${m.message ? `<p class="note">${esc(m.message)}</p>` : ''}${m.reason ? `<p class="note bad">理由: ${esc(m.reason)}</p>` : ''}
    ${m.rule.limited ? `<p class="note warn">いまは「当日の空き枠のみ」です(${m.rule.manual ? '管理者が設定' : `最近の当日キャンセル ${m.rule.recent}回のため自動`})。</p>` : ''}
    ${m.status === 'pending' ? '' : `<details class="rec"><summary>参加の記録</summary><p class="sub">参加確定 ${m.joined}回、通常キャンセル ${cnt('normal')}回、当日キャンセル ${cnt('same_day')}回、欠席 ${cnt('noshow')}回</p>${recList(m.records)}${m.guests.length ? `<p class="sub">ゲスト時代の記録: ${m.guests.length}件</p>` : ''}</details>`}
    ${past.length && !m.guests.length && m.status !== 'suspended' ? `<details class="rec"><summary>ゲスト参加の記録と結び付ける</summary><label class="f"><span>この人のゲスト名</span><select id="link-g"><option value="">選ぶ</option>${past.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></label><div class="stack"><button class="btn line" data-a="linkGuest" data-id="${id}">結び付ける</button></div></details>` : ''}
    <div class="stack">${{ pending: b('approve', '承認する', '') + b('reject', '承認しない', 'lbad'), rejected: b('approve', '承認する', ''), suspended: b('restore', '利用停止を解除', ''),
      active: `<button class="btn line" data-a="askLimit" data-id="${id}">${m.rule.limited ? '予約の制限を解除' : '当日の空き枠のみにする'}</button><button class="btn line" data-a="askAdmin" data-id="${id}">${m.admin ? '管理者から外す' : '管理者にする'}</button>${m.admin ? '' : b('suspend', '利用を停止', 'lbad')}` }[m.status]}</div>`);
}

/* ---------- 読み込み ---------- */
async function load(tab, force) {
  const has = { list: S.practices, cal: S.practices, me: S.page, admin: S.admin }[tab];
  if (has && !force) return;
  try {
    if (tab === 'me') S.page = await call('mypage');
    else if (tab === 'admin') S.admin = await call('admin.load');
    else { const d = await call('practices', { from: S.from }); S.practices = d.practices; S.from = d.from; Object.assign(S, { limited: d.limited, guestMax: d.guestMax, rejoinHours: d.rejoinHours }); }
    if (!S.ym) S.ym = today().slice(0, 7);
  } catch (e) {
    if (e.code === 'FORBIDDEN') { S.me = await call('me'); closeSheet(); return render(); }
    if (has) return toast(e.message);
    app.innerHTML = `<div class="gate"><div class="body"><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn" data-a="retry">もう一度読み込む</button></div></div></div>`; return;
  }
  if (S.tab === tab || (tab !== 'me' && tab !== 'admin')) render();
}
function put(p) {
  if (S.admin) S.admin = null; S.practices = (S.practices || []).map(x => (x.id === p.id ? p : x)); S.page = null; render(); }
/** 管理操作の後は、管理画面とメンバー向けの両方を最新にする */
async function refreshAdmin() { S.admin = await call('admin.load'); S.page = null; const d = await call('practices', { from: S.from }); S.practices = d.practices; render(); }

async function busy(btn, fn) {
  if (btn.disabled) return;
  const html = btn.innerHTML, box = btn.closest('.sheet,.body') || document, err = box.querySelector('.err');
  if (err) err.textContent = '';
  btn.disabled = true; btn.classList.add('busy'); btn.insertAdjacentHTML('afterbegin', '<span class="spin2"></span>');
  try { await fn(); }
  catch (e) { if (err && err.isConnected) { err.textContent = e.message; err.scrollIntoView({ block: 'nearest' }); } else toast(e.message); }
  if (btn.isConnected) { btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = html; }
}

/* ---------- 操作 ---------- */
const A = {
  tab(b) { S.tab = b.dataset.k; render(); scrollTo(0, 0); load(S.tab); },
  reload(b) { busy(b, async () => { await load(S.tab, true); toast('最新の情報に更新しました'); }); },
  retry() { S.me ? (app.innerHTML = loading, load(S.tab, true)) : start(); },
  recheck(b) { busy(b, async () => { S.me = await call('me'); render(); if (S.me.status === 'active') load('list'); else toast('状態は変わっていません'); }); },
  close: closeSheet,
  detail(b) { sheetDetail(find(b.dataset.id)); },
  day(b) { const l = S.practices.filter(p => p.date === b.dataset.d); l.length === 1 ? sheetDetail(l[0]) : openSheet(mdw(b.dataset.d), l.map(planHtml).join('')); },
  async month(b) {
    const [y, m] = S.ym.split('-').map(Number); S.ym = new Date(Date.UTC(y, m - 1 + +b.dataset.n, 1)).toISOString().slice(0, 7); render();
    if (S.ym + '-01' < S.from) { S.from = S.ym + '-01'; await load('cal', true); }
  },
  askJoin(b) {
    const p = find(b.dataset.id), full = !p.room;
    ask(full ? 'キャンセル待ちに登録しますか?' : 'この練習に参加しますか?', brief(p) + (full ? `<p class="note warn">現在${p.waiting}人が待っています。空きが出ると順番に案内します。アプリで「参加する・しない」を選んでください。</p>` : ''), full ? 'キャンセル待ちに登録' : '参加する', full ? 'wait' : '', async () => {
      const r = await call('join', { id: p.id }); put(r); closeSheet(); toast(r.my === 'confirmed' ? '参加が確定しました' : `キャンセル待ち ${r.myOrder}番目で登録しました`);
    });
  },
  askCancel(b) {
    const p = find(b.dataset.id), w = p.my === 'waiting';
    ask(w ? 'キャンセル待ちをやめますか?' : '参加をキャンセルしますか?', brief(p) + (p.waiting && !w ? '<p class="note warn"><b>キャンセル待ちの人がいます</b><br>キャンセルしたら、LINEでも連絡してください。次の画面から連絡文を送れます。</p>' : '') + (S.rejoinHours ? `<p class="note">一度やめると、${S.rejoinHours}時間はこの練習に申し込めません。</p>` : ''), w ? 'キャンセル待ちをやめる' : '参加をキャンセルする', 'bad', async () => {
      const r = await call('cancel', { id: p.id, reason: val('ask-reason') }); put(r); const nx = r.queue.find(x => x.offered);
      if (!w && nx) openSheet('LINEで連絡してください', `<p>キャンセルしました。空いた席は、キャンセル待ち1番目の<b>${esc(nx.name)}さん</b>に案内しています。</p><p class="sub" style="margin-top:8px">アプリからの自動通知はありません。CCBのグループなどで知らせてください。</p><div class="stack">${share('LINEで連絡文を送る', `${head(p)}\n1人分の席が空きました。\nキャンセル待ち1番目の${nx.name}さん、アプリで「参加する・しない」を選んでください。`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
      else { closeSheet(); toast(w ? 'キャンセル待ちを取り消しました' : 'キャンセルしました'); }
    }, w ? {} : { reason: '理由' });
  },
  run(b) { busy(b, S.run); },
  aTab(b) { S.aTab = b.dataset.k; render(); }, aPast() { S.aPast = !S.aPast; render(); scrollTo(0, 0); },
  aDetail(b) { sheetAdmin(b.dataset.id); }, mDetail(b) { sheetMember(b.dataset.id); },
  editPractice(b) { sheetPractice(b.dataset.id); }, editVenue(b) { sheetVenue(b.dataset.id); },
  addMember(b) { const m = val('add-m'); if (!m) return toast('メンバーを選んでください'); busy(b, () => partsOp('admin.confirm', { memberId: m }, '参加確定にしました')); },
  move(b) { busy(b, () => partsOp('admin.moveWait', { waitId: b.dataset.w, dir: b.dataset.dir }, '順番を変更しました')); },
  askRemove(b) {
    const id = S.pid, { e, w } = b.dataset;
    ask(`${b.dataset.n}さんを取り消しますか?`, '<p class="note">「管理者による修正」として記録し、本人のキャンセル回数には数えません。開始前の練習では、待っている人に席を案内します。</p>', '取り消す', 'bad', async () => {
      await call('admin.remove', { id, entryId: e, waitId: w, reason: val('ask-reason') }); await refreshAdmin(); await sheetAdmin(id); toast('取り消しました');
    }, { reason: '理由', back: id });
  },
  askOff() {
    const id = S.pid, p = find(id);
    ask('この練習を中止にしますか?', brief(p) + `<p class="note bad">参加者${p.count}人、キャンセル待ち${p.waiting}人がいます。中止は元に戻せません。</p>`, '中止にする', 'bad', async () => {
      const why = val('ask-reason'); await call('admin.callOff', { id, reason: why }); await refreshAdmin();
      openSheet('中止にしました', `<p>アプリからメンバーへの自動通知はありません。LINEグループなどで知らせてください。</p><div class="stack">${share('LINEで中止を知らせる', `${head(p)}\nこの練習は中止になりました。${why ? '\n理由: ' + why : ''}`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
    }, { reason: '中止の理由(メンバーに表示)', back: id });
  },
  askDel() {
    const id = S.pid;
    ask('この練習を削除しますか?', brief(find(id)) + '<p class="note bad">一覧とカレンダーから消えます。参加履歴とキャンセル履歴は残ります。</p>', '削除する', 'bad', async () => {
      await call('admin.deletePractice', { id }); await refreshAdmin(); closeSheet(); toast('削除しました');
    }, { back: id });
  },
  answer(b) { busy(b, async () => { const r = await call('answer', { waitId: b.dataset.w, yes: true }); put(r); closeSheet(); toast('参加が確定しました'); }); },
  askDecline(b) {
    const w = b.dataset.w;
    ask('今回は参加しませんか?', brief(find(b.dataset.id)) + '<p class="note">次に待っている人へ席を案内します。キャンセルの記録には残りません。</p>', '参加しない', '', async () => { const r = await call('answer', { waitId: w, yes: false }); put(r); closeSheet(); toast('次の人に案内します'); });
  },
  guestForm(b) {
    const p = find(b.dataset.id);
    openSheet('ゲストを申請する', `${brief(p)}<form data-f="guest" data-id="${p.id}">${fld('ゲストのお名前', 'name', 'text', '', 'required maxlength="30"', '参加者の一覧に表示されます')}${fld('備考', 'note', 'text', '', 'maxlength="200" placeholder="経験年数など"', '任意')}<p class="note">管理者が承認すると参加人数に入ります。満員のときはキャンセル待ちになります。</p><p class="err" role="alert"></p><div class="stack"><button class="btn">申請する</button></div></form>`);
  },
  askGuestOff(b) {
    const { g, n, id } = b.dataset;
    ask(`${n}さんを取り消しますか?`, brief(find(id)), '取り消す', 'bad', async () => { put(await call('guest.cancel', { guestId: g })); closeSheet(); toast('ゲストを取り消しました'); });
  },
  guestOk(b) { busy(b, async () => { const r = await call('admin.guest', { guestId: b.dataset.g, ok: true }); await refreshAdmin(); toast(r.result === 'waiting' ? '承認しました。満員のためキャンセル待ちです' : '承認しました。参加確定です'); }); },
  askGuestNo(b) { const { g, n } = b.dataset; ask('ゲストを承認しませんか?', `<p class="note"><b>${esc(n)}さん</b><br>申請した人には、直接伝えてください。</p>`, '承認しない', 'bad', async () => { await call('admin.guest', { guestId: g, ok: false }); await refreshAdmin(); closeSheet(); toast('承認しませんでした'); }); },
  askHold() { const id = S.pid, p = find(id); ask('人数に関わらず開催しますか?', brief(p) + `<p class="note">現在${p.count}人です。メンバーには「開催決定」と表示されます。</p>`, '開催を決定する', '', async () => { await call('admin.hold', { id }); await refreshAdmin(); await sheetAdmin(id); toast('開催を決定しました'); }, { back: id }); },
  noshow(b) { busy(b, () => partsOp('admin.noshow', { entryId: b.dataset.e, on: !!b.dataset.on }, '記録しました')); },
  askLimit(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id), on = !m.rule.limited;
    ask(on ? '当日の空き枠のみにしますか?' : '予約の制限を解除しますか?', `<p class="note"><b>${esc(m.name)}</b><br>${on ? '事前の申し込みとゲストの申請ができなくなり、練習当日に空きがあるときだけ参加できます。すでに決まっている参加予定は残ります。' : '普段どおり事前に申し込めるようになります。これまでの当日キャンセルは、回数に数えなくなります(記録は残ります)。'}</p>`, on ? '制限する' : '解除する', on ? 'bad' : '', async () => { await call('admin.limit', { memberId: m.id, on }); await refreshAdmin(); closeSheet(); toast(on ? '当日の空き枠のみにしました' : '制限を解除しました'); });
  },
  linkGuest(b) { const g = val('link-g'); if (!g) return toast('ゲストを選んでください'); busy(b, async () => { await call('admin.linkGuest', { memberId: b.dataset.id, guestId: g }); await refreshAdmin(); sheetMember(b.dataset.id); toast('結び付けました'); }); },
  askArchive(b) {
    const id = b.dataset.id;
    ask('会場を一覧から外しますか?', '<p class="note">新しい練習で選べなくなります。登録済みの練習はそのまま残ります。</p>', '一覧から外す', 'bad', async () => { await call('admin.archiveVenue', { id }); await refreshAdmin(); closeSheet(); toast('一覧から外しました'); });
  },
  askMember(b) {
    const { id, op } = b.dataset, m = S.admin.members.find(x => x.id === id);
    const T = { approve: ['参加を承認しますか?', '練習の閲覧と申し込みができるようになります。', '承認する', '', '承認しました'], reject: ['申請を承認しませんか?', 'アプリは利用できません。後から承認に変更できます。', '承認しない', 'bad', '申請を承認しませんでした'],
      suspend: ['利用を停止しますか?', 'アプリを使えなくなります。まず「当日の空き枠のみ」にする方法もあります。今後の参加予定とキャンセル待ちは取り消され、空いた席は待っている人に案内します。', '利用を停止', 'bad', '利用を停止しました'], restore: ['利用停止を解除しますか?', '再び練習に申し込めるようになります。以前の参加予定は戻りません。', '解除する', '', '利用停止を解除しました'] }[op];
    ask(T[0], `<p class="note"><b>${esc(m.name)}</b><br>${T[1]}</p>`, T[2], T[3], async () => { await call('admin.member', { memberId: id, op, reason: val('ask-reason') }); await refreshAdmin(); closeSheet(); toast(T[4]); }, op === 'suspend' ? { reason: '理由(本人に表示)' } : {});
  },
  askAdmin(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id);
    ask(m.admin ? '管理者から外しますか?' : '管理者にしますか?', `<p class="note"><b>${esc(m.name)}</b><br>${m.admin ? '管理画面を使えなくなります。' : '練習・メンバー・会場のすべてを管理できるようになります。'}</p>`, m.admin ? '管理者から外す' : '管理者にする', m.admin ? 'bad' : '', async () => { await call('admin.setAdmin', { memberId: m.id, on: !m.admin }); await refreshAdmin(); closeSheet(); toast('変更しました'); });
  },
};
const val = id => (document.getElementById(id) || {}).value || '';
async function partsOp(action, data, msg) { const id = S.pid; await call(action, { id, ...data }); await refreshAdmin(); await sheetAdmin(id); toast(msg); }

const F = {
  async apply(d) { S.me = await call('apply', d); render(); scrollTo(0, 0); },
  async practice(d, form) { await call('admin.savePractice', { ...d, id: form.dataset.id, published: form.published.checked }); await refreshAdmin(); closeSheet(); toast(form.dataset.id ? '変更を保存しました' : '練習を登録しました'); },
  async guest(d, form) { put(await call('guest.apply', { ...d, id: form.dataset.id })); closeSheet(); toast('ゲストを申請しました'); },
  async settings(d, form) { await call('admin.settings', { ...d, notifyAdmin: form.notifyAdmin.checked ? 'on' : 'off' }); await refreshAdmin(); toast('設定を保存しました'); },
  async venue(d, form) { await call('admin.saveVenue', { ...d, id: form.dataset.id }); await refreshAdmin(); closeSheet(); toast('会場を保存しました'); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'backdrop') { if (e.target === b && !b.querySelector('form')) closeSheet(); return; }
  A[b.dataset.a](b);
});
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; busy(f.querySelector('.btn:not([type=button])'), () => F[f.dataset.f](Object.fromEntries(new FormData(f)), f)); });
document.addEventListener('keydown', e => {
  if (!layer.innerHTML) return;
  if (e.key === 'Escape') return closeSheet();
  if (e.key !== 'Tab') return;
  const l = [...layer.querySelectorAll('button:not(:disabled),a[href],input,select,textarea')], a = document.activeElement;
  if (e.shiftKey && (a === l[0] || a === $('.sheet'))) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && a === l[l.length - 1]) { e.preventDefault(); l[0].focus(); }
});
// LINEに戻って開き直したときに、古い人数のまま申し込まないよう更新する
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (S.me && S.me.status === 'active' && !layer.innerHTML && Date.now() - hiddenAt > 60000) load(S.tab, true); });

async function start() {
  app.innerHTML = loading; closeSheet();
  Object.assign(S, { me: null, tab: 'list', practices: null, from: '', ym: '', page: null, admin: null, aTab: 'practice', aPast: false });
  try { const r = await CCB_API.start(); S.me = r.data; setNow(r.now); render(); if (S.me.status === 'active') load('list'); }
  catch (e) { app.innerHTML = `<div class="gate"><div class="body"><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn" data-a="retry">もう一度試す</button></div></div></div>`; }
}
window.CCB_START = start;
start();
})();
