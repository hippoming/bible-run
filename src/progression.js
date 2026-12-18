(function (global) {
  'use strict';

  const STORAGE_KEY = 'bible_run_progress_v1';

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
          subtitle: '목동 다윗의 찬양',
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
              rewardSkinId: 'david_psalmist',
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
            { id: '2-4', code: '2-4', title: '골리앗을 이긴 믿음', subtitle: '업데이트 예정 · 용사 다윗 해금', startSec: 0, endSec: 90, speedScale: 1.16, hpDrainScale: 1.1, rewardSkinId: 'david_warrior' }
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
            { id: '3-4', code: '3-4', title: '영원한 찬양의 왕', subtitle: '업데이트 예정 · 왕 다윗 해금', startSec: 0, endSec: 95, speedScale: 1.22, hpDrainScale: 1.12, rewardSkinId: 'david_king' }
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
      title: '믿음의 목동 · 찬양의 왕',
      desc: '목동 지팡이와 물맷돌을 든 용감한 믿음의 주자',
      portrait: 'assets/david_portrait.png',
      comingSoon: false,
      skill: {
        id: 'david_sling',
        name: '믿음의 물맷돌',
        icon: '🪨',
        chargeMax: 100,
        desc: '게이지가 100% 차면 황금 물맷돌 3연발로 장애물을 파괴하고 찬양 음표를 터뜨려요!'
      }
    },
    {
      id: 'moses',
      name: '모세 만나',
      title: '홍해를 가른 인도자',
      desc: 'EP.2 모세 에피소드와 함께 등장 예정',
      portrait: 'assets/david_portrait.png',
      comingSoon: true,
      skill: { id: 'moses_sea', name: '홍해의 길', icon: '🌊', chargeMax: 100, desc: '준비 중' }
    },
    {
      id: 'joshua',
      name: '여호수아 만나',
      title: '약속의 땅을 향한 용사',
      desc: 'EP.3 여호수아 에피소드와 함께 등장 예정',
      portrait: 'assets/david_portrait.png',
      comingSoon: true,
      skill: { id: 'joshua_wall', name: '여리고의 함성', icon: '🎺', chargeMax: 100, desc: '준비 중' }
    }
  ];

  const SKINS = [
    {
      id: 'david_shepherd',
      mannaId: 'david',
      name: '목동 다윗',
      tag: '기본 스킨',
      desc: '푸른 초장에서 양을 돌보며 하나님을 찬양하는 소년 다윗',
      bonusDesc: '찬양 음표 점수 +10%',
      bonus: { noteScoreMult: 1.1 },
      unlockDesc: '기본 보유',
      costTalents: 0,
      defaultUnlocked: true,
      portrait: 'assets/david_portrait.png',
      tint: null
    },
    {
      id: 'david_psalmist',
      mannaId: 'david',
      name: '찬양하는 다윗',
      tag: '1장 클리어 보상',
      desc: '1장(1-4)을 완주하거나 달란트로 해금하는 은혜의 찬양자 스킨',
      bonusDesc: '은혜 타임 지속시간 +1.5초',
      bonus: { graceDurationBonus: 1.5 },
      unlockDesc: '1-4 클리어 또는 120 달란트',
      costTalents: 120,
      unlockStageId: '1-4',
      defaultUnlocked: false,
      portrait: 'assets/david_portrait.png',
      tint: '#ffe066'
    },
    {
      id: 'david_warrior',
      mannaId: 'david',
      name: '용사 다윗',
      tag: '2장 클리어 보상',
      desc: '물맷돌 다섯 개와 믿음으로 골리앗 앞에 선 담대한 용사',
      bonusDesc: '물맷돌 스킬 충전 속도 +25%',
      bonus: { skillChargeMult: 1.25 },
      unlockDesc: '2-4 클리어 또는 250 달란트',
      costTalents: 250,
      unlockStageId: '2-4',
      defaultUnlocked: false,
      portrait: 'assets/david_portrait.png',
      tint: '#ff8787'
    },
    {
      id: 'david_king',
      mannaId: 'david',
      name: '왕 다윗',
      tag: '3장 클리어 보상',
      desc: '예루살렘에서 온 백성과 함께 찬양하는 이스라엘의 왕',
      bonusDesc: '달란트 획득 시 35% 확률로 +1 추가',
      bonus: { talentBonusChance: 0.35 },
      unlockDesc: '3-4 클리어 또는 500 달란트',
      costTalents: 500,
      unlockStageId: '3-4',
      defaultUnlocked: false,
      portrait: 'assets/david_portrait.png',
      tint: '#b197fc'
    }
  ];

  const MAX_RELIC_SLOTS = 2;

  const RELICS = [
    {
      id: 'shepherd_staff',
      name: '목자의 지팡이',
      type: 'passive',
      icon: '🪵',
      tag: '패시브 · 체력',
      desc: '최대 체력 +20 & 체력 감소 속도 8% 완화',
      costTalents: 0,
      defaultUnlocked: true,
      effect: { maxHpBonus: 20, hpDrainMult: 0.92 }
    },
    {
      id: 'david_harp',
      name: '다윗의 수금',
      type: 'active',
      icon: '🎵',
      tag: '액티브 · 13초',
      desc: '13초마다 자동 연주! 황금 찬양 음표 파도(7개)를 소환합니다',
      costTalents: 0,
      defaultUnlocked: true,
      cooldown: 13,
      effect: { activeKind: 'harp_wave' }
    },
    {
      id: 'salvation_helmet',
      name: '구원의 투구',
      type: 'passive',
      icon: '⛑️',
      tag: '패시브 · 방어',
      desc: '스테이지당 장애물 충돌 1회를 완벽하게 막아주는 보호막 생성',
      costTalents: 90,
      defaultUnlocked: false,
      effect: { shieldHits: 1 }
    },
    {
      id: 'mustard_seed',
      name: '겨자씨 믿음',
      type: 'passive',
      icon: '🌱',
      tag: '패시브 · 자석/점수',
      desc: '상시 소형 자석 효과(반경 180) & 모든 음표·열매 점수 +12%',
      costTalents: 140,
      defaultUnlocked: false,
      effect: { passiveMagnetRadius: 180, noteScoreMult: 1.12 }
    },
    {
      id: 'jericho_trumpet',
      name: '여리고의 나팔',
      type: 'active',
      icon: '🎺',
      tag: '액티브 · 15초',
      desc: '15초마다 황금 충격파 발사! 전방 장애물을 파괴하고 보너스 점수 획득',
      costTalents: 160,
      defaultUnlocked: false,
      cooldown: 15,
      effect: { activeKind: 'trumpet_blast' }
    },
    {
      id: 'manna_jar',
      name: '만나 항아리',
      type: 'active',
      icon: '🏺',
      tag: '액티브 · 17초',
      desc: '17초마다 하늘의 은혜가 내려 체력을 +12 회복합니다',
      costTalents: 130,
      defaultUnlocked: false,
      cooldown: 17,
      effect: { activeKind: 'manna_heal', healAmount: 12 }
    }
  ];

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
          if (st.id === stageId) {
            return { episode: ep, chapter: ch, stage: st };
          }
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
      const defaultRelics = RELICS.filter((r) => r.defaultUnlocked).map((r) => r.id);
      return {
        talents: 0,
        stages: {},
        unlockedMannaIds: ['david'],
        unlockedSkinIds: SKINS.filter((s) => s.defaultUnlocked).map((s) => s.id),
        unlockedRelicIds: defaultRelics.slice(),
        equippedMannaId: 'david',
        equippedSkinId: 'david_shepherd',
        equippedRelicIds: defaultRelics.slice(0, MAX_RELIC_SLOTS),
        selectedStageId: '1-1'
      };
    }

    load() {
      const def = this.createDefaultData();
      if (!this.storage) return def;
      try {
        const raw = this.storage.getItem(STORAGE_KEY);
        if (!raw) return def;
        const parsed = JSON.parse(raw);
        const merged = Object.assign({}, def, parsed);
        merged.talents = Math.max(0, Math.floor(Number(merged.talents) || 0));
        merged.stages = parsed.stages && typeof parsed.stages === 'object' ? parsed.stages : {};
        merged.unlockedMannaIds = Array.isArray(parsed.unlockedMannaIds) ? Array.from(new Set(['david', ...parsed.unlockedMannaIds])) : def.unlockedMannaIds;
        merged.unlockedSkinIds = Array.isArray(parsed.unlockedSkinIds) ? Array.from(new Set(['david_shepherd', ...parsed.unlockedSkinIds])) : def.unlockedSkinIds;
        merged.unlockedRelicIds = Array.isArray(parsed.unlockedRelicIds)
          ? Array.from(new Set([...def.unlockedRelicIds, ...parsed.unlockedRelicIds]))
          : def.unlockedRelicIds;
        merged.equippedRelicIds = Array.isArray(parsed.equippedRelicIds)
          ? parsed.equippedRelicIds.filter((id) => merged.unlockedRelicIds.includes(id)).slice(0, MAX_RELIC_SLOTS)
          : def.equippedRelicIds;
        if (!merged.unlockedSkinIds.includes(merged.equippedSkinId)) {
          merged.equippedSkinId = 'david_shepherd';
        }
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
        // ignore storage quota errors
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
      const prevId = playable[idx - 1].stage.id;
      return Boolean(this.getStageProgress(prevId).cleared);
    }

    getNextPlayableStageId(stageId) {
      const playable = getAllPlayableStages();
      const idx = playable.findIndex((item) => item.stage.id === stageId);
      if (idx >= 0 && idx + 1 < playable.length) {
        return playable[idx + 1].stage.id;
      }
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

    getEquippedSkin() {
      return SKINS.find((s) => s.id === this.data.equippedSkinId) || SKINS[0];
    }

    getEquippedManna() {
      return MANNAS.find((m) => m.id === this.data.equippedMannaId) || MANNAS[0];
    }

    isSkinUnlocked(skinId) {
      return this.data.unlockedSkinIds.includes(skinId);
    }

    buySkin(skinId) {
      const skin = SKINS.find((s) => s.id === skinId);
      if (!skin) return { ok: false, reason: '존재하지 않는 스킨입니다.' };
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
      if (!skin) return false;
      this.data.equippedMannaId = skin.mannaId;
      this.data.equippedSkinId = skin.id;
      this.save();
      return true;
    }

    isRelicUnlocked(relicId) {
      return this.data.unlockedRelicIds.includes(relicId);
    }

    isRelicEquipped(relicId) {
      return this.data.equippedRelicIds.includes(relicId);
    }

    getEquippedRelics() {
      return this.data.equippedRelicIds
        .map((id) => RELICS.find((r) => r.id === id))
        .filter(Boolean);
    }

    buyRelic(relicId) {
      const relic = RELICS.find((r) => r.id === relicId);
      if (!relic) return { ok: false, reason: '존재하지 않는 성물입니다.' };
      if (this.isRelicUnlocked(relicId)) return { ok: true, alreadyUnlocked: true };
      if (this.data.talents < relic.costTalents) {
        return { ok: false, reason: `달란트가 ${relic.costTalents - this.data.talents}개 부족해요.` };
      }
      this.data.talents -= relic.costTalents;
      this.data.unlockedRelicIds.push(relicId);
      if (this.data.equippedRelicIds.length < MAX_RELIC_SLOTS) {
        this.data.equippedRelicIds.push(relicId);
      }
      this.save();
      return { ok: true, relic };
    }

    toggleEquipRelic(relicId) {
      if (!this.isRelicUnlocked(relicId)) return { ok: false, reason: '잠긴 성물입니다.' };
      const idx = this.data.equippedRelicIds.indexOf(relicId);
      if (idx >= 0) {
        this.data.equippedRelicIds.splice(idx, 1);
        this.save();
        return { ok: true, equipped: false };
      }
      if (this.data.equippedRelicIds.length >= MAX_RELIC_SLOTS) {
        // 가장 먼저 장착된 슬롯 교체
        this.data.equippedRelicIds.shift();
      }
      this.data.equippedRelicIds.push(relicId);
      this.save();
      return { ok: true, equipped: true };
    }

    getActiveLoadout() {
      const manna = this.getEquippedManna();
      const skin = this.getEquippedSkin();
      const relics = this.getEquippedRelics();

      const mods = {
        maxHpBonus: 0,
        hpDrainMult: 1,
        noteScoreMult: 1,
        graceDurationBonus: 0,
        skillChargeMult: 1,
        talentBonusChance: 0,
        shieldHits: 0,
        passiveMagnetRadius: 0
      };

      if (skin && skin.bonus) {
        if (skin.bonus.noteScoreMult) mods.noteScoreMult *= skin.bonus.noteScoreMult;
        if (skin.bonus.graceDurationBonus) mods.graceDurationBonus += skin.bonus.graceDurationBonus;
        if (skin.bonus.skillChargeMult) mods.skillChargeMult *= skin.bonus.skillChargeMult;
        if (skin.bonus.talentBonusChance) mods.talentBonusChance += skin.bonus.talentBonusChance;
      }

      const activeRelics = [];
      for (const r of relics) {
        if (r.type === 'passive' && r.effect) {
          if (r.effect.maxHpBonus) mods.maxHpBonus += r.effect.maxHpBonus;
          if (r.effect.hpDrainMult) mods.hpDrainMult *= r.effect.hpDrainMult;
          if (r.effect.noteScoreMult) mods.noteScoreMult *= r.effect.noteScoreMult;
          if (r.effect.shieldHits) mods.shieldHits += r.effect.shieldHits;
          if (r.effect.passiveMagnetRadius) mods.passiveMagnetRadius = Math.max(mods.passiveMagnetRadius, r.effect.passiveMagnetRadius);
        } else if (r.type === 'active') {
          activeRelics.push(r);
        }
      }

      return { manna, skin, relics, activeRelics, mods };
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

      // 스테이지 클리어 보너스 달란트 (별 개수 × 10)
      const clearBonusTalents = stars * 10;
      this.data.talents += addTalents + clearBonusTalents;

      // 스테이지 클리어 스킨 해금 체크
      const newlyUnlockedSkins = [];
      for (const skin of SKINS) {
        if (skin.unlockStageId === stageId && !this.isSkinUnlocked(skin.id)) {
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
    EPISODES,
    MANNAS,
    SKINS,
    RELICS,
    MAX_RELIC_SLOTS,
    calcStars,
    formatDuration,
    getAllPlayableStages,
    findStageEntry,
    ProgressStore
  };
})(typeof window !== 'undefined' ? window : globalThis);
