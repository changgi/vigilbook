import { describe, it, expect } from "vitest";
import {
  analyze, classifyRow, stageOf, rowVerdict, parseTable, parseCsvLine, parseDate, fmtDate,
  daysBetween, classOf, toCsv, gradeOf, bandOf, AXES, LIMITS, VERSION,
} from "../assets/vigil.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN, SAMPLE_META, sample } from "../data/samples.js";

const row = (o = {}) => ({
  i: 1,
  noRaw: "사례-1", onsetRaw: "2026-10-01", diagRaw: "2026-10-02", orgRaw: "한빛병원", reporterRaw: "의료기관장",
  diseaseRaw: "결핵", clsRaw: "2급", sentinelRaw: "아니오", pathogenRaw: "예", reportAtRaw: "2026-10-03",
  channelRaw: "시스템", firstcallRaw: "", receiptRaw: "2026-10-03", provinceRaw: "2026-10-04", kdcaRaw: "2026-10-04",
  rosterRaw: "예", epiRaw: "2026-10-04", contactsRaw: "4", actionRaw: "완료", isolateRaw: "예",
  isolateFromRaw: "2026-10-03", isolateToRaw: "2026-10-20", placeRaw: "격리병동", adverseRaw: "아니오",
  retentionRaw: "10", secretRaw: "비공개", noteRaw: "",
  ...o,
});

describe("버전·축", () => {
  it("버전", () => expect(VERSION).toBe("1.0.0"));
  it("여덟 축의 만점 합이 100", () => expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100));
  it("역학조사 기준", () => expect(LIMITS.epiDays).toEqual({ 1: 0, 2: 1, 3: 7, 4: 7 }));
});

describe("급과 날짜", () => {
  it("급", () => {
    expect(classOf("1급")).toBe(1);
    expect(classOf("제2급감염병")).toBe(2);
    expect(classOf("3군")).toBe(3);
    expect(classOf("class 4")).toBe(4);
    expect(classOf("즉시")).toBe(1);
    expect(classOf("")).toBeNull();
    expect(classOf("모름")).toBeNull();
  });
  it("ISO", () => expect(parseDate("2026-10-02")).toBe(Date.UTC(2026, 9, 2)));
  it("한글", () => expect(parseDate("2026년 10월 2일")).toBe(Date.UTC(2026, 9, 2)));
  it("점", () => expect(parseDate("2026.10.2")).toBe(Date.UTC(2026, 9, 2)));
  it("빈 값", () => expect(parseDate("")).toBeNull());
  it("표기", () => expect(fmtDate(Date.UTC(2026, 9, 2))).toBe("2026-10-02"));
  it("날수", () => expect(daysBetween(Date.UTC(2026, 9, 2), Date.UTC(2026, 9, 5))).toBe(3));
});

describe("표 읽기", () => {
  it("탭", () => {
    const t = parseTable("사례번호\t감염병명\n사례-1\t결핵\n");
    expect(t.ok).toBe(true);
    expect(t.rows[0].diseaseRaw).toBe("결핵");
  });
  it("따옴표", () => expect(parseCsvLine('a,"b,c",d', ",")).toEqual(["a", "b,c", "d"]));
  it("머리글 없음", () => expect(parseTable("가,나\n1,2").ok).toBe(false));
  it("영문 머리글", () => {
    const t = parseTable("Case no,Disease,Diagnosis,Reported on,Class\nC-1,Flu,2026-10-01,2026-10-02,Class 2");
    expect(t.map.no).toBe(0);
    expect(t.map.reportAt).toBe(3);
    expect(t.map.cls).toBe(4);
  });
});

