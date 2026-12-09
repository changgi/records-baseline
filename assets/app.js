/*!
 * app.js — Baseline 화면. 셈은 baseline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, ITEMS, findingTitle, findingItems, toCsv, VERSION, RULE_DATE } from "./baseline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let sevFilter = "all";
let rowFilter = "all";

const T = {
  ko: {
    ready: (s) => `단위과제 ${NF.format(s.tasks)}건 · 손볼 곳 ${NF.format(s.fix)} · 고시 ${NF.format(s.gazette)} · 채움률 ${s.fillRate}%`,
    empty: "표를 기다리는 중입니다.",
    noDoc: "점검할 표가 없습니다.",
    badEmpty: "올해 표가 비어 있습니다. 기록관리표를 붙여넣어 주세요.",
    badHeader: "머리글을 읽지 못했습니다. 첫 줄에 단위과제코드·단위과제명 같은 머리글을 넣어 주세요.",
    badRows: "머리글 아래에 읽을 행이 없습니다. 한 줄에 단위과제 하나씩 넣어 주세요.",
    band: { ready: "고시할 수 있는 상태 — 남은 것은 협의와 결재", partial: "채울 칸 있음 — 높은 등급부터", poor: "먼저 채울 곳 많음 — 항목부터" },
    scoreNote: (v) => `규칙 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 통과`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "어긋난 곳을 찾지 못했습니다. 남은 것은 보존기간의 적정성 판단입니다.",
    short: { desc: "설명", period: "기간", reason: "사유", keep: "비치", place: "장소", method: "방법", open: "공개", case: "코드" },
    names: {
      desc: "업무설명", period: "보존기간", reason: "보존기간 책정사유", keep: "비치기록물",
      place: "보존장소", method: "보존방법", open: "공개여부·접근권한", case: "코드·단위과제명",
    },
    ev: {
      desc: (v) => `${v.count}건의 업무설명이 비었거나 짧습니다`,
      period: (v) => `${v.count}건의 보존기간이 비었거나 일곱 가지 밖입니다`,
      reason: (v) => `${v.count}건의 책정사유가 비었거나 막연합니다`,
      keep: (v) => `${v.count}건의 비치 항목이 어긋납니다`,
      place: (v) => `${v.count}건의 보존장소가 비었거나 보존기간과 어긋납니다`,
      method: (v) => `${v.count}건의 보존방법이 비었거나 세 가지 밖입니다`,
      open: (v) => `${v.count}건의 공개여부·접근권한이 어긋납니다`,
      case: (v) => `${v.count}건의 코드·명이 비었거나 겹칩니다`,
    },
    next: {
      desc: "업무의 성격과 처리 절차를 25자 이상으로 적습니다. 그 문장이 기록물의 생산맥락이 됩니다.",
      period: "영구·준영구·30·10·5·3·1년 중 하나로 적습니다. 30년 이상이면 영구기록물관리기관과 협의합니다.",
      reason: "‘업무상 필요’ 대신 근거(법령·별표 1 호)와 보존 필요 기간을 함께 적습니다.",
      keep: "비치면 사유와 5년 이내 기간을, 미비치면 빈칸으로 둡니다. 비치 지정은 영구기록물관리기관과 합니다.",
      place: "30년 이상은 영구기록물관리기관, 30년 미만은 기록관·특수기록관으로 적습니다. 예외는 협의 결과를 적습니다.",
      method: "‘원본과 보존매체를 함께’, ‘원본을 그대로’, ‘원본은 폐기하고 보존매체만’ 중 하나로 적습니다.",
      open: "공개·부분공개·비공개 중 하나와 접근권한(목록 및 원문 열람·목록만 열람·열람 불가)을 적습니다. 비공개는 사유와 재검토 시점도.",
      case: "단위과제코드를 채우고, 같은 코드나 이름이 두 번 적히지 않았는지 확인합니다.",
    },
    findNote: (n) => `${n}건`,
    tableEmpty: "표시할 단위과제가 없습니다.",
    verdict: { ok: "정상", fix: "손볼 곳" },
    itemsNote: (n) => `${n}개 항목`,
    itemHeader: "채운 단위과제",
    check: { ok: "채움", warn: "빈칸" },
    chartNote: (n) => `${n}개 항목`,
    planNote: (r) => {
      if (!r.stats.compared) return EN_NOTE.ko;
      return EN_NOTE2.ko(r.stats);
    },
    gazetteNote: (n) => `${n}건`,
    gazetteEmpty: "작년 표를 넣으면 신설·보존기간 변경 과제를 여기에 모읍니다.",
    gazetteHint: "고시 범위는 단위과제명·업무설명·보존기간입니다. 비밀이 포함된 과제는 노출되지 않도록 별도로 관리합니다(5.4).",
    kind: { new: "신설", changed: "보존기간 변경", removed: "작년에만" },
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    fixEmpty: "채울 곳이 없습니다. 고시 문구만 한 번 확인하세요.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`${r.year}년 기록관리표 ${NF.format(s.tasks)}건(처리과 ${NF.format(s.units)}곳)을 NAK 4:2025 4.3 관리항목 여덟 가지로 점검했습니다.`);
      lines.push(`점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 점수는 빈칸과 값의 어긋남을 센 것이며, 보존기간의 적정성 판정이 아닙니다.`);
      lines.push(`손볼 단위과제 ${NF.format(s.fix)}건, 정상 ${NF.format(s.ok)}건이고 관리항목 평균 채움률은 ${s.fillRate}%입니다.`);
      if (s.compared) lines.push(`고시 대상은 신설 ${NF.format(r.gazette.filter((g) => g.kind === "new").length)}건·보존기간 변경 ${NF.format(r.gazette.filter((g) => g.kind === "changed").length)}건이며, 작년 표에만 있는 과제 ${NF.format(s.removed)}건은 삭제·이관 여부를 확인해야 합니다.`);
      else lines.push("작년 표를 넣지 않아 고시 대상과 보존기간 변경은 계산하지 않았습니다.");
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.ko.names[x.key]);
      lines.push(failed.length ? `기준을 넘긴 신호는 ${failed.join(", ")}입니다.` : "여덟 신호 모두 기준 안에 있습니다.");
      for (const f of r.findings.slice(0, 3)) {
        const items = findingItems(f, "ko").slice(0, 2).join(" / ");
        lines.push(`${T.ko.names[f.signal]} — ${findingTitle(f.code, "ko")} ${f.count}건${items ? `: ${items}` : ""}.`);
      }
      lines.push(`보존기간 30년 이상 ${NF.format(s.long)}건은 보존장소가 영구기록물관리기관인지, 30년 미만은 기록관·특수기록관인지 확인합니다.`);
      lines.push("이 도구는 표의 칸과 값만 보므로 보존기간 책정의 적정성·영구기록물관리기관과의 협의 결과·실제 기록물 내용은 판정하지 않았습니다.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. 형식을 확인해 주세요.",
    fileBig: "파일이 5MB를 넘습니다. 표만 붙여넣어 주세요.",
    fileOk: (n) => `표 ${NF.format(n)}줄을 읽었습니다.`,
    mdTitle: "기록관리표 점검",
  },
  en: {
    ready: (s) => `${NF.format(s.tasks)} unit tasks · ${NF.format(s.fix)} to fix · ${NF.format(s.gazette)} to gazette · ${s.fillRate}% filled`,
    empty: "Waiting for a table.",
    noDoc: "No table to check.",
    badEmpty: "The current table is empty. Paste the records baseline.",
    badHeader: "Could not read the header. Put headers such as Code and Unit task on the first line.",
    badRows: "No rows under the header. One unit task per line, please.",
    band: { ready: "Ready to gazette — what is left is consultation and sign-off", partial: "Some blanks — start with high", poor: "Several blanks first" },
    scoreNote: (v) => `rules ${v}`,
    signalsNote: (n) => `${n} / 8 signals clear`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing out of line. What remains is judging whether the retention is right.",
    short: { desc: "Desc", period: "Period", reason: "Reason", keep: "On-site", place: "Place", method: "Method", open: "Access", case: "Code" },
    names: {
      desc: "Description", period: "Retention", reason: "Retention reason", keep: "On-site records",
      place: "Storage place", method: "Preservation method", open: "Open state and access", case: "Code and name",
    },
    ev: {
      desc: (v) => `${v.count} descriptions are blank or short`,
      period: (v) => `${v.count} retention values are blank or outside the seven`,
      reason: (v) => `${v.count} reasons are blank or vague`,
      keep: (v) => `${v.count} on-site entries are out of line`,
      place: (v) => `${v.count} storage places are blank or clash with the retention`,
      method: (v) => `${v.count} preservation methods are blank or outside the three`,
      open: (v) => `${v.count} open-state or access entries are out of line`,
      case: (v) => `${v.count} codes or names are blank or repeated`,
    },
    next: {
      desc: "Describe the nature of the work and how it is handled in 25 characters or more. That sentence becomes the creation context.",
      period: "Use permanent, semi-permanent, 30, 10, 5, 3 or 1 year. 30 years or more is agreed with the permanent archives.",
      reason: "Instead of ‘business need’, give the basis (law, Annex 1 item) and the period to be kept.",
      keep: "If on-site, give the reason and a period within five years; if not, leave it blank. Designation is done by the permanent archives.",
      place: "30 years or more goes to the permanent archives; under 30 to the records centre or special centre. Record any agreed exception.",
      method: "Use one of: keep original and preservation copy, keep the original, dispose the original and keep the copy only.",
      open: "Use public, partial or closed with an access level (full, list only, no access). Closed needs a reason and review date.",
      case: "Fill the unit-task code and check that no code or name appears twice.",
    },
    findNote: (n) => `${n}`,
    tableEmpty: "No unit tasks to show.",
    verdict: { ok: "ok", fix: "needs work" },
    itemsNote: (n) => `${n} items`,
    itemHeader: "Filled",
    check: { ok: "filled", warn: "blank" },
    chartNote: (n) => `${n} items`,
    planNote: (r) => (r.stats.compared ? EN_NOTE2.en(r.stats) : EN_NOTE.en),
    gazetteNote: (n) => `${n}`,
    gazetteEmpty: "Add last year's table to collect new and changed unit tasks here.",
    gazetteHint: "The gazette covers unit-task name, description and retention. Tasks containing secrets are managed separately so nothing is exposed (5.4).",
    kind: { new: "new", changed: "retention changed", removed: "last year only" },
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    fixEmpty: "Nothing to fill. Check the gazette wording once.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Checked ${NF.format(s.tasks)} unit tasks in ${NF.format(s.units)} units for ${r.year} against the eight record items of NAK 4:2025 4.3.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). The score counts blanks and clashing values; it is not a verdict on whether the retention is right.`);
      lines.push(`${NF.format(s.fix)} unit tasks need work, ${NF.format(s.ok)} are clear, and the average fill rate is ${s.fillRate}%.`);
      if (s.compared) lines.push(`To gazette: ${NF.format(r.gazette.filter((g) => g.kind === "new").length)} new and ${NF.format(r.gazette.filter((g) => g.kind === "changed").length)} with a changed retention; ${NF.format(s.removed)} tasks appear only in last year's table and need a disposal or transfer check.`);
      else lines.push("No last year's table, so the gazette list and retention changes were not computed.");
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.en.names[x.key]);
      lines.push(failed.length ? `Signals above the line: ${failed.join(", ")}.` : "All eight signals are within their lines.");
      for (const f of r.findings.slice(0, 3)) {
        const items = findingItems(f, "en").slice(0, 2).join(" / ");
        lines.push(`${T.en.names[f.signal]} — ${findingTitle(f.code, "en")} ×${f.count}${items ? `: ${items}` : ""}.`);
      }
      lines.push(`${NF.format(s.long)} tasks with 30 years or more should sit at the permanent archives; shorter ones at the records centre.`);
      lines.push("Only cells and values are read: the appropriateness of the retention, the agreed result with the permanent archives and the records themselves are not judged.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    fileError: "Could not read the file. Check the format.",
    fileBig: "The file is over 5 MB. Paste only the table.",
    fileOk: (n) => `Read ${NF.format(n)} table lines.`,
    mdTitle: "Records baseline check",
  },
};

const EN_NOTE = {
  ko: "작년 표를 넣지 않아 고시 대상과 보존기간 변경은 계산하지 않았습니다. 오른쪽 칸에 작년 표를 넣으면 함께 가립니다.",
  en: "No last year's table, so the gazette list and retention changes were not computed. Add it in the right-hand field.",
};
const EN_NOTE2 = {
  ko: (s) => `고시 대상 ${s.gazette}건(신설·보존기간 변경)과 작년에만 있는 ${s.removed}건을 가렸습니다. 고시는 정리기간 종료 직후, 보존기간 확정은 10월 31일까지 협의입니다.`,
  en: (s) => `${s.gazette} tasks to gazette (new or changed retention) and ${s.removed} only in last year's table. The gazette follows the clean-up period; retention is agreed by 31 October.`,
};

const t = T[EN ? "en" : "ko"];

/* ── 입력 ─────────────────────────────────────────────────────────────── */

