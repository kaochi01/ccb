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
  staff: '<rect x="5" y="4.500" width="14" height="16" rx="2"/><path d="M9 4.500a3 3 0 0 1 6 0M8.500 13l2.500 2.500 4.500-5"/>',
  help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.800a2.500 2.500 0 1 1 3.600 2.200c-.8.400-1.100.900-1.100 1.700M12 16.600h.01"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21h4"/>', mail: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  memo: '<path d="M5 4h14v16H5zM9 9h6M9 13h6"/>', plus: '<path d="M12 5v14M5 12h14"/>', share: '<path d="M12 15V4M8 7.500L12 4l4 3.500M5 12v7.500h14V12"/>', reload: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4.500h-4.500"/>',
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const COURT = '<svg class="court" viewBox="0 0 220 300" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><path d="M10 10h200v280H10zM25 10v280M195 10v280M10 28h200M10 272h200M10 104h200M10 196h200M110 10v94M110 196v94"/><path d="M2 150h216" stroke-dasharray="4 4"/></svg>';
/** SERVER は、この画面に必要なGoogle側の版。gas/01_Schema.gs の APP_VERSION と必ずそろえる。画面だけ直したときは VERSION だけを上げる */
const VERSION = '2.3', SERVER = '1.8', UPDATED = '2026年12月28日';
const WD = '日月火水木金土';
const wd = d => new Date(d + 'T00:00:00Z').getUTCDay();
const wcls = n => (n === 0 ? 'sun' : n === 6 ? 'sat' : '');
const md = d => `${+d.slice(5, 7)}月${+d.slice(8, 10)}日`;
const mdw = d => `${md(d)}(${WD[wd(d)]})`;
const dt = s => (s ? `${mdw(s.slice(0, 10))} ${s.slice(11, 16)}` : '');
const place = p => [p.school, p.gym].filter(Boolean).join(' ');
const PHASE = { open: '募集中', before: '募集開始前', closed: '募集終了', ongoing: '開催中', finished: '終了', cancelled: '中止' };
const MY = { confirmed: ['参加確定', 'check'], offered: ['返事待ち', 'clock'], waiting: ['キャンセル待ち', 'clock'], none: ['未参加', ''] };
const CTYPE = { normal: '通常キャンセル', same_day: '当日キャンセル', admin: '管理者による修正', noshow: '来なかった', joined: '参加' };
const titled = p => (p.title && p.title !== place(p) ? p.title : ''); // 以前に名前を付けた練習だけ、会場とは別に名前を出す
const GST = { pending: '承認待ち', confirmed: '参加確定', waiting: 'キャンセル待ち', offered: '返事待ち' };
const hm = s => (s.slice(0, 10) === today() ? '今日 ' : mdw(s.slice(0, 10)) + ' ') + s.slice(11, 16);
const RULE = r => `しばらくは、<b>当日に空きがあるとき</b>にご参加いただけます。<br>${md(r.until)}に自動で元に戻ります。`;
const MSTAT = { active: '利用中', pending: '申請中', suspended: '利用停止中', rejected: '承認なし', left: '退会' };

const S = { me: null, tab: 'list', now: '', practices: null, from: '', ym: '', page: null, admin: null, aTab: 'practice', aPast: false, rule: {}, later: new Set(), extra: {}, sync: '', old: {}, del: new Set(), st: { mode: 'members', ym: '', filter: 'all', months: {}, edit: '', walk: false } };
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
  if (ms(u) - Date.now() - skew <= -1000 && !reached.has(u) && !document.hidden && !$('.sheet')) { layer.innerHTML = ''; document.body.style.overflow = ''; reached.add(u); load(S.tab, true); } // 期限が来たら結果を読み直す
}), 1000);
// 開始から時間がたったら、「まだ来ていません」を出す
let abNo = 0;
setInterval(() => {
  if (!S.me || !S.me.staff || !S.practices || document.hidden) return;
  const n = S.practices.filter(desk).reduce((k, p) => k + absent(p.id).length, 0); if (n === abNo) return; abNo = n;
  if ($('#rcp')) { if (!$('#rcp').contains(document.activeElement) || document.activeElement.tagName !== 'SELECT') drawDesk(); } else if (S.tab === 'list' && !layer.innerHTML) render();
}, 20000);
let toastTimer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 3200); }

/* ---------- 部品 ---------- */
const tag = (cls, label, ic) => `<span class="tag ${cls}">${ic ? icon(ic) : ''}${label}</span>`;
const phaseTag = p => tag(p.phase === 'open' ? (p.room ? 'open_' : 'max_') : p.phase === 'cancelled' ? 'off' : '', p.phase === 'open' && !p.room ? '満員' : p.lack ? '中止(人数不足)' : PHASE[p.phase], p.phase === 'cancelled' ? 'x' : '');
const live = p => !['cancelled', 'ongoing', 'finished'].includes(p.phase);
const heldTag = p => (p.phase === 'cancelled' || p.phase === 'finished' || p.decision === 'pending' ? '' : p.decision === 'held' ? tag('held', '開催決定') : '');
const myTag = (p, always) => (p.my === 'none' && !always ? '' : tag(p.my, p.my === 'waiting' ? `あなたは待ち${p.myOrder}番目` : MY[p.my][0], MY[p.my][1]));
const waitTag = p => (live(p) && p.waiting ? tag('waiting', `待ち${p.waiting}人`) : '');
const parkTag = p => (p.parking === 'none' ? tag('park', '駐車場なし') : '');
const dateBox = d => `<div class="date"><span class="m num">${+d.slice(5, 7)}月</span><span class="d num">${+d.slice(8, 10)}</span><span class="w ${wcls(wd(d))}">${WD[wd(d)]}</span></div>`;
const chip = t => `<span class="tc num">${esc(t)}</span>`;
const yen = p => (p.fee ? `参加費 <b class="num">${Number(p.fee).toLocaleString()}</b>円` : '参加費 無料');
/** いつ・いくら。学校名のすぐ下に、いつも同じ形で出す */
const when = p => `<span class="when"><b>${mdw(p.date)}</b>${chip(p.start + '〜' + p.end)}</span><span class="fee">${yen(p)}</span>`;
const evb = p => (p.event ? '<span class="evb">大会</span>' : '');
function shortOf(p) {
  const need = p.min - p.count; if (!live(p) || p.decision === 'held') return '';
  if (p.decision === 'short') return '<p class="goal need">キャンセル待ちの人の返事を待っています</p>';
  return need > 0 ? `<p class="goal need"><b>あと${need}人で開催</b><span>締切まで ${countdown(p.decideAt)}</span></p><p class="sub">最低${p.min}人。${dt(p.decideAt)}までに集まらなければ中止になります。</p>` : '';
}
function actionBtn(p) {
  if (p.my === 'offered' && live(p)) return '';
  if (p.my !== 'none' && live(p))
    return `<button class="btn line" data-a="askCancel" data-id="${p.id}">${p.my === 'waiting' ? 'キャンセル待ちをやめる' : '参加をキャンセルする'}</button>`;
  if (p.my === 'none' && p.phase === 'open' && p.rejoinAt) return `<p class="sub">${hm(p.rejoinAt)} から、もう一度申し込めます</p>`;
  if (p.my === 'none' && p.phase === 'open' && S.rule.limited && !(p.date === today() && p.room)) return `<p class="sub">${p.date === today() ? '空きが出ると申し込めます' : '当日に空きがあれば申し込めます'}</p>`;
  if (p.my === 'none' && p.phase === 'open') return p.room
    ? `<button class="btn" data-a="askJoin" data-id="${p.id}">参加する</button>`
    : `<button class="btn wait" data-a="askJoin" data-id="${p.id}">キャンセル待ちに登録</button>`;
  if (p.phase === 'before') return `<p class="sub">${dt(p.openAt)} から募集開始</p>`;
  return '';
}
/** 繰り上げの案内。期限までに「参加する・しない」を選んでもらう */
const offerBox = p => (live(p) ? p.offers : []).map(o => `<div class="offer"><b>席が空きました</b><p><b>${esc(place(p))}</b><br>${mdw(p.date)} ${p.start}〜${p.end}${o.guest ? `<br>ゲスト: ${esc(o.guest)}さんの分` : ''}</p><p class="due">返事の期限 ${hm(o.until)}</p><div class="two"><button class="btn" data-a="answer" data-w="${o.waitId}" data-yes="1">参加する</button><button class="btn line" data-a="askDecline" data-w="${o.waitId}" data-id="${p.id}">参加しない</button></div></div>`).join('');
/** LINEのイベントと同じように、アイコンと名前を並べる。q=キャンセル待ち(1番の人から番号つき) */
const names = (l, q, pid) => `<ul class="fg">${l.map((x, i) => { const t = pid && x.id, h = `<span class="fa">${avatar(x)}${q ? `<i class="num">${i + 1}</i>` : ''}${x.late ? LATE : ''}</span><span class="fn">${esc(x.name)}</span>${x.guest ? '<small>ゲスト</small>' : ''}${x.offered ? '<small>返事待ち</small>' : ''}`; return `<li class="${x.me ? 'me_' : ''} ${x.late ? 'late' : ''}">${t ? `<button class="fb" data-a="late" data-e="${x.id}" data-id="${pid}" aria-pressed="${!!x.late}">${h}</button>` : h}</li>`; }).join('')}</ul>`;
const LATE = '<em class="lt_">遅れます</em>';
/** 遅れる人とひとこと。本人にはボタンも出す */
function lateBox(p) {
  const l = p.people.filter(x => x.late && x.note), me = p.people.find(x => x.me && !x.guest), can = me && !['cancelled', 'finished'].includes(p.phase);
  return `<div id="lates">${l.length ? `<div class="lb"><b>遅れる人</b>${l.map(x => `<p><span>${esc(x.name)}</span>${esc(x.note)}</p>`).join('')}</div>` : ''}${can ? `<button class="btn line s gb" data-a="lateForm" data-id="${p.id}">${me.late ? '遅刻を直す・取り消す' : '遅刻します'}</button>` : ''}</div>`;
}
const lateTag = p => { const n = p.phase === 'finished' ? 0 : p.people.filter(x => x.late).length; return n ? tag('late_', `遅れます ${n}人`) : ''; };
const faces = p => `<span class="faces">${p.people.slice(0, 5).map(x => (x.late ? `<span class="lr">${avatar(x, 1)}</span>` : avatar(x, 1))).join('')}<b class="num">${p.count}</b>人</span>`;
/** LINEのトークを選んで送る。公式アカウントの通数は使わない */
const appUrl = () => { const c = window.CCB_CONFIG || {}; return /^[\w-]{8,}$/.test(c.LIFF_ID || '') ? '\nhttps://liff.line.me/' + c.LIFF_ID : ''; };
const share = (label, text, cls = 'line', ready) => `<a class="btn ${cls}" href="https://line.me/R/share?text=${encodeURIComponent(text + (ready ? '' : appUrl()))}" target="_blank" rel="noopener">${icon('share')}${label}</a>`;
const head = p => `【${S.me.circle}】${p.event ? '大会' : '練習'}\n${place(p)}\n${mdw(p.date)} ${p.start}〜${p.end}\n参加費 ${p.fee ? Number(p.fee).toLocaleString() + '円' : '無料'}${titled(p) ? '\n' + titled(p) : ''}`;
function mapBox(p) {
  const q = p.address || place(p), key = (window.CCB_CONFIG || {}).MAPS_EMBED_KEY;
  const link = /^https:\/\//.test(p.mapUrl) ? p.mapUrl : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const src = key ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&language=ja&q=${encodeURIComponent(q)}` : `https://maps.google.com/maps?hl=ja&z=16&output=embed&q=${encodeURIComponent(q)}`;
  return `<div class="map">${window.CCB_DEMO ? `<p>${icon('pin')}ここにGoogleマップが表示されます<br><small>デモの中では外部の地図を読み込めません</small></p>` : `<iframe src="${esc(src)}" title="${esc(place(p))}の地図" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`}</div><a class="btn line" style="margin-top:10px" href="${esc(link)}" target="_blank" rel="noopener">${icon('pin')}Google マップで開く</a>`;
}
const empty = (ic, t) => `<div class="empty">${icon(ic)}<p>${t}</p></div>`;
const loading = '<div class="spin"></div><p class="empty" style="padding:0">読み込んでいます</p>';
const avatar = (m, sm) => (/^https:\/\//.test(m.pic || '') ? `<img class="av ${sm ? 'sm' : ''}" src="${esc(m.pic)}" alt="" loading="lazy">` : `<span class="av ${sm ? 'sm' : ''}" aria-hidden="true">${esc((m.name || m.lineName || '?').slice(0, 1))}</span>`);
const find = id => (S.practices || []).find(p => p.id === id) || (S.admin && S.admin.practices.find(p => p.id === id)) || S.extra[id];

/* ---------- 画面 ---------- */
function viewList() {
  if (!S.practices) return loading;
  const up = S.practices.filter(p => p.phase !== 'finished' && p.date >= today()), nx = up.find(p => p.my === 'confirmed' && p.phase !== 'cancelled');
  const [y, m] = S.ym.split('-').map(Number), plan = up.filter(p => p.date.startsWith(S.ym)), nextYm = addMonth(S.ym, 1), later = up.filter(p => p.date.startsWith(nextYm)).length;
  return `<header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span><span class="hb">${syncTag()}${bellBtn()}<button class="${S.sync === '更新中' ? 'turn' : ''}" data-a="reload" aria-label="最新の情報に更新">${icon('reload')}</button></span></div>
    <h1>次の参加予定</h1>${nx ? `<button class="next" data-a="detail" data-id="${nx.id}"><b>${esc(place(nx))}</b>${when(nx)}</button>` : '<div class="next none"><b>まだありません</b></div>'}</header>${mixed()}${todoBar()}${S.practices.map(offerBox).join('')}${up.filter(p => p.phase === 'cancelled' && p.my === 'confirmed').map(p => `<button class="offer off" data-a="detail" data-id="${p.id}"><b>中止になりました</b><p><b>${esc(place(p))}</b><br>${mdw(p.date)} ${p.start}〜${p.end}${p.reason ? `<br>${esc(p.reason)}` : ''}</p></button>`).join('')}
    ${S.rule.limited ? `<div class="sec"><p class="note" style="margin:0">${RULE(S.rule)}</p></div>` : ''}${calHtml(y, m)}
    <section class="sec"><h2>${m}月の練習</h2>${plan.length ? `<ul>${plan.map(rowHtml).join('')}</ul>` : empty('cal', S.ym < today().slice(0, 7) ? 'この月の練習はすべて終了しました。<br>日にちを押すと、内容を見られます。' : 'この月の練習はまだありません。')}
    ${later ? `<div class="stack"><button class="btn line" data-a="month" data-n="1" data-top="1">${+nextYm.slice(5)}月の練習を見る(${later}件)</button></div>` : ''}</section>`;
}
function rowHtml(p) {
  const off = p.phase === 'cancelled', need = p.min - p.count, short = live(p) && p.decision !== 'held' && need > 0;
  return `<li class="pr ${p.event ? 'ev' : ''} ${off ? 'off' : ''} ${deskOn(p) ? 'dk' : ''}" id="pr-${p.id}"><button class="rw" data-a="detail" data-id="${p.id}">${dateBox(p.date)}<span class="rb">${evb(p)}<b class="pl">${esc(place(p))}</b><span class="wf">${chip(p.start + '〜' + p.end)}<span>${p.fee ? `<b class="num">${Number(p.fee).toLocaleString()}</b>円` : '無料'}</span></span>${titled(p) ? `<span class="v">${esc(titled(p))}</span>` : ''}${off ? '' : faces(p)}<span class="tags">${off ? '' : myTag(p)}${phaseTag(p)}${heldTag(p)}${waitTag(p)}${parkTag(p)}${off ? '' : lateTag(p)}</span>${short ? `<span class="need">${p.decision === 'short' ? 'キャンセル待ちの人の返事を待っています' : `<b>あと${need}人で開催</b><br>締切まで ${countdown(p.decideAt)}`}</span>` : ''}</span>${desk(p) && absent(p.id).length ? `<span class="ab">まだ来ていない人 ${absent(p.id).length}人</span>` : ''}${deskOn(p) ? `<span class="go">${icon('staff')}受付する</span>` : ''}</button></li>`;
}
/** カレンダーの学校名の色と、読み上げる言葉。自分の予定(参加・キャンセル待ち)だけを目立たせる */
function calMark(p) {
  if (p.phase === 'cancelled') return ['off', '中止'];
  if (p.my === 'confirmed') return ['jn', '参加'];
  if (live(p) && p.my !== 'none') return ['wt', MY[p.my][0]];
  return [p.event ? 'ev' : isFull(p) ? 'full_' : '', isFull(p) ? '満員' : '未参加'];
}
/** カレンダーの色の見本 */
const swatch = c => `<i class="sw ${c}"></i>`;
/** 満員(申し込むとキャンセル待ちになる)。中止と終わった練習は含めない */
const isFull = p => live(p) && !p.room;
function calHtml(y, m) {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), inMonth = S.practices.filter(p => p.date.startsWith(S.ym));
  let g = [...WD].map((w, i) => `<span class="${wcls(i)}">${w}</span>`).join('') + '<div class="day"></div>'.repeat(first);
  for (let d = 1; d <= days; d++) {
    const ds = `${S.ym}-${String(d).padStart(2, '0')}`, l = inMonth.filter(p => p.date === ds), c = `day ${ds < today() ? 'past' : ''} ${ds === today() ? 'today' : ''}`;
    if (l.length) {
      g += `<button class="${c} has" data-a="day" data-d="${ds}" aria-label="${md(ds)} ${l.map(p => `${esc(place(p))} ${calMark(p)[1]}`).join('、')}"><em>${d}</em>${l.slice(0, 2).map(p => `<small class="sc ${calMark(p)[0]} ${p.short.length > 4 ? 'long' : ''}">${esc(p.short)}</small>`).join('')}${l.length > 2 ? `<small>他${l.length - 2}</small>` : ''}</button>`;
    } else g += `<div class="${c}"><em>${d}</em></div>`;
  }
  g += '<div class="day"></div>'.repeat((7 - ((first + days) % 7)) % 7);
  return `<div class="cal" id="cal"><div class="mon"><button class="ib" data-a="month" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${y}年 <span class="num">${m}</span>月</h2><button class="ib" data-a="month" data-n="1" aria-label="次の月">${icon('right')}</button></div>
    <div class="grid">${g}</div><div class="legend"><span>${swatch('jn')}参加</span><span>${swatch('wt')}キャンセル待ち</span><span class="lf">満員</span></div></div>`;
}
const planHtml = p => `<button class="plan one" data-a="detail" data-id="${p.id}"><span>${evb(p)}<b class="pl">${esc(place(p))}</b>${when(p)}<span class="tags">${p.phase === 'cancelled' ? phaseTag(p) : myTag(p, true) + heldTag(p)}</span></span>${icon('right')}</button>`;

