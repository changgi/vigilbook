/*!
 * vigil.js — 법정감염병 신고·역학조사 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거
 *  · 「감염병의 예방 및 관리에 관한 법률」 제11조①: 의사·치과의사·한의사는 진단·검안한 사실을 소속 의료기관의 장에게 보고.
 *  · 제11조③: 보고를 받은 의료기관의 장과 병원체 확인기관의 장은 제1급은 즉시, 제2급·제3급은 24시간 이내,
 *    제4급은 7일 이내에 질병관리청장 또는 관할 보건소장에게 신고한다.
 *  · 제11조⑤·제16조: 표본감시기관은 표본감시 대상 제4급 감염병을 보건복지부령이 정하는 바에 따라 신고한다.
 *  · 제11조⑥: 진단 기준, 신고의 방법·절차는 보건복지부령(시행규칙)에 따른다. 1급은 신고서 제출 전에
 *    구두·전화 등으로 미리 알린다(질병관리청·보건소 안내).
 *  · 제13조①: 신고를 받은 보건소장은 시장·군수·구청장에게, 시·도지사는 질병관리청장에게, 시장·군수·구청장은
 *    질병관리청장 및 시·도지사에게 각각 보고한다.
 *  · 제15조: 보건소장은 신고를 받은 감염병환자등을 보건복지부령에 따라 기록하고 명부를 관리한다.
 *  · 제18조①: 유행 우려가 있거나 원인 조사가 필요하면 지체 없이 역학조사를 실시하고, ② 역학조사반을 둔다.
 *  · 제42조: 제1급 등에서 조사·진찰·격리·입원 조치를 할 수 있고, 감염병환자가 아님이 인정되면 격리를 즉시
 *    해제하며(⑧), 조치하는 공무원은 증표를 제시한다(⑤).
 *
 * 이 도구는 대장에 적힌 날짜·급·표시만 셉니다. 진단의 정확성이나 방역 조치의 적절성을 판정하지 않으며,
 * 신고 의료기관·보건소·방역 당국의 판단이 우선합니다. 환자 정보는 개인정보이므로 대장에는 최소 항목만 적습니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  immediateDays: 0,     /* 1급 — 즉시(당일) */
  day1Days: 1,          /* 2·3급 — 24시간 이내 */
  day4Days: 7,          /* 4급 — 7일 이내 */
  epiDays: { 1: 0, 2: 1, 3: 7, 4: 7 },
  isolateOpen: 30,      /* 격리 해제가 30일 넘게 없으면 확인 */
};

export const AXES = [
  { key: "case", ko: "환자·진단 기록", en: "Case record", max: 12 },
  { key: "class", ko: "급·병원체", en: "Class & pathogen", max: 12 },
  { key: "deadline", ko: "급별 신고 기한", en: "Reporting deadline", max: 18 },
  { key: "firstcall", ko: "1급 선구두신고", en: "First call", max: 10 },
  { key: "report", ko: "접수·상급 보고·명부", en: "Receipt & reports", max: 12 },
  { key: "epi", ko: "역학조사", en: "Epidemic investigation", max: 14 },
  { key: "isolate", ko: "격리·입원", en: "Isolation", max: 12 },
  { key: "keep", ko: "표본감시·보존", en: "Sentinel & retention", max: 10 },
];

export const STAGES = [
  { key: "case", ko: "진단", en: "Diagnosis" },
  { key: "class", ko: "급", en: "Class" },
  { key: "deadline", ko: "신고", en: "Report" },
  { key: "firstcall", ko: "선통보", en: "Call" },
  { key: "report", ko: "접수", en: "Receipt" },
  { key: "epi", ko: "조사", en: "Investigate" },
  { key: "isolate", ko: "격리", en: "Isolate" },
  { key: "keep", ko: "기록", en: "Records" },
];