describe("신고 기한", () => {
  it("1급 당일", () => {
    const c = classifyRow(row({ clsRaw: "1급", diagRaw: "2026-10-05", reportAtRaw: "2026-10-05" }));
    expect(c.reportLate).toBe(false);
  });
  it("1급 다음 날은 지연", () => {
    const c = classifyRow(row({ clsRaw: "1급", diagRaw: "2026-10-05", reportAtRaw: "2026-10-06" }));
    expect(c.reportLate).toBe(true);
    expect(c.reportGap).toBe(1);
  });
  it("2급 24시간(다음 날까지)", () => {
    const c = classifyRow(row({ clsRaw: "2급", diagRaw: "2026-10-05", reportAtRaw: "2026-10-06" }));
    expect(c.reportLate).toBe(false);
  });
  it("2급 3일은 지연", () => {
    const c = classifyRow(row({ clsRaw: "2급", diagRaw: "2026-10-05", reportAtRaw: "2026-10-08" }));
    expect(c.reportLate).toBe(true);
  });
  it("3급 2일은 지연", () => {
    const c = classifyRow(row({ clsRaw: "3급", diagRaw: "2026-10-05", reportAtRaw: "2026-10-07" }));
    expect(c.reportLate).toBe(true);
  });
  it("4급 7일은 기한 안", () => {
    const c = classifyRow(row({ clsRaw: "4급", diagRaw: "2026-10-01", reportAtRaw: "2026-10-08" }));
    expect(c.reportLate).toBe(false);
  });
  it("4급 10일은 지연", () => {
    const c = classifyRow(row({ clsRaw: "4급", diagRaw: "2026-10-01", reportAtRaw: "2026-10-11" }));
    expect(c.reportLate).toBe(true);
  });
  it("신고 누락", () => {
    const c = classifyRow(row({ reportAtRaw: "" }));
    expect(c.reportMissing).toBe(true);
  });
  it("신고일이 진단일보다 앞", () => {
    const c = classifyRow(row({ diagRaw: "2026-10-05", reportAtRaw: "2026-10-04" }));
    expect(c.reportBefore).toBe(true);
  });
});

describe("선구두신고", () => {
  it("1급에 전화 없음", () => {
    const c = classifyRow(row({ clsRaw: "1급", firstcallRaw: "" }));
    expect(c.firstcallMissing).toBe(true);
  });
  it("1급에 전화 있음", () => {
    const c = classifyRow(row({ clsRaw: "1급", firstcallRaw: "2026-10-02", reportAtRaw: "2026-10-02" }));
    expect(c.firstcallMissing).toBe(false);
    expect(c.firstcallAfter).toBe(false);
  });
  it("전화가 신고서보다 늦음", () => {
    const c = classifyRow(row({ clsRaw: "1급", firstcallRaw: "2026-10-04", reportAtRaw: "2026-10-03" }));
    expect(c.firstcallAfter).toBe(true);
  });
  it("2급은 전화가 없어도 된다", () => {
    const c = classifyRow(row({ clsRaw: "2급", firstcallRaw: "" }));
    expect(c.firstcallMissing).toBe(false);
  });
});

describe("보고 사슬", () => {
  it("2급 질병청 보고 누락", () => {
    const c = classifyRow(row({ clsRaw: "2급", kdcaRaw: "" }));
    expect(c.reportNeedsKdca).toBe(true);
  });
  it("3급은 질병청 보고를 세지 않는다", () => {
    const c = classifyRow(row({ clsRaw: "3급", kdcaRaw: "" }));
    expect(c.reportNeedsKdca).toBe(false);
  });
  it("3급 시·도 보고 누락", () => {
    const c = classifyRow(row({ clsRaw: "3급", provinceRaw: "" }));
    expect(c.reportNeedsProvince).toBe(true);
  });
  it("보건소 접수 누락", () => {
    const c = classifyRow(row({ receiptRaw: "" }));
    expect(c.hasReceipt).toBe(false);
  });
  it("명부 미등재", () => {
    const c = classifyRow(row({ rosterRaw: "아니오" }));
    expect(c.roster).toBe(false);
  });
});

describe("역학조사·격리", () => {
  it("1급 당일 조사", () => {
    const c = classifyRow(row({ clsRaw: "1급", reportAtRaw: "2026-10-03", epiRaw: "2026-10-03" }));
    expect(c.epiLate).toBe(false);
  });
  it("1급 다음 날 조사는 지연", () => {
    const c = classifyRow(row({ clsRaw: "1급", reportAtRaw: "2026-10-03", epiRaw: "2026-10-04" }));
    expect(c.epiLate).toBe(true);
  });
  it("2급 3일 뒤 조사는 지연", () => {
    const c = classifyRow(row({ clsRaw: "2급", reportAtRaw: "2026-10-03", epiRaw: "2026-10-06" }));
    expect(c.epiGap).toBe(3);
    expect(c.epiLate).toBe(true);
  });
  it("조사 미착수", () => {
    const c = classifyRow(row({ epiRaw: "" }));
    expect(c.epiMissing).toBe(true);
  });
  it("접촉자 수 없음(2급)", () => {
    const c = classifyRow(row({ clsRaw: "2급", contactsRaw: "" }));
    expect(c.hasContacts).toBe(false);
  });
  it("격리 장기", () => {
    const c = classifyRow(row({ isolateFromRaw: "2026-10-19", isolateToRaw: "" }));
    expect(c.isolateLong).toBe(true);
  });
  it("격리 장소 없음", () => {
    const c = classifyRow(row({ placeRaw: "" }));
    expect(c.isolateNoPlace).toBe(true);
  });
  it("해제가 시작보다 앞섬", () => {
    const c = classifyRow(row({ isolateFromRaw: "2026-10-10", isolateToRaw: "2026-10-05" }));
    expect(c.isolateBefore).toBe(true);
  });
});