/* ---------- 運営(受付、メンバー、キャンセル一覧) ---------- */
/** 受付をする練習か。管理者と運営スタッフが今日の練習を開くと、詳細の中に受付が出る */
const desk = p => S.me.staff && p.date === today() && p.phase !== 'cancelled' && p.published !== false;
/** 受付をたたんだか。その日のあいだ、このスマホだけで覚えておく */
const FOLD = 'ccb.fold';
const folded = id => { if (!S.fold) { try { const c = JSON.parse(localStorage.getItem(FOLD)); S.fold = c && c.d === today() ? c.l : []; } catch (e) { S.fold = []; } } return S.fold.includes(id); };
const deskOn = p => desk(p) && !folded(p.id);
const viewStaff = () => `<header class="head"><h1>運営</h1><button class="ib" data-a="stReload" aria-label="最新の情報に更新">${icon('reload')}</button></header>
  <div class="seg" role="tablist">${[['members', 'メンバー'], ['cancels', 'キャンセル一覧']].map(([k, l]) => `<button role="tab" aria-selected="${S.st.mode === k}" data-a="stMode" data-k="${k}">${l}</button>`).join('')}</div><section class="sec"><div id="stf">${loading}</div></section>`;
/** 前に読んだ内容をすぐ出し、裏で最新に入れ替える */
async function loadStaff() {
  const st = S.st, mode = st.mode, ym = st.ym = st.ym || today().slice(0, 7);
  drawStaff();
  try {
    if (mode === 'members') st.members = await call('staff.members');
    else { const d = await call('staff.cancels', { ym }); st.months[ym] = d; if (st.ym === ym) st.cancels = d; }
  } catch (e) { const b = $('#stf'), has = mode === 'members' ? st.members : st.months[ym]; if (has) toast(e.message); else if (b) b.innerHTML = `<p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn line" data-a="stReload">もう一度読み込む</button></div>`; return; }
  if (st.mode === mode) drawStaff();
}
function drawStaff() { const b = $('#stf'); if (b) b.innerHTML = S.st.mode === 'members' ? membersHtml() : cancelsHtml(); }
const countText = (c = { joined: 0, cancels: 0, sameDay: 0 }) => `参加${c.joined}回　キャンセル${c.cancels}回${c.sameDay ? `(当日${c.sameDay}回)` : ''}`;
function membersHtml() {
  const d = S.st.members; if (!d) return loading;
  return `<h2 style="font-size:18px">利用中 <span class="num">${d.list.length}</span>人</h2><p class="sub">回数は${today().slice(0, 4)}年の分です。1月1日に0に戻ります。</p>${d.list.map(m => `<div class="plan mv">${avatar(m, 1)}<span><b>${esc(m.name)}${m.admin ? ' <span class="tag">管理者</span>' : m.staff ? ' <span class="tag">運営スタッフ</span>' : ''}</b><span class="sub">${countText(m.count)}</span></span></div>`).join('')}<p class="note">回数は、ほかの人に話さないでください。</p>`;
}
/** 詳細の中の受付。前に読んだ内容をすぐ出し、裏で最新に入れ替える */
async function loadDesk() {
  drawDesk();
  try { await flushMarks(); const n = markNo, d = await call('staff.today'); if (n === markNo) S.st.today = d; }
  catch (e) { const b = $('#rcp'); if (S.st.today) toast(e.message); else if (b) b.innerHTML = `<h3>受付</h3><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn line" data-a="deskReload">もう一度読み込む</button></div>`; return; }
  drawDesk();
}
function drawDesk() {
  const b = $('#rcp'); if (!b) return;
  const shut = folded(S.pid); b.className = shut ? 'shut' : '';
  b.innerHTML = `<button class="fold rh" data-a="deskFold" aria-expanded="${!shut}"><h3>受付</h3><span class="tri" aria-hidden="true">▼</span></button>${shut ? '' : deskHtml(S.pid)}`;
}
const nowHm = () => new Date(Date.now() + skew + 9 * 3600000).toISOString().slice(11, 16);
const addMin = (t, n) => { const m = Math.min(1439, +t.slice(0, 2) * 60 + +t.slice(3) + n); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const settled = (d, e) => (d.pay ? !!e.paid : d.checkin && e.arrived);
/** 開始から決めた時間がたっても「来た」がない人。受付を使っていない日に全員が出ないよう、1人でも「来た」がある練習だけで調べる */
function absent(id) {
  const d = S.st.today, p = d && d.practices.find(x => x.id === id); if (!p || !d.checkin || !d.absent || !p.entries.some(e => e.arrived)) return [];
  const t = nowHm(), base = addMin(p.start, d.absent);
  return p.date !== new Date(Date.now() + skew + 9 * 3600000).toISOString().slice(0, 10) ? [] : p.entries.filter(e => !e.arrived && !e.paid && !e.late && t >= base);
}
function deskHtml(id) {
  const d = S.st.today; if (!d) return loading;
  const p = d.practices.find(x => x.id === id); if (!p) return '<p class="sub">この練習の受付はできません。</p>';
  const l = p.entries, use = d.checkin || d.pay, done = use ? l.filter(e => settled(d, e)) : [], rest = l.filter(e => !done.includes(e)), ab = absent(id), cash = l.filter(e => e.paid === 'cash'), open = done.find(e => e.id === S.st.edit);
  const row = e => `<div class="dr"><div class="dn">${avatar(e, 1)}<span><b>${esc(e.name)}</b>${e.guest ? ' <small>ゲスト</small>' : ''}${ab.includes(e) ? '<em class="ab">まだ来ていません</em>' : e.late && !e.arrived ? `<em class="lt_">遅れます${e.note ? '　' + esc(e.note) : ''}</em>` : ''}</span></div>${use ? `<div class="db ${d.checkin && d.pay ? '' : 'few'}">${d.checkin ? `<button class="tg" data-a="mark" data-e="${e.id}" data-f="arrived" aria-pressed="${e.arrived}">${e.arrived ? icon('check') : ''}来た</button>` : ''}${d.pay ? `<button class="tg cash" data-a="mark" data-e="${e.id}" data-f="cash" aria-pressed="${e.paid === 'cash'}">現金<small class="num">${(e.paid === 'cash' ? e.amount : p.fee).toLocaleString()}円</small></button><button class="tg tick" data-a="mark" data-e="${e.id}" data-f="ticket" aria-pressed="${e.paid === 'ticket'}">チケット</button>` : ''}</div>` : ''}</div>`;
  return `${ab.length ? `<p class="note abs"><b>まだ来ていない人 ${ab.length}人</b><br>${ab.map(e => esc(e.name)).join('、')}</p>` : ''}
    ${done.length ? `<h4>済んだ人 <span class="num">${done.length}</span>人<small>押すと直せます</small></h4><ul class="fg">${done.map(e => `<li><button class="fb" data-a="deskEdit" data-e="${e.id}" aria-expanded="${e === open}"><span class="fa">${avatar(e)}</span><span class="fn">${esc(e.name)}</span>${d.pay ? `<small class="pd ${e.paid}">${e.paid === 'cash' ? '現金' : 'チケット'}</small>` : ''}</button></li>`).join('')}</ul>${open ? `<div class="ed">${row(open)}<button class="lt sm" data-a="deskEdit" data-e="${open.id}">閉じる</button></div>` : ''}` : ''}
    ${rest.map(row).join('') || (l.length ? '<p class="okay">全員済みました</p>' : '<p class="sub" style="padding:12px 0">参加者はいません。</p>')}
    <dl class="sum">${d.checkin ? `<div><dt>来た人</dt><dd>${l.length}人のうち <b class="num">${l.filter(e => e.arrived).length}</b>人</dd></div>` : `<div><dt>参加者</dt><dd><b class="num">${l.length}</b>人</dd></div>`}${d.pay ? `<div><dt>現金 ${cash.length}人</dt><dd><b class="num">${cash.reduce((n, e) => n + e.amount, 0).toLocaleString()}円</b></dd></div><div><dt>チケット</dt><dd><b class="num">${l.filter(e => e.paid === 'ticket').length}</b>人</dd></div>` : ''}</dl>
    ${p.canAdd && p.others.length ? `<button class="fold" data-a="walkOpen" aria-expanded="${!!S.st.walk}">当日に来た人を追加${icon('right')}</button>${S.st.walk ? `<label class="f" style="margin-top:0"><span><small>メンバーだけ。空きがあるとき</small></span><select id="wk-${p.id}"><option value="">選ぶ</option>${p.others.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label><div class="stack"><button class="btn line" data-a="walkIn" data-id="${p.id}">参加者に追加する</button></div>` : ''}` : ''}${use ? '<p class="sub" id="mstat" role="status" style="margin-top:14px">押すと、自動で保存します。</p>' : ''}`;
}
/** 受付は続けて押すので、画面を先に変え、少し間が空いたらまとめて保存する */
let markNo = 0, marks = new Map(), markTimer, marking = Promise.resolve();
const mstat = t => { const e = $('#mstat'); if (e) e.textContent = t; };
function flushMarks() {
  clearTimeout(markTimer);
  if (!marks.size) return marking;
  const send = [...marks].map(([id, v]) => ({ id, ...v })); marks = new Map(); mstat('保存しています…');
  marking = marking.then(() => call('staff.mark', { marks: send })).then(() => { if (!marks.size) mstat('保存しました'); }, e => { toast(`保存できませんでした。${e.message}`); S.st.today = null; if ($('#rcp')) call('staff.today').then(d => { S.st.today = d; drawDesk(); }, () => mstat('保存できませんでした。更新してください')); });
  return marking;
}
function cancelsHtml() {
  const st = S.st, d = st.months[st.ym], [y, m] = (st.ym || today().slice(0, 7)).split('-').map(Number), adm = S.me.admin, F = [['all', '全部'], ['same_day', '当日'], ['noshow', '来なかった']];
  const top = `<div class="mon"><button class="ib" data-a="stMonth" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${y}年 <span class="num">${m}</span>月</h2><button class="ib" data-a="stMonth" data-n="1" aria-label="次の月">${icon('right')}</button></div>`;
  if (!d || d.ym !== st.ym) return top + loading;
  const l = d.list.filter(x => st.filter === 'all' || x.type === st.filter), period = d.days % 30 ? `${d.days}日` : `${d.days / 30}か月`;
  return `${top}<div class="chips three">${F.map(([k, t]) => `<button class="chip" data-a="stFilter" data-k="${k}" aria-pressed="${st.filter === k}">${t}<small class="num">${k === 'all' ? d.list.length : d.list.filter(x => x.type === k).length}件</small></button>`).join('')}</div>
    ${l.map(x => `<div class="cx"><div class="ch">${adm && x.memberId && !x.guest ? `<button class="nm" data-a="toMember" data-id="${x.memberId}">${esc(x.name)}</button>` : `<b class="nm">${esc(x.name)}</b>`}${x.guest ? tag('', 'ゲスト') : ''}${x.type === 'same_day' ? tag('cancelled', '当日') : x.type === 'noshow' ? tag('cancelled', '来なかった') : x.type === 'admin' ? tag('', '管理者が取り消し') : ''}</div>
      <button class="pn" data-a="detail" data-id="${x.practiceId}"><b>${esc(x.title)}</b> ${mdw(x.date)}</button>
      ${x.type === 'noshow' ? '' : `<p><span class="sub">理由</span> ${x.reason ? `<b>${esc(x.reason)}</b>` : '<span class="sub">答えていません</span>'}</p><p class="sub">${dt(x.at)} にキャンセル</p>`}
      ${x.type === 'same_day' || x.type === 'noshow' ? `<p class="sub">${x.excused ? '回数に数えていません' : `最近${period}で ${x.count}回(来なかった分を含む)`}</p>` : ''}${adm && x.type === 'same_day' && !x.guest ? `<button class="lt sm" data-a="stExcuse" data-c="${x.id}" data-on="${x.excused ? '' : 1}">${x.excused ? '数えるように戻す' : '急病などのため、回数に数えない'}</button>` : ''}</div>`).join('') || empty('check', 'この月の記録はありません。')}`;
}
/** 1か月分の予定を1つの文にまとめる */
function monthText(ym) {
  const l = S.admin.practices.filter(p => p.date.startsWith(ym) && p.date >= today() && p.published && !['cancelled', 'finished'].includes(p.phase)), base = Number(S.admin.settings.defaultFee), opens = l.every(p => p.phase === 'before') ? [...new Set(l.map(p => p.openAt))] : []; // 全部が同じ日時に始まるときだけ書く
  if (!l.length) return '';
  return `【${S.me.circle}】${+ym.slice(5)}月の予定\n\n${l.map(p => `${+p.date.slice(5, 7)}/${+p.date.slice(8)}(${WD[wd(p.date)]}) ${place(p)} ${p.start}〜${p.end}${p.event ? ' 大会' : ''}${p.fee !== base ? ` ${p.fee ? p.fee.toLocaleString() + '円' : '無料'}` : ''}`).join('\n')}\n\n参加費 ${base.toLocaleString()}円${l.some(p => p.fee !== base) ? '(金額を書いた日を除く)' : ''}${opens.length === 1 ? `\n募集開始 ${dt(opens[0])}` : ''}\n参加の申し込みはアプリから`;
}
function sheetMonth(ym) {
  S.mYm = ym; const t = monthText(ym);
  openSheet('予定をLINEで送る', `<div class="mon"><button class="ib" data-a="mMonth" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${+ym.slice(0, 4)}年 <span class="num">${+ym.slice(5)}</span>月</h2><button class="ib" data-a="mMonth" data-n="1" aria-label="次の月">${icon('right')}</button></div>${t ? `<p class="note memo" id="mtext">${esc(t + appUrl())}</p><div class="stack">${share('LINEで送る', t, '')}<button class="btn line" data-a="mCopy">文をコピーする</button></div>` : empty('cal', 'この月に、これからの練習はありません。')}`);
}

/* ---------- 使い方 ---------- */
function viewHelp() {
  if (!S.practices) return loading;
  const per = S.sameDayDays % 30 ? `${S.sameDayDays}日` : `${S.sameDayDays / 30}か月`, q = (t, l, open) => `<details class="qa" ${open ? 'open' : ''}><summary>${t}</summary><ol>${l.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ol></details>`;
  /** できることの一覧。[見出し, [内容…]] を並べる */
  const can = (t, l) => `<details class="qa can"><summary>${t}</summary>${l.map(([h, x]) => `<h3>${h}</h3><ul>${x.filter(Boolean).map(v => `<li>${v}</li>`).join('')}</ul>`).join('')}</details>`;
  /** ここから先はだれに見えるかを、帯で示す */
  const band = (cls, ic, t, sub) => `</section><section class="hs ${cls}"><div class="hb_">${icon(ic)}<div><h2>${t}</h2><p>${sub}</p></div></div>`;
  return `<header class="head"><h1>使い方</h1></header><section class="hs all">${S.me.staff ? `<div class="hb_">${icon('people')}<div><h2>みんなの使い方</h2><p>全員に見えます</p></div></div>` : ''}
    ${can('CCB練習募集でできること', [['練習に申し込む', ['カレンダーで、いつ・どこで練習があるか見る', '参加とキャンセルを、ボタンを押すだけでする', 'だれが参加するか、あと何人入れるか見る', '学校の地図を見る']], ['満員のとき', ['キャンセル待ちに並ぶ', 'キャンセルで空きが出たら、メールなどでお知らせを受け取る']], ['当日や、そのほか', ['遅れるときに、ひとことを添えて知らせる', S.guestMax ? '友だちをゲストとして申請する' : '', '自分の予定と、これまでの参加を見る']]])}
    ${q('練習に参加する', ['「練習」で、参加したい練習を押します。参加する人の名前と地図も見られます。', '下の<b>「参加する」</b>を押します。', '確認の画面で、もう一度「参加する」を押すと決まりです。'])}
    ${q('遅れて行くとき', ['参加が決まった練習を開き、<b>「遅刻します」</b>を押します。前の日からでも押せます。', 'ひとことを書けます。書かなくてもかまいません。みんなに見えます。', 'あとから直したり、取り消したりできます。'])}
    ${q('参加をやめる', ['その練習の<b>「参加をキャンセルする」</b>を押します。', '待っている人がいるときは、次の人に自動で案内します。グループへの連絡はいりません。', S.rejoinMinutes ? `一度やめると、${S.rejoinMinutes}分間は同じ練習に申し込めません。` : ''])}
    ${q('満員のとき(キャンセル待ち)', ['<b>「キャンセル待ちに登録」</b>を押すと、順番に並びます。', 'キャンセルで空きが出たら、待っている順に案内します。アプリを開くと、黄色い画面で大きく出ます。', `<b>「参加する」か「参加しない」</b>を選んでください。${waitText()}`, '「マイページ」でメールを登録しておくと、順番が来たときに届きます。'])}
    ${q('人数が足りないとき', ['練習ごとに、最低人数があります。', `ふつうは<b>前日の${S.decideTime}</b>までに集まらないと、自動で中止になります。残り時間は練習の一覧に出ます。`, '中止になった練習は、灰色で「中止」と出ます。'])}
    ${q('当日のキャンセル', ['練習の日の0時からは「当日キャンセル」になります。', S.sameDayLimit > 0 ? `連絡なしの欠席と合わせて${per}で${S.sameDayLimit}回になると、しばらくは当日に空きがあるときだけ参加できます。期間が過ぎると、自動で元に戻ります。` : '', '急病など、ご事情があるときは管理者に伝えてください。'])}
    ${S.guestMax ? q('友だちを連れてくる(ゲスト)', ['練習を開き、参加者の下の<b>「ゲストを申請する」</b>を押します。', '管理者が承認すると、参加になります。満員のときはキャンセル待ちに入ります。', `1回の練習につき、1人${S.guestMax}名までです。`]) : ''}
    ${q('メールで知らせを受け取る', ['「マイページ」でメールアドレスを登録します。', 'キャンセルが出て順番が来たときや、参加予定の練習が中止になったときに届きます。', '確認のメールが届かないときは、迷惑メールの中を見てください。'])}
    ${q('ホーム画面に置く', ['下のボタンを押すと、SafariやChromeでCCBが開きます。<span class="stack" style="display:block"><button class="btn line" data-a="homeOpen">ブラウザで開く</button></span>', '開いた画面の案内のとおりに、<b>共有ボタン</b>から<b>「ホーム画面に追加」</b>を押します。', '次からは、ホーム画面のアイコンで開けます。最初と30日ごとに、LINEのログインがあります。'])}
    ${S.friendUrl ? q('公式LINEを友だち追加する', [`<a class="btn line" href="${esc(S.friendUrl)}" target="_blank" rel="noopener">友だち追加する</a>`, '公式LINEのトークの下にあるメニューから、このアプリをすぐ開けます。', 'LINEのお知らせを受け取るには、友だち追加が必要です。']) : ''}
    ${q('退会する', ['しばらく来られないだけなら、そのままで大丈夫です。', 'やめるときは、「マイページ」のいちばん下の「退会する」を押します。', 'LINEグループは、ご自分で退出してください。'])}
    ${q('色の見分け方', [`カレンダーの学校名が ${swatch('jn')} 緑は参加、${swatch('wt')} 黄色はキャンセル待ちです。`, '学校名の文字が<b class="lf">オレンジ</b>の日は満員です。申し込むとキャンセル待ちになります。', '灰色で線が引いてある日は中止です。', '<b class="lv">紫の文字</b>は大会の日です。参加費がいつもと違うことがあります。', '赤い丸は今日です。', '<b>ピンクの丸</b>は、遅れて来る人です。', '下のメニューは、画面を横になぞっても切り替えられます。'])}
    ${S.me.staff ? `${band('stf_', 'staff', '運営スタッフの使い方', '運営スタッフと管理者だけに見えます')}
    ${can('運営スタッフができること', [['当日', ['来た人と、現金・チケットを記録する', '急に来たメンバーを追加する', 'ほかの人の「遅れます」を付ける', 'まだ来ていない人を確かめる']], ['メンバーのこと', ['参加とキャンセルの回数を見る', 'キャンセル一覧で、理由を見る']]])}
    ${q('今日の受付をする', ['練習の日は、その練習に<b>「受付する」</b>と出ます。押して開くと、上のほうで受付ができます。',  '来た人の「来た」を押します。「現金」か「チケット」を押すと、上に小さく並びます。', '直すときは、上のアイコンを押します。', '急に来たメンバーは、「当日に来た人を追加」から入れられます。', '<b>「受付」</b>の字を押すと、閉じたり開いたりできます。その日は、開き直しても閉じたままです。', '電話などで遅刻の連絡があった人は、「参加」のアイコンを押すと「遅れます」が付きます。もう一度押すと消えます。', '開始から時間がたっても「来た」がない人は、「まだ来ていません」と出ます。1人でも「来た」を押した日だけ出ます。'])}
    ${S.me.admin ? '' : q('メンバーを見る', ['下の「運営」→「メンバー」で、名前と参加・キャンセルの回数を見られます。', '<b>回数は、ほかの人に話さないでください。</b>'])}
    ${q('キャンセルした人を見る', [S.me.admin ? '「管理」→「メンバー」→「キャンセル一覧」で、月ごとに見られます。' : '下の「運営」→「キャンセル一覧」で、月ごとに見られます。', '<b>理由や回数は、ほかの人に話さないでください。</b>体調や家の事情が書かれていることがあります。'])}` : ''}
    ${S.me.admin ? `${band('adm_', 'tool', '管理者の使い方', '管理者だけに見えます')}
    ${can('管理者ができること', [['練習を作る・変える', ['何日分もまとめて作る', '編集、中止、まとめて削除', '1か月の予定をLINEで送る', '人数が足りないとき、開催するか決める']], ['メンバー', ['はじめての人が、使えるように承認する', 'ゲストの申請を承認する', '使うのを止めたり、また使えるようにしたりする', '参加とキャンセルの回数、キャンセルの理由を見る', '当日キャンセルが多い人を、しばらく事前予約できないようにする(当日に空きがあれば参加できる)', '運営スタッフや管理者を決める']], ['自動でしてくれること', ['キャンセルで空きが出たら、待っている人に順番に案内する', '人数が足りないとき、前の日に中止にする', S.sameDayLimit > 0 ? `当日キャンセルが${S.sameDayDays}日で${S.sameDayLimit}回になった人は、しばらく事前予約できなくなる` : '', 'キャンセルや申請を、メールやLINEで知らせる']]])}
    ${q('練習をまとめて作る', ['「管理」→「練習」→<b>「練習を作成」</b>を押します。', '学校、時間、参加費を選び、カレンダーで日にちを押します。何日でも選べます。', '別の学校や時間の日は、上で選び直してから続けて押します。', '募集開始の日時を入れて、「まとめて作成」を押します。', '「予定をLINEで送る」で、1か月分の予定をグループに送れます。'])}
    ${q('運営スタッフを決める', ['「管理」→「メンバー」→ その人 →<b>「運営スタッフにする」</b>を押します。', '受付と、メンバーの一覧(名前と回数)、キャンセル一覧(理由と回数)を使えるようになります。メールアドレスは見えません。', 'ゲスト申請やキャンセルのお知らせは、運営スタッフには届きません。', '練習の作成、承認、「来なかった」の記録は、管理者だけができます。'])}
    ${q('キャンセルが出たとき', ['次の人への案内は、アプリが自動でします。', 'お知らせは、上のベルの印からいつでも見返せます。送ったメールとLINEもそこで見られます。', '急ぐときは、赤い帯を押して「連絡する」からLINEを送ってください。', '電話などで返事をもらったら、「代わりに参加」「代わりに断る」を押します。'])}
    ${q('人数が足りなくても開催する・中止にする', ['「練習」でその練習を開き、下の「管理者の操作」を使います。', '「人数に関わらず開催する」を押すと、自動で中止になりません。'])}
    ${q('来なかった人を記録する', ['練習が始まってから、その練習を開き、下の「参加者を直す」を押します。終わった練習は、カレンダーの日にちから開けます。', '名前の横の<b>「来なかった」</b>を押します。もう一度押すと取り消せます。'])}
    ${q('当日参加のみにする・解除する', ['「管理」→「メンバー」→ その人を開きます。', '期間を選ぶと、終わりの日に自動で戻ります。途中でも解除できます。', '急病などの当日キャンセルは、記録の下で「回数に数えない」にできます。'])}
    ${q('学校の順番や初期値を変える', ['「管理」→「会場」の矢印で、よく使う学校を上にできます。', '参加費、定員、時間のボタンなどは「管理」→「設定」で変えられます。', '「会場」で「駐車場なし」に印を付けると、練習の一覧に出ます。'])}` : ''}${verHtml()}</section>`;
}

/** 返事を待つ時間。「設定」の時間と連動する */
const waitText = () => `順番が来たら、<b>${S.offerHours}時間以内</b>(当日は<b>${S.offerHoursSameDay}時間以内</b>)に返事をしてください。過ぎると次の人に回ります。`;
/** お知らせがどれも届かない人に、アプリで確かめてもらう */
const noReach = d => ((d.offerMail !== false && d.email) || (d.lineOn && d.offerLine) ? '' : '<p class="note warn"><b>今はお知らせが届きません。</b><br>アプリを開いて確認してください。</p>');
function viewMe() {
  const d = S.page; if (!d) return loading;
  const more = (l, f, none) => (l.length ? `<ul class="hist">${l.slice(0, 30).map(f).join('')}</ul>${l.length > 30 ? '<p class="sub">新しい30件を表示しています</p>' : ''}` : `<p class="sub" style="padding:12px 0">${none}</p>`);
  const past = d.joined.filter(e => e.phase === 'finished'), coming = d.joined.filter(e => !['finished', 'cancelled'].includes(e.phase)).reverse();
  const line = e => `<li><button class="hl" data-a="detail" data-id="${e.id}"><span><b>${esc(e.venue)}</b><span>${mdw(e.date)}</span>${chip(e.time)}</span>${icon('right')}</button></li>`;
  return `<header class="head"><h1>マイページ</h1></header><div class="me">${avatar(S.me)}<div><b>${esc(S.me.name)}</b><span class="sub">LINE: ${esc(S.me.lineName)}</span><div class="tags" style="margin-top:6px">${tag('confirmed', MSTAT[S.me.status], 'check')}${S.me.admin ? tag('', '管理者') : S.me.staff ? tag('', '運営スタッフ') : ''}</div></div></div>
    ${d.rule.limited ? `<div class="sec"><p class="note" style="margin:0">${RULE(d.rule)}</p></div>` : ''}
    <section class="sec"><h2>これからの参加予定</h2>${more(coming, line, '参加予定の練習はありません。')}</section>
    <section class="sec"><h2>お知らせ</h2><form data-f="email"><p class="sub">参加予定の練習が中止になったときにも届きます。アドレスは管理者だけに見えます。</p>
    <label class="f"><span>メールアドレス</span><input id="em-mail" name="email" type="email" inputmode="email" autocomplete="email" maxlength="100" value="${esc(d.email)}" placeholder="登録していません"></label><p class="err" role="alert"></p><div class="stack"><button class="btn line">${d.email ? '変更を保存' : '登録する'}</button></div></form>
    <h3 class="h">キャンセル待ちの順番が来たとき</h3><label class="chk"><input type="checkbox" id="pf-mail" data-c="pref" ${d.offerMail !== false ? 'checked' : ''}><span>メールで受け取る${d.email ? '' : '<small>先にメールアドレスを登録してください</small>'}</span></label>
    ${d.lineOn ? `<label class="chk"><input type="checkbox" id="pf-line" data-c="pref" ${d.offerLine ? 'checked' : ''}><span>LINEで受け取る(お試し中)<small>届かないことがあるので、メールの登録もおすすめします</small></span></label>` : ''}<div id="pf-none">${noReach(d)}</div>${S.offerHours ? `<p class="sub" style="margin-top:12px">${waitText()}</p>` : ''}</section>
    <section class="sec"><details class="rec"><summary>参加した練習(${past.length}回)</summary>${more(past, line, 'まだありません。')}</details><details class="rec"><summary>キャンセルした練習</summary>${more(d.records, line, 'ありません。')}</details><button class="lt quit" data-a="leave">退会する</button></section>`;
}

function viewAdmin() {
  const d = S.admin; if (!d) return `<header class="head"><h1>管理画面</h1></header>${loading}`;
  const n = d.members.filter(m => m.status === 'pending').length, pn = d.guests.length + d.inbox.offers.length;
  const seg = [['practice', '練習', pn], ['member', 'メンバー', n], ['venue', '会場', 0], ['setting', '設定', 0]].map(([k, l, c]) => `<button role="tab" aria-selected="${S.aTab === k}" data-a="aTab" data-k="${k}">${l}${c ? `<span class="n">${c}</span>` : ''}</button>`).join('');
  return `<header class="head"><h1>管理画面</h1><span class="hb">${bellBtn()}<button class="ib" data-a="reload" aria-label="最新の情報に更新">${icon('reload')}</button></span></header><div class="seg" role="tablist">${seg}</div><section class="sec">${{ practice: aPractices, member: aMembers, venue: aVenues, setting: aSettings }[S.aTab](d)}</section>`;
}
function aPractices(d) {
  const gs = d.guests.map(g => `<div class="offer"><b>ゲスト申請: ${esc(g.name)}さん</b><p>${esc(g.practice)}<br>申請した人: ${esc(g.by)}さん${g.note ? `<br>${esc(g.note)}` : ''}</p>${g.full ? '<p class="due">満員のため、承認するとキャンセル待ちに入ります</p>' : ''}<div class="two"><button class="btn" data-a="guestOk" data-g="${g.id}">承認する</button><button class="btn line" data-a="askGuestNo" data-g="${g.id}" data-n="${esc(g.name)}">承認しない</button></div></div>`).join('');
  const os = d.inbox.offers.map(offerTodo).join('');
  return `${os || gs ? `<div class="offers">${os}${gs}</div>` : ''}<div class="stack" style="margin-top:0"><button class="btn xl" data-a="bulk">${icon('plus')}練習を作成</button><button class="btn line" data-a="mOpen">${icon('share')}予定をLINEで送る</button><button class="btn line" data-a="delOpen">練習をまとめて削除</button></div>
    <p class="note">編集や中止、参加者の変更は、下のメニューの<b>「練習」</b>から、その練習を開いてください。終わった練習は、カレンダーの日にちを押すと開きます。</p>`;
}
function aMembers(d) {
  const g = (st, title, none) => { const l = d.members.filter(m => m.status === st); if (!l.length && !none) return ''; return `<h2 style="font-size:18px;margin-top:${st === 'pending' ? 0 : 28}px">${title} <span class="num">${l.length}</span>人</h2>${l.length ? l.map(m => `<button class="plan" style="grid-template-columns:42px 1fr auto" data-a="mDetail" data-id="${m.id}">${avatar(m, 1)}<span><b>${esc(m.name)}${m.admin ? ' <span class="tag">管理者</span>' : m.staff ? ' <span class="tag">運営スタッフ</span>' : ''}</b><span class="sub">${st === 'pending' ? `${dt(m.appliedAt)} 申請` : m.rule.limited ? `当日参加のみ(${md(m.rule.until)}まで)` : countText(m.count)}</span></span>${icon('right')}</button>`).join('') : `<p class="sub" style="padding:8px 0">${none}</p>`}`; };
  return `<div class="stack" style="margin:0 0 24px"><button class="btn line" data-a="stOpen" data-k="cancels">キャンセル一覧</button><p class="sub" style="margin-top:10px">回数は${today().slice(0, 4)}年の分です。1月1日に0に戻ります。</p></div>` + g('pending', '承認待ち', '新しい申請はありません。') + g('active', '利用中', '') + g('suspended', '利用停止中', '') + g('rejected', '承認しなかった申請', '') + g('left', '退会した人', '');
}
function aVenues(d) {
  return `<div class="bar2"><h2>登録済みの会場</h2><button class="btn s" data-a="editVenue">${icon('plus')}会場を追加</button></div>${d.venues.length ? `<p class="sub">よく使う学校を上にすると、練習を作るときも上に出ます。</p>` + d.venues.map((v, i) => `<div class="vr"><button class="plan" style="grid-template-columns:1fr" data-a="editVenue" data-id="${v.id}"><span><b class="pl">${esc(place(v))}</b><span class="sub">定員 ${v.capacity}人${v.noParking ? '　駐車場なし' : ''}${v.address && v.address !== v.school ? '<br>' + esc(v.address) : ''}</span></span></button><button class="ib" data-a="vMove" data-id="${v.id}" data-dir="up" aria-label="${esc(place(v))}を上へ" ${i ? '' : 'disabled'}>${icon('up')}</button><button class="ib" data-a="vMove" data-id="${v.id}" data-dir="down" aria-label="${esc(place(v))}を下へ" ${i < d.venues.length - 1 ? '' : 'disabled'}>${icon('down')}</button></div>`).join('') : empty('pin', '会場を登録すると、練習を作るときに選ぶだけで済みます。')}`;
}

/** お知らせの種類。並びは gas/08_Notify.gs の NOTICE_KINDS と同じ */
const KINDS = [['cancel', 'キャンセル', '当日も、前の日までも'], ['answer', '空いた席の返事', '参加する・しない・返事なし'], ['off', '人数不足の中止', ''], ['guest', 'ゲストの申請', ''], ['member', '参加申請と退会', '新しい人の申し込みなど']];
const kindText = l => { const n = c => l.filter(x => x.startsWith(c)).length; return `メール${n('mail')}種類　LINE${n('line')}種類`; };
const monthsHtml = (l, max) => `<div class="mo"><p><span>今月のLINE</span><b class="num">${l[0].line}</b>通${max ? `<small>上限${esc(max)}通</small>` : ''}</p><p><span>今月のメール</span><b class="num">${l[0].mail}</b>通</p></div>${max && l[0].line >= +max ? '<p class="note bad"><b>今月の上限になりました</b><br>LINEは止まっています。メールは届きます。</p>' : ''}${l.slice(1).some(x => x.line + x.mail) ? `<details class="rec"><summary>前の月</summary>${l.slice(1).map(x => `<p class="mr"><span>${+x.ym.slice(0, 4)}年${+x.ym.slice(5)}月</span><span>LINE ${x.line}通　メール ${x.mail}通</span></p>`).join('')}</details>` : ''}`;
function aSettings(d) {
  const s = d.settings, n = (k, l, u, lo, hi, h = '') => `<label class="set"><span>${l}${h ? `<small>${h}</small>` : ''}</span><span><input id="s-${k}" name="${k}" type="number" inputmode="numeric" min="${lo}" max="${hi}" required value="${esc(s[k])}">${u}</span></label>`;
  const admins = d.members.filter(m => m.admin);
  return `<h2 class="h" style="margin-top:0">お知らせを受け取る管理者</h2><p class="sub">印を付けた人に届きます。どのお知らせを受け取るかは、人ごとに選べます${d.lineReady ? '' : '(LINEはまだ準備中です)'}。</p>
    ${admins.map(m => `<label class="chk"><input type="checkbox" data-c="notify" data-id="${m.id}" id="nt-${m.id}" ${m.notify ? 'checked' : ''}><span>${esc(m.name)}${m.email ? '' : '<small class="warn_">メール未登録。本人のマイページで登録してください</small>'}</span></label>${m.notify && m.kinds ? `<button class="btn line s gb kd" data-a="kinds" data-id="${m.id}">受け取るお知らせを選ぶ<small>${kindText(m.kinds)}</small></button>` : ''}`).join('')}
    ${d.months ? `<h2>送った数</h2>${monthsHtml(d.months, s.notifyMonthlyMax)}` : ''}
    <form data-f="settings"><h2>時間のボタン</h2>${slotList().map((x, i) => `<div class="slot"><label><span class="vh">名前</span><input id="sl-n${i}" class="sn" value="${esc(x.n)}" maxlength="6" required></label><label><span class="vh">開始</span><input id="sl-s${i}" class="ss" type="time" value="${x.s}" required></label><label><span class="vh">終了</span><input id="sl-e${i}" class="se" type="time" value="${x.e}" required></label></div>`).join('')}
    <h2>練習を作るときの初期値</h2>${n('defaultFee', '参加費', '円', 0, 100000)}${n('defaultCapacity', '定員', '人', 1, 200)}${n('defaultMinCount', '最低開催人数', '人', 1, 200)}<label class="set"><span>開催を決める時刻<small>前日のこの時刻に人数が足りなければ中止</small></span><input id="s-decideTime" class="tm" name="decideTime" type="time" required value="${esc(s.decideTime)}"></label>
    <h2>申し込みのルール</h2>${n('rejoinMinutes', 'キャンセル後の再申し込み', '分後', 0, 1440)}${n('offerHours', '繰り上げの返事を待つ時間', '時間', 1, 72, '前日まで')}${n('offerHoursSameDay', '繰り上げの返事を待つ時間', '時間', 1, 12, '当日')}${n('guestMax', 'ゲストの申請', '人まで', 0, 10, '1人が1回の練習に申請できる数')}
    <h2>当日参加のみにする条件</h2>${n('sameDayLimit', '当日キャンセル', '回', 0, 50, '来なかった場合も含みます。0なら自動では制限しません')}${n('sameDayDays', '数える期間', '日間', 1, 365, '過ぎた分は数えず、自動で元に戻ります')}
    <h2>受付</h2><label class="chk"><input id="s-useCheckin" type="checkbox" name="useCheckin" ${s.useCheckin === 'on' ? 'checked' : ''}>「来た」を使う</label><label class="chk"><input id="s-usePay" type="checkbox" name="usePay" ${s.usePay === 'on' ? 'checked' : ''}><span>支払いを使う<small>現金とチケット</small></span></label>${n('absentMinutes', '「まだ来ていません」を出す', '分後', 0, 180, '練習の開始から数えて。0なら出しません')}
    <h2>LINE</h2>${n('lineHours', '管理者にLINEでも送る', '時間前', 0, 48, '練習の開始から数えて')}<label class="chk"><input id="s-offerLine" type="checkbox" name="offerLine" ${s.offerLine === 'on' ? 'checked' : ''}><span>キャンセル待ちの人にLINEを送る(お試し)<small>順番が来たときに1回だけ。マイページで「LINEで受け取る」に印を付けた人に届きます</small></span></label>${n('notifyMonthlyMax', 'LINEの月の上限', '通', 1, 5000, '無料プランは月200通まで')}
    <p class="err" role="alert"></p><div class="stack"><button class="btn">設定を保存</button></div></form>
    ${verHtml()}`;
}
/** 画面(GitHub)とプログラム(Google)の版。片方だけ入れ替え忘れると、管理者に知らせる */
const newer = (a, b) => { const [x, y] = [a, b].map(v => v.split('.').map(Number)); return x[0] !== y[0] ? x[0] > y[0] : x[1] > y[1]; }; // 1.10 は 1.9 より新しい
const mixed = () => (S.me.staff && S.practices && S.ver !== SERVER ? `<p class="note bad mix"><b>入れ替えがそろっていません</b><br>画面(GitHub)は ${VERSION}、プログラム(Google)は ${esc(S.ver || '古い版')}です(${SERVER} が必要です)。${!S.me.admin ? '管理者に知らせてください。' : S.ver && newer(S.ver, SERVER) ? 'GitHubのファイルを入れ替えてください。' : 'コードを貼っただけでは変わりません。Apps Scriptの「デプロイを管理」→ えんぴつ →「新バージョン」→「デプロイ」をしてください。'}${S.me.admin ? `<br><a href="${esc((window.CCB_CONFIG || {}).API_URL || '')}" target="_blank" rel="noopener">今公開されている版を見る</a>` : ''}</p>` : '');
const verHtml = () => `<p class="ver">バージョン ${VERSION}(${UPDATED} 更新)</p>${mixed()}`;
const slotList = () => S.admin.settings.slots.split('|').map(x => { const [n, s, e] = x.split(','); return { n, s, e }; });

/* ---------- 開いたら真っ先に見せる画面 ---------- */
const offerTodo = o => `<div class="offer"><b>${esc(o.name)}さんの返事待ち</b><p>${esc(o.practice)}</p><p class="due">返事の期限 ${hm(o.until)}(残り ${countdown(o.until)})</p><div class="stack">${share(`${esc(o.name)}さんに連絡する`, o.share, '', true)}<div class="two"><button class="btn line" data-a="answerFor" data-w="${o.waitId}" data-n="${esc(o.name)}" data-yes="1">代わりに参加</button><button class="btn line" data-a="answerFor" data-w="${o.waitId}" data-n="${esc(o.name)}">代わりに断る</button></div></div></div>`;
/** 管理者には、対応が残っている間ずっと上に出す */
function todoBar() {
  const x = S.inbox; if (!x) return '';
  const l = [x.offers.length && `返事待ち ${x.offers.length}件`, x.guests && `ゲスト申請 ${x.guests}件`, x.members && `参加申請 ${x.members}件`].filter(Boolean);
  const un = x.alerts.length ? `<button class="todo un" data-a="alerts">${icon('bell')}<span><b>まだ見ていないお知らせ</b><br>${x.alerts.length}件。押すと見られます</span>${icon('right')}</button>` : '';
  return un + (l.length ? `<button class="todo" data-a="toAdmin">${icon('bell')}<span><b>管理者の対応待ちがあります</b><br>${l.join('、')}</span>${icon('right')}</button>` : '');
}
const syncTag = () => (S.sync && S.sync !== '更新中' ? `<span class="sync" role="status">${S.sync}</span>` : '');
/** 管理者だけに出す、お知らせの履歴を開くボタン */
const bellBtn = () => (S.inbox ? `<button class="ib bell" data-a="alerts" aria-label="お知らせの履歴${S.inbox.alerts.length ? `、未確認${S.inbox.alerts.length}件` : ''}">${icon('bell')}${S.inbox.alerts.length ? `<span class="num">${S.inbox.alerts.length}</span>` : ''}</button>` : '');
function alertsHtml() {
  const k = S.ahTab || 'in', { alerts, sent } = S.ah, ST = { queued: '送信待ち', sending: '送信中', sent: '送信済み', failed: '送れませんでした', skipped: '送っていません' };
  return `<div class="seg" style="margin:0 0 10px" role="tablist">${[['in', '届いたお知らせ'], ['out', '送ったお知らせ']].map(([v, l]) => `<button role="tab" aria-selected="${k === v}" data-a="ahTab" data-k="${v}">${l}</button>`).join('')}</div><p class="sub">${k === 'in' ? '60日前までのお知らせです。' : 'アプリが送ったメールとLINEです。'}</p>${k === 'out' && S.ah.months ? monthsHtml(S.ah.months) : ''}${k === 'in'
    ? alerts.map(a => `<div class="cx ${a.unread ? 'unr' : ''}"><div class="ch"><b class="nm">${esc(a.title)}</b>${a.unread ? tag('cancelled', '新着') : ''}</div><p class="memo">${esc(a.body)}</p><p class="sub">${dt(a.at)}</p>${a.practiceId ? `<button class="pn" data-a="detail" data-id="${a.practiceId}">この練習を見る</button>` : ''}</div>`).join('') || empty('bell', 'お知らせはまだありません。')
    : sent.map(x => `<div class="cx"><div class="ch"><b>${esc(x.to)}さん</b>${tag(x.status === 'sent' ? 'held' : x.status === 'failed' || x.status === 'skipped' ? 'cancelled' : 'waiting', ST[x.status])}</div><p>${esc(x.title)}</p><p class="sub">${dt(x.at)} ${x.channel === 'line' ? 'LINE' : 'メール'}${x.error ? `<br>${esc(x.error)}` : ''}</p></div>`).join('') || empty('mail', '送ったお知らせはまだありません。')}`;
}
/** 繰り上げの案内(本人)と、新しいお知らせ(管理者)を画面いっぱいに出す。返事か「あとで」を選ぶまで消えない */
function popup() {
  if (layer.innerHTML || !S.practices || S.me.status !== 'active') return;
  const all = S.practices.filter(live).flatMap(p => p.offers.map(o => ({ p, o }))).filter(x => !S.later.has(x.o.waitId)), mine = all.find(x => x.p.id === S.want) || all[0];
  if (mine) {
    const { p, o } = mine;
    return full(`<div class="big">${icon('bell')}</div><h2>席が空きました!</h2>${o.guest ? `<p class="gl">ゲスト ${esc(o.guest)}さんの分</p>` : ''}<div class="card">${evb(p)}<b class="pl">${esc(place(p))}</b>${when(p)}</div><h3>参加しますか?</h3><p>返事は <b>${hm(o.until)}</b> まで<br>残り ${countdown(o.until)}</p>
      <p class="err" role="alert"></p><button class="btn xl" data-a="answer" data-w="${o.waitId}">参加する</button><button class="btn line xl" data-a="decline" data-w="${o.waitId}">参加しない</button><button class="lt" data-a="later" data-w="${o.waitId}">あとで答える</button>`, '席が空きました');
  }
  const al = S.inbox ? S.inbox.alerts.filter(a => !S.later.has(a.id)) : [];
  if (al.length) full(`<div class="big">${icon('bell')}</div><h2>管理者へのお知らせ<br><span class="num">${al.length}</span>件</h2>${al.map(a => `<div class="card al"><b>${esc(a.title)}</b><span>${esc(a.body)}</span><small>${dt(a.at)}</small>${a.share ? share('LINEで連絡文を送る', a.share, '', true) : ''}</div>`).join('')}<p class="err" role="alert"></p><button class="btn xl" data-a="seen" data-u="${al[0].at}">確認しました</button><button class="lt" data-a="later" data-w="${al.map(a => a.id).join(',')}">あとで見る</button>`, '管理者へのお知らせ', 'adm');
}
function full(body, label, cls = '') {
  $('#toast').classList.remove('on');
  layer.innerHTML = `<div class="full ${cls}" role="dialog" aria-modal="true" aria-label="${label}" tabindex="-1"><div>${body}</div></div>`;
  document.body.style.overflow = 'hidden'; $('.full').focus();
}

/* ---------- まとめて作成 ---------- */
function bulkStart() {
  const s = S.admin.settings, sl = slotList(), k = sl.length - 1, v = S.admin.venues[0];
  S.bulk = S.bulk || { venueId: v.id, slot: k, s: sl[k].s, e: sl[k].e, cap: v.capacity, min: s.defaultMinCount, ym: today().slice(8) > '20' ? addMonth(today().slice(0, 7), 1) : today().slice(0, 7), items: [], openAt: '', note: '', fee: s.defaultFee, event: false };
  if (!S.admin.venues.some(x => x.id === S.bulk.venueId)) { S.bulk.venueId = v.id; S.bulk.cap = v.capacity; }
  S.bulk.items = S.bulk.items.filter(x => S.admin.venues.some(y => y.id === x.venueId));
  openSheet('練習を作成', '<div id="bulk"></div>'); drawBulk();
}
/** 時刻を選んでいる途中で画面を描き直すと、iPhoneの選択欄が閉じてしまう。印だけを付け替える */
function markBulk() {
  const b = S.bulk, sl = slotList();
  document.querySelectorAll('[data-a=bSlot]').forEach(x => x.setAttribute('aria-pressed', sl[x.dataset.i].s === b.s && sl[x.dataset.i].e === b.e));
  document.querySelectorAll('[data-a=bDay]').forEach(x => { const on = b.items.some(i => i.date === x.dataset.d && i.venueId === b.venueId && i.start === b.s); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
}
const addMonth = (ym, n) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); };
const bulkSort = l => l.sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1));
function drawBulk() {
  const b = S.bulk, d = S.admin, [y, m] = b.ym.split('-').map(Number), first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(y, m, 0)).getUTCDate(), sheet = $('.sheet'), top = sheet.scrollTop;
  let g = [...WD].map((w, i) => `<span class="${wcls(i)}">${w}</span>`).join('') + '<div class="day"></div>'.repeat(first);
  for (let i = 1; i <= days; i++) {
    const ds = `${b.ym}-${String(i).padStart(2, '0')}`, past = ds < today(), mine = b.items.filter(x => x.date === ds), on = mine.some(x => x.venueId === b.venueId && x.start === b.s), had = d.practices.some(p => p.date === ds && p.phase !== 'cancelled');
    g += past ? `<div class="day past"><em>${i}</em></div>` : `<button type="button" class="day pickd ${on ? 'on' : ''}" data-a="bDay" data-d="${ds}" aria-pressed="${on}" aria-label="${md(ds)}"><em>${i}</em><small>${mine.length ? (mine.length > 1 ? mine.length + '件' : on ? '選択' : '他1件') : had ? '登録済' : ''}</small></button>`;
  }
  const vn = id => esc(place(d.venues.find(v => v.id === id) || {}));
  $('#bulk').innerHTML = `<h3 class="step">学校を選ぶ</h3><div class="chips">${d.venues.map(v => `<button type="button" class="chip" aria-pressed="${v.id === b.venueId}" data-a="bVenue" data-id="${v.id}">${esc(place(v))}</button>`).join('')}</div>
    <h3 class="step">時間を選ぶ</h3><div class="chips">${slotList().map((x, i) => `<button type="button" class="chip" aria-pressed="${x.s === b.s && x.e === b.e}" data-a="bSlot" data-i="${i}">${esc(x.n)}<small class="num">${x.s}〜${x.e}</small></button>`).join('')}</div>
    <div class="two"><label class="f"><span>開始</span><input id="b-s" type="time" data-b="s" value="${b.s}"></label><label class="f"><span>終了</span><input id="b-e" type="time" data-b="e" value="${b.e}"></label></div>
    <h3 class="step">参加費</h3><div class="feein"><input id="b-fee" type="number" inputmode="numeric" min="0" max="100000" data-b="fee" aria-label="参加費" value="${esc(b.fee)}"><span>円</span><label class="chk"><input id="b-event" type="checkbox" data-b="event" ${b.event ? 'checked' : ''}>大会にする</label></div>
    <h3 class="step">開催日を押す<small>何日でも選べます</small></h3><div class="mon"><button type="button" class="ib" data-a="bMonth" data-n="-1" aria-label="前の月">${icon('left')}</button><h2>${y}年 <span class="num">${m}</span>月</h2><button type="button" class="ib" data-a="bMonth" data-n="1" aria-label="次の月">${icon('right')}</button></div><div class="grid">${g}</div>
    <p class="sub" style="margin-top:10px">別の学校や時間の日は、上で選び直してから、続けて日にちを押してください。</p>
    ${b.items.length ? `<h3 class="step">作る練習 <span class="num">${b.items.length}</span>件</h3>${b.items.map((x, i) => `<div class="bi"><div class="bh"><span><b>${vn(x.venueId)}</b><br>${mdw(x.date)}</span><button type="button" class="ib" data-a="bDel" data-i="${i}" aria-label="${md(x.date)}を外す">${icon('x')}</button></div><div class="br"><input id="bi-s${i}" type="time" aria-label="開始" data-i="${i}" data-b="start" value="${x.start}"><span>〜</span><input id="bi-e${i}" type="time" aria-label="終了" data-i="${i}" data-b="end" value="${x.end}"></div><div class="br b2"><input id="bi-c${i}" type="number" inputmode="numeric" min="1" max="200" aria-label="定員" data-i="${i}" data-b="capacity" value="${x.capacity}"><span>人</span><input id="bi-f${i}" type="number" inputmode="numeric" min="0" max="100000" aria-label="参加費" data-i="${i}" data-b="fee" value="${esc(x.fee)}"><span>円</span><label class="chk"><input id="bi-v${i}" type="checkbox" data-i="${i}" data-b="event" ${x.event ? 'checked' : ''}>大会</label></div></div>`).join('')}
    <label class="f"><span>募集開始<small>全部に共通。空欄ならすぐ</small></span><input id="b-openAt" type="datetime-local" data-b="openAt" value="${b.openAt}"></label>
    <label class="f"><span>最低開催人数<small>前日${esc(d.settings.decideTime)}に足りなければ中止</small></span><input id="b-min" type="number" inputmode="numeric" min="1" max="200" data-b="min" value="${esc(b.min)}"></label>
    <label class="f"><span>連絡事項<small>任意。全部に共通</small></span><textarea id="b-note" data-b="note" maxlength="500" placeholder="持ち物、集合場所など">${esc(b.note)}</textarea></label>
    <p class="err" role="alert"></p><div class="stack"><button type="button" class="btn xl" data-a="bSave">${b.items.length}件をまとめて作成</button></div>` : '<p class="note">日にちを押すと、ここに一覧が出ます。</p><p class="err" role="alert"></p>'}`;
  sheet.scrollTop = top;
}

