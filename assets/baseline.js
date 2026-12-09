/*!
 * baseline.js — 기록관리표(기록관리기준표) 관리항목·고시 대상 점검 엔진 (서버 없음, 표준 라이브러리만)
 *
 * 입력: 올해 기록관리표 + (선택) 작년 표.
 * 출력: 여덟 신호 점수·발견·단위과제별 판정·관리항목 채움률·고시 대상 초안·조서 문장.
 *
 * 기준: NAK 4:2025(v2.3) 「기록관리기준표 작성 및 관리 절차」 4.3 기록관리 항목
 *   업무설명 · 보존기간 및 보존기간 책정 사유 · 비치기록물 해당 여부(비치여부·비치사유·비치기간)
 *   · 보존장소 · 보존방법 · 공개여부 · 접근권한.
 *   보존기간 7종: 1년·3년·5년·10년·30년·준영구·영구.
 *   보존장소: 30년 미만은 기록관·특수기록관, 30년 이상은 영구기록물관리기관(4.3.4).
 *   보존방법: 원본과 보존매체를 함께 보존 / 원본을 그대로 보존 / 원본은 폐기하고 보존매체만 보존(4.3.5).
 *   공개여부: 공개·부분공개·비공개(비공개·부분공개는 사유와 공개 재검토 시점). 접근권한: 목록 및 원문 열람·목록만 열람·열람 불가(4.3.6·4.3.7).
 *   고시: 매년 기록물 정리기간 종료 직후, 전년도에 신설·보존기간 변경된 단위과제를 포함해 고시(5.4).
 *
 * 이 파일은 DOM 을 모른다(단위 테스트가 그대로 import 한다).
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const RULE_SOURCE = "NAK 4:2025(v2.3) 4.3 기록관리 항목 · 5.4 고시";

export const SIGNALS = [
  { key: "desc", max: 12.5 },
  { key: "period", max: 12.5 },
  { key: "reason", max: 12.5 },
  { key: "keep", max: 12.5 },
  { key: "place", max: 12.5 },
  { key: "method", max: 12.5 },
  { key: "open", max: 12.5 },
  { key: "case", max: 12.5 },
];

export const SEVERITY_POINTS = { high: 6, med: 2, low: 0.8 };

export const PERIODS = ["1", "3", "5", "10", "30", "준영구", "영구"];

export const ITEMS = [
  { key: "desc", ko: "업무설명", en: "Description" },
  { key: "period", ko: "보존기간", en: "Retention" },
  { key: "reason", ko: "책정사유", en: "Retention reason" },
  { key: "keep", ko: "비치", en: "On-site copy" },
  { key: "place", ko: "보존장소", en: "Storage place" },
  { key: "method", ko: "보존방법", en: "Preservation method" },
  { key: "open", ko: "공개여부·접근권한", en: "Access" },
];

/* ── 값 해석 ─────────────────────────────────────────────────────────── */

export function normPeriod(text) {
  const raw = String(text || "").trim().toLowerCase();
  if (!raw) return "";
  if (/semi[-\s]?permanent|준영구/.test(raw)) return "준영구";
  if (/permanent|영구/.test(raw)) return "영구";
  const s = raw.replace(/\s+/g, "").replace(/(년|years?|yrs?|y)$/, "");
  const m = s.match(/^(\d+)/);
  if (!m) return "";
  const n = String(Number(m[1]));
  return PERIODS.includes(n) ? n : "";
}

export const isLong = (period) => period === "준영구" || period === "영구" || period === "30";

export function keepState(text) {
  const s = String(text || "").trim();
  if (!s) return "";
  if (/미비치|비치안|비치하지않|^no$|^none$|not\s+on[-\s]?site|^n$/i.test(s)) return "no";
  if (/비치|^yes$|^y$|on[-\s]?site|^o$/i.test(s)) return "yes";
  return "";
}