describe("표본시설·보존", () => {
  it("4급 표본감시 표시 없음", () => {
    const c = classifyRow(row({ clsRaw: "4급", sentinelRaw: "" }));
    expect(c.sentinelMissing).toBe(true);
  });
  it("1~3급 병원체 확인 없음", () => {
    const c = classifyRow(row({ clsRaw: "3급", pathogenRaw: "" }));
    expect(c.pathogenMissing).toBe(true);
  });
  it("비공개 표시 없음", () => {
    const c = classifyRow(row({ secretRaw: "" }));
    expect(c.confidentialMissing).toBe(true);
  });
  it("보존기간 없음", () => {
    const c = classifyRow(row({ retentionRaw: "" }));
    expect(c.retentionMissing).toBe(true);
  });
});

describe("단계·판정", () => {
  it("온전한 행", () => {
    expect(Object.values(stageOf(row())).every(Boolean)).toBe(true);
    expect(rowVerdict(row())).toBe("clear");
  });
  it("기한을 넘기면 신고 단계", () => {
    const r = row({ diagRaw: "2026-10-05", reportAtRaw: "2026-10-09" });
    expect(stageOf(r).deadline).toBe(false);
    expect(rowVerdict(r)).toBe("deadline");
  });
  it("진단일이 없으면 기록 단계", () => {
    expect(rowVerdict(row({ diagRaw: "" }))).toBe("case");
  });
});

describe("점수", () => {
  it("등급", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(88)).toBe("A");
    expect(gradeOf(76)).toBe("B");
    expect(gradeOf(65)).toBe("C");
    expect(gradeOf(30)).toBe("D");
  });
  it("막힘", () => {
    expect(bandOf(80, true)).toBe("blocked");
    expect(bandOf(92)).toBe("ready");
    expect(bandOf(71)).toBe("partial");
    expect(bandOf(50)).toBe("poor");
  });
});

describe("표본", () => {
  it("어긋난 대장", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBeCloseTo(75.7, 5);
    expect(r.grade).toBe("B");
    expect(r.band).toBe("blocked");
    expect(r.findings.length).toBe(19);
    expect(r.stats.highCount).toBe(6);
    expect(r.stats.medCount).toBe(9);
    expect(r.stats.lowCount).toBe(4);
    expect(r.stats.rows).toBe(12);
  });
  it("바로 선 대장", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBeCloseTo(100, 5);
    expect(r.findings.length).toBe(0);
    expect(r.band).toBe("ready");
  });
  it("영문 표본이 같은 수치", () => {
    const ko = analyze(SAMPLE_BAD_KO);
    const en = analyze(SAMPLE_BAD_EN);
    expect(en.score).toBeCloseTo(ko.score, 5);
    expect(en.findings.length).toBe(ko.findings.length);
    expect(analyze(SAMPLE_CLEAN_EN).score).toBeCloseTo(100, 5);
  });
  it("표본 머리글 수", () => {
    expect(SAMPLE_META).toEqual({ items: 12, fields: 27 });
    expect(SAMPLE_BAD_KO.split("\n")[0].split(",").length).toBe(27);
    expect(SAMPLE_BAD_KO.trim().split("\n").length).toBe(13);
  });
  it("표본 고르기", () => {
    expect(sample("clean")).toBe(SAMPLE_CLEAN_KO);
    expect(sample("bad", "en")).toBe(SAMPLE_BAD_EN);
  });
  it("축별 걸린 행", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.stats.axisRows).toEqual({ case: 2, class: 2, deadline: 4, firstcall: 1, report: 4, epi: 5, isolate: 2, keep: 2 });
  });
  it("핵심 지적", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const codes = r.findings.map((f) => f.code);
    for (const c of ["report_late_1", "firstcall_missing", "report_late_23", "diag_missing", "class_unknown", "epi_missing", "isolate_long"]) {
      expect(codes).toContain(c);
    }
  });
  it("잘못된 입력", () => {
    expect(analyze("가,나\n1,2").ok).toBe(false);
    expect(analyze("").ok).toBe(false);
  });
});

describe("내보내기", () => {
  it("CSV", () => {
    const csv = toCsv(analyze(SAMPLE_BAD_KO));
    expect(csv.split("\n")[0]).toContain("사례번호");
    expect(csv.trim().split("\n").length).toBe(13);
  });
});