function viewGate() {
  if (S.bye) return `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span></div><h1>退会の手続きが終わりました</h1><p>一緒に練習できて楽しかったです。ありがとうございました。</p></header><div class="body"><p class="note">LINEグループは、お手数ですがご自分で退出してください。</p></div></div>`;
  const s = S.me.status, T = {
    left: ['また参加しますか?', 'もう一度申請すると、管理者が確認します。'],
    new: ['参加申請', '管理者が確認したあと、練習に申し込めるようになります。'], pending: ['承認をお待ちください', `${esc(S.me.name)} さんの申請を受け付けました。管理者が確認しています。`],
    suspended: ['現在、利用が停止されています', '再開については管理者に連絡してください。'], rejected: ['参加申請は承認されませんでした', '心当たりがない場合は管理者に連絡してください。'] }[s];
  return `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>${esc(S.me.circle)} 練習募集</span></div><h1>${T[0]}</h1><p>${T[1]}</p></header><div class="body">${s === 'new' || s === 'left' ? `<form data-f="apply"><p class="sub">LINE「${esc(S.me.lineName)}」でログインしています</p>
    <label class="f"><span>お名前<small>名前とLINEのアイコンが、参加者の一覧に出ます。ニックネームでも可</small></span><input id="ap-name" name="name" value="${esc(S.me.name)}" required maxlength="30" autocomplete="name"></label><label class="f"><span>メールアドレス<small>任意。キャンセル待ちの順番が来たときなどに届きます</small></span><input id="ap-mail" name="email" type="email" inputmode="email" autocomplete="email" maxlength="100"></label><label class="f"><span>ひとこと<small>任意</small></span><textarea id="ap-msg" name="message" maxlength="200" placeholder="紹介者のお名前、経験年数など"></textarea></label><p class="err" role="alert"></p><div class="stack"><button class="btn">参加を申請する</button></div></form>`
    : `${S.me.reason ? `<p class="note bad">理由: ${esc(S.me.reason)}</p>` : ''}<div class="stack"><button class="btn line" data-a="recheck">最新の状態を確認する</button></div>`}</div></div>`;
}