export function openState(text) {
  const s = String(text || "").trim();
  if (!s) return "";
  if (/부분|partial/i.test(s)) return "partial";
  if (/비공개|closed|non[-\s]?public|private|restricted|^c$/i.test(s)) return "closed";
  if (/공개|public|open|^o$/i.test(s)) return "open";
  return "";
}

export function accessState(text) {
  const s = String(text || "").trim();
  if (!s) return "";
  if (/열람\s*불가|no\s+access|none/i.test(s)) return "none";
  if (/목록만|list\s*only|metadata/i.test(s)) return "list";
  if (/열람|full|original|^all$/i.test(s)) return "full";
  return "";
}

export function methodState(text) {
  const s = String(text || "").trim();
  if (!s) return "";
  const dispose = /폐기|dispose|discard/i.test(s);
  const copy = /보존매체|preservation\s+copy|the\s+copy|매체/i.test(s);
  if (copy && /만|only/i.test(s)) return "media";
  if (dispose && copy) return "media";
  if (/함께|병행|both|together|and\s+(?:a\s+)?preservation/i.test(s)) return "both";
  if (/원본|original/i.test(s)) return "original";
  return "";
}

const VAGUE = [
  /^업무상\s*필요$/,
  /^업무\s*참고$/,
  /^참고$/,
  /^해당\s*없음$/,
  /^일반적인\s*사항$/,
  /^관련\s*규정$/,
  /^기타$/,
  /^없음$/,
  /^business\s+need$/i,
  /^for\s+reference$/i,
  /^reference$/i,
  /^n\/?a$/i,
  /^none$/i,
  /^general$/i,
  /^as\s+needed$/i,
];

export function reasonState(text) {
  const s = String(text || "").replace(/\s+/g, " ").trim();
  if (!s) return "missing";
  if (s.length < 15 || VAGUE.some((re) => re.test(s))) return "vague";
  return "ok";
}

/* ── 표 읽기 ─────────────────────────────────────────────────────────── */

const COLS = {
  unit: ["처리과", "처리과명", "부서", "unit", "division"],
  code: ["코드", "단위과제코드", "과제코드", "분류번호", "code", "id"],
  name: ["명", "단위과제명", "단위과제", "과제명", "name", "title", "unit task", "unittask"],
  ftype: ["기능유형", "유형", "type"],
  desc: ["업무설명", "설명", "업무설명(생산맥락)", "description", "desc"],
  period: ["보존기간", "보존기간(년)", "period", "retention"],
  reason: ["책정사유", "보존기간책정사유", "보존기간책정사유(근거)", "사유", "reason"],
  keep: ["비치여부", "비치", "비치기록물", "keep", "on-site", "onsite", "on site"],
  keepReason: ["비치사유", "비치이유", "keepreason", "on-site reason", "onsite reason"],
  keepTerm: ["비치기간", "keepterm", "on-site period", "onsite period"],
  place: ["보존장소", "장소", "place"],
  method: ["보존방법", "방법", "method"],
  open: ["공개여부", "공개", "open"],
  openReason: ["비공개사유", "공개사유", "공개재검토", "재검토시점", "openreason", "closed reason", "closedreason", "public reason"],
  access: ["접근권한", "접근", "access"],
};

function splitLine(line) {
  if (line.includes("\t")) return line.split("\t");
  if (line.includes(",")) {
    const out = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i += 1) {
      const c = line[i];
      if (q) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") { out.push(cur); cur = ""; }
      else cur += c;
    }
    out.push(cur);
    return out;
  }
  return line.split(/\s{2,}/);
}

function headerMap(cells) {
  const map = {};
  cells.forEach((cell, i) => {
    const c = String(cell || "").trim().toLowerCase().replace(/[\s.()]/g, "");
    for (const [key, aliases] of Object.entries(COLS)) {
      if (map[key] != null) continue;
      if (aliases.some((a) => c === a.toLowerCase().replace(/[\s.()]/g, ""))) map[key] = i;
    }
  });
  return map;
}