function useSample(kind) {
  const s = sample(kind, EN ? "en" : "ko");
  $("#current-text").value = s.current;
  $("#previous-text").value = s.previous || "";
  run();
}

function run() {
  const cur = $("#current-text").value;
  if (!cur.trim()) {
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    return;
  }
  state = analyze(cur, $("#previous-text").value, { year: 2026 });
  render();
}

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#score-note").textContent = "—";
  $("#signals-note").textContent = "—";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#items-table tbody").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#chart-body").innerHTML = "";
  $("#gazette-table tbody").innerHTML = "";
  $("#tasks-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#items-note").textContent = "—";
  $("#chart-note").textContent = "—";
  $("#gazette-note").textContent = "—";
  $("#plan-note").textContent = "";
  $("#gazette-hint").textContent = "";
  for (const id of ["#k-tasks", "#k-fill", "#k-gazette", "#k-long"]) $(id).textContent = "0";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r) {
      $("#input-status").textContent = r.error === "empty" ? t.badEmpty : r.error === "header" ? t.badHeader : r.error === "rows" ? t.badRows : t.noDoc;
    }
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const pass = SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length;
  $("#signals-note").textContent = t.signalsNote(pass);

  const sevCount = (sev) => r.findings.filter((f) => f.severity === sev).length;
  $("#c-high").textContent = String(sevCount("high"));
  $("#c-med").textContent = String(sevCount("med"));
  $("#c-low").textContent = String(sevCount("low"));

  renderBars(r);
  renderItems(r);
  renderFindings(r);
  renderChart(r);
  renderGazette(r);
  renderTasks(r);
  renderFixes(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v.score >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.short[s.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v.score / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.score.toFixed(1)} · ${v.count}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderItems(r) {
  const tb = $("#items-table tbody");
  tb.innerHTML = "";
  let ok = 0;
  for (const it of r.items) {
    if (it.pct >= 100) ok += 1;
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = it[EN ? "en" : "ko"];
    const c = document.createElement("td");
    c.textContent = `${NF.format(it.count)} / ${NF.format(it.total)}`;
    const p = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.textContent = `${it.pct}%`;
    if (it.pct < 100) chip.dataset.k = "many";
    p.appendChild(chip);
    tr.append(th, c, p);
    tb.appendChild(tr);
  }
  $("#items-note").textContent = t.itemsNote(r.items.length);
}

function findingBody(f) {
  const lines = findingItems(f, EN ? "en" : "ko");
  const max = 4;
  const shown = lines.slice(0, max);
  const rest = lines.length - shown.length;
  return shown.join("\n") + (rest > 0 ? (EN ? ` and ${rest} more` : ` 외 ${rest}곳`) : "");
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => sevFilter === "all" || f.severity === sevFilter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const li = document.createElement("li");
    li.className = "finding";
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.textContent = findingTitle(f.code, EN ? "en" : "ko");
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = `${t.names[f.signal]} · ${t.findNote(f.count)}`;
    head.append(h, where);
    const text = document.createElement("p");
    text.className = "finding__text";
    text.textContent = findingBody(f);
    body.append(head, text);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderChart(r) {
  const box = $("#chart-body");
  box.innerHTML = "";
  const W = 1000;
  const H = 260;
  const padL = 8;
  const padB = 34;
  const slot = (W - padL * 2) / r.items.length;
  const bw = Math.min(70, slot * 0.55);
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Fill rate per record item" : "관리항목별 채움률");
  const top = H - padB - 14;
  r.items.forEach((it, i) => {
    const x = padL + slot * i + (slot - bw) / 2;
    const fh = (top * it.pct) / 100;
    const f = document.createElementNS(NS, "rect");
    f.setAttribute("x", String(x));
    f.setAttribute("y", String(H - padB - fh));
    f.setAttribute("width", String(bw));
    f.setAttribute("height", String(Math.max(0, fh)));
    f.setAttribute("class", "vs-fill");
    svg.appendChild(f);
    const gap = document.createElementNS(NS, "rect");
    gap.setAttribute("x", String(x));
    gap.setAttribute("y", String(H - padB - top));
    gap.setAttribute("width", String(bw));
    gap.setAttribute("height", String(Math.max(0, top - fh)));
    gap.setAttribute("class", "vs-gap");
    svg.appendChild(gap);
    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", String(x + bw / 2));
    label.setAttribute("y", String(H - 10));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "vs-day");
    label.textContent = it[EN ? "en" : "ko"];
    svg.appendChild(label);
    const num = document.createElementNS(NS, "text");
    num.setAttribute("x", String(x + bw / 2));
    num.setAttribute("y", String(H - padB - top - 8));
    num.setAttribute("text-anchor", "middle");
    num.setAttribute("class", "vs-day");
    num.textContent = `${it.pct}%`;
    svg.appendChild(num);
  });
  box.appendChild(svg);
  $("#chart-note").textContent = t.chartNote(r.items.length);
  $("#k-tasks").textContent = NF.format(r.stats.tasks);
  $("#k-fill").textContent = `${r.stats.fillRate}%`;
  $("#k-gazette").textContent = NF.format(r.stats.gazette);
  $("#k-long").textContent = NF.format(r.stats.long);
  $("#plan-note").textContent = t.planNote(r);
}

function renderGazette(r) {
  const tb = $("#gazette-table tbody");
  tb.innerHTML = "";
  const rows = [...r.gazette.map((g) => ({ ...g, kind: g.kind })), ...r.removed.map((x) => ({ ...x, kind: "removed" }))];
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = t.gazetteEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    $("#gazette-note").textContent = t.gazetteNote(0);
    $("#gazette-hint").textContent = "";
    return;
  }
  for (const g of rows) {
    const tr = document.createElement("tr");
    const c = document.createElement("th");
    c.scope = "row";
    c.className = "mono";
    c.textContent = g.code || "—";
    const n = document.createElement("td");
    n.textContent = g.name || "—";
    const p = document.createElement("td");
    p.className = "mono";
    p.textContent = g.kind === "changed" ? `${g.from} → ${g.period}` : (g.period || "—");
    const k = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "change";
    chip.dataset.k = g.kind;
    chip.textContent = t.kind[g.kind];
    k.appendChild(chip);
    tr.append(c, n, p, k);
    tb.appendChild(tr);
  }
  $("#gazette-note").textContent = t.gazetteNote(rows.length);
  $("#gazette-hint").textContent = t.gazetteHint;
}

