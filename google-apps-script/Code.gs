/**
 * 빈 교실의 마지막 5분 — Google Apps Script 백엔드 (Code.gs)
 *
 * 1. 구글 스프레드시트 열기 -> [확장 프로그램] -> [Apps Script]
 * 2. 이 코드를 붙여넣고 저장
 * 3. [배포] -> [새 배포] -> 유형: [웹 앱]
 *    - 다음 사용자 권한으로 실행: 나
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 4. 발급된 웹 앱 URL을 프로젝트 루트의 .env 파일 VITE_GAS_URL 에 붙여넣기
 */

const SHEET_NAME = 'Messages';

const SEED_ROWS = [
  ['2026-12-28T09:10:00.000Z', '믹스커피 두 잔 쌤', '올해도 아이들 앞에서 웃느라 정말 고생 많으셨어요. 이제는 선생님 차례예요.', true],
  ['2026-12-28T11:30:00.000Z', '퇴근길 노을 쌤', '식은 커피 한 잔으로 버텨낸 아침들, 그 모든 날이 정말 대단했습니다.', true],
  ['2026-12-29T14:20:00.000Z', '목캔디 필수 쌤', '목소리가 쉬도록 이름을 불러주던 1년이었네요. 방학엔 실컷 조용히 쉬세요.', true],
  ['2026-12-29T17:05:00.000Z', '방학만 기다린 쌤', '교실 문 닫고 나서는 순간, 학교 걱정은 복도에 두고 가볍게 퇴근하세요.', true],
  ['2026-12-30T08:45:00.000Z', '오후 4시의 햇살 쌤', '매일 아이들 마음 살피느라 정작 내 마음은 뒷전이었죠. 오늘 밤엔 꼭 안아주세요.', true],
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['timestamp', 'name', 'message', 'includeCredit']);
    SEED_ROWS.forEach(function (row) {
      sheet.appendRow(row);
    });
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function readAllRows(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const name = String(row[1] || '').trim();
    const message = String(row[2] || '').trim();
    const includeCredit = row[3] !== false && String(row[3]).toLowerCase() !== 'false';
    if (message || name) {
      rows.push({
        timestamp: row[0],
        name: name || '익명의 선생님',
        message: message,
        includeCredit: includeCredit,
      });
    }
  }
  return rows;
}

function pickRandomReply(rows, excludeName, excludeMessage) {
  const candidates = rows.filter(function (r) {
    if (!r.message) return false;
    if (excludeMessage && r.message === excludeMessage) return false;
    if (excludeName && r.name === excludeName && rows.length > 1) return false;
    return true;
  });
  const pool = candidates.length > 0 ? candidates : rows.filter(function (r) { return !!r.message; });
  if (pool.length === 0) return null;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return {
    message: chosen.message,
    fromName: chosen.name || '익명의 선생님',
  };
}

function extractCreditNames(rows) {
  const seen = {};
  const names = [];
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (!r.includeCredit) continue;
    const n = String(r.name || '').trim();
    if (!n || n === '선생님' || n === '익명의 선생님') continue;
    if (!seen[n]) {
      seen[n] = true;
      names.push(n);
    }
  }
  return names;
}

// GET: 엔딩 크레딧 명단 또는 랜덤 쪽지 조회
function doGet(e) {
  try {
    const sheet = getOrCreateSheet();
    const rows = readAllRows(sheet);
    const action = (e && e.parameter && e.parameter.action) || 'all';

    if (action === 'credits') {
      return jsonResponse({ ok: true, credits: extractCreditNames(rows) });
    }

    if (action === 'random') {
      const excludeName = (e && e.parameter && e.parameter.excludeName) || '';
      return jsonResponse({ ok: true, reply: pickRandomReply(rows, excludeName, '') });
    }

    return jsonResponse({
      ok: true,
      credits: extractCreditNames(rows),
      reply: pickRandomReply(rows, '', ''),
      totalCount: rows.length,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

// POST: 새 위로 쪽지 저장 + 다른 선생님 쪽지 1개 랜덤 반환
function doPost(e) {
  try {
    const sheet = getOrCreateSheet();
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const body = JSON.parse(raw);

    const name = String(body.name || '선생님').trim().slice(0, 20);
    const message = String(body.message || '').trim().slice(0, 120);
    const includeCredit = body.includeCredit !== false;

    const existingRows = readAllRows(sheet);

    if (message || (includeCredit && body.creditOnly)) {
      sheet.appendRow([new Date().toISOString(), name, message, includeCredit]);
    }

    const reply = pickRandomReply(existingRows, name, message);
    return jsonResponse({
      ok: true,
      saved: !!message,
      reply: reply,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