export function parseTable(text) {
  const lines = String(text || "").split(/\r?\n/).filter((l) => l.trim() && !/^\s*#/.test(l));
  if (!lines.length) return { ok: false, error: "empty" };
  const rowsRaw = lines.map((l) => splitLine(l).map((s) => s.trim()));
  const map = headerMap(rowsRaw[0]);
  if (Object.keys(map).length < 3) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < rowsRaw.length; i += 1) {
    const cells = rowsRaw[i];
    if (!cells.some((c) => c)) continue;
    const get = (k) => (map[k] != null ? String(cells[map[k]] || "").trim() : "");
    const rec = {
      unit: get("unit"), code: get("code"), name: get("name"), ftype: get("ftype"),
      desc: get("desc"), period: get("period"), reason: get("reason"),
      keep: get("keep"), keepReason: get("keepReason"), keepTerm: get("keepTerm"),
      place: get("place"), method: get("method"), open: get("open"), openReason: get("openReason"),
      access: get("access"), line: i + 1,
    };
    if (!rec.code && !rec.name) continue;
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "rows" };
  return { ok: true, rows };
}

/* ── 발견 모으기 ─────────────────────────────────────────────────────── */

function add(findings, signal, code, severity, data = {}, refs = []) {
  let f = findings.find((x) => x.signal === signal && x.code === code);
  if (!f) {
    f = { signal, code, severity, items: [], count: 0 };
    findings.push(f);
  }
  f.items.push({ severity, data, refs });
  f.count += 1;
  if (SEVERITY_POINTS[severity] > SEVERITY_POINTS[f.severity]) f.severity = severity;
  return f;
}

function signalScore(findings, signal, max) {
  let lost = 0;
  let count = 0;
  for (const f of findings) {
    if (f.signal !== signal) continue;
    for (const it of f.items) lost += SEVERITY_POINTS[it.severity];
    count += f.count;
  }
  lost = Math.min(max, Math.round(lost * 10) / 10);
  return { lost, count, score: Math.round((max - lost) * 10) / 10 };
}

const keyOf = (code) => String(code || "").replace(/\s+/g, "").toUpperCase();

/* ── 판정 ────────────────────────────────────────────────────────────── */

