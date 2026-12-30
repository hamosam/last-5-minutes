export const ASSETS = {
  bg: {
    sunset: './assets/bg/bg_classroom_sunset.png',
    night: './assets/bg/bg_classroom_night.png',
    chalkboard: './assets/bg/bg_chalkboard.png',
    window: './assets/bg/bg_window_sunset.png',
  },
  char: {
    smile: './assets/char/teacher_smile.png',
    empathy: './assets/char/teacher_empathy.png',
    laugh: './assets/char/teacher_laugh.png',
    proud: './assets/char/teacher_proud.png',
  },
};

export const CHALK_PRESETS = [
  '끝없는 공문',
  '예고 없는 민원',
  '칼칼한 목 통증',
  '생활지도와 갈등',
  '끝없는 야근',
  '나이스·생기부',
  '쉬는 시간 실종',
  '학부모 상담',
];

export function formatTeacherName(rawName) {
  const name = (rawName || '').trim();
  if (!name || name === '선생님') return '선생님';
  if (/(선생님|쌤|님)$/.test(name)) return name;
  return `${name} 선생님`;
}

export const PHARMACY_QUESTIONS = [
  {
    id: 'battery',
    question: '지금 선생님 멘탈 배터리 잔량은 어느 정도예요?',
    emotion: 'empathy',
    options: [
      { id: 'red', label: '1% 빨간불 (지금 당장 충전기 필요)', short: '1% 빨간불' },
      { id: 'low', label: '15% 절전모드 (일단 버티는 중)', short: '15% 절전모드' },
      { id: 'half', label: '50% 그럭저럭 (방학 생각에 살아남)', short: '50% 그럭저럭' },
    ],
  },
  {
    id: 'part',
    question: '올해 1년 동안 제일 혹사당한 곳은 어디예요?',
    emotion: 'empathy',
    options: [
      { id: 'voice', label: '목소리 (조용히 하자만 만 번 외침)', short: '목소리' },
      { id: 'body', label: '허리와 어깨 (서서 수업하고 앉아서 공문)', short: '허리와 어깨' },
      { id: 'patience', label: '인내심 (참을 인을 수십 번 삼킴)', short: '인내심' },
    ],
  },
  {
    id: 'wish',
    question: '방학이 시작되면 가장 먼저 하고 싶은 건요?',
    emotion: 'smile',
    options: [
      { id: 'sleep', label: '알람 끄고 해 중천에 뜰 때까지 늦잠', short: '알람 끄고 늦잠' },
      { id: 'blank', label: '아무 생각 없이 멍때리며 뒹굴기', short: '아무 생각 없이 멍때리기' },
      { id: 'food', label: '맛있는 거 먹으러 훌쩍 떠나기', short: '맛있는 거 먹으러 떠나기' },
    ],
  },
];

export function generatePrescription(answers) {
  const { battery, part, wish } = answers;

  const primaryMed =
    battery === 'red'
      ? { name: '완벽주의 내려놓기 500mg', desc: '하루 3번, 잘하려는 마음을 잠시 서랍에 넣어두세요.' }
      : battery === 'low'
        ? { name: '학교 생각 금지 연고', desc: '문득 교실이 떠오를 때마다 관자놀이에 톡톡 발라주세요.' }
        : { name: '여유 한 스푼 비타민', desc: '잘 버텨낸 나에게 따뜻한 칭찬 한 마디와 함께 복용하세요.' };

  const secondaryMed =
    part === 'voice'
      ? { name: '묵언수행 꿀차 시럽', desc: '방학 첫 사흘은 크게 말하지 말고 속삭이듯 지내기.' }
      : part === 'body'
        ? { name: '어깨 뭉침 해방 파스', desc: '따뜻한 물에 몸 담그고 무거운 가방은 현관에 두기.' }
        : { name: '마음 근육 이완제', desc: '억지로 웃지 않아도 괜찮은 시간 충분히 확보하기.' };

  const tertiaryMed =
    wish === 'sleep'
      ? { name: '오전 7시 알람 해제 패치', desc: '눈 떠지는 시간이 곧 기상 시간입니다.' }
      : wish === 'blank'
        ? { name: '생산성 0% 허용 캡슐', desc: '아무것도 안 해도 죄책감 들지 않는 특효약.' }
        : { name: '평일 낮 카페인·맛집 처방', desc: '급식 시간 말고, 내가 먹고 싶은 걸 천천히 먹기.' };

  const oneLiner =
    battery === 'red'
      ? `${primaryMed.name} + ${tertiaryMed.name}`
      : `${primaryMed.name} · ${secondaryMed.name}`;

  return {
    title:
      battery === 'red'
        ? '긴급 마음 회복 집중 처방전'
        : battery === 'low'
          ? '절전모드 해제 온기 처방전'
          : '수고한 교사를 위한 방학 처방전',
    meds: [primaryMed, secondaryMed, tertiaryMed],
    oneLiner,
    doctorNote:
      '올 한 해 아이들 챙기느라 본인 마음은 늘 뒷전이었죠. 이번 방학만큼은 오롯이 선생님 편으로만 지내시길 처방합니다.',
  };
}