/** ホーム画面に置くときの案内。ブラウザで開いたときに出す */
function viewHome() {
  const ua = navigator.userAgent, and = /Android/.test(ua), crm = /CriOS/.test(ua), sh = `<svg class="i shr" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5.500v10h13v-10H17"/></svg>`;
  closeSheet();
  app.innerHTML = `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>CCB 練習募集</span></div><h1>ホーム画面に置く</h1></header><div class="body"><ol class="hm">${(and
    ? ['右上の<b>「︙」</b>を押します。', '<b>「ホーム画面に追加」</b>を押します。', '<b>「追加」</b>を押します。']
    : [`<b>共有ボタン</b> ${sh} を押します。${crm ? '画面の上のほうにあります。' : '見つからないときは、画面の下の「…」の中にあります。'}`, '下になぞって、<b>「ホーム画面に追加」</b>を押します。', '<b>「追加」</b>を押します。']).map(x => `<li>${x}</li>`).join('')}</ol><p class="note">終わったら、ホーム画面の「CCB」のアイコンから開いてください。</p><div class="stack"><button class="btn line" data-a="homeDone">このままアプリを使う</button></div></div></div>`;
}
/** LINEの外で開いて、まだログインしていないとき */
const viewWeb = () => `<div class="gate"><header class="hero">${COURT}<div class="brand"><span>CCB 練習募集</span></div><h1>ログイン</h1><p>一度ログインすると、30日間はすぐに開きます。</p></header><div class="body"><p class="err" role="alert"></p><div class="stack"><button class="btn" data-a="webLogin">LINEでログイン</button><a class="btn line" href="${appUrl().trim()}">LINEアプリの中で開く</a></div><p class="sub" style="margin-top:16px">うまくログインできないときは、「LINEアプリの中で開く」を押してください。</p></div></div>`;