function renderTasks(r) {
  const tb = $("#tasks-table tbody");
  tb.innerHTML = "";
  const list = r.rows.filter((x) => rowFilter === "all" || x.key === rowFilter);
  if (!list.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of list) {
    const tr = document.createElement("tr");
    if (row.key === "fix") tr.className = "is-miss";
    const c = document.createElement("th");
    c.scope = "row";
    c.className = "mono";
    c.textContent = row.code || "—";
    const n = document.createElement("td");
    n.textContent = row.name || "—";
    const p = document.createElement("td");
    p.className = "mono";
    p.textContent = row.period || row.periodRaw || "—";
    const v = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    if (row.key === "ok") chip.textContent = t.verdict.ok;
    else {
      chip.dataset.k = "many";
      chip.textContent = `${t.verdict.fix} ${row.issues}`;
    }
    v.appendChild(chip);
    tr.append(c, n, p, v);
    tb.appendChild(tr);
  }
}

function lost(score, max) {
  return Math.round((max - score) * 10) / 10;
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = SIGNALS.map((s) => ({ s, lost: lost(r.signals[s.key].score, s.max) })).sort((a, b) => b.lost - a.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost: v }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.names[s.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(v);
    const ev = document.createElement("p");
    ev.className = "fixcard__ev";
    ev.textContent = t.ev[s.key](r.signals[s.key]);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, ev, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const li = document.createElement("li");
    const body = findingBody(f).split("\n").join(EN ? "; " : " · ");
    li.textContent = `${findingTitle(f.code, EN ? "en" : "ko")} (${t.names[f.signal]}) — ${body}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#current-text").value = "";
    $("#previous-text").value = "";
    state = null;
    renderEmpty();
    $("#current-text").focus();
  });
  $("#sample-defect").addEventListener("click", () => useSample("defect"));
  $("#sample-defect-2").addEventListener("click", () => useSample("defect"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  const readFile = async (input, target) => {
    const file = (input.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $(target).value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((x) => x.trim()).length);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  };
  $("#file-current").addEventListener("change", (e) => readFile(e.target, "#current-text"));
  $("#file-previous").addEventListener("change", (e) => readFile(e.target, "#previous-text"));

  $$(".seg[data-sev]").forEach((b) => {
    b.addEventListener("click", () => {
      sevFilter = b.dataset.sev;
      $$(".seg[data-sev]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg[data-row]").forEach((b) => {
    b.addEventListener("click", () => {
      rowFilter = b.dataset.row;
      $$(".seg[data-row]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderTasks(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${t.mdTitle} (${state.year})\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("baseline-check.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("baseline-tasks.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("defect");