export function analyze(currentText, previousText = "", opts = {}) {
  const cur = parseTable(currentText);
  if (!cur.ok) return { ok: false, error: cur.error };
  const prevParsed = previousText && String(previousText).trim() ? parseTable(previousText) : { ok: true, rows: [] };
  const prev = prevParsed.ok ? prevParsed : { ok: true, rows: [] };
  const year = Number(opts.year) || 2026;
  const findings = [];
  const rows = [];
  const codeCount = new Map();
  const nameCount = new Map();

  for (const rec of cur.rows) {
    const ref = rec.code || rec.name || `#${rec.line}`;
    const period = normPeriod(rec.period);
    const long = isLong(period);
    const keep = keepState(rec.keep);
    const open = openState(rec.open);
    const access = accessState(rec.access);
    const method = methodState(rec.method);
    const reason = reasonState(rec.reason);
    const issues = [];

    /* 1. 업무설명 */
    if (!rec.desc) issues.push(add(findings, "desc", "descMissing", "high", { id: ref }, [ref]));
    else if (rec.desc.trim().length < 25) issues.push(add(findings, "desc", "descShort", "med", { id: ref, len: rec.desc.trim().length }, [ref]));

    /* 2. 보존기간 */
    if (!rec.period) issues.push(add(findings, "period", "periodMissing", "high", { id: ref }, [ref]));
    else if (!period) issues.push(add(findings, "period", "periodInvalid", "high", { id: ref, value: rec.period }, [ref]));

    /* 3. 책정사유 */
    if (reason === "missing") issues.push(add(findings, "reason", "reasonMissing", "high", { id: ref }, [ref]));
    else if (reason === "vague") issues.push(add(findings, "reason", "reasonVague", "med", { id: ref, value: rec.reason }, [ref]));

    /* 4. 비치 */
    if (!keep) issues.push(add(findings, "keep", "keepUnknown", "med", { id: ref, value: rec.keep || "—" }, [ref]));
    else if (keep === "yes") {
      if (!rec.keepReason) issues.push(add(findings, "keep", "keepReasonMissing", "high", { id: ref }, [ref]));
      const term = Number(String(rec.keepTerm || "").replace(/[^\d.]/g, ""));
      if (!rec.keepTerm) issues.push(add(findings, "keep", "keepTermMissing", "med", { id: ref }, [ref]));
      else if (term > 5) issues.push(add(findings, "keep", "keepTermLong", "med", { id: ref, value: rec.keepTerm }, [ref]));
    } else if (keep === "no" && (rec.keepReason || rec.keepTerm)) {
      issues.push(add(findings, "keep", "keepExtra", "low", { id: ref }, [ref]));
    }

    /* 5. 보존장소 */
    const placeS = String(rec.place || "").replace(/\s+/g, "");
    if (!placeS) issues.push(add(findings, "place", "placeMissing", "high", { id: ref }, [ref]));
    else {
      const atPermanent = /영구기록물관리기관|국가기록원|영구기록물관리|permanent\s*archives|national\s*archives/i.test(placeS);
      const atRecords = /기록관|특수기록관|처리과|records\s*cent(?:re|er)|special\s*cent(?:re|er)|unit/i.test(placeS) && !atPermanent;
      if (long && atRecords) issues.push(add(findings, "place", "placeShort", "med", { id: ref, value: rec.place }, [ref]));
      if (!long && period && atPermanent) issues.push(add(findings, "place", "placeLong", "med", { id: ref, value: rec.place }, [ref]));
      if (!atPermanent && !atRecords) issues.push(add(findings, "place", "placeUnknown", "low", { id: ref, value: rec.place }, [ref]));
    }

    /* 6. 보존방법 */
    if (!rec.method) issues.push(add(findings, "method", "methodMissing", "high", { id: ref }, [ref]));
    else if (!method) issues.push(add(findings, "method", "methodInvalid", "med", { id: ref, value: rec.method }, [ref]));

    /* 7. 공개여부·접근권한 */
    if (!open) issues.push(add(findings, "open", "openMissing", "high", { id: ref, value: rec.open || "—" }, [ref]));
    else if (open !== "open" && !rec.openReason) issues.push(add(findings, "open", "openReasonMissing", "med", { id: ref }, [ref]));
    if (!access) issues.push(add(findings, "open", "accessMissing", "med", { id: ref, value: rec.access || "—" }, [ref]));

    /* 8. 코드·명 */
    if (!rec.code) issues.push(add(findings, "case", "codeMissing", "high", { id: ref }, [ref]));
    else {
      const k = keyOf(rec.code);
      codeCount.set(k, (codeCount.get(k) || 0) + 1);
    }
    if (!rec.name) issues.push(add(findings, "case", "nameMissing", "high", { id: ref }, [ref]));
    else {
      const n = rec.name.replace(/\s+/g, "");
      nameCount.set(n, (nameCount.get(n) || 0) + 1);
    }
    if (rec.code && !/^[A-Za-z0-9._-]+$/.test(rec.code)) issues.push(add(findings, "case", "codeFormat", "low", { id: ref, value: rec.code }, [ref]));

    rows.push({
      code: rec.code, name: rec.name, unit: rec.unit, period, periodRaw: rec.period, long,
      desc: rec.desc, reason: rec.reason, keep, keepTerm: rec.keepTerm, place: rec.place, method,
      open, access, line: rec.line, issues: issues.length, key: issues.length ? "fix" : "ok",
      descRaw: rec.desc, methodRaw: rec.method, openRaw: rec.open, accessRaw: rec.access, keepRaw: rec.keep,
      reasonRaw: rec.reason, placeRaw: rec.place,
    });
  }

  for (const [code, n] of codeCount) if (n > 1) add(findings, "case", "codeDup", "high", { id: code, count: n }, [code]);
  for (const [name, n] of nameCount) if (n > 1) add(findings, "case", "nameDup", "low", { id: name, count: n }, [name]);

  /* 전년 대비 — 단축(높음)·삭제(낮음), 신설·변경은 고시 대상(감점 없음) */
  const prevMap = new Map();
  for (const p of prev.rows) prevMap.set(keyOf(p.code) || p.name, { period: normPeriod(p.period), raw: p.period, name: p.name });
  const curSet = new Set(rows.map((r) => keyOf(r.code) || r.name));
  const gazette = [];
  for (const r of rows) {
    const k = keyOf(r.code) || r.name;
    const p = prevMap.get(k);
    if (prev.ok && prev.rows.length) {
      if (!p) gazette.push({ code: r.code, name: r.name, period: r.period, kind: "new" });
      else if (p.period && r.period && p.period !== r.period) {
        gazette.push({ code: r.code, name: r.name, period: r.period, kind: "changed", from: p.period });
        const pn = p.period === "준영구" || p.period === "영구" ? 999 : Number(p.period);
        const cn = r.period === "준영구" || r.period === "영구" ? 999 : Number(r.period);
        if (cn < pn) add(findings, "period", "periodShrink", "high", { id: r.code || r.name, value: `${p.period} → ${r.period}` }, [r.code || r.name]);
      }
    }
  }
  const removed = [];
  if (prev.ok && prev.rows.length) {
    for (const [k, p] of prevMap) {
      if (curSet.has(k)) continue;
      removed.push({ code: k, name: p.name, period: p.period });
      add(findings, "case", "removed", "low", { id: p.name || k }, [p.name || k]);
    }
  }
  const gazetteCount = gazette.length;

  /* 점수 */
  const signals = {};
  let lost = 0;
  for (const s of SIGNALS) {
    const r = signalScore(findings, s.key, s.max);
    signals[s.key] = r;
    lost += r.lost;
  }
  let score = Math.max(0, Math.round((100 - lost) * 10) / 10);
  if (rows.length < 3) score = Math.min(score, 40);

  /* 관리항목 채움률 */
  const filled = (key, r) => {
    switch (key) {
      case "desc": return String(r.descRaw || "").trim().length >= 25;
      case "period": return !!r.period;
      case "reason": return reasonState(r.reasonRaw) === "ok";
      case "keep": return keepState(r.keepRaw) === "yes" ? !!String(r.keepTerm || "").trim() : keepState(r.keepRaw) === "no";
      case "place": return !!String(r.placeRaw || "").trim();
      case "method": return !!methodState(r.methodRaw);
      case "open": return !!openState(r.openRaw) && !!accessState(r.accessRaw);
      default: return false;
    }
  };
  const items = ITEMS.map((it) => {
    const n = rows.filter((r) => filled(it.key, r)).length;
    const pct = rows.length ? Math.round((n / rows.length) * 100) : 0;
    return { ...it, count: n, total: rows.length, pct };
  });

  const stats = {
    tasks: rows.length,
    findings: findings.reduce((n, f) => n + f.count, 0),
    fix: rows.filter((r) => r.key === "fix").length,
    ok: rows.filter((r) => r.key === "ok").length,
    long: rows.filter((r) => r.long).length,
    gazette: gazetteCount,
    removed: removed.length,
    units: new Set(rows.map((r) => r.unit).filter(Boolean)).size,
    fillRate: items.length ? Math.round(items.reduce((n, x) => n + x.pct, 0) / items.length) : 0,
    compared: prev.ok && prev.rows.length > 0,
  };

  return {
    ok: true,
    score,
    grade: score >= 97 ? "A+" : score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F",
    band: score >= 97 ? "ready" : score >= 80 ? "partial" : "poor",
    signals,
    findings,
    rows,
    items,
    gazette,
    removed,
    stats,
    year,
    ruleDate: RULE_DATE,
    ruleSource: RULE_SOURCE,
    version: VERSION,
  };
}