function render() {
  if (S.me.status !== 'active') { app.innerHTML = viewGate(); return; }
  const tabs = [['list', '練習', 'list'], ['me', 'マイページ', 'me'], ['help', '使い方', 'help']].concat(S.me.admin ? [['admin', '管理', 'tool']] : S.me.staff ? [['staff', '運営', 'staff']] : []);
  const x = S.inbox, pend = x ? x.offers.length + x.guests + x.members : 0;
  app.innerHTML = `<main>${{ list: viewList, help: viewHelp, me: viewMe, admin: viewAdmin, staff: viewStaff }[S.tab]()}</main><nav class="tab" aria-label="メニュー"><div>${tabs.map(([k, l, i]) => `<button data-a="tab" data-k="${k}" ${S.tab === k ? 'aria-current="page"' : ''}>${icon(i)}${l}${k === 'admin' && pend ? `<span class="dot num">${pend}</span>` : ''}</button>`).join('')}</div></nav>`;
}

/* ---------- 下から出る画面 ---------- */
let lastFocus;
/** opt.h=見出しのHTML、opt.foot=画面の下に固定するボタン */
function openSheet(title, body, opt = {}) {
  $('#toast').classList.remove('on');
  if (!layer.innerHTML) lastFocus = document.activeElement;
  layer.innerHTML = `<div class="back" data-a="backdrop"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><header><h2>${opt.h || esc(title)}</h2><button class="ib" data-a="close" aria-label="閉じる">${icon('x')}</button></header>${body}${opt.foot ? `<div class="foot">${opt.foot}</div>` : ''}</div></div>`;
  document.body.style.overflow = 'hidden'; $('.sheet').focus();
}
function closeSheet() { const re = $('#rcp') && S.tab === 'list'; layer.innerHTML = ''; if (re) render(); /* 受付の結果を一覧に出す */ S.pid = null; document.body.style.overflow = ''; if (lastFocus && lastFocus.isConnected) lastFocus.focus(); }
/** 重要な操作の前の確認。opt.reason=true で理由の入力欄を出す */
function ask(title, body, label, cls, run, opt = {}) {
  S.run = run;
  openSheet(title, `${body}${opt.reason ? `<label class="f"><span>${opt.reason}<small>任意</small></span><input id="ask-reason" name="reason" maxlength="200"></label>` : ''}<p class="err" role="alert"></p><div class="stack"><button class="btn ${cls}" data-a="run">${label}</button><button class="btn line" data-a="${opt.back ? 'aDetail' : 'close'}" data-id="${opt.back || ''}">戻る</button></div>`);
}
const memo = p => `${p.phase === 'before' ? `<h3 class="h">募集開始</h3><p>${dt(p.openAt)}</p>` : ''}${p.note ? `<h3 class="h">連絡事項</h3><p class="memo">${esc(p.note)}</p>` : ''}`;
const brief = p => `<div class="note bf"><b class="pl">${esc(place(p))}</b>${when(p)}</div>`;
/** 上から「どこ・いつ・いくら」→ 状況 → 人 → 連絡事項 → 地図。申し込みのボタンは下に固定 */
function sheetDetail(p) {
  S.pid = p.id;
  const off = p.phase === 'cancelled';
  openSheet(place(p), `<div class="summ ${off ? 'off' : ''}">${evb(p)}${when(p)}${titled(p) ? `<span class="v">${esc(titled(p))}</span>` : ''}<div class="tags">${phaseTag(p)}${heldTag(p)}${waitTag(p)}${myTag(p)}${parkTag(p)}</div>${off ? `<p style="margin-top:8px">この練習は中止になりました。${p.reason ? `<br>理由: ${esc(p.reason)}` : ''}</p>` : shortOf(p)}</div>${desk(p) ? '<section id="rcp"></section>' : ''}${offerBox(p)}
    ${off ? '' : `<h3 class="h">参加 <span class="num">${p.people.length}</span>${live(p) && p.capacity - p.count - p.offered > 0 ? `<small>あと${p.capacity - p.count - p.offered}人入れます</small>` : ''}</h3>${p.people.length ? names(p.people, 0, p.id) + (p.people.some(x => x.id) ? `<p class="sub lh">ほかの人が遅れるときは、その人のアイコンを押します。</p>` : '') + lateBox(p) : '<p class="sub">まだいません。最初の1人になりませんか?</p>'}
    ${p.myGuests.map(g => `<div class="man"><span><span class="sub">自分のゲスト</span><br><b>${esc(g.name)}</b></span><span class="ops">${tag(g.state === 'confirmed' ? 'confirmed' : 'waiting', GST[g.state])}${live(p) ? `<button class="ib" data-a="askGuestOff" data-g="${g.id}" data-n="${esc(g.name)}" data-id="${p.id}" aria-label="${esc(g.name)}さんを取り消す">${icon('x')}</button>` : ''}</span></div>`).join('')}
    ${p.phase === 'open' && !S.rule.limited && p.myGuests.length < S.guestMax ? `<button class="btn line s gb" data-a="guestForm" data-id="${p.id}">${icon('plus')}ゲストを申請する</button>` : ''}
    ${p.queue.length ? `<h3 class="h">キャンセル待ち <span class="num">${p.queue.length}</span></h3>${names(p.queue, 1)}` : ''}`}
    ${S.me.staff && p.left.length ? `<h3 class="h">キャンセルした人 <span class="num">${p.left.length}</span></h3><p class="sub">管理者と運営スタッフだけに見えます。</p>${p.left.map(x => `<div class="cl">${avatar(x, 1)}<div><b>${esc(x.name)}</b>${x.guest ? tag('', 'ゲスト') : ''}${x.sameDay ? tag('cancelled', '当日') : ''}<p>${x.reason ? esc(x.reason) : '<span class="sub">理由は答えていません</span>'}</p></div></div>`).join('')}` : ''}
    ${memo(p)}<h3 class="h" id="map">地図</h3>${p.address && p.address !== p.school ? `<p class="sub">${esc(p.address)}</p>` : ''}${mapBox(p)}${live(p) ? `<div class="stack">${share('この練習をLINEで送る', `${head(p)}\n${p.room ? `あと${p.capacity - p.count - p.offered}人参加できます` : 'キャンセル待ちを受け付けています'}`)}</div>` : ''}${S.me.admin ? admBox(p) : ''}`,
  { h: `<button class="ttl" data-a="toMap" aria-label="${esc(place(p))} 地図を見る">${esc(place(p))}${icon('pin')}</button>`, foot: actionBtn(p) });
  if (desk(p)) loadDesk();
}
/** みんなと同じ画面の下に、管理者だけに出す */
function admBox(p) {
  const off = p.phase === 'cancelled', began = ['ongoing', 'finished'].includes(p.phase);
  return `<section class="admz"><h3>管理者の操作</h3>${p.autoOff ? `<div class="offer"><b>人数不足で自動中止になりました</b><p>参加予定だった人へ知らせてください。開催に変えることもできます。</p><div class="stack">${share('LINEで中止を知らせる', `${head(p)}\nこの練習は中止になりました。\n理由: ${p.reason}`, '')}<button class="btn line" data-a="askHold">中止を取り消して開催する</button></div></div>`
    : live(p) && p.decision !== 'held' && p.count < p.min ? `<div class="offer"><b>あと${p.min - p.count}人で開催</b><p>${p.decision === 'short' ? 'キャンセル待ちの人の返事を待っています。足りなければ' : `${hm(p.decideAt)} までに集まらなければ、`}自動で中止になります。</p><button class="btn line" data-a="askHold">人数に関わらず開催する</button></div>` : ''}
    <p class="err" role="alert"></p><div class="stack">${live(p) && p.decision === 'held' ? share('LINEで開催を知らせる', `${head(p)}\n開催が決まりました。参加${p.count}人`) : ''}${off ? '' : `<button class="btn line" data-a="editPractice" data-id="${p.id}">練習内容を編集</button>`}<button class="btn line" data-a="partsOpen">${off ? '参加していた人を見る' : began ? '参加者を直す・来なかった人' : '参加者を直す'}</button><div id="parts" hidden></div><div class="two">${off || p.phase === 'finished' ? '' : '<button class="btn lbad" data-a="askOff">中止にする</button>'}<button class="btn lbad" data-a="askDel">削除する</button></div></div></section>`;
}
const needAdmin = async () => { if (!S.admin) S.admin = await call('admin.load'); };
async function openParts() {
  const id = S.pid, [, d] = await Promise.all([needAdmin(), call('admin.participants', { id })]);
  S.parts = d;
  if (S.pid === id && $('#parts')) { $('#parts').hidden = false; drawParts(find(id)); }
}
/** 操作のあと、同じ練習を開き直す */
async function sheetAdmin(id, parts) {
  let p = find(id);
  if (!p) p = S.extra[id] = await call('practice', { id });
  sheetDetail(p);
  if (parts) { await openParts(); $('.admz').scrollIntoView({ block: 'start' }); }
}
function drawParts(p) {
  const d = S.parts, box = $('#parts'); if (!box) return;
  const on = p.phase !== 'cancelled', began = ['ongoing', 'finished'].includes(p.phase), used = new Set([...d.confirmed, ...d.waiting].map(x => x.memberId));
  const cand = S.admin.members.filter(m => m.status === 'active' && (!used.has(m.id) || d.waiting.some(w => w.memberId === m.id)));
  const rm = m => (on ? `<button class="ib" data-a="askRemove" data-e="${m.entryId || ''}" data-w="${m.waitId || ''}" data-n="${esc(m.name)}" aria-label="${esc(m.name)}さんを取り消す">${icon('x')}</button>` : '');
  box.innerHTML = `${began && on && d.confirmed.length ? '<p class="note">来なかった人がいたら印を付けてください。当日キャンセルと同じく数えます。</p>' : ''}<h3 style="margin-top:20px">参加者 <span class="num">${d.confirmed.length}</span>人</h3>${d.confirmed.map(m => `<div class="man"><span><b>${esc(m.name)}</b>${m.arrived || m.paid ? `<br><span class="sub">${[m.arrived && '来た', { cash: '現金', ticket: 'チケット' }[m.paid]].filter(Boolean).join('、')}</span>` : ''}</span><span class="ops">${m.guest ? tag('', 'ゲスト') : ''}${on && began ? `<button class="btn ${m.noshow ? 'bad' : 'line'} s" data-a="noshow" aria-pressed="${m.noshow}" data-e="${m.entryId}" data-on="${m.noshow ? '' : 1}">${m.noshow ? icon('check') : ''}来なかった</button>` : rm(m)}</span></div>`).join('') || '<p class="sub">まだ参加者はいません。</p>'}
    ${d.waiting.length ? `<h3 style="margin-top:24px">キャンセル待ち <span class="num">${d.waiting.length}</span>人</h3>${d.waiting.map((m, i) => `<div class="man"><span><b><span class="num">${i + 1}.</span> ${esc(m.name)}</b>${m.guest ? ' <span class="sub">ゲスト</span>' : ''}${m.until ? `<br><span class="sub">返事待ち ${hm(m.until)}まで</span>` : ''}</span><span class="ops">${on && !m.until && i && !d.waiting[i - 1].until ? `<button class="ib" data-a="move" data-w="${m.waitId}" data-dir="up" aria-label="${esc(m.name)}さんを1つ上へ">${icon('up')}</button>` : ''}${on && !m.until && i < d.waiting.length - 1 ? `<button class="ib" data-a="move" data-w="${m.waitId}" data-dir="down" aria-label="${esc(m.name)}さんを1つ下へ">${icon('down')}</button>` : ''}${rm(m)}</span></div>`).join('')}` : ''}
    ${d.cancelled.length ? `<h3 style="margin-top:24px">不参加 <span class="num">${d.cancelled.length}</span>件</h3>${d.cancelled.map(c => `<div class="man"><span><b>${esc(c.name)}</b><br><span class="sub">${dt(c.at)}${c.reason ? ' ' + esc(c.reason) : ''}</span></span>${c.type === 'same_day' ? tag('cancelled', '当日キャンセル') : `<span class="sub">${CTYPE[c.type]}</span>`}</div>`).join('')}` : ''}
    ${on && cand.length ? `<label class="f"><span>参加者を追加<small>電話などで連絡を受けたとき</small></span><select id="add-m"><option value="">メンバーを選ぶ</option>${cand.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label><div class="stack"><button class="btn line" data-a="addMember">参加確定にする</button></div>` : ''}`;
}
const fld = (label, name, type, val, x = '', small = '') => `<label class="f"><span>${label}${small ? `<small>${small}</small>` : ''}</span><input id="f-${name}" name="${name}" type="${type}" value="${esc(val)}" ${x}></label>`;
function sheetPractice(id) {
  const d = S.admin, p = d.practices.find(x => x.id === id), known = d.venues.some(v => v.id === p.venueId), local = s => (s || '').replace(' ', 'T');
  openSheet('練習を編集', `<form data-f="practice" data-id="${id}">${fld('開催日', 'date', 'date', p.date, 'required')}<div class="chips" style="margin-top:14px">${slotList().map((x, i) => `<button type="button" class="chip" data-a="eSlot" data-i="${i}">${esc(x.n)}<small class="num">${x.s}〜${x.e}</small></button>`).join('')}</div><div class="two">${fld('開始', 'start', 'time', p.start, 'required')}${fld('終了', 'end', 'time', p.end, 'required')}</div>
    <label class="f"><span>学校</span><select id="f-venueId" name="venueId" required>${known ? '' : `<option value="${esc(p.venueId)}">${esc(place(p))}</option>`}${d.venues.map(v => `<option value="${v.id}" ${v.id === p.venueId ? 'selected' : ''}>${esc(place(v))}</option>`).join('')}</select></label>
    <div class="two">${fld('定員', 'capacity', 'number', p.capacity, 'required min="1" max="200" inputmode="numeric"')}${fld('最低人数', 'min', 'number', p.min, 'required min="1" max="200" inputmode="numeric"')}</div>${fld('参加費(円)', 'fee', 'number', p.fee, 'required min="0" max="100000" inputmode="numeric"')}<label class="chk"><input id="f-event" type="checkbox" name="event" ${p.event ? 'checked' : ''}>大会にする</label>${fld('募集開始', 'openAt', 'datetime-local', local(p.openAt), '', '空欄ならすぐ')}${fld('開催を決める日時', 'decideAt', 'datetime-local', local(p.decideAt), '', '足りなければ中止')}
    <label class="f"><span>連絡事項<small>任意</small></span><textarea id="f-note" name="note" maxlength="500" placeholder="持ち物、集合場所など">${esc(p.note)}</textarea></label><p class="err" role="alert"></p><div class="stack"><button class="btn">変更を保存</button></div></form>`);
}
function sheetDel() {
  const l = S.admin.practices, row = p => `<label class="dl"><input type="checkbox" data-c="del" value="${p.id}" id="dl-${p.id}" ${S.del.has(p.id) ? 'checked' : ''}>${dateBox(p.date)}<span><b class="pl">${esc(place(p))}</b>${chip(p.start + '〜' + p.end)}<span class="sub" style="display:block">${p.phase === 'cancelled' ? '中止' : `参加${p.count}人${p.waiting ? `　待ち${p.waiting}人` : ''}`}</span></span></label>`;
  const up = l.filter(p => p.phase !== 'finished' && p.date >= today()), past = l.filter(p => !up.includes(p)).reverse();
  openSheet('練習をまとめて削除', `<p class="sub">消す練習に印を付けてください。参加やキャンセルの履歴は残ります。</p>${up.length ? `<div class="stack"><button class="btn line s" data-a="delAll" style="width:100%">全部選ぶ・外す</button></div>${up.map(row).join('')}` : empty('cal', 'これからの練習はありません。')}${past.length ? `<details class="rec"><summary>終わった練習(${past.length}件)</summary>${past.map(row).join('')}</details>` : ''}`, { foot: '<button class="btn bad" data-a="askDelMany" id="delgo"></button>' });
  delCount();
}
const delCount = () => { const b = $('#delgo'); if (b) { b.disabled = !S.del.size; b.textContent = S.del.size ? `${S.del.size}件を削除する` : '練習を選んでください'; } };
/** 1件でもまとめてでも、消す前に同じ確認を出す */
function askDelete(ids, back) {
  const l = ids.map(id => (S.admin && S.admin.practices.find(p => p.id === id)) || find(id)), hit = l.filter(p => !['cancelled', 'finished'].includes(p.phase) && p.count + p.waiting);
  ask(l.length === 1 ? 'この練習を削除しますか?' : `${l.length}件の練習を削除しますか?`, `${l.length === 1 ? brief(l[0]) : `<p class="note memo">${l.slice().sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1)).map(p => `${mdw(p.date)} ${p.start} ${esc(place(p))}`).join('\n')}</p>`}${hit.length ? `<p class="note bad strong"><b>${l.length === 1 ? '申し込んでいる人がいます' : `${hit.length}件に、申し込んでいる人がいます`}</b><br>メールを登録している人には、中止のお知らせを送ります。</p>` : ''}<p class="note">一覧とカレンダーから消え、元に戻せません。参加とキャンセルの履歴は残ります。</p>`, '削除する', 'bad', async () => {
    const why = val('ask-reason'); await call('admin.bulkDelete', { ids, reason: why }); S.del = new Set(); ids.forEach(id => delete S.extra[id]); await refreshAdmin();
    if (hit.length) openSheet('削除しました', `<p>メールを登録していない人にも伝わるように、LINEグループでも知らせてください。</p><div class="stack">${share('LINEで中止を知らせる', `【${S.me.circle}】次の練習は中止になりました。\n${hit.map(p => `${mdw(p.date)} ${p.start} ${place(p)}`).join('\n')}${why ? `\n理由: ${why}` : ''}`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
    else { closeSheet(); toast(`${l.length}件を削除しました`); }
  }, { ...(hit.length ? { reason: '中止の理由' } : {}), back });
}
function sheetVenue(id) {
  const v = id ? S.admin.venues.find(x => x.id === id) : {};
  openSheet(id ? '会場を編集' : '会場を追加', `<form data-f="venue" data-id="${id || ''}">${fld('学校名', 'school', 'text', v.school, 'required maxlength="60"')}${fld('定員', 'capacity', 'number', v.capacity || S.admin.settings.defaultCapacity, 'required min="1" max="200" inputmode="numeric"', '練習を作るとき、この人数が入ります')}${fld('住所', 'address', 'text', v.address === v.school ? '' : v.address, 'maxlength="200"', '空欄なら学校名で地図を出します')}${fld('カレンダーに出す短い名前', 'short', 'text', v.short, `maxlength="6" placeholder="${esc(v.auto || '例: 発寒小')}"`, '空欄なら自動で短くします')}<label class="chk"><input id="f-noParking" type="checkbox" name="noParking" ${v.noParking ? 'checked' : ''}>駐車場なし</label><p class="err" role="alert"></p><div class="stack"><button class="btn">${id ? '変更を保存' : '会場を登録'}</button>${id ? `<button type="button" class="btn lbad" data-a="askArchive" data-id="${id}">一覧から外す</button>` : ''}</div></form>`);
}
function sheetMember(id) {
  const m = S.admin.members.find(x => x.id === id), b = (op, l, c) => `<button class="btn ${c}" data-a="askMember" data-id="${id}" data-op="${op}">${l}</button>`;
  openSheet(m.name, `<div class="me" style="padding:0 0 16px">${avatar(m)}<div><div class="tags">${tag(m.status === 'active' ? 'confirmed' : m.status === 'suspended' ? 'cancelled' : m.status === 'left' ? 'off' : 'waiting', MSTAT[m.status])}${m.admin ? tag('', '管理者') : m.staff ? tag('', '運営スタッフ') : ''}</div><span class="sub">LINE: ${esc(m.lineName)}${m.email ? `<br>${esc(m.email)}` : ''}<br>${dt(m.appliedAt)} 申請</span></div></div>
    ${m.message ? `<p class="note">${esc(m.message)}</p>` : ''}${m.reason ? `<p class="note bad">理由: ${esc(m.reason)}</p>` : ''}
    ${m.returning ? '<p class="note">以前に利用していた人です。前の記録を引き継いでいます。</p>' : ''}${m.rule.limited ? `<p class="note warn"><b>当日参加のみ</b>(${m.rule.manual ? '管理者が設定' : `当日キャンセル${m.rule.recent}回`})<br>${md(m.rule.until)}に自動で戻ります。</p>` : ''}
    ${m.status === 'pending' && !m.returning ? '' : `<div id="mrec">${loading}</div>`}
    <div class="stack">${{ pending: b('approve', '承認する', '') + b('reject', '承認しない', 'lbad'), rejected: b('approve', '承認する', ''), suspended: b('restore', '利用停止を解除', ''),
      active: `<button class="btn line" data-a="askLimit" data-id="${id}">${m.rule.limited ? '当日参加のみを解除' : '当日参加のみにする'}</button>${m.admin ? '' : `<button class="btn line" data-a="askStaff" data-id="${id}">${m.staff ? '運営スタッフから外す' : '運営スタッフにする'}</button>`}<button class="btn line" data-a="askAdmin" data-id="${id}">${m.admin ? '管理者から外す' : '管理者にする'}</button>${m.admin ? '' : b('suspend', '利用を停止', 'lbad') + `<button class="btn lbad" data-a="askLeave" data-id="${id}">退会にする</button>`}`, left: '' }[m.status]}</div>`);
  if (m.status !== 'pending' || m.returning) call('admin.detail', { memberId: id }).then(drawRec, e => { if ($('#mrec')) $('#mrec').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; });
}
/** 直近の回数を上に、その下に月ごとの一覧 */
function drawRec(d) {
  const box = $('#mrec'); if (!box) return;
  const period = d.days % 30 ? `${d.days}日` : `${d.days / 30}か月`, months = [...new Set(d.list.map(x => x.date.slice(0, 7)))];
  box.innerHTML = `<h3 class="h">参加の記録</h3><p class="sub">最近${period}</p><dl class="cnt"><div><dt>参加</dt><dd class="num">${d.joined}</dd></div><div class="${d.sameDay ? 'hot' : ''}"><dt>当日<br>キャンセル</dt><dd class="num">${d.sameDay}</dd></div><div class="${d.noshow ? 'hot' : ''}"><dt>来なかった</dt><dd class="num">${d.noshow}</dd></div></dl>
    ${months.map(k => `<h4>${+k.slice(0, 4)}年${+k.slice(5)}月</h4>${d.list.filter(x => x.date.startsWith(k)).map(x => `<div class="man"><span><b>${mdw(x.date)}</b> <span class="sub">${esc(x.title)}</span>${x.reason ? `<br><span class="sub">${esc(x.reason)}</span>` : ''}</span><span class="ops">${x.type === 'same_day' && !x.excused ? tag('cancelled', '当日キャンセル') : x.type === 'noshow' ? tag('cancelled', '来なかった') : x.type === 'joined' ? tag('held', '参加') : `<span class="sub">${CTYPE[x.type]}</span>`}</span>${x.type === 'same_day' ? `<button class="lt sm" data-a="excuse" data-c="${x.cancelId}" data-on="${x.excused ? '' : 1}">${x.excused ? '数えていません。数えるように戻す' : '急病などのため、回数に数えない'}</button>` : ''}</div>`).join('')}`).join('') || '<p class="sub">まだ記録はありません。</p>'}`;
}

/* ---------- 読み込み ---------- */
async function load(tab, force) {
  if (tab === 'staff') { S.st.ym = S.st.ym || today().slice(0, 7); return loadStaff(); }
  const has = { list: S.practices, help: S.practices, me: S.page, admin: S.admin }[tab];
  if (has && !force) { // 前の内容を見せたまま、裏で新しくする
    if (tab === 'admin' || S.old[tab]) load(tab, true);
    return;
  }
  try {
    if (tab === 'me') S.page = await call('mypage');
    else if (tab === 'admin') { S.admin = await call('admin.load'); prefetch(); }
    else { const d = await call('practices', { from: S.from }); if (!d.me) d.me = await call('me'); // Google側だけ古いときも、名前と権限を正しく出す
      S.practices = d.practices; S.from = d.from; takeInfo(d); S.keep = { ...d, inbox: null, me: null }; keep(); }
    if (tab === 'list' && S.practices.some(desk)) { const n = markNo; call('staff.today').then(x => { if (n !== markNo) return; S.st.today = x; if (S.tab === 'list' && !$('.sheet')) render(); }, () => {}); } // 受付をすぐ出せるように
    S.old[tab] = false; if (tab === 'list' || tab === 'help') S.sync = '';
    if (!S.ym) { // 今月の練習がもうなければ、次に練習がある月を開く
      const nx = (S.practices || []).find(p => p.date >= today() && p.phase !== 'finished');
      S.ym = nx ? nx.date.slice(0, 7) : today().slice(0, 7);
    }
  } catch (e) {
    if (e.code === 'WEB') { closeSheet(); app.innerHTML = viewWeb(); return; }
    if (e.code === 'FORBIDDEN') { // 利用停止や退会のあと。前回の内容を消し、今の状態の画面に替える
      forget(); S.sync = ''; S.practices = null; closeSheet();
      try { S.me = await call('me'); S.tab = 'list'; render(); return S.me.status === 'active' && tab !== 'list' ? load('list', true) : undefined; } catch (x) { e = x; }
    }
    if (has && S.practices) { if (S.sync) { S.sync = '前回の内容'; render(); } return toast(e.message); }
    app.innerHTML = `<div class="gate"><div class="body"><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn" data-a="retry">もう一度読み込む</button></div></div></div>`; return;
  }
  if (tab === 'admin') S.inbox = S.admin.inbox;
  if (S.tab === tab || (tab !== 'me' && tab !== 'admin')) { render(); if (S.tab === 'staff') drawStaff(); }
  if (tab === 'list' && LINK.p) { // お知らせから開いたときは、その練習を出す
    const id = S.want = LINK.p, p = find(id); LINK.p = '';
    if (!p || !live(p) || !p.offers.length) A.detail({ dataset: { id } });
  }
  popup();
}
/** 管理画面を開いたら、次に見そうなキャンセル一覧を先に読んでおく */
function prefetch() { const ym = today().slice(0, 7); if (!S.st.months[ym]) call('staff.cancels', { ym }).then(d => { S.st.months[ym] = d; }, () => {}); }
/* 前回の画面をスマホに残し、次に開いたときすぐ出す */
const KEEP = 'ccb.view';
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify({ v: VERSION, uid: S.uid, me: S.me, now: S.now, d: S.keep })); } catch (e) { /* 残せなくても動作に影響なし */ } };
const forget = () => { try { localStorage.removeItem(KEEP); } catch (e) { /* 何もしない */ } };
const recall = uid => { try { const c = JSON.parse(localStorage.getItem(KEEP)); return c && c.v === VERSION && c.uid === uid && c.me.status === 'active' && c.d ? c : null; } catch (e) { return null; } };
const jst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const takeInfo = d => Object.assign(S, { me: { ...S.me, ...d.me, staff: d.staff }, ver: d.version, rule: d.rule, friendUrl: d.friendUrl, guestMax: d.guestMax, rejoinMinutes: d.rejoinMinutes, sameDayDays: d.sameDayDays, sameDayLimit: d.sameDayLimit, inbox: d.inbox, offerHours: d.offerHours, offerHoursSameDay: d.offerHoursSameDay, decideTime: d.decideTime });
function put(p) {
  S.old = { ...S.old, admin: true, me: true }; S.practices = (S.practices || []).map(x => (x.id === p.id ? p : x)); if (S.extra[p.id]) S.extra[p.id] = p; if (S.keep) { S.keep.practices = S.practices; keep(); } render(); if (S.tab === 'admin' || S.tab === 'me') load(S.tab); }
