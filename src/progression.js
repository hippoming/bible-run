(function (global) {
  'use strict';

  const STORAGE_KEY = 'bible_run_progress_v2';
  const MAX_LEVEL = 5;
  const LEVEL_COSTS = [0, 40, 80, 130, 200]; // index = currentLevel (1->2: 40, 2->3: 80, ...)

  const EPISODES = [
    {
      id: 'ep1_david',
      number: 1,
      title: 'EP.1 다윗',
      subtitle: '양을 치던 소년에서 찬양하는 왕까지',
      heroMannaId: 'david',
      accent: '#2b7a4b',
      comingSoon: false,
      chapters: [
        {
          id: 'ch1_pasture',
          number: 1,
          title: '1장 · 푸른 초장',
          subtitle: '양치기 다윗의 찬양',
          bgmTitle: '선한 목자 되신 우리 주 (피아워십)',
          bgmSrc: 'assets/audio/bgm_stage1.mp3',
          bgAssets: {
            far: 'assets/eden_far.png',
            mid: 'assets/eden_mid.png',
            ground: 'assets/eden_ground.png'
          },
          bgThemeIndex: 0,
          accent: '#2b7a4b',
          comingSoon: false,
          stages: [
            {
              id: '1-1',
              code: '1-1',
              title: '푸른 초장의 아침',
              subtitle: '인트로 ~ 1후렴 · 기본 점프와 음표',
              startSec: 0.07,
              endSec: 57.0,
              speedScale: 0.94,
              hpDrainScale: 0.85,
              verse: { id: 'ps23_1', text: '여호와는 나의 목자시니 내게 부족함이 없으리로다', ref: '시편 23:1' },
              story: [
                { speaker: '양치기 다윗', text: '아침 햇살이 푸른 초장에 가득해요! 양 떼를 돌보며 하나님께 첫 찬양을 올려드릴 시간이에요.' },
                { speaker: '양치기 다윗', text: '여호와는 나의 목자시니 내게 부족함이 없으리로다 — 자, 찬양 박자에 맞춰 힘차게 달려볼까요?' }
              ]
            },
            {
              id: '1-2',
              code: '1-2',
              title: '쉴 만한 물가',
              subtitle: '1절 ~ 간주 · 먹구름 슬라이드 등장',
              startSec: 21.89,
              endSec: 92.0,
              speedScale: 1.0,
              hpDrainScale: 0.95,
              verse: { id: 'ps23_2', text: '그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다', ref: '시편 23:2' },
              story: [
                { speaker: '양치기 다윗', text: '저기 먹구름이 낮게 드리워졌네요! 당황하지 않고 몸을 낮춰 슬라이드로 지나가면 돼요.' },
                { speaker: '양치기 다윗', text: '주님이 쉴 만한 물가로 인도해 주실 걸 믿고 계속 나아가요!' }
              ]
            },
            {
              id: '1-3',
              code: '1-3',
              title: '의의 길로 인도하소서',
              subtitle: '2절 ~ 빌드업 · 2단 점프와 리듬 강화',
              startSec: 74.25,
              endSec: 154.0,
              speedScale: 1.06,
              hpDrainScale: 1.0,
              verse: { id: 'ps23_3', text: '내 영혼을 소생시키시고 자기 이름을 위하여 의의 길로 인도하시는도다', ref: '시편 23:3' },
              story: [
                { speaker: '양치기 다윗', text: '길이 점점 가팔라지고 큰 바위들도 나타나기 시작했어요.' },
                { speaker: '양치기 다윗', text: '하지만 2단 점프와 믿음이 있다면 어떤 장애물도 뛰어넘을 수 있어요!' }
              ]
            },
            {
              id: '1-4',
              code: '1-4',
              title: '선한 목자의 찬양',
              subtitle: '브릿지 ~ 피날레 · 1장 클라이맥스 완주!',
              startSec: 148.43,
              endSec: 241.5,
              speedScale: 1.12,
              hpDrainScale: 1.05,
              rewardSkinId: 'david_warrior',
              verse: { id: 'ps23_6', text: '내 평생에 선하심과 인자하심이 반드시 나를 따르리니', ref: '시편 23:6' },
              story: [
                { speaker: '양치기 다윗', text: '드디어 푸른 초장의 마지막 구간이에요! 고요한 기도 뒤에 가장 큰 찬양의 클라이맥스가 기다리고 있어요.' },
                { speaker: '양치기 다윗', text: '끝까지 완주하면 「엘라의 용사 다윗」 스킨과 풀곡 챌린지도 열려요. 함께 달려요!' }
              ]
            },
            {
              id: '1-FULL',
              code: 'FULL',
              title: '선한 목자 풀버전 챌린지',
              subtitle: '4분 전곡 완주 · 하이스코어 도전 모드!',
              startSec: 0.07,
              endSec: 241.5,
              speedScale: 1.08,
              hpDrainScale: 0.92,
              isFullSong: true,
              verse: { id: 'heb12_1', text: '인내로써 우리 앞에 당한 경주를 하며 믿음의 주요 또 온전하게 하시는 이인 예수를 바라보자', ref: '히브리서 12:1-2' }
            }
          ]
        },
        {
          id: 'ch2_elah',
          number: 2,
          title: '2장 · 엘라 골짜기',
          subtitle: '골리앗 앞의 담대한 믿음',
          bgmTitle: '엘라 골짜기 행진곡 (찬양 추가 시 자동 교체)',
          bgmSrc: '',
          bgAssets: {
            far: 'assets/elah_far.png',
            mid: 'assets/elah_mid.png',
            ground: 'assets/elah_ground.png'
          },
          bgThemeIndex: 1,
          accent: '#c85a17',
          comingSoon: false,
          stages: [
            {
              id: '2-1',
              code: '2-1',
              title: '전장으로 가는 길',
              subtitle: '노을빛 협곡 · 경쾌한 BPM 124 행진',
              startSec: 0.05,
              endSec: 46.5,
              speedScale: 1.05,
              hpDrainScale: 0.96,
              verse: { id: 'josh1_9', text: '강하고 담대하라 두려워하지 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라', ref: '여호수아 1:9' },
              story: [
                { speaker: '양치기 다윗', text: '형들에게 도시락을 전하러 엘라 골짜기에 왔는데, 모두가 거인 골리앗 앞에서 두려워 떨고 있어요!' },
                { speaker: '양치기 다윗', text: '하나님이 함께하시는데 무엇이 두려울까요? 담대하게 전장으로 달려가요!' }
              ]
            },
            {
              id: '2-2',
              code: '2-2',
              title: '시냇가의 매끄러운 돌 다섯',
              subtitle: '2단 점프와 슬라이드의 리듬 교차',
              startSec: 46.5,
              endSec: 93.0,
              speedScale: 1.09,
              hpDrainScale: 1.0,
              verse: { id: 'ps27_1', text: '여호와는 나의 빛이요 나의 구원이시니 내가 누구를 두려워하리요', ref: '시편 27:1' },
              story: [
                { speaker: '양치기 다윗', text: '무거운 갑옷 대신 시냇가에서 매끄러운 돌 다섯 개를 골라 주머니에 넣었어요.' },
                { speaker: '양치기 다윗', text: '익숙한 물매와 믿음 하나면 충분해요! 시냇가를 따라 힘차게 뛰어볼까요?' }
              ]
            },
            {
              id: '2-3',
              code: '2-3',
              title: '만군의 여호와의 이름으로',
              subtitle: '은혜 타임 & 빠른 리듬 전개',
              startSec: 93.0,
              endSec: 139.5,
              speedScale: 1.13,
              hpDrainScale: 1.04,
              verse: { id: '1sam17_45', text: '너는 칼과 창과 단창으로 내게 나아오거니와 나는 만군의 여호와의 이름으로 네게 나아가노라', ref: '사무엘상 17:45' },
              story: [
                { speaker: '양치기 다윗', text: '너는 칼과 창으로 내게 나아오거니와, 나는 만군의 여호와의 이름으로 나아가노라!' },
                { speaker: '양치기 다윗', text: '온 땅이 이스라엘에 하나님이 계신 줄 알게 될 거예요!' }
              ]
            },
            {
              id: '2-4',
              code: '2-4',
              title: '골리앗을 이긴 믿음',
              subtitle: '2장 클라이맥스 · 승리의 완주!',
              startSec: 139.5,
              endSec: 184.0,
              speedScale: 1.17,
              hpDrainScale: 1.08,
              verse: { id: 'phil4_13', text: '내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라', ref: '빌립보서 4:13' },
              story: [
                { speaker: '양치기 다윗', text: '드디어 마지막 승부예요! 전쟁은 여호와께 속한 것!' },
                { speaker: '양치기 다윗', text: '끝까지 믿음으로 완주해서 엘라 골짜기의 승리를 선포해요!' }
              ]
            },
            {
              id: '2-FULL',
              code: 'FULL',
              title: '엘라 골짜기 풀버전 챌린지',
              subtitle: '3분 전곡 완주 · 2장 하이스코어 도전!',
              startSec: 0.05,
              endSec: 184.0,
              speedScale: 1.12,
              hpDrainScale: 0.94,
              isFullSong: true,
              verse: { id: '1sam17_45', text: '너는 칼과 창과 단창으로 내게 나아오거니와 나는 만군의 여호와의 이름으로 네게 나아가노라', ref: '사무엘상 17:45' }
            }
          ]
        },
        {
          id: 'ch3_jerusalem',
          number: 3,
          title: '3장 · 예루살렘 성',
          subtitle: '기쁨으로 춤추며 찬양하는 왕',
          bgmTitle: '찬양 3곡 준비 중',
          bgmSrc: '',
          bgThemeIndex: 2,
          accent: '#6b3fa0',
          comingSoon: true,
          stages: [
            { id: '3-1', code: '3-1', title: '언약궤가 들어오는 날', subtitle: '업데이트 예정', startSec: 0, endSec: 65, speedScale: 1.1, hpDrainScale: 1.05 },
            { id: '3-2', code: '3-2', title: '수금과 비파의 노래', subtitle: '업데이트 예정', startSec: 0, endSec: 75, speedScale: 1.14, hpDrainScale: 1.08 },
            { id: '3-3', code: '3-3', title: '시온 성의 행진', subtitle: '업데이트 예정', startSec: 0, endSec: 85, speedScale: 1.18, hpDrainScale: 1.1 },
            { id: '3-4', code: '3-4', title: '영원한 찬양의 왕', subtitle: '업데이트 예정', startSec: 0, endSec: 95, speedScale: 1.22, hpDrainScale: 1.12 }
          ]
        }
      ]
    },
    {
      id: 'ep2_moses',
      number: 2,
      title: 'EP.2 모세',
      subtitle: '갈라진 홍해와 광야의 인도하심',
      heroMannaId: 'moses',
      accent: '#0e7490',
      comingSoon: true,
      chapters: []
    },
    {
      id: 'ep3_joshua',
      number: 3,
      title: 'EP.3 여호수아',
      subtitle: '강하고 담대하라, 여리고의 행진',
      heroMannaId: 'joshua',
      accent: '#9a3412',
      comingSoon: true,
      chapters: []
    }
  ];

  const MANNAS = [
    {
      id: 'david',
      name: '다윗 만나',
      title: '믿음의 목동 · 기본 밸런스 주자',
      desc: '고유 스킬 없이 순수한 점프·슬라이드와 리듬 감각으로 달리는 기본 주자',
      portrait: 'assets/david_portrait.png',
      comingSoon: false
    },
    {
      id: 'moses',
      name: '모세 만나',
      title: '홍해를 가른 인도자',
      desc: 'EP.2 모세 에피소드와 함께 등장 예정',
      portrait: 'assets/david_portrait.png',
      comingSoon: true
    },
    {
      id: 'joshua',
      name: '여호수아 만나',
      title: '약속의 땅을 향한 용사',
      desc: 'EP.3 여호수아 에피소드와 함께 등장 예정',
      portrait: 'assets/david_portrait.png',
      comingSoon: true
    }
  ];

  // 순수 코스메틱 스킨 (능력치·점수·판정 영향 0%)
  const SKINS = [
    {
      id: 'david_shepherd',
      mannaId: 'david',
      name: '양치기 다윗',
      tag: '기본 스킨 · 코스메틱',
      desc: '푸른 초장에서 양을 돌보는 기본 외형',
      fxDesc: '풀잎·양털 잔상 & 연두빛 음표 획득 이펙트',
      unlockDesc: '기본 보유',
      costTalents: 0,
      defaultUnlocked: true,
      comingSoon: false,
      portrait: 'assets/david_portrait.png',
      tint: null,
      vfx: {
        trailColor: '#b7f0a6',
        pickupColor: '#d8f5a2',
        jumpColor: '#d8f5a2',
        slideColor: '#f4fce3'
      }
    },
    {
      id: 'david_warrior',
      mannaId: 'david',
      name: '엘라의 용사 다윗',
      tag: '업적/스테이지 해금 · 코스메틱',
      desc: '골리앗 앞에 당당히 선 용사 외형 (능력치 변화 없음)',
      fxDesc: '금빛·돌가루 잔상 & 황금빛 음표 획득 이펙트',
      unlockDesc: '1-4 클리어 또는 150 달란트',
      costTalents: 150,
      unlockStageId: '1-4',
      defaultUnlocked: false,
      comingSoon: false,
      portrait: 'assets/david_portrait.png',
      tint: '#ffd43b',
      vfx: {
        trailColor: '#ffd43b',
        pickupColor: '#ffe066',
        jumpColor: '#ffd43b',
        slideColor: '#ffe8cc'
      }
    },
    {
      id: 'david_psalmist',
      mannaId: 'david',
      name: '찬양하는 다윗',
      tag: '확장 예정 · 코스메틱',
      desc: '찬양의 빛이 흐르는 확장 스킨 (추후 업데이트)',
      fxDesc: '하늘빛 음표 잔상 (예정)',
      unlockDesc: '추후 업데이트 예정',
      costTalents: 0,
      defaultUnlocked: false,
      comingSoon: true,
      portrait: 'assets/david_portrait.png',
      tint: '#74c0fc',
      vfx: { trailColor: '#74c0fc', pickupColor: '#a5d8ff', jumpColor: '#74c0fc', slideColor: '#e7f5ff' }
    },
    {
      id: 'david_king',
      mannaId: 'david',
      name: '왕의 다윗',
      tag: '확장 예정 · 코스메틱',
      desc: '예루살렘의 왕관과 망토 스킨 (추후 업데이트)',
      fxDesc: '보랏빛 왕실 광채 잔상 (예정)',
      unlockDesc: '추후 업데이트 예정',
      costTalents: 0,
      defaultUnlocked: false,
      comingSoon: true,
      portrait: 'assets/david_portrait.png',
      tint: '#b197fc',
      vfx: { trailColor: '#b197fc', pickupColor: '#d0bfff', jumpColor: '#b197fc', slideColor: '#f3f0ff' }
    }
  ];

  // v1.0 소수 정예 펫 3종 (캐릭터·스킨과 독립된 1슬롯 교차 장착)
  const PETS = [
    {
      id: 'pet_lamb',
      name: '어린 양',
      role: '생존 / 방어형',
      icon: '🐑',
      color: '#63e6be',
      costTalents: 0,
      defaultUnlocked: true,
      getStats(level) {
        const lv = Math.max(1, Math.min(MAX_LEVEL, level || 1));
        const shieldHits = lv >= 4 ? 2 : 1;
        const damageReductionPct = 10 + (lv - 1) * 5; // 10% ~ 30%
        return {
          shieldHits,
          damageReduction: damageReductionPct / 100,
          summary: `충돌 ${shieldHits}회 방어 · 충돌 피해 -${damageReductionPct}%`
        };
      }
    },
    {
      id: 'pet_harp',
      name: '작은 수금',
      role: '점수 / 콤보형',
      icon: '🎵',
      color: '#ffd43b',
      costTalents: 100,
      defaultUnlocked: false,
      getStats(level) {
        const lv = Math.max(1, Math.min(MAX_LEVEL, level || 1));
        const comboBonusPct = 8 + (lv - 1) * 4; // 8% ~ 24%
        const waveIntervalSec = Math.max(10, 15 - (lv - 1)); // 15s ~ 11s
        const waveCount = 5 + Math.floor((lv - 1) / 2); // 5 ~ 7
        return {
          comboScoreMult: 1 + comboBonusPct / 100,
          waveIntervalSec,
          waveCount,
          summary: `콤보 점수 +${comboBonusPct}% · ${waveIntervalSec}초마다 보너스 음표 ${waveCount}개`
        };
      }
    },
    {
      id: 'pet_dove',
      name: '비둘기',
      role: '재화 / 자석형',
      icon: '🕊️',
      color: '#74c0fc',
      costTalents: 120,
      defaultUnlocked: false,
      getStats(level) {
        const lv = Math.max(1, Math.min(MAX_LEVEL, level || 1));
        const magnetRadius = 155 + (lv - 1) * 28; // 155 ~ 267
        const extraTalentPct = 15 + (lv - 1) * 10; // 15% ~ 55%
        return {
          magnetRadius,
          extraTalentChance: extraTalentPct / 100,
          summary: `상시 자석(반경 ${magnetRadius}) · 달란트 +1 확률 ${extraTalentPct}%`
        };
      }
    }
  ];

  // 📖 성경 말씀 카드 도감 (12장)
  const SCRIPTURE_CARDS = [
    { id: 'ps23_1', title: '선한 목자', text: '여호와는 나의 목자시니 내게 부족함이 없으리로다', ref: '시편 23:1' },
    { id: 'ps23_2', title: '쉴 만한 물가', text: '그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다', ref: '시편 23:2' },
    { id: 'ps23_3', title: '의의 길', text: '내 영혼을 소생시키시고 자기 이름을 위하여 의의 길로 인도하시는도다', ref: '시편 23:3' },
    { id: 'ps23_6', title: '선하심과 인자하심', text: '내 평생에 선하심과 인자하심이 반드시 나를 따르리니', ref: '시편 23:6' },
    { id: 'isa40_31', title: '독수리 날개', text: '오직 여호와를 앙망하는 자는 새 힘을 얻으리니 독수리가 날개치며 올라감 같을 것이요', ref: '이사야 40:31' },
    { id: 'phil4_13', title: '능력 주시는 자', text: '내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라', ref: '빌립보서 4:13' },
    { id: 'josh1_9', title: '강하고 담대하라', text: '강하고 담대하라 두려워하지 말며 놀라지 말라 네 하나님 여호와가 너와 함께 하느니라', ref: '여호수아 1:9' },
    { id: 'sam17_45', title: '만군의 여호와의 이름', text: '너는 칼과 창과 단창으로 내게 나아오거니와 나는 만군의 여호와의 이름으로 네게 나아가노라', ref: '사무엘상 17:45' },
    { id: 'heb12_1', title: '믿음의 경주', text: '인내로써 우리 앞에 당한 경주를 하며 믿음의 주요 또 온전하게 하시는 이인 예수를 바라보자', ref: '히브리서 12:1-2' },
    { id: 'cor13_13', title: '믿음·소망·사랑', text: '그런즉 믿음, 소망, 사랑, 이 세 가지는 항상 있을 것인데 그 중의 제일은 사랑이라', ref: '고린도전서 13:13' },
    { id: 'ps119_105', title: '내 발의 등불', text: '주의 말씀은 내 발에 등이요 내 길에 빛이니이다', ref: '시편 119:105' },
    { id: 'eph6_16', title: '믿음의 방패', text: '모든 것 위에 믿음의 방패를 가지고 이로써 능히 악한 자의 모든 불화살을 소멸하고', ref: '에베소서 6:16' }
  ];

  // 🏆 도전 미션 (달란트 보상)
  const MISSIONS = [
    {
      id: 'm_first_clear',
      title: '첫 믿음의 완주',
      desc: '아무 스테이지나 1회 클리어하기',
      rewardTalents: 30,
      check: (store) => Object.values(store.data.stages).some((st) => st.cleared)
    },
    {
      id: 'm_notes_300',
      title: '음표 수집가',
      desc: '누적 음표·열매 300개 모으기',
      rewardTalents: 40,
      check: (store) => (store.data.totalNotesCollected || 0) >= 300,
      progressText: (store) => `${Math.min(300, store.data.totalNotesCollected || 0)} / 300`
    },
    {
      id: 'm_no_hit',
      title: '완벽한 발걸음 (NO HIT)',
      desc: '장애물에 한 번도 부딪히지 않고 스테이지 완주',
      rewardTalents: 60,
      check: (store) => Object.values(store.data.stages).some((st) => st.noHit)
    },
    {
      id: 'm_ch1_clear',
      title: '푸른 초장 정복',
      desc: '1-4 선한 목자의 찬양 클리어하기',
      rewardTalents: 80,
      check: (store) => Boolean(store.getStageProgress('1-4').cleared)
    },
    {
      id: 'm_stars_9',
      title: '빛나는 별 9개',
      desc: '누적 별 9개 이상 모으기',
      rewardTalents: 80,
      check: (store) => store.getTotalStars().earned >= 9,
      progressText: (store) => `${Math.min(9, store.getTotalStars().earned)} / 9`
    },
    {
      id: 'm_verses_6',
      title: '말씀 수첩 채우기',
      desc: '오늘의 말씀 카드 6장 이상 수집하기',
      rewardTalents: 50,
      check: (store) => (store.data.collectedVerseIds || []).length >= 6,
      progressText: (store) => `${Math.min(6, (store.data.collectedVerseIds || []).length)} / 6`
    }
  ];

  function getMannaStats(level) {
    const lv = Math.max(1, Math.min(MAX_LEVEL, level || 1));
    const maxHpBonus = (lv - 1) * 10; // +0 ~ +40
    const scoreMultPct = (lv - 1) * 5; // +0% ~ +20%
    return {
      level: lv,
      maxHpBonus,
      scoreMult: 1 + scoreMultPct / 100,
      summary: `최대 체력 +${maxHpBonus} · 기본 점수 +${scoreMultPct}%`
    };
  }

  function getLevelUpCost(currentLevel) {
    if (currentLevel >= MAX_LEVEL) return null;
    return LEVEL_COSTS[currentLevel] || 200;
  }

  function calcStars(collectionRate, cleared) {
    if (!cleared) return 0;
    const rate = Number(collectionRate) || 0;
    if (rate >= 90) return 3;
    if (rate >= 70) return 2;
    return 1;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function getAllPlayableStages() {
    const list = [];
    for (const ep of EPISODES) {
      if (ep.comingSoon) continue;
      for (const ch of ep.chapters) {
        if (ch.comingSoon) continue;
        for (const st of ch.stages) {
          list.push({ episode: ep, chapter: ch, stage: st });
        }
      }
    }
    return list;
  }

  function findStageEntry(stageId) {
    for (const ep of EPISODES) {
      for (const ch of ep.chapters) {
        for (const st of ch.stages) {
          if (st.id === stageId) return { episode: ep, chapter: ch, stage: st };
        }
      }
    }
    return getAllPlayableStages()[0] || null;
  }

  class ProgressStore {
    constructor(storage, onSave) {
      this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
      this.onSave = typeof onSave === 'function' ? onSave : null;
      this.data = this.load();
    }

    setOnSave(fn) {
      this.onSave = typeof fn === 'function' ? fn : null;
    }

    createDefaultData() {
      return {
        talents: 0,
        totalNotesCollected: 0,
        stages: {},
        collectedVerseIds: [],
        claimedMissionIds: [],
        seenCutsceneIds: [],
        seenTutorial: false,
        unlockedMannaIds: ['david'],
        mannaLevels: { david: 1 },
        unlockedSkinIds: SKINS.filter((s) => s.defaultUnlocked).map((s) => s.id),
        unlockedPetIds: PETS.filter((p) => p.defaultUnlocked).map((p) => p.id),
        petLevels: { pet_lamb: 1, pet_harp: 1, pet_dove: 1 },
        equippedMannaId: 'david',
        equippedSkinId: 'david_shepherd',
        equippedPetId: 'pet_lamb',
        selectedStageId: '1-1'
      };
    }

    normalizeData(parsed) {
      const def = this.createDefaultData();
      if (!parsed || typeof parsed !== 'object') return def;
      const merged = Object.assign({}, def, parsed);
      merged.talents = Math.max(0, Math.floor(Number(merged.talents) || 0));
      merged.totalNotesCollected = Math.max(0, Math.floor(Number(merged.totalNotesCollected) || 0));
      merged.stages = parsed.stages && typeof parsed.stages === 'object' ? parsed.stages : {};
      merged.collectedVerseIds = Array.isArray(parsed.collectedVerseIds) ? Array.from(new Set(parsed.collectedVerseIds)) : [];
      merged.claimedMissionIds = Array.isArray(parsed.claimedMissionIds) ? Array.from(new Set(parsed.claimedMissionIds)) : [];
      merged.seenCutsceneIds = Array.isArray(parsed.seenCutsceneIds) ? Array.from(new Set(parsed.seenCutsceneIds)) : [];
      merged.seenTutorial = Boolean(parsed.seenTutorial);
      merged.unlockedMannaIds = Array.isArray(parsed.unlockedMannaIds)
        ? Array.from(new Set(['david', ...parsed.unlockedMannaIds]))
        : def.unlockedMannaIds;
      merged.mannaLevels = Object.assign({}, def.mannaLevels, parsed.mannaLevels || {});
      merged.unlockedSkinIds = Array.isArray(parsed.unlockedSkinIds)
        ? Array.from(new Set(['david_shepherd', ...parsed.unlockedSkinIds]))
        : def.unlockedSkinIds;
      merged.unlockedPetIds = Array.isArray(parsed.unlockedPetIds)
        ? Array.from(new Set(['pet_lamb', ...parsed.unlockedPetIds]))
        : def.unlockedPetIds;
      merged.petLevels = Object.assign({}, def.petLevels, parsed.petLevels || {});
      if (!merged.unlockedSkinIds.includes(merged.equippedSkinId)) merged.equippedSkinId = 'david_shepherd';
      if (!merged.unlockedPetIds.includes(merged.equippedPetId)) merged.equippedPetId = 'pet_lamb';
      return merged;
    }

    load() {
      const def = this.createDefaultData();
      if (!this.storage) return def;
      try {
        const raw = this.storage.getItem(STORAGE_KEY) || this.storage.getItem('bible_run_progress_v1');
        if (!raw) return def;
        return this.normalizeData(JSON.parse(raw));
      } catch (_) {
        return def;
      }
    }

    replaceData(rawObj, skipNotify) {
      this.data = this.normalizeData(rawObj);
      this.save(skipNotify);
      return this.data;
    }

    resetData() {
      this.data = this.createDefaultData();
      this.save();
      return this.data;
    }

    save(skipNotify) {
      if (this.storage) {
        try {
          this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        } catch (_) {
          // ignore
        }
      }
      if (!skipNotify && this.onSave) {
        try {
          this.onSave(this.data);
        } catch (_) {
          // ignore
        }
      }
    }

    getStageProgress(stageId) {
      return this.data.stages[stageId] || { cleared: false, bestStars: 0, bestRate: 0, bestScore: 0 };
    }

    isStageUnlocked(stageId) {
      const entry = findStageEntry(stageId);
      if (!entry || entry.episode.comingSoon || entry.chapter.comingSoon) return false;
      // 각 장의 FULL 보너스 곡은 해당 장의 마지막 일반 스테이지 클리어 시 해금
      if (entry.stage.isFullSong) {
        const normals = entry.chapter.stages.filter((s) => !s.isFullSong);
        const lastNormal = normals[normals.length - 1];
        return lastNormal ? Boolean(this.getStageProgress(lastNormal.id).cleared) : true;
      }
      const mainline = getAllPlayableStages().filter((item) => !item.stage.isFullSong);
      const idx = mainline.findIndex((item) => item.stage.id === stageId);
      if (idx === -1) return false;
      if (idx === 0) return true;
      return Boolean(this.getStageProgress(mainline[idx - 1].stage.id).cleared);
    }

    getNextPlayableStageId(stageId) {
      const entry = findStageEntry(stageId);
      if (!entry || entry.stage.isFullSong) return null;
      const mainline = getAllPlayableStages().filter((item) => !item.stage.isFullSong);
      const idx = mainline.findIndex((item) => item.stage.id === stageId);
      if (idx >= 0 && idx + 1 < mainline.length) return mainline[idx + 1].stage.id;
      return null;
    }

    selectStage(stageId) {
      if (this.isStageUnlocked(stageId)) {
        this.data.selectedStageId = stageId;
        this.save();
        return true;
      }
      return false;
    }

    getSelectedStageEntry() {
      const id = this.isStageUnlocked(this.data.selectedStageId) ? this.data.selectedStageId : '1-1';
      this.data.selectedStageId = id;
      return findStageEntry(id);
    }

    getEquippedManna() {
      return MANNAS.find((m) => m.id === this.data.equippedMannaId) || MANNAS[0];
    }

    getMannaLevel(mannaId) {
      const id = mannaId || this.data.equippedMannaId;
      return Math.max(1, Math.min(MAX_LEVEL, Number(this.data.mannaLevels[id]) || 1));
    }

    upgradeManna(mannaId) {
      const id = mannaId || this.data.equippedMannaId;
      const lv = this.getMannaLevel(id);
      const cost = getLevelUpCost(lv);
      if (cost === null) return { ok: false, reason: '이미 최고 레벨이에요!' };
      if (this.data.talents < cost) return { ok: false, reason: `달란트가 ${cost - this.data.talents}개 부족해요.` };
      this.data.talents -= cost;
      this.data.mannaLevels[id] = lv + 1;
      this.save();
      return { ok: true, newLevel: lv + 1 };
    }

    getEquippedSkin() {
      return SKINS.find((s) => s.id === this.data.equippedSkinId) || SKINS[0];
    }

    isSkinUnlocked(skinId) {
      return this.data.unlockedSkinIds.includes(skinId);
    }

    buySkin(skinId) {
      const skin = SKINS.find((s) => s.id === skinId);
      if (!skin || skin.comingSoon) return { ok: false, reason: '준비 중인 스킨입니다.' };
      if (this.isSkinUnlocked(skinId)) return { ok: true, alreadyUnlocked: true };
      if (this.data.talents < skin.costTalents) {
        return { ok: false, reason: `달란트가 ${skin.costTalents - this.data.talents}개 부족해요.` };
      }
      this.data.talents -= skin.costTalents;
      this.data.unlockedSkinIds.push(skinId);
      this.data.equippedSkinId = skinId;
      this.save();
      return { ok: true, skin };
    }

    equipSkin(skinId) {
      if (!this.isSkinUnlocked(skinId)) return false;
      const skin = SKINS.find((s) => s.id === skinId);
      if (!skin || skin.comingSoon) return false;
      this.data.equippedMannaId = skin.mannaId;
      this.data.equippedSkinId = skin.id;
      this.save();
      return true;
    }

    // 펫 1슬롯 (캐릭터/스킨과 완전 독립)
    isPetUnlocked(petId) {
      return this.data.unlockedPetIds.includes(petId);
    }

    getEquippedPet() {
      return PETS.find((p) => p.id === this.data.equippedPetId) || PETS[0];
    }

    getPetLevel(petId) {
      return Math.max(1, Math.min(MAX_LEVEL, Number(this.data.petLevels[petId]) || 1));
    }

    buyPet(petId) {
      const pet = PETS.find((p) => p.id === petId);
      if (!pet) return { ok: false, reason: '존재하지 않는 펫입니다.' };
      if (this.isPetUnlocked(petId)) return { ok: true, alreadyUnlocked: true };
      if (this.data.talents < pet.costTalents) {
        return { ok: false, reason: `달란트가 ${pet.costTalents - this.data.talents}개 부족해요.` };
      }
      this.data.talents -= pet.costTalents;
      this.data.unlockedPetIds.push(petId);
      this.data.equippedPetId = petId;
      this.save();
      return { ok: true, pet };
    }

    equipPet(petId) {
      if (!this.isPetUnlocked(petId)) return false;
      this.data.equippedPetId = petId;
      this.save();
      return true;
    }

    upgradePet(petId) {
      if (!this.isPetUnlocked(petId)) return { ok: false, reason: '먼저 펫을 해금해 주세요.' };
      const lv = this.getPetLevel(petId);
      const cost = getLevelUpCost(lv);
      if (cost === null) return { ok: false, reason: '이미 최고 레벨이에요!' };
      if (this.data.talents < cost) return { ok: false, reason: `달란트가 ${cost - this.data.talents}개 부족해요.` };
      this.data.talents -= cost;
      this.data.petLevels[petId] = lv + 1;
      this.save();
      return { ok: true, newLevel: lv + 1 };
    }

    getActiveLoadout() {
      const manna = this.getEquippedManna();
      const mannaLevel = this.getMannaLevel(manna.id);
      const mannaStats = getMannaStats(mannaLevel);
      const skin = this.getEquippedSkin(); // 순수 코스메틱 (능력치 영향 0%)
      const pet = this.getEquippedPet();
      const petLevel = this.getPetLevel(pet.id);
      const petStats = pet.getStats(petLevel);

      return {
        manna,
        mannaLevel,
        mannaStats,
        skin,
        pet,
        petLevel,
        petStats
      };
    }

    recordStageAttempt(stageId, earnedTalents, collectedNotes) {
      const add = Math.max(0, Math.floor(Number(earnedTalents) || 0));
      const notes = Math.max(0, Math.floor(Number(collectedNotes) || 0));
      this.data.talents += add;
      this.data.totalNotesCollected = (this.data.totalNotesCollected || 0) + notes;
      this.save();
      return { addedTalents: add, totalTalents: this.data.talents };
    }

    collectVerse(verseId) {
      if (!verseId) return false;
      if (!this.data.collectedVerseIds.includes(verseId)) {
        this.data.collectedVerseIds.push(verseId);
        this.save();
        return true;
      }
      return false;
    }

    hasSeenCutscene(stageId) {
      return this.data.seenCutsceneIds.includes(stageId);
    }

    markCutsceneSeen(stageId) {
      if (!this.data.seenCutsceneIds.includes(stageId)) {
        this.data.seenCutsceneIds.push(stageId);
        this.save();
      }
    }

    getClaimableMissionCount() {
      let count = 0;
      for (const m of MISSIONS) {
        if (!this.data.claimedMissionIds.includes(m.id) && m.check(this)) count += 1;
      }
      return count;
    }

    claimMission(missionId) {
      const m = MISSIONS.find((item) => item.id === missionId);
      if (!m) return { ok: false };
      if (this.data.claimedMissionIds.includes(m.id)) return { ok: false };
      if (!m.check(this)) return { ok: false };
      this.data.claimedMissionIds.push(m.id);
      this.data.talents += m.rewardTalents;
      this.save();
      return { ok: true, rewardTalents: m.rewardTalents };
    }

    recordStageClear(stageId, { score, collectionRate, earnedTalents, collectedNotes, noHit, perfect }) {
      const rate = Math.max(0, Math.min(100, Math.round(Number(collectionRate) || 0)));
      const finalScore = Math.max(0, Math.floor(Number(score) || 0));
      const addTalents = Math.max(0, Math.floor(Number(earnedTalents) || 0));
      const notes = Math.max(0, Math.floor(Number(collectedNotes) || 0));
      const stars = calcStars(rate, true);

      const prev = this.getStageProgress(stageId);
      const isNewBestStars = stars > prev.bestStars;
      const isNewBestScore = finalScore > prev.bestScore;

      this.data.stages[stageId] = {
        cleared: true,
        bestStars: Math.max(prev.bestStars, stars),
        bestRate: Math.max(prev.bestRate, rate),
        bestScore: Math.max(prev.bestScore, finalScore),
        noHit: Boolean(prev.noHit || noHit),
        perfect: Boolean(prev.perfect || perfect)
      };

      const clearBonusTalents = stars * 10;
      this.data.talents += addTalents + clearBonusTalents;
      this.data.totalNotesCollected = (this.data.totalNotesCollected || 0) + notes;

      const newlyUnlockedSkins = [];
      for (const skin of SKINS) {
        if (!skin.comingSoon && skin.unlockStageId === stageId && !this.isSkinUnlocked(skin.id)) {
          this.data.unlockedSkinIds.push(skin.id);
          newlyUnlockedSkins.push(skin);
        }
      }

      const nextStageId = this.getNextPlayableStageId(stageId);
      this.save();

      return {
        stars,
        rate,
        clearBonusTalents,
        totalTalents: this.data.talents,
        isNewBestStars,
        isNewBestScore,
        newlyUnlockedSkins,
        nextStageId
      };
    }

    getChapterStars(chapterId) {
      let earned = 0;
      let max = 0;
      for (const ep of EPISODES) {
        for (const ch of ep.chapters) {
          if (ch.id === chapterId) {
            for (const st of ch.stages) {
              max += 3;
              earned += this.getStageProgress(st.id).bestStars;
            }
          }
        }
      }
      return { earned, max };
    }

    getTotalStars() {
      let earned = 0;
      let max = 0;
      for (const item of getAllPlayableStages()) {
        max += 3;
        earned += this.getStageProgress(item.stage.id).bestStars;
      }
      return { earned, max };
    }
  }

  global.BibleRunProgress = {
    MAX_LEVEL,
    LEVEL_COSTS,
    EPISODES,
    MANNAS,
    SKINS,
    PETS,
    SCRIPTURE_CARDS,
    MISSIONS,
    getMannaStats,
    getLevelUpCost,
    calcStars,
    formatDuration,
    getAllPlayableStages,
    findStageEntry,
    ProgressStore
  };
})(typeof window !== 'undefined' ? window : globalThis);