const COLS = {
  no: ["사례번호", "관리번호", "신고번호", "사례 no", "case no", "case id", "ref no", "no"],
  onset: ["발생일", "발병일", "증상시작일", "onset", "onset date", "symptom onset"],
  diag: ["진단일", "진단일자", "확진일", "검안일", "diagnosis", "diagnosed on", "confirmed on"],
  org: ["진단기관", "의료기관", "신고기관", "기관", "organisation", "organization", "institution", "diagnosing institution", "diagnosing hospital", "hospital", "clinic"],
  reporter: ["신고의무자", "신고자", "보고자", "의무자", "reporter", "notifier", "reporting officer"],
  disease: ["감염병명", "질환명", "병명", "감염병", "disease", "condition", "pathogen name"],
  cls: ["급", "감염병급", "급수", "구분", "class", "group", "tier"],
  sentinel: ["표본감시", "표본감시기관", "표본감시여부", "sentinel", "sentinel site", "sentinel surveillance"],
  pathogen: ["병원체확인", "병원체검사", "검사결과", "확인", "pathogen", "lab confirmed", "laboratory"],
  reportAt: ["신고일", "신고일시", "신고날", "reported on", "reported", "report date", "date reported"],
  channel: ["신고경로", "신고방법", "경로", "channel", "report channel", "method"],
  firstcall: ["선구두신고", "구두신고", "선통보", "전화통보", "first call", "oral notice", "phone notice"],
  receipt: ["보건소접수일", "보건소접수", "접수일", "receipt", "received on", "health centre receipt"],
  province: ["시도보고일", "시·도보고일", "시도보고", "province report", "provincial report", "province"],
  kdca: ["질병청보고일", "질병관리청보고일", "질병청보고", "kdca", "kdca report", "national report"],
  roster: ["명부등재", "명부", "등재", "roster", "register entry", "listed"],
  epi: ["역학조사착수일", "역학조사일", "역학조사", "epi", "investigation", "investigation start"],
  contacts: ["접촉자수", "접촉자", "contacts", "number of contacts"],
  action: ["조사결과조치", "조치", "결과조치", "action taken", "measures", "outcome"],
  isolate: ["격리여부", "격리", "isolation", "isolated"],
  isolateFrom: ["격리일", "격리시작일", "isolated on", "isolation start"],
  isolateTo: ["격리해제일", "해제일", "release", "released on", "isolation end"],
  place: ["격리장소", "감염병관리시설", "입원", "place", "facility", "isolation place"],
  adverse: ["이상반응", "예방접종이상반응", "adverse", "adverse event", "aefi"],
  retention: ["보존기간", "보존연한", "retention", "retention period", "retention (yr)"],
  secret: ["비공개", "비공개여부", "민감", "confidential", "restricted", "sensitive"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const YES_WORD = /(예|있음|완료|확인|등재|y|yes|done|confirmed|listed|checked)/i;
const NO_WORD = /(아니오|없음|미|no|not|none|missing|absent|unlisted)/i;

const CLASS_ALIASES = [
  { key: 1, rx: /(제?\s*1\s*급|1\s*군|1급|class\s*1|tier\s*1|group\s*1|first)/i },
  { key: 2, rx: /(제?\s*2\s*급|2\s*군|2급|class\s*2|tier\s*2|group\s*2|second)/i },
  { key: 3, rx: /(제?\s*3\s*급|3\s*군|3급|class\s*3|tier\s*3|group\s*3|third)/i },
  { key: 4, rx: /(제?\s*4\s*급|4\s*군|4급|class\s*4|tier\s*4|group\s*4|fourth)/i },
];

const IMMEDIATE = /(즉시|긴급|immediate|urgent)/i;

export function classOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  if (IMMEDIATE.test(s)) return 1;
  for (const c of CLASS_ALIASES) if (c.rx.test(s)) return c.key;
  return null;
}

export function parseNumber(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).replace(/[,\s원년개월일명]/g, "").replace(/[^0-9.\-]/g, "");
  if (s === "" || s === "-" || s === ".") return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/^(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})일?/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})[-./](\d{1,2})$/);
  if (m) return Date.UTC(2026, +m[1] - 1, +m[2]);
  return null;
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

export function daysBetween(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return null;
  return Math.round((b - a) / 86400000);
}

