/*!
 * app.js — Vigilbook 화면. 셈은 vigil.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, fmtDate } from "./vigil.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const pc = (n) => pl(n, "case", "cases");
const pn = (n) => pl(n, "finding", "findings");

let state = null;
let filter = "all";
let codeFilter = "all";

const clsLabel = (n) => (n === null || n === undefined ? "—" : EN ? `Class ${n}` : `${n}급`);
const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `사례 ${NF.format(s.stats.rows)}건 · 1급 ${NF.format(s.stats.c1)} · 3급 ${NF.format(s.stats.c3)} · 4급 ${NF.format(s.stats.c4)} · 기한 초과 ${NF.format(s.stats.late)} · 역학조사 ${NF.format(s.stats.epiDone)} · 기준일 ${s.ruleDate}`,
    empty: "신고 대장을 기다리는 중입니다.",
    noDoc: "판정할 신고 대장이 없습니다.",
    badHeader: "머리글에서 사례번호(또는 감염병명·진단일) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 다음 주 표본감시 보고와 명부 정리입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `사례번호가 없는 행 ${NF.format(d.n)}건`, text: () => `번호가 없으면 신고 기록과 명부, 역학조사 기록을 서로 맞출 수 없습니다.` },
      disease_missing: { title: (d) => `감염병명이 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 병명이 없으면 급을 정할 수 없고 신고 기한도 셀 수 없습니다.` },
      diag_missing: { title: (d) => `진단일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 진단일이 없으면 1급 즉시·2·3급 24시간·4급 7일 기한을 셀 수 없습니다.` },
      onset_missing: { title: (d) => `발생일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 증상 시작일은 역학조사의 시간축입니다. 아는 만큼 적으세요.` },
      org_missing: { title: (d) => `진단기관이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `신고 의무는 진단한 의료기관에서 시작됩니다. 기관을 적어야 누가 신고했는지 남습니다.` },
      reporter_missing: { title: (d) => `신고의무자가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 의료기관장·병원체확인기관장·표본감시기관 가운데 누가 신고했는지 적으세요.` },
      class_unknown: { title: (d) => `급을 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 제1급부터 제4급 가운데 하나로 적어야 신고 기한이 정해집니다.` },
      pathogen_missing: { title: (d) => `${d.cls ? clsLabel(d.cls) : "1~3급"}인데 병원체 확인이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 검사 결과나 확인 여부를 적으세요. 신고서의 판단 근거가 됩니다.` },
      sentinel_missing: { title: (d) => `4급인데 표본감시 표시가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 4급은 표본감시 대상인지에 따라 신고 방법이 달라집니다(법 제11조⑤·제16조).` },
      report_missing: { title: (d) => `신고일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 진단을 했는데 신고 기록이 없습니다. 기한을 넘겼는지부터 확인하세요.` },
      report_before: { title: (d) => `신고일이 진단일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `진단 전에 신고할 수는 없습니다. 두 날짜를 다시 확인하세요.` },
      report_future: { title: (d) => `신고일이 기준일 뒤인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${d.value}로 적혀 있습니다. 신고 전에 미리 적은 행인지 확인하세요.` },
      report_late_1: { title: (d) => `1급인데 당일을 넘겨 신고한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 진단일부터 ${NF.format(d.days)}일 뒤에 신고했습니다. 1급은 즉시 신고해야 합니다(법 제11조③).` },
      report_late_23: { title: (d) => `2·3급인데 24시간을 넘겨 신고한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 진단일부터 ${NF.format(d.days)}일 뒤입니다. 2·3급은 24시간 이내에 신고해야 합니다(법 제11조③).` },
      report_late_4: { title: (d) => `4급인데 7일을 넘겨 신고한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 진단일부터 ${NF.format(d.days)}일 뒤입니다. 4급은 7일 이내입니다(법 제11조③).` },
      firstcall_missing: { title: (d) => `1급인데 선구두신고가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 1급은 신고서 제출 전에 질병관리청장이나 관할 보건소장에게 구두·전화로 먼저 알려야 합니다.` },
      firstcall_after: { title: (d) => `선구두신고가 신고서보다 늦은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고서를 낸 뒤에 전화했다면 순서를 바로잡아 기록하세요.` },
      receipt_missing: { title: (d) => `보건소 접수일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고를 받은 보건소의 접수 기록이 있어야 보고 사슬이 이어집니다(법 제13조).` },
      province_missing: { title: (d) => `시·도 보고가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 보건소장은 시장·군수·구청장에게, 시·도지사는 질병관리청장에게 보고합니다(법 제13조①).` },
      kdca_missing: { title: (d) => `질병관리청 보고가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 1·2급은 질병관리청까지 보고 사슬이 이어져야 합니다(법 제13조①).` },
      roster_missing: { title: (d) => `명부 등재가 확인되지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 보건소장은 신고받은 환자를 기록하고 명부를 관리해야 합니다(법 제15조).` },
      epi_missing: { title: (d) => `역학조사가 시작되지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 유행 우려나 원인 조사가 필요하면 지체 없이 역학조사를 해야 합니다(법 제18조①).` },
      epi_before: { title: (d) => `역학조사가 신고보다 앞선 행 ${NF.format(d.n)}건`, text: () => `신고 전에 시작한 조사라면 사유를 비고에 남기세요.` },
      epi_late: { title: (d) => `역학조사 착수가 늦은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고일부터 ${NF.format(d.days)}일 뒤에 시작했습니다. 1급은 당일, 2급은 다음 날까지가 기준입니다.` },
      contacts_missing: { title: (d) => `1·2급인데 접촉자 수가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 접촉자 범위가 없으면 전파 차단 조치를 세울 수 없습니다.` },
      action_missing: { title: (d) => `조사 결과 조치가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조사에서 무엇을 했는지(격리·검사·소독·교육)를 적으세요.` },
      isolate_no_date: { title: (d) => `격리했는데 격리일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 격리·입원은 시작한 날과 해제한 날이 함께 남아야 합니다(법 제42조).` },
      isolate_no_place: { title: (d) => `격리했는데 장소가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 자가·시설·병원 가운데 어디서 격리했는지 적으세요.` },
      isolate_long: { title: (d) => `격리 해제가 30일 넘게 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 격리한 지 ${NF.format(d.days)}일입니다. 환자가 감염병환자가 아님이 인정되면 즉시 해제해야 합니다(법 제42조⑧).` },
      isolate_before: { title: (d) => `격리 해제일이 격리일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `해제가 시작보다 앞설 수는 없습니다. 두 날짜를 다시 확인하세요.` },
      retention_missing: { title: (d) => `보존기간이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `기관 기록관리기준표의 보존기간을 적어야 신고서·조사 기록의 파기 시점을 정할 수 있습니다.` },
      retention_zero: { title: (d) => `보존기간이 0년인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}년으로 적혔습니다. 신고·조사 기록은 방역의 근거로 남습니다.` },
      secret_missing: { title: (d) => `비공개 표시가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 환자의 건강정보는 민감정보입니다. 신고 기록의 공개 여부를 정해 표시하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 다음 주 표본감시 보고와 명부 정리입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      case: "사례번호·감염병명·진단일·진단기관·신고의무자를 채웁니다. 진단일이 기한 계산의 출발점입니다.",
      class: "급을 1~4급으로 적고, 1~3급은 병원체 확인을, 4급은 표본감시 여부를 남깁니다.",
      deadline: "1급은 당일, 2·3급은 24시간, 4급은 7일 안에 신고합니다. 오늘 기준으로 넘긴 행부터 확인하세요.",
      firstcall: "1급은 신고서를 내기 전에 질병관리청이나 보건소에 구두·전화로 먼저 알리고 그 시각을 적습니다.",
      report: "보건소 접수일과 시·도·질병관리청 보고, 명부 등재를 이어서 적습니다.",
      epi: "신고 직후 역학조사를 시작하고 접촉자 수와 조치를 남깁니다. 1급은 당일, 2급은 다음 날까지입니다.",
      isolate: "격리는 시작일·해제일·장소를 함께 적고, 환자가 아니면 즉시 해제합니다.",
      keep: "4급 표본감시 여부와 보존기간, 비공개 표시를 채워 기록관리기준표와 맞춥니다.",
    },
    report: (r) => [
      `법정감염병 신고 ${NF.format(r.stats.rows)}건을 환자·진단 기록, 급·병원체, 급별 신고 기한, 1급 선구두신고, 접수·상급 보고·명부, 역학조사, 격리·입원, 표본감시·보존의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `급별로는 1급 ${NF.format(r.stats.c1)}건·2급 ${NF.format(r.stats.c2)}건·3급 ${NF.format(r.stats.c3)}건·4급 ${NF.format(r.stats.c4)}건이고, 신고일이 있는 사례는 ${NF.format(r.stats.reported)}건, 기한을 넘겼거나 신고가 없는 사례는 ${NF.format(r.stats.late)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 사례 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 사례는 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `역학조사를 시작한 사례는 ${NF.format(r.stats.epiDone)}건, 격리한 사례는 ${NF.format(r.stats.isolated)}건(해제 전 ${NF.format(r.stats.openIsolation)}건), 보존기간이 비어 있는 사례는 ${NF.format(r.stats.retentionMissing)}건입니다. 이 도구는 1급 즉시·2·3급 24시간·4급 7일(법 제11조③)을 기준으로 셉니다.`,
      `이 도구는 대장에 적힌 날짜와 표시만 셉니다. 진단의 정확성이나 방역 조치의 적절성을 판정하지 않으며, 신고 의료기관·보건소·방역 당국의 판단이 우선합니다. 이 페이지는 감사나 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}건`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}건이 여덟 단계를 모두 채움`,
    dueNote: (n) => `${NF.format(n)}건 · 오늘 2026-12-10`,
    dueLegend: "진단→신고는 두 날짜 사이 날수입니다. 붉은 칸은 급별 기한을 넘겼거나 신고가 없거나, 역학조사·격리·보존에 문제가 있는 행입니다.",
    dueEmpty: "사례를 읽지 못했습니다.",
    identNote: (n) => `${NF.format(n)}건`,
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. “기한”은 1급 당일·2·3급 24시간·4급 7일을 넘겼거나 신고가 없는 행, “선통보”는 1급 구두신고가 빠진 행, “접수”는 보건소·시·도·질병청 보고와 명부가 빠진 행, “조사”는 역학조사가 없거나 늦은 행, “격리”는 날짜·장소·해제가 빠진 행입니다.` : "—"),
    band: {
      ready: "신고·보고·조사가 이어진 대장 — 남은 것은 표본감시 보고와 명부 정리",
      partial: "신고는 있었지만 기한·조사·기록이 얇은 대장",
      poor: "아직 신고 대장이 아닌 목록 — 진단일·급·신고일부터 세우세요",
      blocked: "기한을 넘겼거나 신고가 없는 사례가 있는 대장 — 그 사례부터 보세요",
    },
    verdict: { case: "진단 기록", class: "급·병원체", deadline: "신고 기한", firstcall: "선통보", report: "접수·보고", epi: "역학조사", isolate: "격리", keep: "기록·보존", clear: "정상" },
    countCell: (n) => NF.format(n),
    gapCell: (d) => (d === null || d === undefined ? "—" : EN ? `${NF.format(d)} d` : `${NF.format(d)}일`),
    reportCell: (row) => {
      if (row.cells.report === null) return EN ? "not reported" : "미신고";
      if (row.cells.reportGap === null) return fmtDate(row.cells.report);
      return EN ? `${NF.format(row.cells.reportGap)} d` : `${NF.format(row.cells.reportGap)}일`;
    },
    epiCell: (row) => (row.cells.epi === null ? (EN ? "none" : "미착수") : row.cells.epiGap === null ? "—" : (EN ? `${NF.format(row.cells.epiGap)} d` : `${NF.format(row.cells.epiGap)}일`)),
    isolateCell: (row) => {
      if (!row.cells.isolated) return "—";
      if (row.cells.isolateFrom === null) return EN ? "no date" : "날짜 없음";
      if (row.cells.isolateTo === null) return EN ? "open" : "격리 중";
      return EN ? "released" : "해제";
    },
    keepCell: (row) => (row.cells.retention === null ? "—" : `${NF.format(row.cells.retention)}${EN ? " yr" : "년"}`),
  },
  en: {
    ready: (s) => `${pc(s.stats.rows)} · class 1 ${NF.format(s.stats.c1)} · class 3 ${NF.format(s.stats.c3)} · class 4 ${NF.format(s.stats.c4)} · late ${NF.format(s.stats.late)} · investigated ${NF.format(s.stats.epiDone)} · reference ${s.ruleDate}`,
    empty: "Waiting for a notification register.",
    noDoc: "No notification register to judge.",
    badHeader: "No case number (or disease / diagnosis date) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is this week's sentinel report and tidying the roster.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${NF.format(d.n)} rows without a case number`, text: () => `Without a number the notification cannot be matched to the roster or the investigation record.` },
      disease_missing: { title: (d) => `${NF.format(d.n)} rows without a disease name`, text: (d) => `“${d.sample || "—"}” — without the disease the class, and therefore the deadline, cannot be set.` },
      diag_missing: { title: (d) => `${NF.format(d.n)} rows without a diagnosis date`, text: (d) => `“${d.sample || "—"}” — the diagnosis date is what starts the immediate, 24-hour or 7-day clock.` },
      onset_missing: { title: (d) => `${NF.format(d.n)} rows without an onset date`, text: (d) => `“${d.sample || "—"}” — onset is the time axis of an investigation. Record what is known.` },
      org_missing: { title: (d) => `${NF.format(d.n)} rows without a diagnosing institution`, text: () => `The duty starts with the institution that diagnosed. Name it so the report can be traced.` },
      reporter_missing: { title: (d) => `${NF.format(d.n)} rows without a reporter`, text: (d) => `“${d.sample || "—"}” — record who reported: the head of the institution, the reference laboratory or the sentinel site.` },
      class_unknown: { title: (d) => `${NF.format(d.n)} rows with an unreadable class`, text: (d) => `“${d.sample || "—"}” — write class 1 to 4; the deadline follows from it.` },
      pathogen_missing: { title: (d) => `${NF.format(d.n)} class 1–3 rows without pathogen confirmation`, text: (d) => `“${d.sample || "—"}” — record the laboratory result or whether it was confirmed.` },
      sentinel_missing: { title: (d) => `${NF.format(d.n)} class 4 rows without a sentinel mark`, text: (d) => `“${d.sample || "—"}” — for class 4 the reporting route depends on whether the site is a sentinel (Act arts. 11(5), 16).` },
      report_missing: { title: (d) => `${NF.format(d.n)} rows without a report date`, text: (d) => `“${d.sample || "—"}” — the diagnosis is there but no notification. Check first whether the deadline passed.` },
      report_before: { title: (d) => `${NF.format(d.n)} rows reported before diagnosis`, text: () => `Nothing is reported before it is diagnosed. Check both dates.` },
      report_future: { title: (d) => `${NF.format(d.n)} rows reported after the reference date`, text: (d) => `“${d.sample || "—"}” — dated ${d.value}. Check whether the row was written before reporting.` },
      report_late_1: { title: (d) => `${NF.format(d.n)} class 1 cases reported later than the same day`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} day(s) after diagnosis. Class 1 is reported immediately (Act art. 11(3)).` },
      report_late_23: { title: (d) => `${NF.format(d.n)} class 2–3 cases reported after 24 hours`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days after diagnosis. Class 2 and 3 are due within 24 hours (Act art. 11(3)).` },
      report_late_4: { title: (d) => `${NF.format(d.n)} class 4 cases reported after 7 days`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days after diagnosis. Class 4 is due within seven days (Act art. 11(3)).` },
      firstcall_missing: { title: (d) => `${NF.format(d.n)} class 1 cases without a first call`, text: (d) => `“${d.sample || "—"}” — a class 1 case is phoned through to the KDCA or the health centre before the written report.` },
      firstcall_after: { title: (d) => `${NF.format(d.n)} rows where the call came after the report`, text: (d) => `“${d.sample || "—"}” — if the call came after the form, record the true order.` },
      receipt_missing: { title: (d) => `${NF.format(d.n)} rows without a health centre receipt`, text: (d) => `“${d.sample || "—"}” — the receiving health centre's receipt is what continues the reporting chain (Act art. 13).` },
      province_missing: { title: (d) => `${NF.format(d.n)} rows without a provincial report`, text: (d) => `“${d.sample || "—"}” — the health centre reports to the city or county, and the province to the KDCA (Act art. 13(1)).` },
      kdca_missing: { title: (d) => `${NF.format(d.n)} rows without a KDCA report`, text: (d) => `“${d.sample || "—"}” — class 1 and 2 must reach the KDCA (the national agency) (Act art. 13(1)).` },
      roster_missing: { title: (d) => `${NF.format(d.n)} rows without a roster entry`, text: (d) => `“${d.sample || "—"}” — the health centre keeps a record and roster of every notified patient (Act art. 15).` },
      epi_missing: { title: (d) => `${NF.format(d.n)} rows with no investigation started`, text: (d) => `“${d.sample || "—"}” — where spread is feared or the cause needs finding, an investigation follows without delay (Act art. 18(1)).` },
      epi_before: { title: (d) => `${NF.format(d.n)} investigations started before the report`, text: () => `If the investigation began before the report, record why in the note.` },
      epi_late: { title: (d) => `${NF.format(d.n)} investigations started late`, text: (d) => `“${d.sample || "—"}” — started ${NF.format(d.days)} days after the report. Class 1 is same-day, class 2 the next day.` },
      contacts_missing: { title: (d) => `${NF.format(d.n)} class 1–2 rows without a contact count`, text: (d) => `“${d.sample || "—"}” — without the contact circle no containment can be planned.` },
      action_missing: { title: (d) => `${NF.format(d.n)} rows without an action taken`, text: (d) => `“${d.sample || "—"}” — record what was done: isolation, testing, disinfection, advice.` },
      isolate_no_date: { title: (d) => `${NF.format(d.n)} isolations without a start date`, text: (d) => `“${d.sample || "—"}” — isolation or admission needs both the start and the release date (Act art. 42).` },
      isolate_no_place: { title: (d) => `${NF.format(d.n)} isolations without a place`, text: (d) => `“${d.sample || "—"}” — record home, facility or hospital.` },
      isolate_long: { title: (d) => `${NF.format(d.n)} isolations open for over 30 days`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days since isolation. A person found not to be a case must be released at once (Act art. 42(8)).` },
      isolate_before: { title: (d) => `${NF.format(d.n)} rows released before isolation began`, text: () => `A release cannot precede the start. Check both dates.` },
      retention_missing: { title: (d) => `${NF.format(d.n)} rows without a retention period`, text: () => `The retention period from the records schedule fixes when the notification and investigation records may be destroyed.` },
      retention_zero: { title: (d) => `${NF.format(d.n)} rows with zero retention`, text: (d) => `“${d.sample || "—"}” — recorded as ${NF.format(d.value)} years. These records are the basis of the response.` },
      secret_missing: { title: (d) => `${NF.format(d.n)} rows without a confidentiality mark`, text: (d) => `“${d.sample || "—"}” — a patient's health information is sensitive. Decide and mark whether the record is open.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points were lost. What remains is this week's sentinel report and tidying the roster.",
    fixNote: (n) => `${pn(n)} to check`,
    next: {
      case: "Fill the case number, disease, diagnosis date, institution and reporter. The diagnosis date is where the clock starts.",
      class: "Write class 1 to 4; for class 1–3 record pathogen confirmation, for class 4 whether the site is a sentinel.",
      deadline: "Class 1 the same day, class 2–3 within 24 hours, class 4 within seven days. Start with what is past due today.",
      firstcall: "For class 1, phone the KDCA or the health centre before the written report and record the time.",
      report: "Record the health centre receipt, the provincial and KDCA reports, and the roster entry.",
      epi: "Start the investigation right after the report and record contacts and actions. Class 1 same day, class 2 next day.",
      isolate: "Record the isolation start, release and place together, and release at once when the person is not a case.",
      keep: "Fill the sentinel mark for class 4, the retention period and the confidentiality mark to match the records schedule.",
    },
    report: (r) => [
      `${pc(r.stats.rows)} were set against eight signals — case record, class and pathogen, the class-specific deadline, the class 1 first call, receipt and higher reports and the roster, the epidemic investigation, isolation, and sentinel and retention (reference ${r.ruleDate}).`,
      `By class: ${NF.format(r.stats.c1)} class 1, ${NF.format(r.stats.c2)} class 2, ${NF.format(r.stats.c3)} class 3 and ${NF.format(r.stats.c4)} class 4. ${NF.format(r.stats.reported)} carry a report date; ${NF.format(r.stats.late)} are late or unreported.`,
      `${NF.format(r.stats.findings)} findings (high ${NF.format(r.stats.highCount)}, medium ${NF.format(r.stats.medCount)}, low ${NF.format(r.stats.lowCount)}). The average case scores ${d1(r.stats.avgRow)}; the lowest is ${r.stats.worst ? `row ${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `${NF.format(r.stats.epiDone)} cases have an investigation, ${NF.format(r.stats.isolated)} were isolated (${NF.format(r.stats.openIsolation)} still open), and ${NF.format(r.stats.retentionMissing)} leave retention blank. The tool counts against immediate (class 1), 24 hours (class 2–3) and seven days (class 4) under Act art. 11(3).`,
      `The tool only counts the dates and marks written in the register. It does not judge whether a diagnosis was right or a measure appropriate; the reporting institution, the health centre and the response agencies decide. This page is not an audit or an evaluation.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Please select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `${NF.format(n)} rows read.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} cases`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} complete all eight stages`,
    dueNote: (n) => `${NF.format(n)} cases · today 2026-12-10`,
    dueLegend: "Diagnosis→report is the number of days between the two dates. A red cell marks a missed class deadline or missing report, or a problem with the investigation, isolation or retention.",
    dueEmpty: "No cases could be read.",
    identNote: (n) => `${NF.format(n)} cases`,
    identHint: (n) => (n ? `Showing ${NF.format(n)}. “Deadline” covers class 1 same-day, class 2–3 24 hours and class 4 seven days; “Call” a missing class 1 phone notice; “Receipt” a missing health centre, provincial or KDCA report or roster entry; “Investigation” a missing or late investigation; “Isolation” a missing date, place or release.` : "—"),
    band: {
      ready: "A register where report, escalation and investigation connect — what remains is the sentinel report and the roster.",
      partial: "The reports exist, but deadline, investigation and records are thin.",
      poor: "Not yet a notification register — start with the diagnosis date, the class and the report date.",
      blocked: "A case that is late or unreported — look at that one first.",
    },
    verdict: { case: "Case record", class: "Class", deadline: "Deadline", firstcall: "First call", report: "Receipt", epi: "Investigation", isolate: "Isolation", keep: "Records", clear: "Clear" },
    countCell: (n) => NF.format(n),
    gapCell: (d) => (d === null || d === undefined ? "—" : `${NF.format(d)} d`),
    reportCell: (row) => {
      if (row.cells.report === null) return "not reported";
      if (row.cells.reportGap === null) return fmtDate(row.cells.report);
      return `${NF.format(row.cells.reportGap)} d`;
    },
    epiCell: (row) => (row.cells.epi === null ? "none" : row.cells.epiGap === null ? "—" : `${NF.format(row.cells.epiGap)} d`),
    isolateCell: (row) => {
      if (!row.cells.isolated) return "—";
      if (row.cells.isolateFrom === null) return "no date";
      if (row.cells.isolateTo === null) return "open";
      return "released";
    },
    keepCell: (row) => (row.cells.retention === null ? "—" : `${NF.format(row.cells.retention)} yr`),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  state = null;
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#score-note").textContent = "—";
  $("#axes-note").textContent = "—";
  $("#gate").textContent = "—";
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#axis-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#row-chart").innerHTML = "";
  $("#due-table tbody").innerHTML = "";
  $("#stage-grid").innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  for (const id of ["#k-rows", "#k-late", "#k-epi", "#k-iso", "#k-keep"]) $(id).textContent = "—";
  $("#map-note").textContent = "—";
  $("#due-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#fix-note").textContent = "—";
  $("#input-status").textContent = t.empty;
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) { renderEmpty(); return; }
  const r = analyze(text);
  if (!r.ok) {
    renderEmpty();
    $("#input-status").textContent = r.error === "header" ? t.badHeader : r.error === "empty" ? t.emptyTable : t.noDoc;
    return;
  }
  state = r;
  render();
}

function render() {
  const r = state;
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderDue(r);
  renderStages(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  if (data.cls) data.cls = clsLabel(data.cls);
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rows) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} — ${row.score}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-late").textContent = t.countCell(r.stats.late);
  $("#k-epi").textContent = t.countCell(r.stats.rows - r.stats.epiDone);
  $("#k-iso").textContent = t.countCell(r.stats.isolated);
  $("#k-keep").textContent = t.countCell(r.stats.retentionMissing);
}

function renderDue(r) {
  const tb = $("#due-table tbody");
  tb.innerHTML = "";
  $("#due-note").textContent = r.rows.length ? t.dueNote(r.rows.length) : t.dueEmpty;
  $("#due-legend").textContent = t.dueLegend;
  for (const row of r.rows) {
    const tr = document.createElement("tr");
    const off = row.flags.deadline || row.flags.epi || row.flags.isolate || row.flags.keep;
    if (off) tr.dataset.k = "over";
    const cells = [
      [clip(row.title, 24), ""],
      [clsLabel(row.kind), row.flags.class ? "over" : ""],
      [t.reportCell(row), row.flags.deadline ? "over" : ""],
      [t.epiCell(row), row.flags.epi ? "over" : ""],
      [t.isolateCell(row), row.flags.isolate ? "over" : ""],
      [t.keepCell(row), row.flags.keep ? "over" : ""],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls === "over") td.dataset.k = "over";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function verdictOf(row) {
  for (const a of AXES) if (row.flags[a.key]) return a.key;
  return "clear";
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Case" : "사례";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const filled = AXES.filter((a) => !row.flags[a.key]).length;
    if (filled === 8) full++;
    const verdict = verdictOf(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === 8 ? "ok" : "short";
    el.title = `${row.title} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.title, 18);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const bad = row.flags[stage.key];
      cell.dataset.k = bad ? "late" : "stage";
      cell.dataset.on = bad ? "0" : "1";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : row.flags[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = EN ? "No case matches this filter." : "조건에 맞는 사례가 없습니다.";
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = verdictOf(row);
    const cells = [
      [clip(row.title, 24), ""],
      [clsLabel(row.kind), row.flags.class ? "bad" : ""],
      [row.cells.report === null ? "—" : fmtDate(row.cells.report), row.flags.deadline ? "bad" : ""],
      [t.reportCell(row), row.flags.deadline ? "bad" : ""],
      [t.epiCell(row), row.flags.epi ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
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
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#scorecard").scrollIntoView({ behavior: "smooth", block: "start" });
}

function findingsJson(r) {
  return JSON.stringify({
    tool: "vigilbook",
    version: r.version,
    ruleDate: r.ruleDate,
    score: r.score,
    grade: r.grade,
    band: r.band,
    axes: r.axes,
    stats: r.stats,
    findings: r.findings,
    rows: r.rows,
  }, null, 2);
}

function findingsMd(r) {
  const lines = [
    EN ? `# Notifiable disease register report — ${r.score.toFixed(1)} ${r.grade}` : `# 법정감염병 신고 대장 판정 — ${r.score.toFixed(1)} ${r.grade}`,
    "",
    ...t.report(r).map((l, i) => `${i + 1}. ${l}`),
    "",
    EN ? "## Findings" : "## 지적",
    "",
    ...r.findings.map((f) => {
      const { title, text } = findingText(f);
      return `- **${t.sev[f.severity]}** ${title} — ${text}`;
    }),
    "",
    EN ? "## Per case" : "## 사례별",
    "",
    `| ${EN ? "No." : "행"} | ${EN ? "Case" : "사례"} | ${EN ? "Class" : "급"} | ${EN ? "Score" : "점수"} |`,
    "|---|---|---|---|",
    ...r.rows.map((row) => `| ${row.i} | ${row.title} | ${clsLabel(row.kind)} | ${d1(row.score)} |`),
  ];
  return lines.join("\n") + "\n";
}

function wire() {
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    renderEmpty();
  });
  $("#run-btn").addEventListener("click", run);
  $("#doc-text").addEventListener("input", () => {
    clearTimeout(wire._t);
    wire._t = setTimeout(run, 350);
  });
  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { $("#input-status").textContent = t.fileBig; return; }
    try {
      $("#doc-text").value = await file.text();
      run();
      $("#input-status").textContent = t.fileOk(state ? state.stats.rows : 0);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });
  for (const b of $$("#sample-bad, #sample-bad-2")) b.addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  for (const b of $$(".seg")) {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      for (const x of $$(".seg")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderFindings(state);
    });
  }
  for (const b of $$(".seg2")) {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      for (const x of $$(".seg2")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderIdentTable(state);
    });
  }
  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => { if (state) { download("vigilbook-report.txt", reportText(), "text/plain;charset=utf-8"); $("#report-status").textContent = t.savedTxt; } });
  $("#export-json").addEventListener("click", () => { if (state) { download("vigilbook-report.json", findingsJson(state), "application/json;charset=utf-8"); $("#report-status").textContent = t.savedJson; } });
  $("#export-md").addEventListener("click", () => { if (state) { download("vigilbook-report.md", findingsMd(state), "text/markdown;charset=utf-8"); $("#report-status").textContent = t.savedMd; } });
  $("#export-csv").addEventListener("click", () => { if (state) { download("vigilbook-rows.csv", toCsv(state), "text/csv;charset=utf-8"); $("#report-status").textContent = t.savedCsv; } });
  $("#print-report").addEventListener("click", () => window.print());
  useSample("bad", false);
}

wire();