export const COMFORT_MESSAGES = [
  '올해도 아이들 앞에서 웃느라 정말 고생 많으셨어요. 이제는 선생님 차례예요.',
  '누가 알아주지 않아도, 선생님이 교실에서 건넨 작은 다정함을 아이들은 평생 기억할 거예요.',
  '식은 커피 한 잔으로 버텨낸 아침들, 그 모든 날이 정말 대단했습니다.',
  '완벽한 교사가 아니어도 괜찮아요. 오늘도 교실을 지킨 것만으로 이미 충분합니다.',
  '목소리가 쉬도록 이름을 불러주던 1년이었네요. 방학엔 실컷 조용히 쉬세요.',
  '가끔은 무너지고 싶었던 날도 있었죠. 그래도 끝까지 자리 지켜낸 선생님, 정말 멋져요.',
  '생활기록부 문장 하나하나에 진심을 담느라 밤늦게까지 애쓰셨습니다.',
  '아이들이 자란 만큼, 사실 선생님도 올 한 해 더 단단하고 깊어졌어요.',
  '내일 아침엔 알람 소리 말고 햇살에 눈 뜨시길 진심으로 바랄게요.',
  '민원 전화 한 통에 하루가 무너졌던 날도 이제는 다 지난 일이에요. 털어내세요.',
  '교실 문 닫고 나서는 순간, 학교 걱정은 복도에 두고 가볍게 퇴근하세요.',
  '선생님 덕분에 올해 학교 가는 게 즐거웠다는 아이가 분명 있을 거예요.',
  '매일 30명의 마음을 살피느라 정작 내 마음은 못 돌봤죠. 오늘 밤엔 꼭 안아주세요.',
  '쉬는 시간 10분마저 아이들에게 내어주던 선생님, 방학엔 온종일 선생님 시간이에요.',
  '가르치는 일은 늘 보이지 않는 씨앗을 심는 일이라 외롭지만, 분명 예쁘게 피어날 거예요.',
  '올 한 해 참을 인을 몇 번이나 새겼을까요. 이제 그 무거운 갑옷 좀 벗어두세요.',
  '화내고 돌아서서 자책했던 밤들도 다 아이들을 아끼는 마음에서 나온 거예요. 괜찮아요.',
  '선생님의 따뜻한 눈빛 하나가 어느 아이에게는 1년을 버티는 힘이 되었을 겁니다.',
  '밀린 공문도, 끝없는 연수도 잠시 멈춤! 오늘은 아무것도 안 하는 게 가장 잘하는 일이에요.',
  '다른 반 선생님도 사실 똑같이 힘들고 똑같이 흔들려요. 혼자가 아니에요, 우리.',
  '1년 동안 교탁 앞에서 서 있느라 고생한 두 다리에 따뜻한 휴식을 선물해 주세요.',
  '급하게 먹던 점심 말고, 방학엔 좋아하는 음식 천천히 꼭꼭 씹어 드세요.',
  '어제보다 조금 더 나은 수업을 고민했던 선생님의 밤을 응원합니다.',
  '작은 갈등 하나 풀려고 몇 시간을 이야기 나누던 그 정성, 하늘도 알고 아이들도 알아요.',
  '퇴근길 노을이 유독 예쁜 날이에요. 오늘만큼은 무거운 생각 없이 하늘만 보며 걸어가요.',
  '1년 치 출석부를 덮는 이 순간, 선생님 자신에게도 개근상 하나 꼭 주세요.',
  '잘하려다 지친 마음은 부끄러운 게 아니라 진심이었다는 증거예요.',
  '우리 내년에도 잘할 수 있을지 걱정은 나중에 해요. 지금은 그냥 잘 끝냈다는 것만 축하해요.',
  '교실 불을 끄는 소리가 올 한 해의 가장 멋진 마침표가 되길 바랍니다.',
  '수고했다는 말로는 다 담기지 않지만, 그래도 꼭 전하고 싶어요. 정말 수고 많으셨어요.',
  '방학 첫날엔 아무 계획도 세우지 말고 이불 속에서 실컷 게으름 피워요, 우리.',
  '아이들의 웃음소리 뒤에 늘 선생님의 보이지 않는 배려가 있었습니다. 감사해요.',
  '오늘 퇴근길엔 좋아하는 달달한 거 하나 꼭 사 들고 들어가세요. 그럴 자격 충분해요.',
  '텅 빈 교실에 남은 따뜻한 온기처럼, 선생님의 방학도 포근하게 채워지길 바라요.',
];

