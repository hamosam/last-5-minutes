import {
  COMFORT_MESSAGES,
  SAMPLE_CREDIT_TEACHERS,
  formatTeacherName,
} from '../data/gameData';

const GAS_URL = (import.meta.env.VITE_GAS_URL || '').trim();
const LOCAL_MESSAGES_KEY = 'last5min_my_messages';
const LOCAL_CREDITS_KEY = 'last5min_credit_names';

function saveLocalMessage({ name, message, includeCredit }) {
  try {
    const prev = JSON.parse(localStorage.getItem(LOCAL_MESSAGES_KEY) || '[]');
    const next = [...prev, { name, text: message, at: new Date().toISOString() }];
    localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(next.slice(-30)));

    if (includeCredit && name && name !== '선생님') {
      const prevNames = JSON.parse(localStorage.getItem(LOCAL_CREDITS_KEY) || '[]');
      const formatted = formatTeacherName(name);
      if (!prevNames.includes(formatted)) {
        localStorage.setItem(
          LOCAL_CREDITS_KEY,
          JSON.stringify([formatted, ...prevNames].slice(0, 60))
        );
      }
    }
  } catch {
    // Ignore storage quota errors
  }
}

function getLocalFallbackReply() {
  const randomMsg =
    COMFORT_MESSAGES[Math.floor(Math.random() * COMFORT_MESSAGES.length)];
  const randomTeacher =
    SAMPLE_CREDIT_TEACHERS[
      Math.floor(Math.random() * SAMPLE_CREDIT_TEACHERS.length)
    ];
  return {
    message: randomMsg,
    fromName: randomTeacher,
    source: 'local',
  };
}

/**
 * 위로 쪽지를 Google Apps Script(또는 로컬)에 저장하고,
 * 다른 선생님의 랜덤 위로 쪽지 1개를 받아옵니다.
 */
export async function sendAndFetchRandomReply({
  name,
  message,
  includeCredit = true,
}) {
  const formattedName = formatTeacherName(name);
  saveLocalMessage({ name: formattedName, message, includeCredit });

  if (!GAS_URL) {
    return getLocalFallbackReply();
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    // Use text/plain to avoid CORS preflight with Google Apps Script Web Apps
    const res = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        name: formattedName,
        message,
        includeCredit,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await res.json();
    if (data && data.ok && data.reply && data.reply.message) {
      return {
        message: data.reply.message,
        fromName: data.reply.fromName || '익명의 선생님',
        source: 'gas',
      };
    }
  } catch (err) {
    console.warn('GAS POST fallback to local sample:', err);
  }

  return getLocalFallbackReply();
}

/**
 * 엔딩 화면에서 '엔딩 크레딧에 내 이름도 올리기'를 선택한 경우에만
 * Google Apps Script(및 로컬)에 선생님 이름을 등록합니다.
 */
export async function registerCreditName(name) {
  const formattedName = formatTeacherName(name);
  if (!formattedName || formattedName === '선생님') return false;

  try {
    const prevNames = JSON.parse(localStorage.getItem(LOCAL_CREDITS_KEY) || '[]');
    if (!prevNames.includes(formattedName)) {
      localStorage.setItem(
        LOCAL_CREDITS_KEY,
        JSON.stringify([formattedName, ...prevNames].slice(0, 60))
      );
    }
  } catch {
    // Ignore storage errors
  }

  if (!GAS_URL) return true;

  try {
    await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        name: formattedName,
        message: '',
        includeCredit: true,
        creditOnly: true,
      }),
    });
    return true;
  } catch (err) {
    console.warn('GAS credit register failed:', err);
    return false;
  }
}

/**
 * 엔딩 크레딧에 올라갈 '2026년 수고한 선생님들' 명단을 불러옵니다.
 * Google Apps Script 실데이터 + 로컬 기록 + 예시 명단을 중복 없이 합칩니다.
 */
export async function fetchCreditTeachers(currentTeacherName) {
  let remoteNames = [];

  if (GAS_URL) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const sep = GAS_URL.includes('?') ? '&' : '?';
      const res = await fetch(`${GAS_URL}${sep}action=credits`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.credits)) {
        remoteNames = data.credits;
      }
    } catch (err) {
      console.warn('GAS credits fetch fallback to local sample:', err);
    }
  }

  let localNames = [];
  try {
    localNames = JSON.parse(localStorage.getItem(LOCAL_CREDITS_KEY) || '[]');
  } catch {
    localNames = [];
  }

  const currentFormatted = formatTeacherName(currentTeacherName);
  const seen = new Set([currentFormatted]);
  const merged = [];

  const addUnique = (raw) => {
    const clean = (raw || '').trim();
    if (!clean || clean === '선생님' || clean === '익명의 선생님') return;
    if (!seen.has(clean)) {
      seen.add(clean);
      merged.push(clean);
    }
  };

  remoteNames.forEach(addUnique);
  localNames.forEach(addUnique);
  SAMPLE_CREDIT_TEACHERS.forEach(addUnique);

  return {
    currentTeacher: currentFormatted,
    fellowTeachers: merged,
    isLive: Boolean(GAS_URL && remoteNames.length > 0),
  };
}
