(function (global) {
  'use strict';

  const ACCOUNTS_KEY = 'bible_run_accounts_v1';
  const SESSION_KEY = 'bible_run_active_user_v1';
  const LEADERBOARD_KEY = 'bible_run_leaderboard_v1';

  // 나중에 Supabase 프로젝트 연결 시 여기에 URL과 Anon Key만 넣으면 실시간 서버 동기화 ON
  const CLOUD_CONFIG = Object.assign(
    {
      supabaseUrl: '',
      supabaseAnonKey: ''
    },
    global.BIBLE_RUN_CLOUD || {}
  );

  function normalizeName(raw) {
    return String(raw || '').trim().replace(/\s+/g, ' ');
  }

  function nameKey(raw) {
    return normalizeName(raw).toLowerCase();
  }

  function validateName(raw) {
    const clean = normalizeName(raw);
    if (clean.length < 1) return { ok: false, error: '이름을 입력해 주세요.' };
    if (clean.length > 12) return { ok: false, error: '이름은 12자 이하로 입력해 주세요.' };
    return { ok: true, value: clean };
  }

  function validatePin(raw) {
    const clean = String(raw || '').trim();
    if (!/^\d{4}$/.test(clean)) {
      return { ok: false, error: 'PIN은 숫자 4자리로 입력해 주세요.' };
    }
    return { ok: true, value: clean };
  }

  // file:// 환경 및 Node 테스트에서도 동일하게 동작하는 경량 해시 (PIN 평문 저장 방지)
  function hashPinSync(nameNorm, pin) {
    const input = `bible_run_v1::${nameNorm.toLowerCase()}::${pin}`;
    let h1 = 0xdeadbeef ^ input.length;
    let h2 = 0x41c6ce57 ^ input.length;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return `pin_${hex1}${hex2}`;
  }

  // 매주 월요일 00:00 기준 주차 키 (예: 2026-W51)
  function getWeekKey(dateObj) {
    const d = dateObj ? new Date(dateObj.getTime()) : new Date();
    const target = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const dayNum = target.getUTCDay() || 7;
    target.setUTCDate(target.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((target - yearStart) / 86400000 + 1) / 7);
    return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }

  class AccountStore {
    constructor(storage) {
      this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
      this.cloud = CLOUD_CONFIG;
      this.accounts = this._loadJson(ACCOUNTS_KEY, {});
      this.leaderboard = this._loadJson(LEADERBOARD_KEY, { weekly: {}, stages: {} });
      this.currentUser = this._loadSession();
    }

    isCloudEnabled() {
      return Boolean(this.cloud && this.cloud.supabaseUrl && this.cloud.supabaseAnonKey);
    }

    _loadJson(key, fallback) {
      if (!this.storage) return fallback;
      try {
        const raw = this.storage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : fallback;
      } catch (_) {
        return fallback;
      }
    }

    _saveJson(key, value) {
      if (!this.storage) return;
      try {
        this.storage.setItem(key, JSON.stringify(value));
      } catch (_) {
        // ignore quota errors
      }
    }

    _loadSession() {
      if (!this.storage) return null;
      try {
        const raw = this.storage.getItem(SESSION_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.key || !this.accounts[parsed.key]) return null;
        return {
          key: parsed.key,
          name: this.accounts[parsed.key].name,
          pinHash: this.accounts[parsed.key].pinHash
        };
      } catch (_) {
        return null;
      }
    }

    _saveSession() {
      if (!this.storage) return;
      try {
        if (!this.currentUser) {
          this.storage.removeItem(SESSION_KEY);
        } else {
          this.storage.setItem(
            SESSION_KEY,
            JSON.stringify({ key: this.currentUser.key, name: this.currentUser.name })
          );
        }
      } catch (_) {
        // ignore
      }
    }

    isLoggedIn() {
      return Boolean(this.currentUser && this.accounts[this.currentUser.key]);
    }

    getCurrentAccount() {
      if (!this.isLoggedIn()) return null;
      return this.accounts[this.currentUser.key];
    }

    getSavedUserNames() {
      return Object.values(this.accounts)
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        .map((a) => a.name);
    }

    // 이름 + 4자리 PIN으로 로그인 또는 자동 신규 가입
    async loginOrRegister(rawName, rawPin, initialProgressData) {
      const nv = validateName(rawName);
      if (!nv.ok) return { ok: false, error: nv.error };
      const pv = validatePin(rawPin);
      if (!pv.ok) return { ok: false, error: pv.error };

      const cleanName = nv.value;
      const key = nameKey(cleanName);
      const pinHash = hashPinSync(cleanName, pv.value);

      // 1) 클라우드(Supabase) 연결 시 먼저 서버 조회
      if (this.isCloudEnabled()) {
        const cloudRes = await this._cloudLoginOrRegister(key, cleanName, pinHash, initialProgressData);
        if (!cloudRes.ok) return cloudRes;
        this.accounts[key] = cloudRes.account;
        this._saveJson(ACCOUNTS_KEY, this.accounts);
        this.currentUser = { key, name: cleanName, pinHash };
        this._saveSession();
        return {
          ok: true,
          isNew: cloudRes.isNew,
          account: cloudRes.account,
          source: 'cloud'
        };
      }

      // 2) 로컬 계정 저장소 확인
      const existing = this.accounts[key];
      if (existing) {
        if (existing.pinHash !== pinHash) {
          return {
            ok: false,
            error: 'PIN 번호가 일치하지 않아요. (동명이인이라면 이름 뒤에 숫자를 붙여보세요!)'
          };
        }
        existing.updatedAt = Date.now();
        this._saveJson(ACCOUNTS_KEY, this.accounts);
        this.currentUser = { key, name: existing.name, pinHash };
        this._saveSession();
        return { ok: true, isNew: false, account: existing, source: 'local' };
      }

      // 신규 계정 생성
      const now = Date.now();
      const account = {
        key,
        name: cleanName,
        pinHash,
        progress: initialProgressData ? JSON.parse(JSON.stringify(initialProgressData)) : null,
        bestScore: 0,
        createdAt: now,
        updatedAt: now
      };
      this.accounts[key] = account;
      this._saveJson(ACCOUNTS_KEY, this.accounts);
      this.currentUser = { key, name: cleanName, pinHash };
      this._saveSession();
      return { ok: true, isNew: true, account, source: 'local' };
    }

    logout() {
      this.currentUser = null;
      this._saveSession();
    }

    // 진행도 저장 (로컬 즉시 + 클라우드 비동기 동기화)
    saveAccountProgress(progressData, bestScore) {
      if (!this.isLoggedIn()) return;
      const acc = this.accounts[this.currentUser.key];
      acc.progress = JSON.parse(JSON.stringify(progressData));
      if (typeof bestScore === 'number' && Number.isFinite(bestScore)) {
        acc.bestScore = Math.max(acc.bestScore || 0, Math.floor(bestScore));
      }
      acc.updatedAt = Date.now();
      this._saveJson(ACCOUNTS_KEY, this.accounts);

      if (this.isCloudEnabled()) {
        this._cloudPushAccount(acc).catch(() => {});
      }
    }

    // 점수 제출 (주간 랭킹 + 스테이지별 최고 기록)
    submitScore({ stageId, score, stars, rate, cleared }) {
      if (!this.isLoggedIn()) return null;
      const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
      const cleanStars = Math.max(0, Math.min(3, Math.floor(Number(stars) || 0)));
      const cleanRate = Math.max(0, Math.min(100, Math.round(Number(rate) || 0)));
      const weekKey = getWeekKey();
      const acc = this.accounts[this.currentUser.key];
      const now = Date.now();

      if (!this.leaderboard.weekly) this.leaderboard.weekly = {};
      if (!this.leaderboard.weekly[weekKey]) this.leaderboard.weekly[weekKey] = {};
      const prevWeekly = this.leaderboard.weekly[weekKey][acc.key];
      if (!prevWeekly || cleanScore > prevWeekly.score) {
        this.leaderboard.weekly[weekKey][acc.key] = {
          key: acc.key,
          name: acc.name,
          score: cleanScore,
          stageId: stageId || '1-1',
          stars: cleanStars,
          rate: cleanRate,
          updatedAt: now
        };
      }

      if (stageId) {
        if (!this.leaderboard.stages) this.leaderboard.stages = {};
        if (!this.leaderboard.stages[stageId]) this.leaderboard.stages[stageId] = {};
        const prevStage = this.leaderboard.stages[stageId][acc.key];
        if (!prevStage || cleanScore > prevStage.score) {
          this.leaderboard.stages[stageId][acc.key] = {
            key: acc.key,
            name: acc.name,
            score: cleanScore,
            stageId,
            stars: Math.max(prevStage ? prevStage.stars || 0 : 0, cleanStars),
            rate: Math.max(prevStage ? prevStage.rate || 0 : 0, cleanRate),
            cleared: Boolean((prevStage && prevStage.cleared) || cleared),
            updatedAt: now
          };
        }
      }

      this._saveJson(LEADERBOARD_KEY, this.leaderboard);

      if (this.isCloudEnabled()) {
        this._cloudSubmitScore({
          userKey: acc.key,
          name: acc.name,
          weekKey,
          stageId: stageId || '1-1',
          score: cleanScore,
          stars: cleanStars,
          rate: cleanRate
        }).catch(() => {});
      }

      return this.getRivalChase(stageId || 'weekly', cleanScore);
    }

    // 랭킹 조회 (mode: 'weekly' 또는 stageId 예: '1-1', '1-FULL')
    async getLeaderboard(mode) {
      if (this.isCloudEnabled()) {
        try {
          const rows = await this._cloudFetchLeaderboard(mode);
          if (Array.isArray(rows)) return rows;
        } catch (_) {
          // 클라우드 실패 시 로컬 폴백
        }
      }
      return this.getLocalLeaderboard(mode);
    }

    getLocalLeaderboard(mode) {
      const weekKey = getWeekKey();
      let bucket = {};
      if (!mode || mode === 'weekly') {
        bucket = (this.leaderboard.weekly && this.leaderboard.weekly[weekKey]) || {};
      } else {
        bucket = (this.leaderboard.stages && this.leaderboard.stages[mode]) || {};
      }
      return Object.values(bucket)
        .sort((a, b) => b.score - a.score || (a.updatedAt || 0) - (b.updatedAt || 0))
        .map((row, idx) => Object.assign({}, row, { rank: idx + 1 }));
    }

    // 바로 위 순위 추격 메시지 계산
    getRivalChase(mode, myScore) {
      const list = this.getLocalLeaderboard(mode);
      if (list.length === 0) return null;
      const myKey = this.currentUser ? this.currentUser.key : null;
      const higher = list.filter((r) => r.key !== myKey && r.score > myScore);
      if (higher.length === 0) {
        return {
          isFirst: true,
          rank: 1,
          total: list.length,
          message: list.length > 1 ? '👑 현재 1위! 정상에 올랐어요!' : '👑 첫 기록 등록 완료! (현재 1위)'
        };
      }
      const rival = higher[higher.length - 1];
      const diff = rival.score - myScore;
      return {
        isFirst: false,
        rank: rival.rank + 1,
        rivalName: rival.name,
        rivalRank: rival.rank,
        diff,
        message: `🔥 ${rival.rank}위 ${rival.name}님까지 ${diff.toLocaleString()}점 남았어요!`
      };
    }

    exportBackupCode(progressData) {
      const acc = this.getCurrentAccount();
      const payload = {
        v: 1,
        name: acc ? acc.name : '게스트',
        bestScore: acc ? acc.bestScore || 0 : 0,
        progress: progressData || (acc ? acc.progress : null),
        exportedAt: Date.now()
      };
      return JSON.stringify(payload);
    }

    importBackupCode(rawText) {
      try {
        const parsed = JSON.parse(String(rawText || '').trim());
        if (!parsed || typeof parsed !== 'object' || !parsed.progress || typeof parsed.progress !== 'object') {
          return { ok: false, error: '올바른 백업 데이터가 아니에요.' };
        }
        return {
          ok: true,
          progress: parsed.progress,
          bestScore: Math.max(0, Math.floor(Number(parsed.bestScore) || 0))
        };
      } catch (_) {
        return { ok: false, error: '백업 코드를 읽을 수 없어요. JSON 형식을 확인해 주세요.' };
      }
    }

    // --- Supabase REST 어댑터 (키 설정 시 자동 활성화) ---
    _supabaseHeaders() {
      return {
        apikey: this.cloud.supabaseAnonKey,
        Authorization: `Bearer ${this.cloud.supabaseAnonKey}`,
        'Content-Type': 'application/json'
      };
    }

    async _cloudLoginOrRegister(key, name, pinHash, initialProgressData) {
      const base = this.cloud.supabaseUrl.replace(/\/+$/, '');
      const res = await fetch(
        `${base}/rest/v1/bible_run_accounts?user_key=eq.${encodeURIComponent(key)}&select=*`,
        { headers: this._supabaseHeaders() }
      );
      if (!res.ok) return { ok: false, error: '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.' };
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        const row = rows[0];
        if (row.pin_hash !== pinHash) {
          return {
            ok: false,
            error: 'PIN 번호가 일치하지 않아요. (동명이인이라면 이름 뒤에 숫자를 붙여보세요!)'
          };
        }
        return {
          ok: true,
          isNew: false,
          account: {
            key: row.user_key,
            name: row.name,
            pinHash: row.pin_hash,
            progress: row.progress || null,
            bestScore: Number(row.best_score) || 0,
            updatedAt: Date.now()
          }
        };
      }

      const now = Date.now();
      const newRow = {
        user_key: key,
        name,
        pin_hash: pinHash,
        progress: initialProgressData || null,
        best_score: 0,
        updated_at: new Date(now).toISOString()
      };
      const createRes = await fetch(`${base}/rest/v1/bible_run_accounts`, {
        method: 'POST',
        headers: Object.assign({ Prefer: 'return=representation' }, this._supabaseHeaders()),
        body: JSON.stringify(newRow)
      });
      if (!createRes.ok) return { ok: false, error: '계정 생성 중 오류가 발생했어요.' };
      return {
        ok: true,
        isNew: true,
        account: {
          key,
          name,
          pinHash,
          progress: initialProgressData || null,
          bestScore: 0,
          createdAt: now,
          updatedAt: now
        }
      };
    }

    async _cloudPushAccount(acc) {
      const base = this.cloud.supabaseUrl.replace(/\/+$/, '');
      await fetch(`${base}/rest/v1/bible_run_accounts?user_key=eq.${encodeURIComponent(acc.key)}`, {
        method: 'PATCH',
        headers: this._supabaseHeaders(),
        body: JSON.stringify({
          progress: acc.progress,
          best_score: acc.bestScore || 0,
          updated_at: new Date().toISOString()
        })
      });
    }

    async _cloudSubmitScore({ userKey, name, weekKey, stageId, score, stars, rate }) {
      const base = this.cloud.supabaseUrl.replace(/\/+$/, '');
      await fetch(`${base}/rest/v1/bible_run_scores`, {
        method: 'POST',
        headers: this._supabaseHeaders(),
        body: JSON.stringify({
          user_key: userKey,
          name,
          week_key: weekKey,
          stage_id: stageId,
          score,
          stars,
          rate
        })
      });
    }

    async _cloudFetchLeaderboard(mode) {
      const base = this.cloud.supabaseUrl.replace(/\/+$/, '');
      const weekKey = getWeekKey();
      const filter =
        !mode || mode === 'weekly'
          ? `week_key=eq.${encodeURIComponent(weekKey)}`
          : `stage_id=eq.${encodeURIComponent(mode)}`;
      const res = await fetch(
        `${base}/rest/v1/bible_run_scores?${filter}&order=score.desc&limit=100`,
        { headers: this._supabaseHeaders() }
      );
      if (!res.ok) return null;
      const rows = await res.json();
      const bestByUser = new Map();
      for (const r of rows) {
        if (!bestByUser.has(r.user_key) || r.score > bestByUser.get(r.user_key).score) {
          bestByUser.set(r.user_key, {
            key: r.user_key,
            name: r.name,
            score: Number(r.score) || 0,
            stageId: r.stage_id,
            stars: Number(r.stars) || 0,
            rate: Number(r.rate) || 0
          });
        }
      }
      return Array.from(bestByUser.values())
        .sort((a, b) => b.score - a.score)
        .slice(0, 30)
        .map((row, idx) => Object.assign({}, row, { rank: idx + 1 }));
    }
  }

  global.BibleRunAccount = {
    validateName,
    validatePin,
    hashPinSync,
    getWeekKey,
    AccountStore
  };
})(typeof window !== 'undefined' ? window : globalThis);
