/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 표": "01 — Table",
"02 — 점수": "02 — Score",
"03 — 발견": "03 — Findings",
"04 — 항목·고시": "04 — Items · gazette",
"05 — 할 일": "05 — To fix",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"30년 이상": "30 years or more",
"Baseline 홈": "Baseline home",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 표 전송 없음(no server)": "© 2026 Song Chang-gi · MIT License · no table sent (no server)",
"같은 규칙에 걸린 단위과제는 한 건으로 묶고, 걸린 코드를 함께 적습니다. 심각도는 높음·보통·낮음 셋이며, 점수는 걸린 항목마다 깎입니다.": "Tasks hit by the same rule are grouped and their codes listed together. Severity is high, medium or low, and each hit takes points off.",
"계약·입찰 관리": "Contracts and tenders",
"고시 대상": "To gazette",
"고시 대상 초안": "Gazette draft",
"고시는 매년 기록물 정리기간 종료 직후, 전년도에 신설·보존기간 변경된 단위과제를 모두 포함해 관보·공보나 기관 홈페이지에 합니다(5.4). 이 도구는 고시 대상 초안까지만 만들며, 고시 자체와 보존기간 확정(매년 10월 31일까지 협의)은 기관이 합니다.": "The gazette is published right after each year's clean-up period, covering every unit task that is new or whose retention changed, in the official gazette or on the institution's website (5.4). This tool only drafts the list; the gazette itself and the retention agreement (by 31 October each year) are the institution's.",
"공개": "Access",
"관리항목": "record items",
"관리항목 채움률": "Record item fill rate",
"관리항목별 채움률": "Fill rate per record item",
"관리항목은 NAK 4:2025(v2.3) 4.3의 여덟 가지입니다 — 업무설명, 보존기간과 보존기간 책정 사유, 비치기록물 해당 여부(비치여부·비치사유·비치기간), 보존장소, 보존방법, 공개여부, 접근권한. 보존기간은 1·3·5·10·30년·준영구·영구 일곱 가지로만 읽습니다.": "The items are the eight of NAK 4:2025(v2.3) 4.3 — description, retention and its reason, on-site records (state, reason, period), storage place, preservation method, open state and access level. Retention is read only as 1, 3, 5, 10, 30 years, semi-permanent or permanent.",
"구분": "Kind",
"규칙": "Rules",
"기간": "Period",
"기간 단축": "Retention cut",
"기록관리표 관리항목 점검": "Records baseline item check",
"기록관리표 넣기로 바로 가기": "Skip to the records table fields",
"기록관리표는 단위과제마다 여덟 가지를 적습니다 — 업무설명, 보존기간과 그 사유, 비치, 보존장소, 보존방법, 공개여부, 접근권한. 올해 표를 붙여넣으면 빈칸과 어긋난 값을 단위과제별로 짚고, 작년 표를 함께 넣으면 보존기간이 바뀐 과제를 가려 고시 대상 초안을 만듭니다. 표는 어디로도 보내지 않습니다.": "A records management table carries eight things for every unit task — description, retention and its reason, on-site copy, storage place, preservation method, open state and access level. Paste this year's table and Baseline marks the blanks and clashing values task by task; add last year's table and it picks out the tasks whose retention changed and drafts the gazette list. The table goes nowhere.",
"기록관리표의 관리항목과 전년 대비 변경을 점검해, 채울 칸과 고시 대상 초안을 남기는 정적 페이지입니다. 표를 고치거나 고시하지 않습니다.": "A static page that checks the record items and the year-on-year change, leaving the blanks to fill and a gazette draft. It neither edits the table nor publishes the gazette.",
"남은 확인 목록": "Remaining checks",
"낮음": "Low",
"내 표 넣기": "Use my table",
"높음": "High",
"단위과제": "Unit task",
"단위과제 한 줄씩": "Unit task by unit task",
"단위과제명": "Unit-task name",
"단위과제명·코드": "Unit-task name and code",
"단위과제코드": "Unit-task code",
"두 해의 표": "Two years of tables",
"만든 사람": "Built by",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy the lines",
"문장마다 그 숫자가 나온 조건(단위과제 수·관리항목·전년 대비 결과)을 함께 적습니다. 이 보고서는 보존기간의 적정성을 판정하지 않고, 채울 칸과 고시할 대상을 남깁니다.": "Every sentence carries the conditions it came from (task count, record items, year-on-year result). The report does not judge whether the retention is appropriate; it leaves the blanks to fill and the list to gazette.",
"바뀐 칸": "changes",
"바닥글 링크": "Footer links",
"바로 점검하기": "Check the sample",
"발견": "Findings",
"발견 16 · 고시 3": "16 findings · 3 to gazette",
"발견 16곳": "16 to fix",
"발견한 것": "What was found",
"방법": "Method",
"버전 v1.0.0 · 외부 CDN 0 · 정적 페이지": "Version v1.0.0 · 0 external CDNs · static page",
"보고서": "Report",
"보존기간": "retention levels",
"보존기간 30년 이상이면 보존장소가 영구기록물관리기관, 30년 미만이면 기록관·특수기록관이어야 합니다(4.3.4). 비치면 사유와 5년 이내 기간이, 비공개·부분공개면 사유가 있어야 합니다(4.3.3·4.3.6). 다만 30년 이상이라도 사료적 가치가 낮다고 지정된 대량 기록물은 협의로 기록관이 보존할 수 있어, 이 판정은 ‘확인’으로 남깁니다.": "At 30 years or more the place must be the permanent archives; under 30 the records centre or special centre (4.3.4). An on-site record needs a reason and a period within five years; closed or partial needs a reason (4.3.3, 4.3.6). Bulk records designated as having low historical value may stay at the records centre by agreement, so this verdict is left as a check.",
"보통": "Medium",
"비우기": "Clear",
"비치": "On-site",
"빈칸·어긋남": "Blank or clashing",
"빠진 칸과": "Blanks and",
"사용 안내": "How to use",
"사유": "Reason",
"삭제": "Removed",
"설명": "Desc",
"손볼 곳": "Needs work",
"손볼 곳 2": "2 to fix",
"손볼 곳 3": "3 to fix",
"숫자에 조건을 붙여": "Numbers with their conditions",
"심각도 필터": "Severity filter",
"어긋난 곳만 모아": "Only what is out of line",
"어긋남은 값으로": "Clashes are value checks",
"어디부터 채울까": "Where to start filling",
"여덟 신호": "Eight signals",
"올해 기록관리표 — 단위과제 한 줄씩": "This year's table — one unit task per line",
"올해 표 열기": "Open this year's table",
"올해 표에는 처리과·코드·단위과제명·업무설명·보존기간·책정사유·비치여부·비치사유·비치기간·보존장소·보존방법·공개여부·비공개사유·접근권한을 적습니다. 보존기간은 1·3·5·10·30년·준영구·영구 일곱 가지로 읽습니다.": "Put unit, code, unit-task name, description, retention, reason, on-site state, on-site reason, on-site period, storage place, preservation method, open state, closed reason and access level in this year's table. Retention is read as 1, 3, 5, 10, 30 years, semi-permanent or permanent.",
"올해 표와 작년 표를 붙여넣으세요": "Paste this year's table and last year's",
"왼쪽에는 올해 기록관리표, 오른쪽에는 작년 표(코드·이름·보존기간만 있어도 됩니다)를 넣습니다. 작년 표는 고시 대상과 보존기간 단축을 가리는 데만 씁니다. 머리글 이름으로 열을 찾으므로 순서는 달라도 됩니다.": "This year's table on the left, last year's on the right (code, name and retention are enough). Last year's table is used only to find the gazette list and shortened retention. Columns are found by header name, so their order may differ.",
"왼쪽은 관리항목별 채움률입니다. 오른쪽은 작년 표와 맞대어 가린 고시 대상 — 전년도에 신설되었거나 보존기간이 바뀐 단위과제입니다. 고시 범위는 단위과제명·업무설명·보존기간입니다.": "On the left, the fill rate per record item. Below, the gazette list picked out against last year's table — unit tasks that are new or whose retention changed. The gazette covers unit-task name, description and retention.",
"이 도구는 브라우저에서 표를 점검합니다. JavaScript를 켜 주세요.": "This tool checks the table in your browser. Please turn on JavaScript.",
"인쇄 · PDF": "Print · PDF",
"자문회의 운영": "Advisory council",
"작년 표 — 코드 · 이름 · 보존기간 (없으면 비움)": "Last year's table — code · name · retention (leave empty if none)",
"작년 표 열기": "Open last year's table",
"장소": "Place",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점검하기": "Check",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못한 것(보존기간 책정의 적정성, 실제 기록물, 영구기록물관리기관과의 협의 결과)을 항상 함께 적습니다.": "The score sums eight signals. Apart from it, the page always states what the tool did not see: whether the retention is appropriate, the records themselves, and the result of consultation with the permanent archives.",
"점수를 가장 많이 잃은 신호부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "Signals that lost the most points come first. What to write in that cell is left beside each.",
"정리기간에 세 가지": "Three things in the clean-up period",
"정상": "Clear",
"주요 섹션": "Main sections",
"채운 단위과제": "Tasks filled",
"채움": "Filled",
"채움률": "Fill rate",
"책정사유가 충분한지는 글자 수와 상투적 표현으로만 봅니다. 보존기간의 적정성, 영구기록물관리기관과의 협의 결과, 실제 기록물의 내용은 판정하지 않습니다. 표는 브라우저 안에서만 읽고 저장하지 않으며, 표본의 기관·단위과제는 모두 가상입니다.": "Whether a reason is enough is judged only by length and stock phrases. The appropriateness of the retention, the agreed result with the permanent archives and the content of the records are not judged. The table is read inside the browser and never stored; every institution and unit task in the samples is invented.",
"코드": "Code",
"판단은 사람이": "A person decides",
"판정": "Verdict",
"판정 규칙": "Rules",
"판정 필터": "Verdict filter",
"평가·폐기 심의": "Appraisal and disposal",
"평균 채움률": "Average fill",
"표": "Table",
"표 점수": "Table score",
"표본 · 2026년 기록관리표 18건": "Sample · 2026 table, 18 unit tasks",
"표본 — 손볼 곳이 많은 표": "Sample — a table that needs work",
"표본 — 정리된 표": "Sample — a tidy table",
"표본 기록관리표의 점검 요약": "Check summary of the sample table",
"할 일": "To fix",
"항목": "Item",
"항목·고시": "Items · gazette",
"항목은 얼마나 찼고, 무엇을 고시하나": "How full the items are, and what to gazette",
"항목은 표준에서": "The items come from the standard"
};
  var RULES = [];
  var TITLE_EN = "Baseline — the records table, blanks and changes";
  var META_EN = {"description": "Paste this year's records management table and last year's: Baseline scores the eight record items of NAK 4:2025, flags storage places that clash with the retention, missing on-site and access reasons, and shortened retention, then drafts the list to gazette. Nothing leaves the browser.", "og:title": "The records table — blanks and changes", "og:description": "Score the eight record items, catch storage places that clash with the retention and a shortened retention, and draft the gazette list.", "og:image:alt": "Baseline screen — fill rate per record item, a verdict per unit task and the gazette list", "twitter:title": "Baseline — blanks and changes in the records table", "twitter:description": "Eight record items and the year-on-year change in one pass, down to a gazette draft. Inside the browser only."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