/* ── 문구 ───────────────────────────────────────────────────────────── */

const TITLE = {
  descMissing: { ko: "업무설명 없음", en: "Description missing" },
  descShort: { ko: "업무설명이 짧음", en: "Description too short" },
  periodMissing: { ko: "보존기간 없음", en: "Retention missing" },
  periodInvalid: { ko: "보존기간이 7종 밖", en: "Retention not one of the seven" },
  periodShrink: { ko: "전년보다 보존기간이 짧아짐", en: "Retention shortened from last year" },
  reasonMissing: { ko: "보존기간 책정사유 없음", en: "Retention reason missing" },
  reasonVague: { ko: "책정사유가 막연함", en: "Retention reason too vague" },
  keepUnknown: { ko: "비치 여부를 읽을 수 없음", en: "On-site copy state unreadable" },
  keepReasonMissing: { ko: "비치인데 사유 없음", en: "Marked on-site but no reason" },
  keepTermMissing: { ko: "비치인데 기간 없음", en: "Marked on-site but no period" },
  keepTermLong: { ko: "비치기간이 5년을 넘음", en: "On-site period over 5 years" },
  keepExtra: { ko: "미비치인데 사유·기간이 적힘", en: "Not on-site but reason or period filled" },
  placeMissing: { ko: "보존장소 없음", en: "Storage place missing" },
  placeShort: { ko: "30년 이상인데 기록관 보존", en: "30+ years but kept in the records centre" },
  placeLong: { ko: "30년 미만인데 영구기록물관리기관", en: "Under 30 years but at the permanent archives" },
  placeUnknown: { ko: "보존장소 값을 알아보지 못함", en: "Storage place not recognised" },
  methodMissing: { ko: "보존방법 없음", en: "Preservation method missing" },
  methodInvalid: { ko: "보존방법이 세 가지 밖", en: "Preservation method not one of the three" },
  openMissing: { ko: "공개여부 없음·해석 불가", en: "Open state missing or unreadable" },
  openReasonMissing: { ko: "비공개·부분공개인데 사유 없음", en: "Closed or partial without a reason" },
  accessMissing: { ko: "접근권한 없음·해석 불가", en: "Access level missing or unreadable" },
  codeMissing: { ko: "단위과제코드 없음", en: "Unit-task code missing" },
  nameMissing: { ko: "단위과제명 없음", en: "Unit-task name missing" },
  codeFormat: { ko: "코드에 낯선 문자", en: "Unusual character in code" },
  codeDup: { ko: "단위과제코드 중복", en: "Duplicate unit-task code" },
  nameDup: { ko: "단위과제명 중복", en: "Duplicate unit-task name" },
  removed: { ko: "작년 표에만 있는 단위과제", en: "Unit task only in last year's table" },
};