export function hasText(raw) {
  const s = norm(raw);
  return s !== "" && !NONE.test(low(s));
}

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const cands = [["\t", (line.match(/\t/g) || []).length], [",", (line.match(/,/g) || []).length], [";", (line.match(/;/g) || []).length]];
  cands.sort((a, b) => b[1] - a[1]);
  return cands[0][1] > 0 ? cands[0][0] : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.disease === undefined && map.diag === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const cls = classOf(row.clsRaw);
  const onset = parseDate(row.onsetRaw);
  const diag = parseDate(row.diagRaw);
  const reportAt = parseDate(row.reportAtRaw);
  const firstcall = parseDate(row.firstcallRaw);
  const receipt = parseDate(row.receiptRaw);
  const province = parseDate(row.provinceRaw);
  const kdca = parseDate(row.kdcaRaw);
  const epi = parseDate(row.epiRaw);
  const isolateFrom = parseDate(row.isolateFromRaw);
  const isolateTo = parseDate(row.isolateToRaw);
  const retention = parseNumber(row.retentionRaw);
  const contacts = parseNumber(row.contactsRaw);

  const reportGap = daysBetween(diag, reportAt);
  const epiGap = daysBetween(reportAt, epi);
  const isolateDays = daysBetween(isolateFrom, isolateTo);
  const isolateAge = isolateFrom === null ? null : daysBetween(isolateFrom, TODAY);

  const sentinelText = norm(row.sentinelRaw);
  const sentinel = YES_WORD.test(sentinelText) && !NO_WORD.test(sentinelText);
  const pathogenText = norm(row.pathogenRaw);
  const pathogen = YES_WORD.test(pathogenText) && !NO_WORD.test(pathogenText);
  const rosterText = norm(row.rosterRaw);
  const roster = YES_WORD.test(rosterText) && !NO_WORD.test(rosterText);
  const isolateText = norm(row.isolateRaw);
  const isolated = /(예|격리|입원|y|yes|isolated|admitted)/i.test(isolateText) && !NO_WORD.test(isolateText);
  const secretText = norm(row.secretRaw);
  const confidential = /(비공개|비밀|민감|confidential|restricted|sensitive)/i.test(secretText) && !/^(공개|open|public)$/i.test(secretText);
  const adverseText = norm(row.adverseRaw);
  const adverse = /(예|있|발생|y|yes|reported)/i.test(adverseText) && !NO_WORD.test(adverseText);
  const channel = norm(row.channelRaw);
  const oral = /(구두|전화|유선|oral|phone|call|verbal)/i.test(channel);

  const limit = cls === 1 ? LIMITS.immediateDays : cls === 2 || cls === 3 ? LIMITS.day1Days : cls === 4 ? LIMITS.day4Days : null;
  const epiLimit = cls ? LIMITS.epiDays[cls] : 7;

  return {
    cls, onset, diag, reportAt, firstcall, receipt, province, kdca, epi, isolateFrom, isolateTo, retention, contacts,
    reportGap, epiGap, isolateDays, isolateAge, limit, epiLimit, sentinel, pathogen, roster, isolated, confidential, adverse, channel, oral,
    hasNo: hasText(row.noRaw), hasOnset: onset !== null, hasDiag: diag !== null,
    hasOrg: hasText(row.orgRaw), hasReporter: hasText(row.reporterRaw), hasDisease: hasText(row.diseaseRaw),
    hasReport: reportAt !== null, hasFirstcall: firstcall !== null, hasReceipt: receipt !== null,
    hasProvince: province !== null, hasKdca: kdca !== null, hasEpi: epi !== null,
    hasIsolateDate: isolateFrom !== null, hasRelease: isolateTo !== null, hasPlace: hasText(row.placeRaw),
    hasAction: hasText(row.actionRaw), hasContacts: contacts !== null,
    reportMissing: reportAt === null,
    reportBefore: reportGap !== null && reportGap < 0,
    reportLate: reportGap !== null && limit !== null && reportGap > limit,
    reportFuture: reportAt !== null && reportAt > TODAY,
    firstcallMissing: cls === 1 && firstcall === null,
    firstcallAfter: cls === 1 && firstcall !== null && reportAt !== null && firstcall > reportAt,
    epiMissing: epi === null,
    epiLate: epiGap !== null && epiGap > epiLimit,
    epiBefore: epiGap !== null && epiGap < 0,
    retentionMissing: retention === null,
    retentionZero: retention !== null && retention <= 0,
    confidentialMissing: !confidential,
    sentinelMissing: cls === 4 && !hasText(row.sentinelRaw),
    pathogenMissing: cls !== null && cls !== 4 && !hasText(row.pathogenRaw),
    reportNeedsProvince: cls !== null && cls <= 3 && province === null,
    reportNeedsKdca: cls !== null && cls <= 2 && kdca === null,
    isolateNoDate: isolated && isolateFrom === null,
    isolateNoPlace: isolated && !hasText(row.placeRaw),
    isolateNoRelease: isolated && isolateFrom !== null && isolateTo === null,
    isolateLong: isolated && isolateFrom !== null && isolateTo === null && isolateAge !== null && isolateAge > LIMITS.isolateOpen,
    isolateBefore: isolateDays !== null && isolateDays < 0,
    pendingReport: reportAt === null,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

const BLOCKING = ["report_missing", "report_late_1", "report_late_23", "firstcall_missing", "epi_missing"];

/* ── 판정 ─────────────────────────────────────────────── */
export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    const list = Array.isArray(row) ? row : row == null ? [] : [row];
    for (const v of list) if (!f.rows.includes(v)) f.rows.push(v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.diseaseRaw || r.noRaw || `#${r.i}` };

    /* 1 — 환자·진단 기록 */
    if (!c.hasNo) { flag("case", r.i); add("no_missing", "low", r.i, who); }
    if (!c.hasDisease) { flag("case", r.i); add("disease_missing", "med", r.i, who); }
    if (!c.hasDiag) { flag("case", r.i); add("diag_missing", "high", r.i, who); }
    else if (!c.hasOnset) { flag("case", r.i); add("onset_missing", "low", r.i, who); }
    if (!c.hasOrg) { flag("case", r.i); add("org_missing", "med", r.i, who); }
    if (!c.hasReporter) { flag("case", r.i); add("reporter_missing", "med", r.i, who); }

    /* 2 — 급·병원체 */
    if (c.cls === null) { flag("class", r.i); add("class_unknown", "high", r.i, who); }
    else if (c.pathogenMissing) { flag("class", r.i); add("pathogen_missing", "low", r.i, { sample: who.sample, cls: c.cls }); }
    if (c.sentinelMissing) { flag("class", r.i); add("sentinel_missing", "low", r.i, who); }

    /* 3 — 급별 신고 기한 */
    if (c.reportMissing) { flag("deadline", r.i); add("report_missing", "high", r.i, who); }
    else if (c.reportBefore) { flag("deadline", r.i); add("report_before", "high", r.i, who); }
    else if (c.reportFuture) { flag("deadline", r.i); add("report_future", "med", r.i, { sample: who.sample, value: fmtDate(c.reportAt) }); }
    else if (c.reportLate) {
      flag("deadline", r.i);
      const code = c.cls === 1 ? "report_late_1" : c.cls === 2 || c.cls === 3 ? "report_late_23" : "report_late_4";
      add(code, c.cls === 4 ? "med" : "high", r.i, { sample: who.sample, days: c.reportGap, cls: c.cls });
    }

    /* 4 — 1급 선구두신고 */
    if (c.firstcallMissing) { flag("firstcall", r.i); add("firstcall_missing", "high", r.i, who); }
    else if (c.firstcallAfter) { flag("firstcall", r.i); add("firstcall_after", "med", r.i, who); }

    /* 5 — 접수·상급 보고·명부 */
    if (!c.hasReceipt) { flag("report", r.i); add("receipt_missing", "med", r.i, who); }
    if (c.reportNeedsProvince) { flag("report", r.i); add("province_missing", "low", r.i, { sample: who.sample, cls: clsLabel(c.cls) }); }
    if (c.reportNeedsKdca) { flag("report", r.i); add("kdca_missing", "med", r.i, { sample: who.sample, cls: clsLabel(c.cls) }); }
    if (!c.roster) { flag("report", r.i); add("roster_missing", "med", r.i, who); }

    /* 6 — 역학조사 */
    if (c.epiMissing) {
      flag("epi", r.i);
      add("epi_missing", c.cls !== null && c.cls <= 2 ? "high" : "low", r.i, { sample: who.sample, cls: c.cls });
    } else if (c.epiBefore) { flag("epi", r.i); add("epi_before", "med", r.i, who); }
    else if (c.epiLate) { flag("epi", r.i); add("epi_late", "med", r.i, { sample: who.sample, days: c.epiGap, cls: c.cls }); }
    if (c.cls !== null && c.cls <= 2 && !c.hasContacts) { flag("epi", r.i); add("contacts_missing", "med", r.i, who); }
    if (c.hasEpi && !c.hasAction) { flag("epi", r.i); add("action_missing", "low", r.i, who); }

    /* 7 — 격리·입원 */
    if (c.isolated) {
      if (c.isolateNoDate) { flag("isolate", r.i); add("isolate_no_date", "high", r.i, who); }
      if (c.isolateNoPlace) { flag("isolate", r.i); add("isolate_no_place", "med", r.i, who); }
      if (c.isolateLong) { flag("isolate", r.i); add("isolate_long", "med", r.i, { sample: who.sample, days: c.isolateAge }); }
      else if (c.isolateBefore) { flag("isolate", r.i); add("isolate_before", "high", r.i, who); }
    }

    /* 8 — 표본감시·보존 */
    if (c.retentionMissing) { flag("keep", r.i); add("retention_missing", "low", r.i, who); }
    else if (c.retentionZero) { flag("keep", r.i); add("retention_zero", "med", r.i, { sample: who.sample, value: c.retention }); }
    if (c.confidentialMissing) { flag("keep", r.i); add("secret_missing", "med", r.i, who); }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasNo) lost += 1;
    if (!c.hasDisease) lost += 2;
    if (!c.hasDiag) lost += 3;
    else if (!c.hasOnset) lost += 1;
    if (!c.hasOrg) lost += 2;
    if (!c.hasReporter) lost += 2;
    if (c.cls === null) lost += 4;
    else if (c.pathogenMissing) lost += 1;
    if (c.sentinelMissing) lost += 1;
    if (c.reportMissing) lost += 5;
    else if (c.reportBefore) lost += 4;
    else if (c.reportFuture) lost += 2;
    else if (c.reportLate) lost += c.cls === 4 ? 2 : 5;
    if (c.firstcallMissing) lost += 4;
    else if (c.firstcallAfter) lost += 2;
    if (!c.hasReceipt) lost += 2;
    if (c.reportNeedsProvince) lost += 1;
    if (c.reportNeedsKdca) lost += 2;
    if (!c.roster) lost += 2;
    if (c.epiMissing) lost += c.cls !== null && c.cls <= 2 ? 4 : 1;
    else if (c.epiBefore) lost += 2;
    else if (c.epiLate) lost += 2;
    if (c.cls !== null && c.cls <= 2 && !c.hasContacts) lost += 2;
    if (c.hasEpi && !c.hasAction) lost += 1;
    if (c.isolated) {
      if (c.isolateNoDate) lost += 4;
      if (c.isolateNoPlace) lost += 2;
      if (c.isolateLong) lost += 2;
      else if (c.isolateBefore) lost += 4;
    }
    if (c.retentionMissing) lost += 1;
    else if (c.retentionZero) lost += 2;
    if (c.confidentialMissing) lost += 2;

    const rowFlags = {};
    for (const a of AXES) rowFlags[a.key] = flags[a.key].has(r.i);
    rowScore.push({
      i: r.i,
      title: r.diseaseRaw || r.noRaw || `#${r.i}`,
      kind: c.cls,
      score: Math.max(0, round1(100 - lost)),
      flags: rowFlags,
      cells: {
        no: r.noRaw,
        disease: r.diseaseRaw,
        cls: c.cls,
        diag: c.diag,
        report: c.reportAt,
        reportGap: c.reportGap,
        limit: c.limit,
        epi: c.epi,
        epiGap: c.epiGap,
        isolated: c.isolated,
        isolateFrom: c.isolateFrom,
        isolateTo: c.isolateTo,
        retention: c.retention,
      },
    });
  }

  const rank = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const medCount = findings.filter((f) => f.severity === "med").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const byClass = (n) => rowScore.filter((x) => x.kind === n).length;
  const worst = rowScore.slice().sort((x, y) => x.score - y.score)[0] || null;
  const stats = {
    rows: rows.length,
    c1: byClass(1), c2: byClass(2), c3: byClass(3), c4: byClass(4),
    reported: rowScore.filter((x) => x.cells.report !== null).length,
    late: rowScore.filter((x) => x.flags.deadline).length,
    epiDone: rowScore.filter((x) => x.cells.epi !== null).length,
    epiGapRows: rowScore.filter((x) => x.flags.epi).length,
    isolated: rowScore.filter((x) => x.cells.isolated).length,
    openIsolation: rowScore.filter((x) => x.cells.isolated && x.cells.isolateTo === null).length,
    retentionMissing: rowScore.filter((x) => x.cells.retention === null).length,
    axisRows: Object.fromEntries(AXES.map((a) => [a.key, flags[a.key].size])),
    findings: findings.length,
    highCount, medCount, lowCount,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    worst,
    worstRows: rowScore.filter((x) => x.score < 75).length,
  };
  const blocked = findings.some((f) => f.severity === "high" && BLOCKING.includes(f.code));
  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band: bandOf(score, blocked),
    blocked,
    axes,
    findings,
    rows: rowScore,
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