/** 管理操作の後は、管理画面とメンバー向けの両方を最新にする */
async function refreshAdmin() { const [a, d] = await Promise.all([call('admin.load'), call('practices', { from: S.from })]); S.admin = a; S.old.me = true; S.practices = d.practices; takeInfo(d); S.keep = { ...d, inbox: null, me: null }; keep(); render(); }

async function busy(btn, fn) {
  if (btn.disabled) return;
  const turn = ['reload', 'stReload'].includes(btn.dataset.a) && !btn.classList.contains('btn'), html = btn.innerHTML, box = btn.closest('.sheet,.body,.full') || document, err = box.querySelector('.err');
  if (err) err.textContent = '';
  btn.disabled = true; btn.classList.add('busy'); if (btn.classList.contains('btn')) btn.innerHTML = '<span class="spin2"></span>送信中'; else if (turn) btn.classList.add('turn'); else btn.insertAdjacentHTML('afterbegin', '<span class="spin2"></span>');
  try { await fn(); }
  catch (e) { if (err && err.isConnected) { err.textContent = e.message; err.scrollIntoView({ block: 'nearest' }); } else toast(e.message); }
  if (btn.isConnected) { btn.disabled = false; btn.classList.remove('busy', 'turn'); btn.innerHTML = html; }
}