export function findingTitle(code, lang = "ko") {
  const t = TITLE[code];
  return t ? t[lang] || t.ko : code;
}

export function findingItems(f, lang = "ko") {
  return f.items.map((it) => {
    const d = it.data || {};
    const id = d.id || "";
    if (d.count) return `${id} ×${d.count}`;
    if (d.value && d.len) return `${id} — ${d.value} (${d.len})`;
    if (d.value) return `${id} — ${d.value}`;
    return id;
  }).filter(Boolean);
}

const esc = (v) => {
  const s = String(v == null ? "" : v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(res, lang = "ko") {
  const head = lang === "en"
    ? ["code", "unit task", "unit", "retention", "verdict", "issues", "first thing to fix"]
    : ["단위과제코드", "단위과제명", "처리과", "보존기간", "판정", "걸린 항목", "먼저 고칠 것"];
  const lines = [head.join(",")];
  for (const r of res.rows) {
    const first = res.findings.find((f) => f.items.some((it) => (it.data || {}).id === (r.code || r.name)));
    lines.push([
      esc(r.code), esc(r.name), esc(r.unit), esc(r.period || r.periodRaw),
      esc(r.key === "ok" ? (lang === "en" ? "ok" : "정상") : (lang === "en" ? "needs work" : "손볼 곳")),
      String(r.issues), esc(first ? findingTitle(first.code, lang) : ""),
    ].join(","));
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
