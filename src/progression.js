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
          bgThemeIndex: 0,
          accent: '#2b7a4b',
          comingSoon: false,
          stages: [
            {
              id: '1-1',
              code: '1-1',
              title: '푸른 초장의 아침',
              subtitle: '인트로 ~ 1후렴 · 기본 점프와 찬양 음표',
              startSec: 0.07,
              endSec: 57.0,
              speedScale: 0.94,
              hpDrainScale: 0.85,
              verse: { text: '여호와는 나의 목자시니 내게 부족함이 없으리로다', ref: '시편 23:1' }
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
              verse: { text: '그가 나를 푸른 풀밭에 누이시며 쉴 만한 물 가로 인도하시는도다', ref: '시편 23:2' }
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
              verse: { text: '내 영혼을 소생시키시고 자기 이름을 위하여 의의 길로 인도하시는도다', ref: '시편 23:3' }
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
              verse: { text: '내 평생에 선하심과 인자하심이 반드시 나를 따르리니', ref: '시편 23:6' }
            }
          ]
        },
        {
          id: 'ch2_elah',
          number: 2,
          title: '2장 · 엘라 골짜기',
          subtitle: '골리앗 앞의 담대한 믿음',
          bgmTitle: '찬양 2곡 준비 중',
          bgmSrc: '',
          bgThemeIndex: 1,
          accent: '#c85a17',
          comingSoon: true,
          stages: [
            { id: '2-1', code: '2-1', title: '전장으로 가는 길', subtitle: '업데이트 예정', startSec: 0, endSec: 60, speedScale: 1.05, hpDrainScale: 1.0 },
            { id: '2-2', code: '2-2', title: '시냇가의 매끄러운 돌 다섯', subtitle: '업데이트 예정', startSec: 0, endSec: 70, speedScale: 1.08, hpDrainScale: 1.0 },
            { id: '2-3', code: '2-3', title: '만군의 여호와의 이름으로', subtitle: '업데이트 예정', startSec: 0, endSec: 80, speedScale: 1.12, hpDrainScale: 1.05 },
            { id: '2-4', code: '2-4', title: '골리앗을 이긴 믿음', subtitle: '업데이트 예정', startSec: 0, endSec: 90, speedScale: 1.16, hpDrainScale: 1.1 }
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
    constructor(storage) {
      this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
      this.data = this.load();
    }

    createDefaultData() {
      return {
        talents: 0,
        stages: {},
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

    load() {
      const def = this.createDefaultData();
      if (!this.storage) return def;
      try {
        const raw = this.storage.getItem(STORAGE_KEY) || this.storage.getItem('bible_run_progress_v1');
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        const merged = Object.assign({}, def, parsed);
        merged.talents = Math.max(0, Math.floor(Number(merged.talents) || 0));
        merged.stages = parsed.stages && typeof parsed.stages === 'object' ? parsed.stages : {};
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
      } catch (_) {
        return def;
      }
    }

    save() {
      if (!this.storage) return;
      try {
        this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (_) {
        // ignore
      }
    }

    getStageProgress(stageId) {
      return this.data.stages[stageId] || { cleared: false, bestStars: 0, bestRate: 0, bestScore: 0 };
    }

    isStageUnlocked(stageId) {
      const playable = getAllPlayableStages();
      const idx = playable.findIndex((item) => item.stage.id === stageId);
      if (idx === -1) return false;
      if (idx === 0) return true;
      return Boolean(this.getStageProgress(playable[idx - 1].stage.id).cleared);
    }

    getNextPlayableStageId(stageId) {
      const playable = getAllPlayableStages();
      const idx = playable.findIndex((item) => item.stage.id === stageId);
      if (idx >= 0 && idx + 1 < playable.length) return playable[idx + 1].stage.id;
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

    recordStageAttempt(stageId, earnedTalents) {
      const add = Math.max(0, Math.floor(Number(earnedTalents) || 0));
      this.data.talents += add;
      this.save();
      return { addedTalents: add, totalTalents: this.data.talents };
    }

    recordStageClear(stageId, { score, collectionRate, earnedTalents }) {
      const rate = Math.max(0, Math.min(100, Math.round(Number(collectionRate) || 0)));
      const finalScore = Math.max(0, Math.floor(Number(score) || 0));
      const addTalents = Math.max(0, Math.floor(Number(earnedTalents) || 0));
      const stars = calcStars(rate, true);

      const prev = this.getStageProgress(stageId);
      const isNewBestStars = stars > prev.bestStars;
      const isNewBestScore = finalScore > prev.bestScore;

      this.data.stages[stageId] = {
        cleared: true,
        bestStars: Math.max(prev.bestStars, stars),
        bestRate: Math.max(prev.bestRate, rate),
        bestScore: Math.max(prev.bestScore, finalScore)
      };

      const clearBonusTalents = stars * 10;
      this.data.talents += addTalents + clearBonusTalents;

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
    getMannaStats,
    getLevelUpCost,
    calcStars,
    formatDuration,
    getAllPlayableStages,
    findStageEntry,
    ProgressStore
  };
})(typeof window !== 'undefined' ? window : globalThis);