/* ---------- 操作 ---------- */
const A = {
  tab(b) { S.tab = b.dataset.k; render(); scrollTo(0, 0); load(S.tab); },
  reload(b) { busy(b, async () => { await load(S.tab, true); toast('最新の情報に更新しました'); }); },
  retry() { S.me ? (app.innerHTML = loading, load(S.tab, true)) : start(); },
  recheck(b) { busy(b, async () => { S.me = await call('me'); render(); if (S.me.status === 'active') load('list'); else toast('状態は変わっていません'); }); },
  close: closeSheet,
  async detail(b) {
    const id = b.dataset.id; let p = find(id);
    if (!p) { // 古い練習は、押したときに読み込む
      openSheet('練習', loading);
      try { p = S.extra[id] = await call('practice', { id }); } catch (e) { closeSheet(); return toast(e.code === 'NOT_FOUND' ? 'この練習は削除されています' : e.message); }
    }
    sheetDetail(p);
  },
  toMap() { $('#map').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  vMove(b) { busy(b, async () => { S.admin.venues = await call('admin.moveVenue', { id: b.dataset.id, dir: b.dataset.dir }); render(); }); },
  day(b) {
    const l = S.practices.filter(p => p.date === b.dataset.d); if (l.length === 1 && desk(l[0])) return sheetDetail(l[0]); // 今日の練習は、すぐ受付を開く
    const row = document.getElementById('pr-' + l[0].id);
    if (row) { row.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); l.forEach(p => { const e = document.getElementById('pr-' + p.id); if (e) { e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); } }); return; }
    l.length === 1 ? sheetDetail(l[0]) : openSheet(mdw(b.dataset.d), l.map(planHtml).join(''));
  },
  async month(b) {
    const [y, m] = S.ym.split('-').map(Number); S.ym = new Date(Date.UTC(y, m - 1 + +b.dataset.n, 1)).toISOString().slice(0, 7); render(); if (b.dataset.top) $('#cal').scrollIntoView();
    if (S.ym + '-01' < S.from) { S.from = S.ym + '-01'; await load('list', true); }
  },
  askJoin(b) {
    const p = find(b.dataset.id), full = !p.room;
    ask(full ? 'キャンセル待ちに登録しますか?' : 'この練習に参加しますか?', brief(p) + (full ? `<p class="note warn">${p.waiting ? `現在${p.waiting}人が待っています。` : ''}空きが出ると順番に案内します。<br>${waitText()}</p>` : ''), full ? 'キャンセル待ちに登録' : '参加する', full ? 'wait' : '', async () => {
      const r = await call('join', { id: p.id }); put(r); closeSheet(); toast(r.my === 'confirmed' ? '参加が確定しました' : `キャンセル待ち ${r.myOrder}番目で登録しました`);
    });
  },
  askCancel(b) {
    const p = find(b.dataset.id), w = p.my === 'waiting', sd = !w && p.date === today(), per = S.sameDayDays % 30 ? `${S.sameDayDays}日` : `${S.sameDayDays / 30}か月`;
    ask(w ? 'キャンセル待ちをやめますか?' : '参加をキャンセルしますか?', brief(p) + (sd ? `<p class="note bad strong"><b>当日キャンセルになります</b><br>${S.sameDayLimit > 0 ? `${per}で${S.sameDayLimit}回になると、しばらく当日参加のみになります。<br>` : ''}急病など、ご事情があるときは管理者に伝えてください。</p>` : '') + (p.waiting && !w ? '<p class="note warn"><b>キャンセル待ちの人がいます</b><br>キャンセルすると、次の人に自動で案内します。グループへの連絡はいりません。</p>' : '') + (S.rejoinMinutes ? `<p class="note">一度やめると、${S.rejoinMinutes}分間はこの練習に申し込めません。</p>` : '') + (w ? '' : `<fieldset class="pick why"><legend>理由<small>管理者と運営スタッフだけに見えます</small></legend>${['体調不良', '仕事', '家の用事', 'その他', '答えない'].map((t, i) => `<label><input type="radio" name="why" id="why-${i}" value="${t}" data-c="why"><span>${t}</span></label>`).join('')}</fieldset><label class="f" id="why-more" hidden><span>その他の理由<small>任意</small></span><input id="ask-reason" name="reason" maxlength="100"></label>`), w ? 'キャンセル待ちをやめる' : '参加をキャンセルする', 'bad', async () => {
      const c = ($('[name=why]:checked') || {}).value || '', more = val('ask-reason').trim(), r = await call('cancel', { id: p.id, reason: c === '答えない' ? '' : c === 'その他' && more ? `その他: ${more}` : c }); put(r); const nx = r.queue.find(x => x.offered);
      closeSheet(); toast(w ? 'キャンセル待ちを取り消しました' : nx ? 'キャンセルしました。次の人に案内しました' : 'キャンセルしました');
    });
  },
  run(b) { busy(b, S.run); },
  aTab(b) { S.aTab = b.dataset.k; render(); }, aPast() { S.aPast = !S.aPast; render(); scrollTo(0, 0); },
  aDetail(b) { sheetAdmin(b.dataset.id).catch(e => toast(e.message)); }, mDetail(b) { sheetMember(b.dataset.id); },
  editPractice(b) { busy(b, async () => { await needAdmin(); if (!S.admin.practices.some(p => p.id === b.dataset.id)) S.admin = await call('admin.load'); sheetPractice(b.dataset.id); }); },
  partsOpen(b) { busy(b, async () => { await openParts(); $('#parts').scrollIntoView({ block: 'start' }); }); },
  delOpen() { S.del = new Set(); sheetDel(); },
  delAll() { const up = S.admin.practices.filter(p => p.phase !== 'finished' && p.date >= today()), all = up.every(p => S.del.has(p.id)); up.forEach(p => { all ? S.del.delete(p.id) : S.del.add(p.id); }); document.querySelectorAll('[data-c=del]').forEach(x => { x.checked = S.del.has(x.value); }); delCount(); },
  askDelMany() { askDelete([...S.del]); }, editVenue(b) { sheetVenue(b.dataset.id); },
  addMember(b) { const m = val('add-m'); if (!m) return toast('メンバーを選んでください'); busy(b, () => partsOp('admin.confirm', { memberId: m }, '参加確定にしました')); },
  move(b) { busy(b, () => partsOp('admin.moveWait', { waitId: b.dataset.w, dir: b.dataset.dir }, '順番を変更しました')); },
  askRemove(b) {
    const id = S.pid, { e, w } = b.dataset;
    ask(`${b.dataset.n}さんを取り消しますか?`, '<p class="note">「管理者による修正」として記録し、本人のキャンセル回数には数えません。開始前の練習では、待っている人に席を案内します。</p>', '取り消す', 'bad', async () => {
      await call('admin.remove', { id, entryId: e, waitId: w, reason: val('ask-reason') }); await refreshAdmin(); await sheetAdmin(id, true); toast('取り消しました');
    }, { reason: '理由', back: id });
  },
  askOff() {
    const id = S.pid, p = find(id);
    ask('この練習を中止にしますか?', brief(p) + `<p class="note bad">参加者${p.count}人、キャンセル待ち${p.waiting}人がいます。中止は元に戻せません。</p>`, '中止にする', 'bad', async () => {
      const why = val('ask-reason'); await call('admin.callOff', { id, reason: why }); await refreshAdmin();
      openSheet('中止にしました', `<p>メールを登録している参加予定の人には、お知らせを送りました。ほかの人にも伝わるように、LINEグループでも知らせてください。</p><div class="stack">${share('LINEで中止を知らせる', `${head(p)}\nこの練習は中止になりました。${why ? '\n理由: ' + why : ''}`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
    }, { reason: '中止の理由(メンバーに表示)', back: id });
  },
  askDel() { askDelete([S.pid], S.pid); },
  answer(b) { busy(b, async () => { const r = await call('answer', { waitId: b.dataset.w, yes: true }); put(r); closeSheet(); toast('参加が確定しました'); popup(); }); },
  decline(b) { busy(b, async () => { const r = await call('answer', { waitId: b.dataset.w, yes: false }); put(r); closeSheet(); toast('次の人に案内します'); popup(); }); },
  later(b) { const adm = !!b.closest('.adm'); b.dataset.w.split(',').forEach(x => S.later.add(x)); closeSheet(); popup(); if (!layer.innerHTML) toast(adm ? '上の赤い帯から、いつでも見られます' : '「練習」の上に残しておきます'); },
  async alerts() {
    openSheet('お知らせ', `<div id="ah">${S.ah ? alertsHtml() : loading}</div>`);
    try { const r = await call('admin.alerts'); S.ah = Array.isArray(r) ? { alerts: r, sent: [] } : r; /* Google側が古いときも開けるように */ } catch (e) { if ($('#ah')) $('#ah').innerHTML = `<p class="note bad">${esc(e.message)}</p>`; return; }
    if (!$('#ah')) return;
    $('#ah').innerHTML = alertsHtml();
    const l = S.ah.alerts;
    if (l.some(a => a.unread)) call('admin.seen', { upto: l[0].at }).then(() => { S.inbox.alerts = []; render(); }, () => {}); // 開いたら確認済みにする
  },
  kinds(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id), box = (c, k, l) => `<label class="kc"><input type="checkbox" id="kd-${c}-${k}" value="${c}:${k}" ${m.kinds.includes(`${c}:${k}`) ? 'checked' : ''}>${l}</label>`;
    openSheet(`${m.name}さんへのお知らせ`, `<form data-f="kinds" data-id="${m.id}">${KINDS.map(([k, t, h]) => `<div class="kr"><span><b>${t}</b>${h ? `<small>${h}</small>` : ''}</span>${box('mail', k, 'メール')}${box('line', k, 'LINE')}</div>`).join('')}<p class="note">練習についてのLINEは、開始${esc(S.admin.settings.lineHours)}時間前から届きます。「参加申請と退会」のLINEは、いつでも届きます。<br>印をはずしても、上のベルには全部残ります。</p><p class="err" role="alert"></p><div class="stack"><button class="btn">保存する</button></div></form>`);
  },
  ahTab(b) { S.ahTab = b.dataset.k; $('#ah').innerHTML = alertsHtml(); },
  seen(b) { busy(b, async () => { await call('admin.seen', { upto: b.dataset.u }); S.inbox.alerts = []; closeSheet(); render(); }); },
  toAdmin() { const x = S.inbox; S.aTab = x.offers.length || x.guests ? 'practice' : 'member'; S.tab = 'admin'; S.aPast = false; render(); scrollTo(0, 0); load('admin', true); },
  answerFor(b) {
    const { w, n, yes } = b.dataset;
    ask(yes ? `${n}さんを参加にしますか?` : `${n}さんの分を断りますか?`, `<p class="note">${yes ? '本人から参加の返事をもらったときに使います。' : '次に待っている人へ、自動で案内します。'}</p>`, yes ? '参加にする' : '断る', yes ? '' : 'bad', async () => { await call('admin.answer', { waitId: w, yes: !!yes }); await refreshAdmin(); closeSheet(); toast(yes ? '参加確定にしました' : '次の人に案内します'); });
  },
  deskEdit(b) { S.st.edit = S.st.edit === b.dataset.e ? '' : b.dataset.e; drawDesk(); },
  walkOpen() { S.st.walk = !S.st.walk; drawDesk(); },
  deskFold() {
    const id = S.pid; S.fold = folded(id) ? S.fold.filter(x => x !== id) : S.fold.concat(id);
    try { localStorage.setItem(FOLD, JSON.stringify({ d: today(), l: S.fold })); } catch (e) { /* 覚えられなくても動作に影響なし */ }
    drawDesk();
  },
  /** 運営が、ほかの人の遅刻を付ける。先に画面を変え、裏で保存する */
  late(b) {
    const { e, id } = b.dataset, x = find(id).people.find(v => v.id === e), on = !x.late; if (b.disabled) return;
    if (x.late === 'self') return ask(`${x.name}さんの遅刻を取り消しますか?`, `<p>本人が知らせた遅刻です。${x.note ? `</p><p class="note"><b>${esc(x.note)}</b></p><p>` : ''}まちがえて取り消しても、もう一度アイコンを押すと戻ります。</p>`, '取り消す', 'bad', async () => { const r = await call('staff.late', { entryId: e, on: false }); lateDone(r); sheetDetail(r); toast(`${x.name}さんの「遅れます」を消しました`); }, { back: id });
    b.disabled = true;
    const show = v => { b.closest('li').classList.toggle('late', v); b.setAttribute('aria-pressed', v); const m = b.querySelector('.lt_'); if (m) m.remove(); if (v) b.querySelector('.fa').insertAdjacentHTML('beforeend', LATE); };
    show(on);
    call('staff.late', { entryId: e, on }).then(r => { lateDone(r); toast(on ? `${x.name}さんに「遅れます」を付けました` : `${x.name}さんの「遅れます」を消しました`); }, er => { show(!on); toast(er.message); }).then(() => { b.disabled = false; });
  },
  lateForm(b) {
    const p = find(b.dataset.id), me = p.people.find(x => x.me && !x.guest);
    openSheet('遅刻します', `<form data-f="late" data-id="${p.id}">${brief(p)}<label class="f"><span>ひとこと<small>書かなくてもかまいません。みんなに見えます(20文字まで)</small></span><input id="lt-note" name="note" maxlength="20" value="${esc(me.note || '')}" placeholder="例: 20時ごろ着きます" autocomplete="off"></label><p class="err" role="alert"></p><div class="stack"><button class="btn">知らせる</button>${me.late ? `<button type="button" class="btn line" data-a="lateOff" data-id="${p.id}">遅刻を取り消す</button>` : ''}<button type="button" class="btn line" data-a="lateBack" data-id="${p.id}">戻る</button></div></form>`);
  },
  lateBack(b) { sheetDetail(find(b.dataset.id)); },
  lateOff(b) { busy(b, async () => { const r = await call('late', { id: b.dataset.id, on: false }); lateDone(r); sheetDetail(r); toast('遅刻を取り消しました'); }); },
  deskReload(b) { busy(b, loadDesk); },
  stOpen(b) { S.st.mode = b.dataset.k; openSheet('キャンセル一覧', '<div id="stf"></div>'); loadStaff(); },
  stMode(b) { S.st.mode = b.dataset.k; S.st.ym = S.st.ym || today().slice(0, 7); render(); loadStaff(); },
  stReload(b) { busy(b, loadStaff); },
  stMonth(b) { S.st.ym = addMonth(S.st.ym, +b.dataset.n); loadStaff(); },
  stFilter(b) { S.st.filter = b.dataset.k; drawStaff(); },
  stExcuse(b) { busy(b, async () => { await call('admin.excuse', { cancelId: b.dataset.c, on: !!b.dataset.on }); await loadStaff(); toast(b.dataset.on ? '回数に数えないようにしました' : '数えるように戻しました'); if (S.admin) refreshAdmin().catch(() => {}); }); },
  toMember(b) { sheetMember(b.dataset.id); },
  mark(b) {
    const { e: id, f } = b.dataset, x = S.st.today.practices.flatMap(p => p.entries.map(e => ({ p, e }))).find(v => v.e.id === id), m = marks.get(id) || {};
    if (f === 'arrived') { x.e.arrived = !x.e.arrived; m.arrived = x.e.arrived; } else { x.e.paid = x.e.paid === f ? '' : f; x.e.amount = x.e.paid === 'cash' ? x.p.fee : 0; m.paid = x.e.paid; if (x.e.paid && S.st.today.checkin && !x.e.arrived) { x.e.arrived = true; m.arrived = true; } } // 支払った人は、来た人
    if (f !== 'arrived' || !S.st.today.pay) S.st.edit = '';
    markNo++; marks.set(id, m); drawDesk(); mstat('保存しています…');
    const n = document.querySelector(`[data-a=mark][data-e="${id}"][data-f=${f}]`); if (n) n.focus({ preventScroll: true });
    clearTimeout(markTimer); markTimer = setTimeout(flushMarks, 900);
  },
  walkIn(b) { const m = val('wk-' + b.dataset.id); if (!m) return toast('追加する人を選んでください'); busy(b, async () => { await flushMarks(); S.st.today = await call('staff.add', { id: b.dataset.id, memberId: m }); S.st.walk = false; drawDesk(); toast('参加者に追加しました'); load('list', true); }); },
  leave() {
    if (S.me.admin) return openSheet('退会について', '<p>管理者は、そのままでは退会できません。先に、別の管理者に「管理者から外す」をしてもらってください。</p><div class="stack"><button class="btn line" data-a="close">閉じる</button></div>');
    const l = (S.page ? S.page.joined : []).filter(e => !['finished', 'cancelled', 'ongoing'].includes(e.phase)), sd = l.some(e => e.date === today());
    openSheet('退会しますか?', `<p class="soft">お休みが続いても、気にしなくて大丈夫です。<br>また打ちたくなったら、いつでも来てくださいね。</p><div class="stack"><button class="btn xl" data-a="close">このままにする</button></div>${l.length ? `<p class="note">退会すると、これからの参加予定 ${l.length}件は取り消されます。${sd ? '今日の分は、当日キャンセルになります。' : ''}</p>` : ''}<p class="err" role="alert"></p><div class="stack"><button class="btn line" data-a="leaveGo">退会する</button></div>`);
  },
  leaveGo(b) { busy(b, async () => { const me = await call('leave'); forget(); S.me = me; S.bye = true; closeSheet(); render(); scrollTo(0, 0); }); },
  askLeave(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id);
    ask('退会にしますか?', `<p class="note"><b>${esc(m.name)}</b><br>これからの参加予定とキャンセル待ちを取り消し、メールアドレスを消します。参加の記録は残ります。</p>`, '退会にする', 'bad', async () => {
      await call('admin.leave', { memberId: m.id }); await refreshAdmin();
      openSheet('退会にしました', `<p><b>${esc(m.name)}</b>さんを、LINEグループからも外してください。</p><div class="stack"><button class="btn" data-a="close">わかりました</button></div>`);
    });
  },
  askStaff(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id);
    ask(m.staff ? '運営スタッフから外しますか?' : '運営スタッフにしますか?', `<p class="note"><b>${esc(m.name)}</b><br>${m.staff ? '受付とキャンセル一覧を使えなくなります。' : '今日の受付、支払いの記録、キャンセル一覧(理由と当日キャンセルの回数を含む)を使えるようになります。'}</p>`, m.staff ? '外す' : '運営スタッフにする', m.staff ? 'bad' : '', async () => { await call('admin.setStaff', { memberId: m.id, on: !m.staff }); await refreshAdmin(); closeSheet(); toast('変更しました'); });
  },
  mOpen() { const nx = S.admin.practices.find(p => p.date >= today() && !['cancelled', 'finished'].includes(p.phase)); sheetMonth(nx ? nx.date.slice(0, 7) : today().slice(0, 7)); },
  mMonth(b) { sheetMonth(addMonth(S.mYm, +b.dataset.n)); },
  homeOpen() { const u = location.href.split(/[?#]/)[0] + '?home=1'; if (window.liff && liff.isInClient && liff.isInClient()) liff.openWindow({ url: u, external: true }); else viewHome(); },
  homeDone() { start(); },
  webLogin(b) { busy(b, () => CCB_API.webLogin()); },
  mCopy() { navigator.clipboard.writeText($('#mtext').textContent).then(() => toast('コピーしました'), () => { getSelection().selectAllChildren($('#mtext')); toast('文を選びました。長押ししてコピーしてください'); }); },
  bulk() { if (!S.admin.venues.length) return openSheet('練習を作成', '<p class="note">先に学校を登録してください。一度登録すれば、次から選ぶだけです。</p><div class="stack"><button class="btn" data-a="editVenue">学校を登録する</button></div>'); bulkStart(); },
  bVenue(b) { const v = S.admin.venues.find(x => x.id === b.dataset.id); S.bulk.venueId = v.id; S.bulk.cap = v.capacity; drawBulk(); },
  bSlot(b) { const x = slotList()[b.dataset.i]; S.bulk.s = x.s; S.bulk.e = x.e; drawBulk(); },
  bMonth(b) { S.bulk.ym = addMonth(S.bulk.ym, +b.dataset.n); drawBulk(); },
  bDay(b) {
    const k = S.bulk, i = k.items.findIndex(x => x.date === b.dataset.d && x.venueId === k.venueId && x.start === k.s);
    if (i >= 0) k.items.splice(i, 1); else if (!k.s || !k.e || k.e <= k.s) return toast('開始と終了の時間を確かめてください'); else k.items.push({ date: b.dataset.d, venueId: k.venueId, start: k.s, end: k.e, capacity: k.cap, fee: k.fee, event: k.event });
    bulkSort(k.items); drawBulk();
  },
  bDel(b) { S.bulk.items.splice(+b.dataset.i, 1); drawBulk(); },
  bSave(b) { busy(b, async () => { const k = S.bulk, r = await call('admin.bulk', { items: k.items, openAt: k.openAt, min: k.min, note: k.note }); const ym = k.items[0].date.slice(0, 7); S.bulk = null; await refreshAdmin(); sheetMonth(ym); toast(`${r.count}件の練習を作りました`); }); },
  eSlot(b) { const x = slotList()[b.dataset.i]; $('#f-start').value = x.s; $('#f-end').value = x.e; },
  excuse(b) { busy(b, async () => { const d = await call('admin.excuse', { cancelId: b.dataset.c, on: !!b.dataset.on }); drawRec(d); toast(b.dataset.on ? '回数に数えないようにしました' : '数えるように戻しました'); refreshAdmin().catch(() => {}); }); },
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
    ask(on ? '当日参加のみにしますか?' : '当日参加のみを解除しますか?', `<p class="note"><b>${esc(m.name)}</b><br>${on ? '当日に空きがあるときだけ申し込めるようになります。すでに決まっている参加予定は残ります。' : 'これまでどおり、事前に申し込めるようになります。これまでの当日キャンセルは、数え直しになります。'}</p>${on ? `<fieldset class="pick"><legend>期間<small>終わると自動で戻ります</small></legend>${[[14, '2週間'], [30, '1か月'], [60, '2か月']].map(([v, l], i) => `<label><input type="radio" name="days" id="ld-${v}" value="${v}" ${i ? '' : 'checked'}><span>${l}</span></label>`).join('')}</fieldset>` : ''}`, on ? '当日参加のみにする' : '解除する', on ? 'bad' : '', async () => { await call('admin.limit', { memberId: m.id, on, days: on ? +$('[name=days]:checked').value : 0 }); await refreshAdmin(); closeSheet(); toast(on ? '当日参加のみにしました' : '解除しました'); });
  },
  askArchive(b) {
    const id = b.dataset.id;
    ask('会場を一覧から外しますか?', '<p class="note">新しい練習で選べなくなります。登録済みの練習はそのまま残ります。</p>', '一覧から外す', 'bad', async () => { await call('admin.archiveVenue', { id }); await refreshAdmin(); closeSheet(); toast('一覧から外しました'); });
  },
  askMember(b) {
    const { id, op } = b.dataset, m = S.admin.members.find(x => x.id === id);
    const T = { approve: ['参加を承認しますか?', '練習の閲覧と申し込みができるようになります。', '承認する', '', '承認しました'], reject: ['申請を承認しませんか?', 'アプリは利用できません。後から承認に変更できます。', '承認しない', 'bad', '申請を承認しませんでした'],
      suspend: ['利用を停止しますか?', 'アプリを使えなくなります。まず「当日参加のみ」にする方法もあります。今後の参加予定とキャンセル待ちは取り消され、空いた席は待っている人に案内します。', '利用を停止', 'bad', '利用を停止しました'], restore: ['利用停止を解除しますか?', '再び練習に申し込めるようになります。以前の参加予定は戻りません。', '解除する', '', '利用停止を解除しました'] }[op];
    ask(T[0], `<p class="note"><b>${esc(m.name)}</b><br>${T[1]}</p>`, T[2], T[3], async () => { await call('admin.member', { memberId: id, op, reason: val('ask-reason') }); await refreshAdmin(); closeSheet(); toast(T[4]); }, op === 'suspend' ? { reason: '理由(本人に表示)' } : {});
  },
  askAdmin(b) {
    const m = S.admin.members.find(x => x.id === b.dataset.id);
    ask(m.admin ? '管理者から外しますか?' : '管理者にしますか?', `<p class="note"><b>${esc(m.name)}</b><br>${m.admin ? '管理画面を使えなくなります。' : '練習・メンバー・会場のすべてを管理できるようになります。'}</p>`, m.admin ? '管理者から外す' : '管理者にする', m.admin ? 'bad' : '', async () => { await call('admin.setAdmin', { memberId: m.id, on: !m.admin }); await refreshAdmin(); closeSheet(); toast('変更しました'); });
  },
};
const val = id => (document.getElementById(id) || {}).value || '';
async function partsOp(action, data, msg) { const id = S.pid; await call(action, { id, ...data }); await refreshAdmin(); await sheetAdmin(id, true); toast(msg); }

/** 遅刻が変わったあと、一覧・ひとこと・受付に反映する */
function lateDone(r) {
  put(r); if (S.st.today) S.st.today.practices.filter(p => p.id === r.id).forEach(p => p.entries.forEach(e => { const x = r.people.find(v => v.id === e.id); if (x) { e.late = !!x.late; e.note = x.note; } }));
  if (S.pid === r.id) { const b = $('#lates'); if (b) b.outerHTML = lateBox(r); drawDesk(); }
}
const F = {
  async kinds(d, form) { const r = await call('admin.kinds', { memberId: form.dataset.id, kinds: [...form.querySelectorAll('input:checked')].map(x => x.value) }); S.admin.members.find(x => x.id === form.dataset.id).kinds = r.kinds; closeSheet(); render(); toast('保存しました'); },
  async late(d, form) { const r = await call('late', { id: form.dataset.id, on: true, note: d.note }); lateDone(r); sheetDetail(r); toast('遅れることを知らせました'); },
  async apply(d) { S.bye = false; S.me = await call('apply', d); render(); scrollTo(0, 0); },
  async practice(d, form) {
    const id = form.dataset.id, o = find(id), r = await call('admin.savePractice', { ...d, id, event: form.elements.event.checked }); await refreshAdmin();
    if ((o.date !== r.date || o.start !== r.start || o.end !== r.end || place(o) !== place(r)) && r.count + r.waiting) openSheet('変更を保存しました', `<p>申し込んでいる人に、変更を知らせてください。</p><div class="stack">${share('LINEで変更を知らせる', `${head(r)}\n日時または会場が変わりました。\n変更前: ${mdw(o.date)} ${o.start}〜${o.end} ${place(o)}`, '')}<button class="btn line" data-a="close">閉じる</button></div>`);
    else { closeSheet(); toast('変更を保存しました'); }
  },
  async email(d) { const r = await call('email', d); S.page.email = r.email; render(); toast(r.email ? '確認のメールを送りました' : '登録を消しました'); },
  async guest(d, form) { put(await call('guest.apply', { ...d, id: form.dataset.id })); closeSheet(); toast('ゲストを申請しました'); },
  async settings(d, form) { const v = (c, i) => form.querySelectorAll(c)[i].value; await call('admin.settings', { ...d, useCheckin: form.useCheckin.checked ? 'on' : 'off', usePay: form.usePay.checked ? 'on' : 'off', offerLine: form.offerLine.checked ? 'on' : 'off', slots: [...form.querySelectorAll('.sn')].map((x, i) => [x.value.replace(/[,|]/g, ''), v('.ss', i), v('.se', i)].join(',')).join('|') }); await refreshAdmin(); S.st.today = null; toast('設定を保存しました'); },
  async venue(d, form) { await call('admin.saveVenue', { ...d, id: form.dataset.id, noParking: form.elements.noParking.checked }); await refreshAdmin(); closeSheet(); toast('会場を保存しました'); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'backdrop') { if (e.target === b && !b.querySelector('form')) closeSheet(); return; }
  A[b.dataset.a](b);
});
// まとめて作成の入力と、お知らせを受け取る人の印
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset.b;
  if (k && S.bulk) { if (t.dataset.i !== undefined) S.bulk.items[t.dataset.i][k] = t.type === 'checkbox' ? t.checked : t.value; else S.bulk[k] = t.type === 'checkbox' ? t.checked : t.value; markBulk(); }
  if (t.dataset.c === 'del') { t.checked ? S.del.add(t.value) : S.del.delete(t.value); return delCount(); }
  if (t.dataset.c === 'why') { $('#why-more').hidden = t.value !== 'その他'; return; }
  if (t.dataset.c === 'pref') {
    const g = id => ($(id) ? $(id).checked : false); t.disabled = true;
    return call('prefs', { offerMail: g('#pf-mail'), offerLine: $('#pf-line') ? g('#pf-line') : !!S.page.offerLine }).then(r => { Object.assign(S.page, r); if ($('#pf-none')) $('#pf-none').innerHTML = noReach(S.page); toast(t.checked ? '届くようにしました' : '届かないようにしました'); }, e => { t.checked = !t.checked; toast(e.message); }).then(() => { t.disabled = false; });
  }
  if (t.dataset.c === 'notify') { t.disabled = true; call('admin.notify', { memberId: t.dataset.id, on: t.checked }).then(() => { const m = S.admin.members.find(x => x.id === t.dataset.id); m.notify = t.checked; render(); toast(t.checked ? `${m.name}さんに届くようにしました` : `${m.name}さんには送りません`); }, x => { t.checked = !t.checked; toast(x.message); }).then(() => { t.disabled = false; }); }
});
// 横スワイプで下のメニューを切り替える(画面の端は、LINEの「戻る」と重なるので使わない)
let sw = null;
app.addEventListener('touchstart', e => { const t = e.touches[0]; sw = e.touches.length === 1 && t.clientX > 28 && t.clientX < innerWidth - 28 && !e.target.closest('input,textarea,select') ? { x: t.clientX, y: t.clientY, t: Date.now() } : null; }, { passive: true });
app.addEventListener('touchend', e => {
  if (!sw || !S.me || S.me.status !== 'active' || layer.innerHTML) return;
  const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y, quick = Date.now() - sw.t < 700; sw = null;
  if (!quick || Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2) return;
  const l = ['list', 'me', 'help'].concat(S.me.admin ? ['admin'] : S.me.staff ? ['staff'] : []), k = l[l.indexOf(S.tab) + (dx < 0 ? 1 : -1)];
  if (!k) return;
  S.tab = k; render(); $('main').classList.add(dx < 0 ? 'from-r' : 'from-l'); scrollTo(0, 0); load(k);
}, { passive: true });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; busy(f.querySelector('.btn:not([type=button])'), () => F[f.dataset.f](Object.fromEntries(new FormData(f)), f)); });
document.addEventListener('keydown', e => {
  if (!layer.innerHTML) return;
  if (e.key === 'Escape') return $('.full') ? null : closeSheet();
  if (e.key !== 'Tab') return;
  const l = [...layer.querySelectorAll('button:not(:disabled),a[href],input,select,textarea')], a = document.activeElement;
  if (e.shiftKey && (a === l[0] || a === $('.sheet,.full'))) { e.preventDefault(); l[l.length - 1].focus(); } else if (!e.shiftKey && a === l[l.length - 1]) { e.preventDefault(); l[0].focus(); }
});
// LINEに戻って開き直したときに、古い人数のまま申し込まないよう更新する
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) { hiddenAt = Date.now(); flushMarks(); } else if (S.me && S.me.status === 'active' && !layer.innerHTML && Date.now() - hiddenAt > 60000) { S.later.clear(); load('list', true).then(() => { if (S.tab === 'me' || S.tab === 'admin') load(S.tab, true); }); } });

/** 住所の後ろに付いた行き先。?tab=me / ?tab=help / ?p=練習ID。LINEで開くと liff.state の中に入ってくる */
const LINK = (() => {
  let q = new URLSearchParams(location.search); const st = q.get('liff.state'); if (st) q = new URLSearchParams(st.slice(st.indexOf('?') + 1));
  const tab = q.get('tab'), p = q.get('p') || ''; return { tab: ['me', 'help'].includes(tab) ? tab : '', p: /^[\w-]{1,40}$/.test(p) ? p : '' };
})();
async function start() {
  app.innerHTML = loading; closeSheet();
  Object.assign(S, { me: null, tab: 'list', practices: null, from: '', ym: '', page: null, admin: null, aTab: 'practice', aPast: false, inbox: null, bulk: null, rule: {}, later: new Set(), extra: {}, bye: false, sync: '', old: {}, del: new Set(), st: { mode: 'members', ym: '', filter: 'all', months: {}, edit: '', walk: false } }); marks = new Map();
  S.tab = LINK.tab || 'list'; LINK.tab = '';
  S.uid = CCB_API.resume ? CCB_API.resume() : '';
  if (S.uid) { // ログイン済みなら、前回の画面を先に出す
    const c = recall(S.uid);
    S.me = c ? c.me : { status: 'active', circle: 'CCB', name: '' };
    if (c) { setNow(jst()); S.practices = c.d.practices; S.from = c.d.from; S.rule = c.d.rule; Object.assign(S, { guestMax: c.d.guestMax, rejoinMinutes: c.d.rejoinMinutes, sameDayDays: c.d.sameDayDays, sameDayLimit: c.d.sameDayLimit, offerHours: c.d.offerHours, offerHoursSameDay: c.d.offerHoursSameDay, decideTime: c.d.decideTime, ver: SERVER, keep: c.d, sync: '更新中' }); const nx = S.practices.find(p => p.date >= today() && p.phase !== 'finished'); S.ym = (nx ? nx.date : today()).slice(0, 7); render(); }
    await load('list', true); return S.tab === 'me' && S.practices ? load('me') : undefined;
  }
  try { const r = await CCB_API.start(); S.me = r.data; S.uid = CCB_API.uid ? CCB_API.uid() : ''; setNow(r.now); render(); if (S.me.status === 'active') { await load('list'); if (S.tab === 'me' && S.practices) load('me'); } }
  catch (e) { app.innerHTML = e.code === 'WEB' ? viewWeb() : `<div class="gate"><div class="body"><p class="note bad">${esc(e.message)}</p><div class="stack"><button class="btn" data-a="retry">もう一度試す</button></div></div></div>`; }
}
window.CCB_START = start;
// ホーム画面に置くための案内。アイコンから開いたときは出ないように、住所から目印を消しておく
if (/[?&]home=1\b/.test(location.search)) { history.replaceState(null, '', location.pathname); viewHome(); } else start();
})();
