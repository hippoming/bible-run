(function (global) {
  'use strict';

  const STORAGE_KEY = 'bible_run_rhythm_chart_v1';

  const EVENT_META = {
    thorn: { label: '가시덤불 (1단 점프)', short: '가시', color: '#8b5cf6', lane: 2, key: '1' },
    rock: { label: '광야 바위 (2단 점프)', short: '바위', color: '#d97706', lane: 2, key: '2' },
    cloud: { label: '먹구름 (슬라이드)', short: '구름', color: '#475569', lane: 1, key: '3' },
    fruit: { label: '빛의 열매 (고득점)', short: '열매', color: '#f59e0b', lane: 0, key: '4' },
    water: { label: '생명의 물 (HP 회복)', short: '생수', color: '#0ea5e9', lane: 0, key: '5' },
    powerup: { label: '파워업 (날개/방패/빛)', short: '파워', color: '#ec4899', lane: 0, key: '6' },
    grace: { label: '은혜 타임 (보너스)', short: '은혜', color: '#10b981', lane: 0, key: '7' }
  };

  function beatToSec(beat, bpm, offset) {
    return Number((offset + beat * (60 / bpm)).toFixed(3));
  }

  function secToBeat(sec, bpm, offset) {
    return (sec - offset) / (60 / bpm);
  }

  /**
   * 「선한 목자 되신 우리 주 (찬 569장, 피아워십 ver.)」
   * - 악보 분석: BPM 110, 4/4박자, D Key
   * - 오디오 분석: offset 0.070s, 총 길이 243.09s (약 111마디)
   *   Bar 1~2: 카운트/도입, Bar 3~10: 인트로, Bar 11~18: 1절, Bar 19~26: 1후렴,
   *   Bar 27~34: 간주, Bar 35~42: 2절, Bar 43~50: 2후렴, Bar 51~68: 간주/고조,
   *   Bar 69~74: 조용한 브릿지, Bar 75~106: 대후렴 클라이맥스, Bar 107~111: 아웃트로
   */
  function generateDefaultChart() {
    const bpm = 110;
    const offset = 0.07;
    const duration = 243.09;
    const events = [];
    let idSeq = 1;

    const add = (bar, beatInBar, type, extra) => {
      // bar: 1-based, beatInBar: 0-based (0, 1, 2, 3, or 0.5 steps)
      const totalBeat = (bar - 1) * 4 + beatInBar;
      const time = beatToSec(totalBeat, bpm, offset);
      if (time < 2.2 || time > duration - 2.0) return;
      events.push(Object.assign({
        id: 'ev_' + (idSeq++),
        time,
        type
      }, extra || {}));
    };

    // Bar 3~10: [INTRO] 경쾌한 일렉기타 리프 — 2마디마다 리듬 점프
    for (let bar = 3; bar <= 10; bar += 2) {
      add(bar, 0, 'thorn');
      add(bar + 1, 0, 'fruit');
      if (bar === 7) add(bar + 1, 2, 'cloud');
    }
    add(10, 2, 'water');

    // Bar 11~18: [VERSE 1] 선한 목자 되신 우리 주 / 푸른 풀밭 좋은 곳에서
    add(11, 2, 'thorn');
    add(12, 2, 'fruit');
    add(13, 0, 'cloud');
    add(14, 0, 'thorn');
    add(15, 0, 'fruit');
    add(15, 2, 'thorn');
    add(16, 2, 'cloud');
    add(17, 0, 'rock');
    add(18, 2, 'water');

    // Bar 19~26: [CHORUS 1] 선한 목자 구세주여 항상 인도하소서
    add(19, 0, 'powerup', { subType: 'magnet' });
    add(20, 0, 'thorn');
    add(21, 0, 'rock');
    add(22, 0, 'cloud');
    add(23, 0, 'thorn');
    add(24, 0, 'fruit');
    add(25, 0, 'rock');
    add(26, 2, 'water');

    // Bar 27~34: [INTERLUDE 1] 신나는 리프
    add(27, 0, 'thorn');
    add(28, 0, 'cloud');
    add(29, 0, 'thorn');
    add(30, 0, 'rock');
    add(31, 0, 'fruit');
    add(32, 0, 'cloud');
    add(33, 0, 'thorn');
    add(34, 2, 'powerup', { subType: 'shield' });

    // Bar 35~42: [VERSE 2]
    for (let bar = 35; bar <= 42; bar += 2) {
      add(bar, 0, bar % 4 === 3 ? 'thorn' : 'cloud');
      add(bar + 1, 0, 'fruit');
      if (bar === 39) add(bar + 1, 2, 'water');
    }

    // Bar 43~50: [CHORUS 2]
    add(43, 0, 'grace');
    add(48, 0, 'thorn');
    add(49, 0, 'rock');
    add(50, 2, 'water');

    // Bar 51~68: [INTERLUDE / BUILDUP]
    for (let bar = 51; bar <= 67; bar += 2) {
      const mod = (bar - 51) % 6;
      if (mod === 0) add(bar, 0, 'thorn');
      else if (mod === 2) add(bar, 0, 'cloud');
      else add(bar, 0, 'rock');
      add(bar + 1, 0, 'fruit');
      if (bar === 57) add(bar, 2, 'powerup', { subType: 'wings' });
      if (bar === 63) add(bar, 2, 'water');
    }

    // Bar 69~74: [QUIET BRIDGE] 조용하게 빠지는 구간 — 장애물 쉬고 회복 + 음표 감상
    add(69, 2, 'water');
    add(71, 0, 'fruit');
    add(73, 0, 'fruit');
    add(74, 2, 'powerup', { subType: 'magnet' });

    // Bar 75~106: [FINAL CHORUS CLIMAX]
    for (let bar = 75; bar <= 105; bar += 2) {
      if (bar === 81) {
        add(bar, 0, 'grace');
        continue;
      }
      if (bar >= 82 && bar <= 86) continue; // 은혜 타임 진행 중 여백
      const pattern = (bar - 75) % 8;
      if (pattern === 0) add(bar, 0, 'thorn');
      else if (pattern === 2) add(bar, 0, 'rock');
      else if (pattern === 4) add(bar, 0, 'cloud');
      else add(bar, 0, 'thorn');
      add(bar + 1, 0, 'fruit');
      if (bar === 91) add(bar, 2, 'powerup', { subType: 'wings' });
      if (bar === 97) add(bar, 2, 'water');
      if (bar === 101) add(bar, 2, 'powerup', { subType: 'shield' });
    }

    // Bar 107~110: [OUTRO]
    add(107, 0, 'fruit');
    add(108, 0, 'water');
    add(109, 0, 'fruit');

    events.sort((a, b) => a.time - b.time);

    return {
      version: 1,
      title: '선한 목자 되신 우리 주 (피아워십)',
      audioSrc: 'assets/audio/bgm_stage1.mp3',
      bpm,
      offset,
      duration,
      events
    };
  }

  class RhythmChartStore {
    constructor() {
      this.chart = this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.events) && parsed.bpm > 0) {
            return parsed;
          }
        }
      } catch (_) {
        // fallback to default
      }
      return generateDefaultChart();
    }

    save(chart) {
      this.chart = chart || this.chart;
      this.chart.events.sort((a, b) => a.time - b.time);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.chart));
      } catch (_) {
        // ignore storage quota errors
      }
      return this.chart;
    }

    reset() {
      this.chart = generateDefaultChart();
      this.save(this.chart);
      return this.chart;
    }

    exportJson() {
      return JSON.stringify(this.chart, null, 2);
    }

    importJson(jsonText) {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !Array.isArray(parsed.events) || typeof parsed.bpm !== 'number') {
        throw new Error('올바른 바이블런 채보 JSON 형식이 아닙니다.');
      }
      this.save(parsed);
      return this.chart;
    }
  }

  global.BibleRunChart = {
    EVENT_META,
    beatToSec,
    secToBeat,
    generateDefaultChart,
    RhythmChartStore
  };
})(window);