export const SAMPLE_CREDIT_TEACHERS = [
  '믹스커피 두 잔 쌤',
  '퇴근길 노을 쌤',
  '목캔디 필수 쌤',
  '방학만 기다린 쌤',
  '아아 수혈 쌤',
  '오늘도 참을인 쌤',
  '알람 끄고 싶은 쌤',
  '오후 4시의 햇살 쌤',
  '분필 가루 쌤',
  '쉬는시간 10분 쌤',
  '따뜻한 교탁 쌤',
  '창가 자리 쌤',
  '종이비행기 쌤',
  '칼퇴를 꿈꾸는 쌤',
  '겨울방학 만세 쌤',
  '초록 칠판 쌤',
  '운동장 노을 쌤',
  '따뜻한 보리차 쌤',
];

export function evaluateEnding({ completedCount, receiptData }) {
  const highCoffeeAndOvertime =
    receiptData && receiptData.coffee >= 120 && receiptData.overtime >= 45;

  if (highCoffeeAndOvertime) {
    return {
      code: 'HIDDEN END',
      badgeColor: 'from-amber-700 to-stone-800',
      title: '식은 커피의 기사단',
      subtitle: '수많은 야근과 식어 버린 커피로 교실을 지켜낸 진정한 베테랑의 퇴근.',
      closingLine:
        '올해는 정말 치열하게 버텨내셨네요. 방학 첫날만큼은 갓 내린 따뜻한 커피를 천천히 마셔요, 우리.',
      stampText: '열정 정산 끝',
    };
  }

  if (completedCount === 4) {
    return {
      code: 'TRUE END',
      badgeColor: 'from-amber-400 to-orange-500',
      title: '완벽한 방학의 시작',
      subtitle: '비우고, 돌보고, 정산하고, 나누며 2026년을 온전히 매듭지었습니다.',
      closingLine:
        '교실의 불은 꺼졌지만, 선생님의 방학은 지금부터 환하게 켜졌어요. 1년 동안 정말 고생 많으셨습니다!',
      stampText: '문단속 완료',
    };
  }

  return {
    code: 'SWEET END',
    badgeColor: 'from-indigo-400 to-amber-400',
    title: '내일의 나를 믿으며',
    subtitle: '다 털어내지 못해도 괜찮아요. 따뜻한 쉼표 하나 찍고 가볍게 나서는 퇴근길.',
    closingLine:
      '잠시 숨 고르는 이 5분이 선생님께 작은 숨구멍이 되었길 바라요. 오늘 밤은 푹 쉬세요!',
    stampText: '퇴근 승인',
  };
}
