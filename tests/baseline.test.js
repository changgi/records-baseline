import { describe, it, expect } from "vitest";
import {
  analyze, parseTable, normPeriod, keepState, openState, accessState, methodState, reasonState,
  SIGNALS, ITEMS, findingTitle, toCsv, isLong,
} from "../assets/baseline.js";
import { sample } from "../data/samples.js";

const DEF = sample("defect", "ko");
const CLEAN = sample("clean", "ko");
const DEF_EN = sample("defect", "en");
const run = (s, opts = {}) => analyze(s.current, s.previous, { year: 2026, ...opts });

describe("값 해석", () => {
  it("보존기간 일곱 가지를 읽는다", () => {
    expect(normPeriod("1년")).toBe("1");
    expect(normPeriod("30년")).toBe("30");
    expect(normPeriod("30")).toBe("30");
    expect(normPeriod("준영구")).toBe("준영구");
    expect(normPeriod("영구")).toBe("영구");
    expect(normPeriod("Permanent")).toBe("영구");
    expect(normPeriod("Semi-permanent")).toBe("준영구");
    expect(normPeriod("10 years")).toBe("10");
  });
  it("일곱 가지 밖은 빈 값", () => {
    expect(normPeriod("7년")).toBe("");
    expect(normPeriod("영구보존")).toBe("영구");
    expect(normPeriod("모름")).toBe("");
    expect(normPeriod("")).toBe("");
  });
  it("30년 이상을 가린다", () => {
    expect(isLong("30")).toBe(true);
    expect(isLong("준영구")).toBe(true);
    expect(isLong("영구")).toBe(true);
    expect(isLong("10")).toBe(false);
  });
  it("비치 여부", () => {
    expect(keepState("비치")).toBe("yes");
    expect(keepState("미비치")).toBe("no");
    expect(keepState("Yes")).toBe("yes");
    expect(keepState("No")).toBe("no");
    expect(keepState("On-site")).toBe("yes");
    expect(keepState("")).toBe("");
  });
  it("공개여부", () => {
    expect(openState("공개")).toBe("open");
    expect(openState("부분공개")).toBe("partial");
    expect(openState("비공개")).toBe("closed");
    expect(openState("Public")).toBe("open");
    expect(openState("Partial")).toBe("partial");
    expect(openState("Closed")).toBe("closed");
    expect(openState("")).toBe("");
  });
  it("접근권한", () => {
    expect(accessState("목록 및 원문 열람")).toBe("full");
    expect(accessState("목록만 열람")).toBe("list");
    expect(accessState("열람 불가")).toBe("none");
    expect(accessState("Full")).toBe("full");
    expect(accessState("List only")).toBe("list");
    expect(accessState("No access")).toBe("none");
  });
  it("보존방법 세 가지", () => {
    expect(methodState("원본과 보존매체를 함께 보존")).toBe("both");
    expect(methodState("원본을 그대로 보존")).toBe("original");
    expect(methodState("원본은 폐기하고 보존매체만 보존")).toBe("media");
    expect(methodState("Keep the original")).toBe("original");
    expect(methodState("Keep original and preservation copy")).toBe("both");
    expect(methodState("Dispose the original, keep the copy")).toBe("media");
    expect(methodState("스캔하여 보관")).toBe("");
  });
  it("책정사유 — 없음·막연·충분", () => {
    expect(reasonState("")).toBe("missing");
    expect(reasonState("업무상 필요")).toBe("vague");
    expect(reasonState("Business need")).toBe("vague");
    expect(reasonState("없음")).toBe("vague");
    expect(reasonState("법정 보존기간 30년이며 폐기 이력의 증빙 가치가 있음")).toBe("ok");
  });
});

describe("parseTable", () => {
  it("머리글 이름으로 열을 찾는다", () => {
    const r = parseTable("단위과제코드\t단위과제명\t보존기간\nA-1\t기록물관리\t영구");
    expect(r.ok).toBe(true);
    expect(r.rows[0].code).toBe("A-1");
    expect(r.rows[0].period).toBe("영구");
  });
  it("영문 머리글도 읽는다", () => {
    const r = parseTable("Code\tUnit task\tRetention\nA-1\tPlanning\t3");
    expect(r.ok).toBe(true);
    expect(r.rows[0].name).toBe("Planning");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("A-1\t기록물관리\t영구").error).toBe("header");
  });
  it("머리글만 있으면 rows 오류", () => {
    expect(parseTable("단위과제코드\t단위과제명\t보존기간").error).toBe("rows");
  });
  it("빈 입력은 empty", () => {
    expect(parseTable("").error).toBe("empty");
  });
});