function clsLabel(n) {
  return n === null || n === undefined ? "—" : `${n}급`;
}

export function stageOf(row) {
  const c = classifyRow(row);
  const out = {};
  out.case = c.hasNo && c.hasDisease && c.hasDiag && c.hasOrg && c.hasReporter;
  out.class = c.cls !== null && (c.cls === 4 ? true : !c.pathogenMissing);
  out.deadline = !c.reportMissing && !c.reportBefore && !c.reportFuture && !c.reportLate;
  out.firstcall = c.cls !== 1 ? true : (c.hasFirstcall && !c.firstcallAfter);
  out.report = c.hasReceipt && !c.reportNeedsProvince && !c.reportNeedsKdca && c.roster;
  out.epi = !c.epiMissing && !c.epiLate && !c.epiBefore && !(c.cls !== null && c.cls <= 2 && !c.hasContacts);
  out.isolate = !c.isolated || (!c.isolateNoDate && !c.isolateNoPlace && !c.isolateLong && !c.isolateBefore);
  out.keep = !c.retentionMissing && !c.retentionZero && !c.confidentialMissing;
  return out;
}

export function rowVerdict(row) {
  const st = stageOf(row);
  for (const a of AXES) if (!st[a.key]) return a.key;
  return "clear";
}

export function toCsv(result) {
  const head = ["행", "사례번호", "감염병명", "급", "진단일", "신고일", "진단→신고(일)", "역학조사", "격리", "보존기간", "판정", "점수"];
  const lines = [head.join(",")];
  const q = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  for (const r of result && result.rows ? result.rows : []) {
    lines.push([
      r.i, r.cells.no, r.cells.disease, r.kind === null ? "" : `${r.kind}급`,
      r.cells.diag === null ? "" : fmtDate(r.cells.diag),
      r.cells.report === null ? "" : fmtDate(r.cells.report),
      r.cells.reportGap === null ? "" : r.cells.reportGap,
      r.cells.epi === null ? "" : fmtDate(r.cells.epi),
      r.cells.isolated ? (r.cells.isolateTo === null ? "격리 중" : `${fmtDate(r.cells.isolateFrom)}~${fmtDate(r.cells.isolateTo)}`) : "아니오",
      r.cells.retention === null ? "" : r.cells.retention,
      r.flags ? Object.keys(r.flags).filter((k) => r.flags[k]).join(" ") : "", r.score,
    ].map(q).join(","));
  }
  return lines.join("\n") + "\n";
}
