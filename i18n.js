/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Vigilbook — 신고가 하루를 넘기면, 조사도 하루를 잃는다": "Vigilbook — a report a day late is an investigation a day late",
"신고 대장 넣기로 바로 가기": "Skip to the register",
"Vigilbook 홈": "Vigilbook home",
"법정감염병 신고·역학조사 대장": "Notifiable disease notification register",
"주요 섹션": "Main sections",
"신고 대장": "Register",
"판정": "Verdict",
"사례별": "By case",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"신고가 하루를 넘기면,": "A report a day late",
"조사도 하루를 잃는다": "is an investigation a day late",
"감염병 대응은 진단 다음의 하루에서 갈립니다. 1급은 즉시, 2급과 3급은 24시간, 4급은 7일 안에 신고해야 하고, 1급은 신고서를 내기 전에 전화로 먼저 알려야 합니다. 신고는 보건소에서 시·도와 질병관리청으로 이어지고, 보건소는 명부를 남기며, 유행이 우려되면 지체 없이 역학조사가 시작됩니다. 이 도구는 기관의 신고 대장 한 장을 여덟 신호에 견주어, 기한을 넘긴 사례, 선구두신고가 빠진 1급, 역학조사가 시작되지 않은 사례, 격리 해제가 멈춘 사례를 행 번호로 먼저 짚습니다. 대장은 저장되지도 전송되지도 않습니다.": "A response is decided in the day after the diagnosis. Class 1 is reported at once, class 2 and 3 within 24 hours, class 4 within seven days, and a class 1 case is phoned through before the written report. The report runs from the health centre up to the province and the national agency, the health centre keeps a roster, and where spread is feared an investigation begins without delay. This tool sets an institution's notification register against eight signals and points, row by row, to the case reported late, the class 1 case with no call, the case with no investigation and the isolation left open. The register is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 신고 대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"표본 사례": "sample cases",
"판정 신호": "signals",
"대장 항목": "register fields",
"전송": "network",
"표본 신고 대장 판정 요약": "Sample notification register verdict summary",
"표본 · 가상 신고 대장 12건": "Sample · 12 fictional cases",
"12행 · 27열": "12 rows · 27 columns",
"지적 19건": "19 findings",
"사례별 판정 분포 — 정상 2 · 진단 기록 3 · 신고 기한 3 · 접수·보고 2 · 격리 2": "Verdict mix by case — clear 2 · case record 3 · deadline 3 · receipt or report 2 · isolation 2",
"정상 2": "Clear 2",
"진단 기록 3": "Case record 3",
"신고 기한 3": "Deadline 3",
"접수·보고 2": "Receipt or report 2",
"격리 2": "Isolation 2",
"사례": "Case",
"어긋난 자리": "Where it slips",
"중동호흡기증후군": "MERS",
"신고 기한": "Deadline",
"1급인데 진단 다음 날 신고, 선구두신고 없음": "Class 1 reported the next day, no call",
"수두": "Chickenpox",
"역학조사": "Investigation",
"신고 3일 뒤에 조사 착수, 명부 미등재": "Investigation 3 days after the report, no roster entry",
"A형간염": "Hepatitis A",
"접수·보고": "Receipt",
"보건소 접수일이 비어 있음": "No health centre receipt date",
"기한 초과 4건": "4 past due",
"역학조사 미착수 2건": "2 not investigated",
"격리 중 1건": "1 still isolated",
"01 — 신고 대장": "01 — Register",
"사례 하나에 한 줄이면 됩니다": "One line per case is enough",
"머리글 한 줄과 사례당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 진단일은 의사가 진단하거나 검안한 날, 신고일은 의료기관이 질병관리청이나 보건소에 신고한 날입니다. 급은 1급부터 4급까지로 적고, 1급은 선구두신고에 전화한 날을 적습니다. 격리는 시작일·해제일·장소를 함께 적습니다. 판정 기준일은 2026-12-10입니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per case. Commas and tabs are both read, and a table pasted from a spreadsheet works. The diagnosis date is the day a physician diagnosed or examined the body; the report date is the day the institution notified the national agency or the health centre. Write the class as 1 to 4, and for class 1 the day the case was phoned through. Isolation needs its start, release and place together. The reference date is 2026-12-10. The register is read only inside the browser.",
"대장 파일 고르기": "Choose a register file",
"표본 — 어긋난 대장": "Sample — a register that slips",
"표본 — 바로 선 대장": "Sample — a register in order",
"판정하기": "Judge it",
"비우기": "Clear",
"머리글 예 — 사례번호, 발생일, 진단일, 진단기관, 신고의무자, 감염병명, 급, 표본감시, 병원체확인, 신고일, 신고경로, 선구두신고, 보건소접수일, 시도보고일, 질병청보고일, 명부등재, 역학조사착수일, 접촉자수, 조사결과조치, 격리여부, 격리일, 격리해제일, 격리장소, 이상반응, 보존기간, 비공개, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — case no, onset, diagnosis, diagnosing institution, reporter, disease, class, sentinel, pathogen, reported on, channel, first call, health centre receipt, province report, KDCA report, roster, investigation start, contacts, action taken, isolation, isolated on, released on, isolation place, adverse event, retention, confidential, note. Column names may differ slightly; missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 대장은 신고가 제때 닿았음을 보여 주는가": "Does this register show the report arrived in time?",
"여덟 신호는 각각 다른 자리를 봅니다. 환자·진단 기록은 사례번호·병명·진단일·진단기관·신고의무자가 있는가, 급·병원체는 급을 알아보고 1~3급에 병원체 확인이 있는가, 신고 기한은 1급은 당일·2·3급은 24시간·4급은 7일 안에 신고했는가, 선구두신고는 1급에 전화 통보가 신고서보다 앞섰는가, 접수·보고는 보건소 접수와 시·도·질병관리청 보고, 명부 등재가 있는가, 역학조사는 신고 뒤 지체 없이 시작했는가, 격리는 시작일·해제일·장소가 있는가, 표본감시·보존은 4급 표본감시 표시와 보존기간·비공개가 있는가입니다. 각 신호는 그 신호에 걸린 사례의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks somewhere different. Case record: are the case number, disease, diagnosis date, institution and reporter there? Class and pathogen: is the class readable, and pathogen confirmation recorded for class 1–3? Deadline: was it reported the same day (class 1), within 24 hours (class 2–3) or within seven days (class 4)? First call: for class 1, did the phone call precede the written report? Receipt: are the health centre receipt, the provincial and national reports and the roster entry there? Investigation: did it start without delay after the report? Isolation: are the start, release and place there? Sentinel and retention: is the class 4 sentinel mark, the retention period and the confidentiality mark there? Each signal loses points in proportion to the cases it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What it found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 사례별": "03 — By case",
"어느 사례부터 확인할까": "Which case comes first",
"막대 하나가 사례 하나이고, 길이는 그 행에 진단·급·신고·선통보·접수·조사·격리·기록이 얼마나 붙었는지입니다. 그 아래 표가 이 도구의 중심입니다 — 진단일에서 신고일까지 며칠이었는지, 신고한 날부터 역학조사를 며칠 만에 시작했는지, 격리가 끝났는지, 보존기간을 나란히 놓고 확인이 필요한 칸을 붉게 표시합니다. 마지막 단계 판은 사례마다 여덟 단계를 놓고 대장에 기록이 있는 단계를 채웁니다.": "One bar is one case, and its length is how much of diagnosis, class, report, first call, receipt, investigation, isolation and records that row carries. The table underneath is the centre of the tool — how many days ran from diagnosis to report, how many days until the investigation began, whether the isolation closed, the retention period side by side, with the cells that need checking marked red. The stage board at the end lays out the eight stages for each case and fills the ones the register records.",
"사례별 완성도": "Completeness by case",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"기한 초과": "Past due",
"조사 미착수": "Not investigated",
"격리": "Isolation",
"보존기간 없음": "No retention",
"사례별 신고·조사·격리·보존": "Report, investigation, isolation and retention by case",
"급": "Class",
"진단→신고": "Diagnosis→report",
"보존": "Retention",
"단계 판 — 진단에서 기록까지": "Stage board — diagnosis to records",
"기록 있음": "Recorded",
"기록 없음": "Not recorded",
"어긋남·기한 지남": "Off or overdue",
"사례·급·신고일·판정": "Case, class, report date and verdict",
"문제 유형 필터": "Problem filter",
"기한": "Deadline",
"선통보": "Call",
"조사": "Investigation",
"신고일": "Report date",
"04 — 할 일": "04 — To do",
"이번 주에 볼 세 가지": "Three things this week",
"점수를 가장 많이 잃은 신호부터 정합니다. 기한을 넘긴 사례가 있다면 다음 진단부터 급에 맞는 시한을 정하고, 1급이라면 신고서보다 전화를 먼저 걸어 시각을 남깁니다. 역학조사가 시작되지 않았다면 신고 직후 조사반을 세우고 접촉자 수와 조치를 적습니다. 격리는 환자가 감염병환자가 아님이 인정되면 즉시 해제하고 해제일을 남깁니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 기록하세요.": "Start with the signal that lost the most points. If a case is past due, set the clock by class from the next diagnosis; for class 1, phone before the form and record the time. If no investigation began, set up the team right after the report and record the contacts and the action. Release an isolation as soon as the person is found not to be a case, and record the release. After fixing, run the same register again and note how the score and finding count moved.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 건 가운데 몇 건인지, 어떤 급과 기준일로 셈했는지를 함께 적습니다. 이 보고서는 진단이나 방역 조치를 새로 판단하지 않고, 신고 대장을 마감하기 전에 다시 볼 자리를 정리할 뿐입니다.": "It records how many out of how many, and which classes and reference date were used. The report does not judge a diagnosis or a measure; it lists what to look at again before the register is closed.",
"문장 복사": "Copy the text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it leaves alone",
"급에 따라 시한이 다르고, 1급은 전화가 먼저다": "The clock depends on the class; class 1 is a phone call first",
"「감염병의 예방 및 관리에 관한 법률」 제11조제3항은 보고를 받은 의료기관의 장과 감염병병원체 확인기관의 장이 제1급감염병은 즉시, 제2급·제3급감염병은 24시간 이내에, 제4급감염병은 7일 이내에 질병관리청장 또는 관할 보건소장에게 신고하도록 합니다. 1급은 신고서를 내기 전에 구두·전화로 먼저 알립니다. 이 도구는 진단일과 신고일 사이 날수를 급별 시한과 견주고, 1급에서 선구두신고가 비어 있거나 신고서보다 늦으면 따로 짚습니다. 진단일이 비어 있으면 시한을 셀 수 없다는 사실도 함께 남깁니다.": "Article 11(3) of the Infectious Disease Control and Prevention Act requires the head of the diagnosing institution, and of a pathogen confirmation laboratory, to notify the national agency or the district health centre immediately for class 1, within 24 hours for class 2 and 3, and within seven days for class 4. A class 1 case is phoned through before the written report. The tool compares the days between diagnosis and report with the class deadline, and marks a class 1 case whose call is missing or later than the report. A missing diagnosis date is recorded as making the deadline uncountable.",
"신고는 보건소에서 위로 이어지고, 명부가 남는다": "The report runs upward from the health centre, and a roster remains",
"신고를 받은 보건소장은 그 내용을 시장·군수·구청장에게 보고하고, 시·도지사는 질병관리청장에게, 시장·군수·구청장은 질병관리청장과 시·도지사에게 각각 보고합니다(제13조제1항). 보건소장은 신고받은 감염병환자등을 기록하고 그 명부를 관리해야 합니다(제15조). 그래서 이 도구는 보건소 접수일, 시·도 보고일, 1·2급의 질병관리청 보고일, 명부 등재를 각각 봅니다. 4급은 표본감시기관 여부에 따라 신고 방법이 달라지므로 표본감시 표시도 확인합니다(제11조제5항·제16조).": "The health centre that receives a report passes it to the city or county head, the province reports to the national agency, and the city or county reports to both (art. 13(1)). The health centre must record every notified patient and keep a roster (art. 15). The tool therefore looks separately at the health centre receipt, the provincial report, the national report for class 1 and 2, and the roster entry. For class 4 the route depends on whether the site is a sentinel, so that mark is checked too (arts. 11(5), 16).",
"조사는 지체 없이, 격리는 아니면 즉시 해제": "Investigate without delay; release an isolation at once if it is not a case",
"감염병이 유행할 우려가 있거나 발병 원인을 조사할 필요가 있으면 질병관리청장·시·도지사·시장·군수·구청장은 지체 없이 역학조사를 하고, 역학조사반을 둡니다(제18조). 이 도구는 1급은 신고 당일, 2급은 다음 날, 3·4급은 7일 안에 조사가 시작됐는지 봅니다. 격리·입원은 조사·진찰 결과에 따라 할 수 있고, 감염병환자가 아님이 인정되면 즉시 해제해야 하며(제42조제8항), 조치하는 공무원은 증표를 제시합니다(제42조제5항). 환자의 건강정보는 민감정보이므로 신고 기록의 공개 여부를 표시해야 합니다.": "Where an outbreak is feared or a cause needs investigating, the national agency, the province or the city conducts an epidemiological investigation without delay and keeps an investigation team (art. 18). The tool reads the investigation as due the same day for class 1, the next day for class 2, and within seven days for class 3 and 4. Isolation or admission follows the examination, and must be released at once when the person is found not to be a case (art. 42(8)); the officer carrying out the measure shows credentials (art. 42(5)). A patient's health information is sensitive, so the record's confidentiality must be marked.",
"낮은 점수는 “이 대장으로는 신고가 제때 닿았고 조사가 이어졌음이 확인되지 않는다”는 뜻입니다. 진단의 정확성이나 방역 조치의 적절성을 새로 판정하는 것이 아니며, 신고 의료기관·보건소·방역 당국의 판단이 우선합니다. 이 페이지는 감사나 평가가 아닙니다.": "A low score means this register does not establish that the report arrived in time and the investigation followed. It does not judge whether a diagnosis was right or a measure appropriate; the reporting institution, the health centre and the response agencies decide. This page is not an audit or an evaluation.",
"법정감염병 신고 대장의 진단·급·신고 기한·선구두신고·접수·상급 보고·역학조사·격리·보존을 여덟 신호와 견주어, 확인이 필요한 사례와 지난 시한을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that sets a notification register against eight signals — diagnosis, class, deadline, the first call, receipt and higher reports, investigation, isolation and retention — and points row by row to what needs checking and which deadline has passed. It neither stores the register nor sends it anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "How to use",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Changgi · MIT Licence · no personal data processed",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Vigilbook — a report a day late is an investigation a day late";
  var META_EN = {"og:locale": "en_US", "og:title": "A report a day late is an investigation a day late", "og:description": "Class 1 the same day, class 2–3 within 24 hours, class 4 within seven days. A notifiable disease register judged by eight signals.", "twitter:title": "Vigilbook — a report a day late is an investigation a day late", "twitter:description": "Deadlines, the class 1 phone call, the reporting chain, the investigation, isolation and retention, from one notification register.", "og:image:alt": "Vigilbook screen — eight signals on a notifiable disease register"};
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