describe("결함 표본", () => {
  const r = run(DEF);

  it("판정이 열린다", () => {
    expect(r.ok).toBe(true);
    expect(r.stats.tasks).toBe(18);
    expect(r.stats.units).toBe(9);
  });
  it("점수·등급·발견 수가 고정되어 있다", () => {
    expect(r.score).toBeCloseTo(45.2, 1);
    expect(r.grade).toBe("F");
    expect(r.stats.findings).toBe(16);
    expect(r.findings.length).toBe(13);
  });
  it("여덟 신호가 모두 계산된다", () => {
    expect(SIGNALS.length).toBe(8);
    for (const s of SIGNALS) {
      expect(r.signals[s.key].score).toBeGreaterThanOrEqual(0);
      expect(r.signals[s.key].score).toBeLessThanOrEqual(s.max);
    }
  });
  it("보존기간 30년과 보존장소의 어긋남을 잡는다", () => {
    const f = r.findings.find((x) => x.code === "placeShort");
    expect(f.count).toBe(2);
    expect(f.severity).toBe("med");
  });
  it("비치인데 사유가 없는 과제를 잡는다", () => {
    expect(r.findings.some((f) => f.code === "keepReasonMissing")).toBe(true);
  });
  it("고시 대상 — 신설 1 · 변경 2, 작년에만 1", () => {
    expect(r.gazette.filter((g) => g.kind === "new").length).toBe(1);
    expect(r.gazette.filter((g) => g.kind === "changed").length).toBe(2);
    expect(r.stats.removed).toBe(1);
  });
  it("보존기간 단축은 높음으로 잡는다", () => {
    const f = r.findings.find((x) => x.code === "periodShrink");
    expect(f.severity).toBe("high");
    expect(f.items[0].data.value).toBe("30 → 10");
  });
  it("관리항목 채움률을 센다", () => {
    expect(r.items.length).toBe(ITEMS.length);
    expect(r.items.length).toBe(7);
    expect(r.stats.fillRate).toBeGreaterThan(80);
    expect(r.items.find((x) => x.key === "desc").pct).toBeLessThan(100);
  });
});

describe("정리된 표본", () => {
  const r = run(CLEAN);
  it("100.0 A+ 이고 발견 0건", () => {
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
    expect(r.stats.fillRate).toBe(100);
  });
  it("작년 표가 없으면 고시 계산을 하지 않는다", () => {
    expect(r.stats.compared).toBe(false);
    expect(r.gazette.length).toBe(0);
  });
});

describe("영문 표본", () => {
  const r = run(DEF_EN);
  it("같은 점수로 판정한다", () => {
    expect(r.ok).toBe(true);
    expect(r.score).toBeCloseTo(45.2, 1);
    expect(r.stats.findings).toBe(16);
    expect(r.gazette.length).toBe(3);
  });
});

describe("경계 조건", () => {
  it("단위과제가 3건보다 적으면 40 이하", () => {
    const r = run({
      current: "단위과제코드\t단위과제명\t보존기간\nA-1\t하나\t3년",
      previous: "",
    });
    expect(r.score).toBeLessThanOrEqual(40);
  });
  it("작년 표를 읽지 못해도 점검은 계속된다", () => {
    const r = run({ current: sample("clean", "ko").current, previous: "이상한 표\n값" });
    expect(r.ok).toBe(true);
    expect(r.stats.compared).toBe(false);
  });
  it("보존기간 30년 미만인데 영구기록물관리기관이면 확인 대상", () => {
    const r = run({
      current: "단위과제코드\t단위과제명\t업무설명\t보존기간\t책정사유\t비치여부\t보존장소\t보존방법\t공개여부\t접근권한\nA-1\t과제\t업무의 성격과 처리 절차를 자세히 적은 설명 문장입니다\t5년\t법령에 따라 5년 보존이 필요함\t미비치\t영구기록물관리기관\t원본을 그대로 보존\t공개\t목록 및 원문 열람\nA-2\t과제2\t업무의 성격과 처리 절차를 자세히 적은 설명 문장입니다\t5년\t법령에 따라 5년 보존이 필요함\t미비치\t기록관\t원본을 그대로 보존\t공개\t목록 및 원문 열람\nA-3\t과제3\t업무의 성격과 처리 절차를 자세히 적은 설명 문장입니다\t5년\t법령에 따라 5년 보존이 필요함\t미비치\t기록관\t원본을 그대로 보존\t공개\t목록 및 원문 열람",
      previous: "",
    });
    expect(r.findings.some((f) => f.code === "placeLong")).toBe(true);
  });
});

describe("문구·내보내기", () => {
  const r = run(DEF);
  it("발견 제목 두 언어", () => {
    expect(findingTitle("periodShrink", "ko")).toContain("짧아짐");
    expect(findingTitle("periodShrink", "en")).toContain("shortened");
  });
  it("CSV 는 BOM·머리글·행 수", () => {
    const csv = toCsv(r, "ko");
    expect(csv.startsWith("\uFEFF")).toBe(true);
    const lines = csv.trim().split("\r\n");
    expect(lines.length).toBe(r.rows.length + 1);
    expect(lines[0]).toContain("단위과제코드");
  });
  it("영문 CSV 머리글", () => {
    expect(toCsv(r, "en").split("\r\n")[0]).toContain("unit task");
  });
});
