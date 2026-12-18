(function (global) {
  'use strict';

  const CONFIG = {
    width: 1280,
    height: 720,
    groundY: 585,
    playerX: 245,
    playerWidth: 88,
    standHeight: 150,
    slideHeight: 78,
    gravity: 3500,
    fallGravityMultiplier: 1.36,
    jumpVelocity: -1190,
    doubleJumpVelocity: -1120,
    baseSpeed: 505,
    maxSpeed: 760,
    maxHp: 100,
    hpDrainPerSec: 3.1,
    obstacleDamage: 18,
    pitRescueDamage: 24,
    waterHeal: 24,
    invincibleDuration: 1.2,
    wingsDuration: 4.5,
    shieldDuration: 5.5,
    magnetDuration: 6.5,
    graceDuration: 7.5
  };

  const STAGES = [
    { sub: 'STAGE 1', name: '에덴의 동산', color: '#2b7a4b' },
    { sub: 'STAGE 2', name: '갈라진 홍해 길', color: '#0e7490' },
    { sub: 'STAGE 3', name: '광야의 별밤', color: '#4c3b7a' }
  ];

  const SCRIPTURE_VERSES = [
    { text: '여호와는 나의 목자시니 내게 부족함이 없으리로다', ref: '시편 23:1' },
    { text: '오직 여호와를 앙망하는 자는 새 힘을 얻으리니 독수리가 날개치며 올라감 같을 것이요', ref: '이사야 40:31' },
    { text: '내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라', ref: '빌립보서 4:13' },
    { text: '강하고 담대하라 두려워하지 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라', ref: '여호수아 1:9' },
    { text: '너는 칼과 창과 단창으로 내게 나아오거니와 나는 만군의 여호와의 이름으로 네게 나아가노라', ref: '사무엘상 17:45' },
    { text: '인내로써 우리 앞에 당한 경주를 하며 믿음의 주요 또 온전하게 하시는 이인 예수를 바라보자', ref: '히브리서 12:1-2' },
    { text: '그런즉 믿음, 소망, 사랑, 이 세 가지는 항상 있을 것인데 그 중의 제일은 사랑이라', ref: '고린도전서 13:13' },
    { text: '주의 말씀은 내 발에 등이요 내 길에 빛이니이다', ref: '시편 119:105' },
    { text: '항상 기뻐하라 쉬지 말고 기도하라 범사에 감사하라', ref: '데살로니가전서 5:16-18' },
    { text: '여호와는 나의 빛이요 나의 구원이시니 내가 누구를 두려워하리요', ref: '시편 27:1' },
    { text: '사람이 마음으로 자기의 길을 계획할지라도 그의 걸음을 인도하시는 이는 여호와시니라', ref: '잠언 16:9' },
    { text: '모든 것 위에 믿음의 방패를 가지고 이로써 능히 악한 자의 모든 불화살을 소멸하고', ref: '에베소서 6:16' }
  ];

  const BEST_SCORE_KEY = 'bible_run_best_score_v1';
  const HANDEDNESS_KEY = 'bible_run_handedness_v1';

  class BibleRunGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.renderer = new global.BibleRunRenderer(this.canvas, CONFIG);
      this.audio = new global.BibleRunAudio();
      this.patterns = new global.BibleRunPatterns(CONFIG.groundY);
      this.chartStore = global.BibleRunChart ? new global.BibleRunChart.RhythmChartStore() : null;
      this.progress = global.BibleRunProgress ? new global.BibleRunProgress.ProgressStore() : null;
      this.account = global.BibleRunAccount ? new global.BibleRunAccount.AccountStore() : null;
      this.editor = null;
      this.selectedEpisodeId = 'ep1_david';
      this.selectedChapterId = 'ch1_pasture';
      this.selectedMannaId = 'david';
      this.selectedClosetTab = 'skins';
      this.selectedJournalTab = 'missions';
      this.selectedRankingTab = 'weekly';
      this.lobbyRankMode = 'weekly';
      this.activeCutscene = null;
      this.pendingNextStageId = null;
      this.tutorialTimer = null;

      if (this.progress && this.account) {
        this.progress.setOnSave((data) => {
          this.account.saveAccountProgress(data, this.bestScore);
        });
      }

      this.ui = {
        hud: document.getElementById('hud'),
        touchControls: document.getElementById('touchControls'),
        stageBanner: document.getElementById('stageBanner'),
        stageBannerSub: document.getElementById('stageBannerSub'),
        stageBannerTitle: document.getElementById('stageBannerTitle'),
        stageChip: document.getElementById('stageChip'),
        rateValue: document.getElementById('rateValue'),
        stageProgressWrap: document.getElementById('stageProgressWrap'),
        stageProgressFill: document.getElementById('stageProgressFill'),
        stageProgressText: document.getElementById('stageProgressText'),
        closetTabSkins: document.getElementById('closetTabSkins'),
        closetTabPets: document.getElementById('closetTabPets'),
        closetSummaryBar: document.getElementById('closetSummaryBar'),
        hpHeart: document.getElementById('hpHeart'),
        hpBarFill: document.getElementById('hpBarFill'),
        hpBarText: document.getElementById('hpBarText'),
        distanceValue: document.getElementById('distanceValue'),
        coinValue: document.getElementById('coinValue'),
        scoreBox: document.getElementById('scoreBox'),
        scoreValue: document.getElementById('scoreValue'),
        hudNextTarget: document.getElementById('hudNextTarget'),
        hudNextTargetRank: document.getElementById('hudNextTargetRank'),
        hudNextTargetScore: document.getElementById('hudNextTargetScore'),
        graceSlots: Array.from(document.querySelectorAll('.grace-slot')),
        comboBadge: document.getElementById('comboBadge'),
        buffList: document.getElementById('buffList'),
        bgmBtn: document.getElementById('bgmBtn'),
        muteBtn: document.getElementById('muteBtn'),
        pauseBtn: document.getElementById('pauseBtn'),
        jumpBtn: document.getElementById('jumpBtn'),
        jumpBtnIcon: document.getElementById('jumpBtnIcon'),
        jumpBtnMain: document.getElementById('jumpBtnMain'),
        jumpBtnSub: document.getElementById('jumpBtnSub'),
        slideBtn: document.getElementById('slideBtn'),
        startOverlay: document.getElementById('startOverlay'),
        splashOverlay: document.getElementById('splashOverlay'),
        splashStartBtn: document.getElementById('splashStartBtn'),
        splashLoadingFill: document.getElementById('splashLoadingFill'),
        splashLoadingText: document.getElementById('splashLoadingText'),
        splashUserTag: document.getElementById('splashUserTag'),
        loginOverlay: document.getElementById('loginOverlay'),
        loginForm: document.getElementById('loginForm'),
        loginNameInput: document.getElementById('loginNameInput'),
        loginPinInput: document.getElementById('loginPinInput'),
        loginErrorMsg: document.getElementById('loginErrorMsg'),
        loginSavedRow: document.getElementById('loginSavedRow'),
        loginSavedChips: document.getElementById('loginSavedChips'),
        lobbyProfileBtn: document.getElementById('lobbyProfileBtn'),
        lobbyPlayerName: document.getElementById('lobbyPlayerName'),
        lobbyLvBadge: document.getElementById('lobbyLvBadge'),
        lobbyVerseCountChip: document.getElementById('lobbyVerseCountChip'),
        lobbyRankTabWeekly: document.getElementById('lobbyRankTabWeekly'),
        lobbyRankTabStage: document.getElementById('lobbyRankTabStage'),
        lobbyRankList: document.getElementById('lobbyRankList'),
        lobbyMissionLabel: document.getElementById('lobbyMissionLabel'),
        lobbyMissionFill: document.getElementById('lobbyMissionFill'),
        openFullSongBtn: document.getElementById('openFullSongBtn'),
        openPetsDirectBtn: document.getElementById('openPetsDirectBtn'),
        openVersesDirectBtn: document.getElementById('openVersesDirectBtn'),
        lobbyPetBadge: document.getElementById('lobbyPetBadge'),
        lobbyPetIcon: document.getElementById('lobbyPetIcon'),
        lobbyPetLv: document.getElementById('lobbyPetLv'),
        lobbyPetName: document.getElementById('lobbyPetName'),
        lobbyRankCard: document.getElementById('lobbyRankCard'),
        lobbyRankSummary: document.getElementById('lobbyRankSummary'),
        openRankingBtn: document.getElementById('openRankingBtn'),
        openSettingsBtn: document.getElementById('openSettingsBtn'),
        rankingOverlay: document.getElementById('rankingOverlay'),
        closeRankingBtn: document.getElementById('closeRankingBtn'),
        rankingTabs: document.getElementById('rankingTabs'),
        rankingList: document.getElementById('rankingList'),
        rankingSyncBadge: document.getElementById('rankingSyncBadge'),
        rankingSubtitle: document.getElementById('rankingSubtitle'),
        settingsOverlay: document.getElementById('settingsOverlay'),
        closeSettingsBtn: document.getElementById('closeSettingsBtn'),
        settingsAccountName: document.getElementById('settingsAccountName'),
        settingsSwitchAccountBtn: document.getElementById('settingsSwitchAccountBtn'),
        settingsBgmBtn: document.getElementById('settingsBgmBtn'),
        settingsSfxBtn: document.getElementById('settingsSfxBtn'),
        settingsHandBtn: document.getElementById('settingsHandBtn'),
        settingsExportBtn: document.getElementById('settingsExportBtn'),
        settingsImportBtn: document.getElementById('settingsImportBtn'),
        settingsImportFile: document.getElementById('settingsImportFile'),
        openEditorSettingsBtn: document.getElementById('openEditorSettingsBtn'),
        pauseBgmToggleBtn: document.getElementById('pauseBgmToggleBtn'),
        pauseSfxToggleBtn: document.getElementById('pauseSfxToggleBtn'),
        pauseHandBtn: document.getElementById('pauseHandBtn'),
        homeFromPauseBtn: document.getElementById('homeFromPauseBtn'),
        tutorialToast: document.getElementById('tutorialToast'),
        resultRivalBanner: document.getElementById('resultRivalBanner'),
        pauseOverlay: document.getElementById('pauseOverlay'),
        gameOverOverlay: document.getElementById('gameOverOverlay'),
        stageSelectOverlay: document.getElementById('stageSelectOverlay'),
        closetOverlay: document.getElementById('closetOverlay'),
        journalOverlay: document.getElementById('journalOverlay'),
        cutsceneOverlay: document.getElementById('cutsceneOverlay'),
        openJournalBtn: document.getElementById('openJournalBtn'),
        missionNotifyDot: document.getElementById('missionNotifyDot'),
        closeJournalBtn: document.getElementById('closeJournalBtn'),
        journalWalletChip: document.getElementById('journalWalletChip'),
        journalTabMissions: document.getElementById('journalTabMissions'),
        journalTabVerses: document.getElementById('journalTabVerses'),
        journalSummaryBar: document.getElementById('journalSummaryBar'),
        journalGrid: document.getElementById('journalGrid'),
        resultBadges: document.getElementById('resultBadges'),
        cutsceneStageBadge: document.getElementById('cutsceneStageBadge'),
        cutsceneSpeaker: document.getElementById('cutsceneSpeaker'),
        cutsceneText: document.getElementById('cutsceneText'),
        cutsceneStep: document.getElementById('cutsceneStep'),
        cutsceneNextBtn: document.getElementById('cutsceneNextBtn'),
        cutsceneSkipBtn: document.getElementById('cutsceneSkipBtn'),
        titleMannaName: document.getElementById('titleMannaName'),
        titleSkinName: document.getElementById('titleSkinName'),
        titleSelectedStageDesc: document.getElementById('titleSelectedStageDesc'),
        titleTalents: document.getElementById('titleTalents'),
        titleStars: document.getElementById('titleStars'),
        startBestScore: document.getElementById('startBestScore'),
        startBtn: document.getElementById('startBtn'),
        startBtnLabel: document.getElementById('startBtnLabel'),
        openStagesBtn: document.getElementById('openStagesBtn'),
        openClosetBtn: document.getElementById('openClosetBtn'),
        resumeBtn: document.getElementById('resumeBtn'),
        restartFromPauseBtn: document.getElementById('restartFromPauseBtn'),
        stagesFromPauseBtn: document.getElementById('stagesFromPauseBtn'),
        retryBtn: document.getElementById('retryBtn'),
        nextStageBtn: document.getElementById('nextStageBtn'),
        nextStageBtnLabel: document.getElementById('nextStageBtnLabel'),
        resultStagesBtn: document.getElementById('resultStagesBtn'),
        homeBtn: document.getElementById('homeBtn'),
        resultSprite: document.getElementById('resultSprite'),
        resultStageTag: document.getElementById('resultStageTag'),
        resultStars: document.getElementById('resultStars'),
        resultUnlockBanner: document.getElementById('resultUnlockBanner'),
        newRecordBadge: document.getElementById('newRecordBadge'),
        gameOverTitle: document.getElementById('gameOverTitle'),
        finalScore: document.getElementById('finalScore'),
        finalRate: document.getElementById('finalRate'),
        finalJellies: document.getElementById('finalJellies'),
        finalCoins: document.getElementById('finalCoins'),
        finalBest: document.getElementById('finalBest'),
        verseText: document.getElementById('verseText'),
        verseRef: document.getElementById('verseRef'),
        closeStageSelectBtn: document.getElementById('closeStageSelectBtn'),
        stageSelectStarsChip: document.getElementById('stageSelectStarsChip'),
        episodeTabs: document.getElementById('episodeTabs'),
        chapterTabs: document.getElementById('chapterTabs'),
        chapterMetaBar: document.getElementById('chapterMetaBar'),
        stageGrid: document.getElementById('stageGrid'),
        closeClosetBtn: document.getElementById('closeClosetBtn'),
        closetWalletChip: document.getElementById('closetWalletChip'),
        mannaTabs: document.getElementById('mannaTabs'),
        skinGrid: document.getElementById('skinGrid')
      };

      this.bestScore = this.loadBestScore();
      if (this.account && this.account.isLoggedIn()) {
        const acc = this.account.getCurrentAccount();
        if (acc && acc.progress && this.progress) {
          this.progress.replaceData(acc.progress, true);
        }
        if (acc && acc.bestScore > this.bestScore) {
          this.bestScore = acc.bestScore;
        }
      }
      this.handedness = this.loadHandedness();
      this.ui.startBestScore.textContent = this.bestScore.toLocaleString();
      this.updateTitleSummary();
      this.syncSoundButtons();
      this.applyHandednessUI();
      this.startSplashLoadingBar();

      this.input = {
        jumpHeld: false,
        slideHeld: false,
        jumpBufferTime: 0
      };

      this.bannerTimer = 0;
      this.state = this.createInitialState('title');
      this.lastFrameTime = performance.now();

      this.bindEvents();
      this.syncCanvasViewport();
      global.addEventListener('resize', () => this.syncCanvasViewport());
      global.addEventListener('orientationchange', () => setTimeout(() => this.syncCanvasViewport(), 120));
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    // 19.5:9 / 20:9 와이드 스마트폰에서도 양옆 검은 여백·찌그러짐 없이 풀스크린 확장!
    syncCanvasViewport() {
      if (!this.canvas || !this.canvas.parentElement) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      if (!rect || rect.width < 100 || rect.height < 100) return;
      const aspect = Math.max(1.33, Math.min(2.45, rect.width / rect.height));
      const newW = Math.round(CONFIG.height * aspect);
      if (Math.abs(newW - CONFIG.width) < 4) return;
      CONFIG.width = newW;
      this.canvas.width = newW;
      this.canvas.height = CONFIG.height;
      if (this.renderer) {
        this.renderer.width = newW;
        this.renderer.height = CONFIG.height;
      }
      // 세로 모드로 돌아가면 플레이 중일 때 자동으로 일시정지
      if (window.innerHeight > window.innerWidth && this.state && this.state.mode === 'playing') {
        this.togglePause(true);
      }
    }

    loadBestScore() {
      try {
        const n = Number(localStorage.getItem(BEST_SCORE_KEY));
        return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
      } catch (_) {
        return 0;
      }
    }

    saveBestScore(score) {
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(Math.floor(score)));
      } catch (_) {
        // ignore
      }
    }

    createInitialState(mode) {
      return {
        mode,
        time: 0,
        worldScroll: 0,
        speed: CONFIG.baseSpeed,
        distance: 0,
        stageIndex: 0,
        score: 0,
        coins: 0,
        jelliesCollected: 0,
        collectedStageNotes: 0,
        passedStageNotes: 0,
        hitCount: 0,
        stageMeta: null,
        combo: 0,
        comboTimer: 0,
        hp: CONFIG.maxHp,
        maxHp: CONFIG.maxHp,
        nextSpawnX: CONFIG.width + 120,
        graceSpawnX: CONFIG.width + 80,
        graceCollectedCount: 0,
        graceTime: 0,
        wingsTime: 0,
        shieldTime: 0,
        magnetTime: 0,
        hitstopTime: 0,
        shakeTime: 0,
        shakeMagnitude: 0,
        afterimageTimer: 0,
        scorePopTimer: 0,
        obstacles: [],
        flyingObstacles: [],
        jellies: [],
        pits: [],
        particles: [],
        rings: [],
        afterimages: [],
        floatingTexts: [],
        mannaScoreMult: 1,
        skinVfx: {
          trailColor: '#b7f0a6',
          pickupColor: '#d8f5a2',
          jumpColor: '#d8f5a2',
          slideColor: '#f4fce3'
        },
        pet: null,
        petLevel: 1,
        petStats: {},
        petShieldHits: 0,
        petHarpTimer: 0,
        petPos: { x: CONFIG.playerX - 58, y: CONFIG.groundY - 120 },
        player: {
          x: CONFIG.playerX,
          y: CONFIG.groundY,
          vy: 0,
          width: CONFIG.playerWidth,
          standHeight: CONFIG.standHeight,
          slideHeight: CONFIG.slideHeight,
          onGround: true,
          overPit: false,
          jumpsUsed: 0,
          coyoteTime: 0,
          isSliding: false,
          invincibleTime: 0,
          hurtExpressionTime: 0,
          scaleX: 1,
          scaleY: 1,
          giantScale: 1,
          spinAngle: 0,
          spinning: false
        }
      };
    }

    bindEvents() {
      if (this.ui.startBtn) this.ui.startBtn.addEventListener('click', () => { this.audio.playClick(); this.startGame(); });
      if (this.ui.retryBtn) this.ui.retryBtn.addEventListener('click', () => { this.audio.playClick(); this.startGame(); });
      if (this.ui.restartFromPauseBtn) this.ui.restartFromPauseBtn.addEventListener('click', () => { this.audio.playClick(); this.startGame(); });
      if (this.ui.resumeBtn) this.ui.resumeBtn.addEventListener('click', () => { this.audio.playClick(); this.togglePause(false); });
      if (this.ui.homeBtn) this.ui.homeBtn.addEventListener('click', () => { this.audio.playClick(); this.showTitle(); });
      if (this.ui.openStagesBtn) this.ui.openStagesBtn.addEventListener('click', () => { this.audio.playClick(); this.openStageSelect(); });
      if (this.ui.openClosetBtn) this.ui.openClosetBtn.addEventListener('click', () => { this.audio.playClick(); this.openCloset(); });
      if (this.ui.openJournalBtn) this.ui.openJournalBtn.addEventListener('click', () => { this.audio.playClick(); this.openJournal(); });
      if (this.ui.closeJournalBtn) this.ui.closeJournalBtn.addEventListener('click', () => { this.audio.playClick(); this.closeJournal(); });
      if (this.ui.journalTabMissions) {
        this.ui.journalTabMissions.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedJournalTab = 'missions';
          this.renderJournal();
        });
      }
      if (this.ui.journalTabVerses) {
        this.ui.journalTabVerses.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedJournalTab = 'verses';
          this.renderJournal();
        });
      }
      if (this.ui.cutsceneNextBtn) this.ui.cutsceneNextBtn.addEventListener('click', () => { this.audio.playClick(); this.advanceCutscene(); });
      if (this.ui.cutsceneSkipBtn) this.ui.cutsceneSkipBtn.addEventListener('click', () => { this.audio.playClick(); this.finishCutscene(); });
      if (this.ui.stagesFromPauseBtn) this.ui.stagesFromPauseBtn.addEventListener('click', () => { this.audio.playClick(); this.showTitle(); this.openStageSelect(); });
      if (this.ui.homeFromPauseBtn) this.ui.homeFromPauseBtn.addEventListener('click', () => { this.audio.playClick(); this.showTitle(); });
      if (this.ui.pauseBgmToggleBtn) {
        this.ui.pauseBgmToggleBtn.addEventListener('click', () => {
          this.audio.toggleBgm();
          this.syncSoundButtons();
        });
      }
      if (this.ui.pauseSfxToggleBtn) {
        this.ui.pauseSfxToggleBtn.addEventListener('click', () => {
          this.audio.toggleMute();
          this.syncSoundButtons();
        });
      }
      if (this.ui.splashOverlay) {
        this.ui.splashOverlay.addEventListener('click', () => this.enterFromSplash());
      }
      if (this.ui.loginForm) {
        this.ui.loginForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.handleLoginSubmit();
        });
      }
      if (this.ui.lobbyProfileBtn) this.ui.lobbyProfileBtn.addEventListener('click', () => { this.audio.playClick(); this.openSettings(); });
      if (this.ui.lobbyPetBadge) {
        this.ui.lobbyPetBadge.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedClosetTab = 'pets';
          this.openCloset();
        });
      }
      if (this.ui.lobbyRankTabWeekly) {
        this.ui.lobbyRankTabWeekly.addEventListener('click', () => {
          this.audio.playClick();
          this.lobbyRankMode = 'weekly';
          this.renderLobbyRankList();
        });
      }
      if (this.ui.lobbyRankTabStage) {
        this.ui.lobbyRankTabStage.addEventListener('click', () => {
          this.audio.playClick();
          this.lobbyRankMode = 'stage';
          this.renderLobbyRankList();
        });
      }
      if (this.ui.openPetsDirectBtn) {
        this.ui.openPetsDirectBtn.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedClosetTab = 'pets';
          this.openCloset();
        });
      }
      if (this.ui.openVersesDirectBtn) {
        this.ui.openVersesDirectBtn.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedJournalTab = 'verses';
          this.openJournal();
        });
      }
      if (this.ui.openFullSongBtn) {
        this.ui.openFullSongBtn.addEventListener('click', () => {
          this.audio.playClick();
          if (this.progress && this.progress.isStageUnlocked('1-FULL')) {
            this.progress.selectStage('1-FULL');
            this.updateTitleSummary();
            this.startGame(undefined, '1-FULL');
          } else {
            this.openStageSelect();
          }
        });
      }
      if (this.ui.lobbyRankCard) this.ui.lobbyRankCard.addEventListener('click', () => { this.audio.playClick(); this.openRanking(); });
      if (this.ui.openRankingBtn) this.ui.openRankingBtn.addEventListener('click', () => { this.audio.playClick(); this.openRanking(); });
      if (this.ui.closeRankingBtn) this.ui.closeRankingBtn.addEventListener('click', () => { this.audio.playClick(); this.closeRanking(); });
      if (this.ui.openSettingsBtn) this.ui.openSettingsBtn.addEventListener('click', () => { this.audio.playClick(); this.openSettings(); });
      if (this.ui.closeSettingsBtn) this.ui.closeSettingsBtn.addEventListener('click', () => { this.audio.playClick(); this.closeSettings(); });
      if (this.ui.pauseHandBtn) {
        this.ui.pauseHandBtn.addEventListener('click', () => {
          this.audio.playClick();
          this.toggleHandedness();
        });
      }
      if (this.ui.settingsHandBtn) {
        this.ui.settingsHandBtn.addEventListener('click', () => {
          this.audio.playClick();
          this.toggleHandedness();
        });
      }
      if (this.ui.settingsBgmBtn) {
        this.ui.settingsBgmBtn.addEventListener('click', () => {
          this.audio.toggleBgm();
          this.syncSoundButtons();
        });
      }
      if (this.ui.settingsSfxBtn) {
        this.ui.settingsSfxBtn.addEventListener('click', () => {
          this.audio.toggleMute();
          this.syncSoundButtons();
        });
      }
      if (this.ui.settingsSwitchAccountBtn) {
        this.ui.settingsSwitchAccountBtn.addEventListener('click', () => {
          this.audio.playClick();
          if (this.account) this.account.logout();
          this.closeSettings();
          this.openLogin();
        });
      }
      if (this.ui.settingsExportBtn) this.ui.settingsExportBtn.addEventListener('click', () => { this.audio.playClick(); this.exportBackup(); });
      if (this.ui.settingsImportBtn && this.ui.settingsImportFile) {
        this.ui.settingsImportBtn.addEventListener('click', () => {
          this.audio.playClick();
          this.ui.settingsImportFile.value = '';
          this.ui.settingsImportFile.click();
        });
        this.ui.settingsImportFile.addEventListener('change', (e) => {
          const file = e.target.files && e.target.files[0];
          if (file) this.importBackupFile(file);
        });
      }
      if (this.ui.openEditorSettingsBtn) {
        this.ui.openEditorSettingsBtn.addEventListener('click', () => {
          this.audio.playClick();
          this.closeSettings();
          this.openEditor();
        });
      }
      if (this.ui.resultStagesBtn) this.ui.resultStagesBtn.addEventListener('click', () => { this.audio.playClick(); this.showTitle(); this.openStageSelect(); });
      if (this.ui.closeStageSelectBtn) this.ui.closeStageSelectBtn.addEventListener('click', () => { this.audio.playClick(); this.closeStageSelect(); });
      if (this.ui.closeClosetBtn) this.ui.closeClosetBtn.addEventListener('click', () => { this.audio.playClick(); this.closeCloset(); });
      if (this.ui.closetTabSkins) {
        this.ui.closetTabSkins.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedClosetTab = 'skins';
          this.renderCloset();
        });
      }
      if (this.ui.closetTabPets) {
        this.ui.closetTabPets.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedClosetTab = 'pets';
          this.renderCloset();
        });
      }
      if (this.ui.nextStageBtn) {
        this.ui.nextStageBtn.addEventListener('click', () => {
          this.audio.playClick();
          if (this.pendingNextStageId && this.progress) {
            this.progress.selectStage(this.pendingNextStageId);
            this.updateTitleSummary();
            this.startGame(undefined, this.pendingNextStageId);
          }
        });
      }

      this.ui.pauseBtn.addEventListener('click', () => {
        if (this.state.mode === 'playing') this.togglePause(true);
        else if (this.state.mode === 'paused') this.togglePause(false);
      });

      this.ui.bgmBtn.addEventListener('click', () => {
        this.audio.toggleBgm();
        this.syncSoundButtons();
      });

      this.ui.muteBtn.addEventListener('click', () => {
        this.audio.toggleMute();
        this.syncSoundButtons();
      });

      global.addEventListener('keydown', (e) => {
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

        if (this.ui.splashOverlay && !this.ui.splashOverlay.hidden) {
          if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            this.enterFromSplash();
          }
          return;
        }
        if (this.ui.loginOverlay && !this.ui.loginOverlay.hidden) return;

        if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();

        if (e.code === 'KeyE' && (this.state.mode === 'title' || this.state.mode === 'playing' || this.state.mode === 'paused')) {
          if (this.editor && !this.editor.isOpen()) {
            e.preventDefault();
            this.openEditor();
          }
          return;
        }

        if (this.editor && this.editor.isOpen()) return;
        if (
          (this.ui.stageSelectOverlay && !this.ui.stageSelectOverlay.hidden) ||
          (this.ui.closetOverlay && !this.ui.closetOverlay.hidden) ||
          (this.ui.journalOverlay && !this.ui.journalOverlay.hidden) ||
          (this.ui.rankingOverlay && !this.ui.rankingOverlay.hidden) ||
          (this.ui.settingsOverlay && !this.ui.settingsOverlay.hidden) ||
          (this.ui.cutsceneOverlay && !this.ui.cutsceneOverlay.hidden)
        ) {
          if (e.code === 'Escape') {
            this.closeStageSelect();
            this.closeCloset();
            this.closeJournal();
            this.closeRanking();
            this.closeSettings();
            if (this.activeCutscene) this.finishCutscene();
          } else if (this.activeCutscene && (e.code === 'Space' || e.code === 'Enter')) {
            this.advanceCutscene();
          }
          return;
        }

        if (e.code === 'KeyP' || e.code === 'Escape') {
          if (this.state.mode === 'playing') this.togglePause(true);
          else if (this.state.mode === 'paused') this.togglePause(false);
          return;
        }

        if ((this.state.mode === 'title' || this.state.mode === 'gameover') && (e.code === 'Space' || e.code === 'Enter')) {
          this.startGame();
          return;
        }

        if (this.state.mode !== 'playing') return;

        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.input.jumpHeld = true;
          if (!e.repeat) this.triggerJump();
          this.ui.jumpBtn.classList.add('active');
        }

        if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          if (!this.input.slideHeld) this.setSlide(true);
          this.ui.slideBtn.classList.add('active');
        }
      });

      global.addEventListener('keyup', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.input.jumpHeld = false;
          this.ui.jumpBtn.classList.remove('active');
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          this.setSlide(false);
          this.ui.slideBtn.classList.remove('active');
        }
      });

      const bindPointer = (el, onDown, onUp) => {
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          el.classList.add('active');
          onDown();
        });
        const up = (e) => {
          e.preventDefault();
          el.classList.remove('active');
          if (onUp) onUp();
        };
        el.addEventListener('pointerup', up);
        el.addEventListener('pointerleave', up);
        el.addEventListener('pointercancel', up);
      };

      bindPointer(
        this.ui.jumpBtn,
        () => {
          if (this.state.mode === 'playing') {
            this.input.jumpHeld = true;
            this.triggerJump();
          }
        },
        () => {
          this.input.jumpHeld = false;
        }
      );

      bindPointer(
        this.ui.slideBtn,
        () => {
          if (this.state.mode === 'playing') this.setSlide(true);
        },
        () => this.setSlide(false)
      );

      global.addEventListener('blur', () => {
        this.input.jumpHeld = false;
        this.setSlide(false);
        this.ui.jumpBtn.classList.remove('active');
        this.ui.slideBtn.classList.remove('active');
        if (this.state.mode === 'playing') this.togglePause(true);
      });
    }

    startGame(startAtSec, stageId, skipCutscene) {
      const entry = this.progress
        ? (stageId ? global.BibleRunProgress.findStageEntry(stageId) : this.progress.getSelectedStageEntry())
        : null;
      const isEditorTest = typeof startAtSec === 'number' && Number.isFinite(startAtSec);

      // 첫 진입 시 짧은 성경 스토리 컷신 재생 (스킵 가능)
      if (!isEditorTest && !skipCutscene && entry && entry.stage.story && entry.stage.story.length > 0 && this.progress && !this.progress.hasSeenCutscene(entry.stage.id)) {
        this.openCutscene(entry);
        return;
      }

      const stageStart = entry ? entry.stage.startSec : 0;
      const stageEnd = entry ? entry.stage.endSec : 241.5;
      const startSec = Math.max(0, isEditorTest ? startAtSec : stageStart);

      this.audio.ensureContext();
      this.patterns.reset();
      this.input.jumpHeld = false;
      this.input.slideHeld = false;
      this.input.jumpBufferTime = 0;

      this.state = this.createInitialState('playing');

      // 캐릭터 직선 레벨업 + 순수 코스메틱 스킨 VFX + 독립 펫 1슬롯 적용
      const loadout = this.progress ? this.progress.getActiveLoadout() : null;
      if (loadout) {
        this.state.maxHp = CONFIG.maxHp + (loadout.mannaStats.maxHpBonus || 0);
        this.state.hp = this.state.maxHp;
        this.state.mannaScoreMult = loadout.mannaStats.scoreMult || 1;
        if (loadout.skin && loadout.skin.vfx) {
          this.state.skinVfx = loadout.skin.vfx;
        }
        this.state.pet = loadout.pet || null;
        this.state.petLevel = loadout.petLevel || 1;
        this.state.petStats = loadout.petStats || {};
        this.state.petShieldHits = this.state.petStats.shieldHits || 0;
        this.state.petHarpTimer = this.state.petStats.waveIntervalSec ? this.state.petStats.waveIntervalSec * 0.5 : 0;
      }
      const chapterId = entry && entry.chapter ? entry.chapter.id : 'ch1_pasture';
      if (this.chartStore && typeof this.chartStore.setActiveChapter === 'function') {
        this.chartStore.setActiveChapter(chapterId);
      }
      if (entry && entry.chapter) {
        if (typeof this.audio.setBgmTrack === 'function') {
          this.audio.setBgmTrack(entry.chapter.bgmSrc || '');
        }
        if (typeof this.renderer.setChapterBgAssets === 'function') {
          this.renderer.setChapterBgAssets(entry.chapter.id, entry.chapter.bgAssets);
        }
      }

      const activeChart = this.chartStore ? this.chartStore.chart : null;
      const chartDuration = activeChart && activeChart.duration ? activeChart.duration : 241.5;

      this.state.stageMeta = entry
        ? {
            episode: entry.episode,
            chapter: entry.chapter,
            stage: entry.stage,
            startSec,
            endSec: isEditorTest ? chartDuration : stageEnd,
            isEditorTest
          }
        : null;
      if (entry) {
        this.state.stageIndex = entry.chapter.bgThemeIndex || 0;
      }

      const chart = activeChart;
      const rhythmEnabled = !!(chart && Array.isArray(chart.events));
      const beatSec = rhythmEnabled ? 60 / chart.bpm : 0.545;
      let nextEventIdx = 0;
      if (rhythmEnabled) {
        while (nextEventIdx < chart.events.length && chart.events[nextEventIdx].time < startSec + 0.85) {
          nextEventIdx += 1;
        }
      }
      this.state.rhythm = {
        enabled: rhythmEnabled,
        songTime: startSec,
        lastBgmTime: startSec,
        nextEventIdx,
        nextBeatJelly: rhythmEnabled
          ? Math.ceil((startSec + 0.45 - chart.offset) / (beatSec * 0.5)) * (beatSec * 0.5) + chart.offset
          : 0
      };

      if (!rhythmEnabled) {
        for (let i = 0; i < 12; i++) {
          this.state.jellies.push({
            x: 420 + i * 42,
            y: CONFIG.groundY - 58,
            kind: i === 5 || i === 11 ? 'starFruit' : 'manna',
            phase: i * 0.45,
            collected: false
          });
        }
        this.state.nextSpawnX = 960;
        this.ensureWorldSpawned();
      } else {
        this.ensureRhythmSpawned(0);
      }

      if (this.ui.splashOverlay) this.ui.splashOverlay.hidden = true;
      if (this.ui.loginOverlay) this.ui.loginOverlay.hidden = true;
      this.ui.startOverlay.hidden = true;
      this.ui.pauseOverlay.hidden = true;
      this.ui.gameOverOverlay.hidden = true;
      if (this.ui.stageSelectOverlay) this.ui.stageSelectOverlay.hidden = true;
      if (this.ui.closetOverlay) this.ui.closetOverlay.hidden = true;
      if (this.ui.journalOverlay) this.ui.journalOverlay.hidden = true;
      if (this.ui.rankingOverlay) this.ui.rankingOverlay.hidden = true;
      if (this.ui.settingsOverlay) this.ui.settingsOverlay.hidden = true;
      if (this.ui.cutsceneOverlay) this.ui.cutsceneOverlay.hidden = true;
      this.ui.hud.hidden = false;
      this.ui.touchControls.hidden = false;
      this.audio.startBgmTrack(startSec);
      this.audio.setBgmMode('normal');
      if (isEditorTest) {
        this.showStageBanner(`TEST ${startSec.toFixed(1)}s`, '채보 테스트 플레이');
      } else if (entry) {
        this.showStageBanner(`${entry.episode.title} · ${entry.stage.code}`, entry.stage.title);
      } else {
        this.showStageBanner('STAGE 1-1', '푸른 초장의 아침');
      }
      if (!isEditorTest && this.progress && !this.progress.data.seenTutorial) {
        this.progress.data.seenTutorial = true;
        this.progress.save();
        this.showTutorialToast();
      }
      this.updateGraceSlotsUI();
      this.updateHud();
    }

    openEditor() {
      if (!this.editor) return;
      if (this.state.mode === 'playing') {
        this.togglePause(true);
      }
      const entry = this.progress ? this.progress.getSelectedStageEntry() : null;
      if (entry && entry.chapter) {
        if (this.chartStore && typeof this.chartStore.setActiveChapter === 'function') {
          this.chartStore.setActiveChapter(entry.chapter.id);
        }
        if (typeof this.audio.setBgmTrack === 'function') {
          this.audio.setBgmTrack(entry.chapter.bgmSrc || '');
        }
      }
      this.audio.pauseBgmTrack();
      this.editor.open(this.state.rhythm ? this.state.rhythm.songTime : 0);
    }

    showTitle() {
      this.input.jumpHeld = false;
      this.input.slideHeld = false;
      this.audio.setBgmMode('stopped');
      this.state = this.createInitialState('title');
      this.ui.startBestScore.textContent = this.bestScore.toLocaleString();
      this.updateTitleSummary();
      if (this.ui.splashOverlay) this.ui.splashOverlay.hidden = true;
      if (this.ui.loginOverlay) this.ui.loginOverlay.hidden = true;
      this.ui.startOverlay.hidden = false;
      this.ui.pauseOverlay.hidden = true;
      this.ui.gameOverOverlay.hidden = true;
      if (this.ui.stageSelectOverlay) this.ui.stageSelectOverlay.hidden = true;
      if (this.ui.closetOverlay) this.ui.closetOverlay.hidden = true;
      if (this.ui.journalOverlay) this.ui.journalOverlay.hidden = true;
      if (this.ui.rankingOverlay) this.ui.rankingOverlay.hidden = true;
      if (this.ui.settingsOverlay) this.ui.settingsOverlay.hidden = true;
      if (this.ui.tutorialToast) this.ui.tutorialToast.hidden = true;
      this.ui.hud.hidden = true;
      this.ui.touchControls.hidden = true;
      this.ui.stageBanner.hidden = true;
    }

    enterFromSplash() {
      this.audio.ensureContext();
      this.audio.playClick();
      if (this.ui.splashOverlay) this.ui.splashOverlay.hidden = true;
      if (this.account && !this.account.isLoggedIn()) {
        this.openLogin();
      } else {
        this.showTitle();
      }
    }

    openLogin() {
      if (!this.ui.loginOverlay) {
        this.showTitle();
        return;
      }
      this.ui.startOverlay.hidden = true;
      if (this.ui.splashOverlay) this.ui.splashOverlay.hidden = true;
      this.ui.loginOverlay.hidden = false;
      if (this.ui.loginErrorMsg) {
        this.ui.loginErrorMsg.hidden = true;
        this.ui.loginErrorMsg.textContent = '';
      }
      if (this.ui.loginPinInput) this.ui.loginPinInput.value = '';

      if (this.account && this.ui.loginSavedRow && this.ui.loginSavedChips) {
        const names = this.account.getSavedUserNames();
        this.ui.loginSavedRow.hidden = names.length === 0;
        this.ui.loginSavedChips.innerHTML = '';
        for (const nm of names.slice(0, 6)) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'saved-user-chip';
          btn.textContent = nm;
          btn.addEventListener('click', () => {
            this.audio.playClick();
            if (this.ui.loginNameInput) this.ui.loginNameInput.value = nm;
            if (this.ui.loginPinInput) this.ui.loginPinInput.focus();
          });
          this.ui.loginSavedChips.appendChild(btn);
        }
      }
      if (this.ui.loginNameInput) {
        this.ui.loginNameInput.focus();
      }
    }

    async handleLoginSubmit() {
      if (!this.account) {
        this.showTitle();
        return;
      }
      const nameVal = this.ui.loginNameInput ? this.ui.loginNameInput.value : '';
      const pinVal = this.ui.loginPinInput ? this.ui.loginPinInput.value : '';
      const defaultData = this.progress ? this.progress.createDefaultData() : null;
      const res = await this.account.loginOrRegister(nameVal, pinVal, defaultData);
      if (!res.ok) {
        if (this.ui.loginErrorMsg) {
          this.ui.loginErrorMsg.textContent = res.error || '로그인에 실패했어요.';
          this.ui.loginErrorMsg.hidden = false;
        }
        return;
      }
      this.audio.playPowerup();
      if (this.progress) {
        if (res.account && res.account.progress) {
          this.progress.replaceData(res.account.progress, true);
        } else {
          this.progress.resetData();
        }
      }
      this.bestScore = (res.account && res.account.bestScore) || 0;
      this.saveBestScore(this.bestScore);
      this.showTitle();
    }

    showTutorialToast() {
      if (!this.ui.tutorialToast) return;
      this.ui.tutorialToast.hidden = false;
      if (this.tutorialTimer) clearTimeout(this.tutorialTimer);
      this.tutorialTimer = setTimeout(() => {
        if (this.ui.tutorialToast) this.ui.tutorialToast.hidden = true;
      }, 4200);
    }

    loadHandedness() {
      try {
        return localStorage.getItem(HANDEDNESS_KEY) === 'left' ? 'left' : 'right';
      } catch (_) {
        return 'right';
      }
    }

    toggleHandedness() {
      this.handedness = this.handedness === 'left' ? 'right' : 'left';
      try {
        localStorage.setItem(HANDEDNESS_KEY, this.handedness);
      } catch (_) {
        // ignore
      }
      this.applyHandednessUI();
    }

    applyHandednessUI() {
      const isSwapped = this.handedness === 'left';
      if (this.ui.touchControls) {
        this.ui.touchControls.classList.toggle('swapped', isSwapped);
      }
      if (this.ui.settingsHandBtn) {
        this.ui.settingsHandBtn.textContent = isSwapped ? '반전 (좌 SLIDE)' : '기본 (좌 JUMP)';
        this.ui.settingsHandBtn.className = 'toggle-pill on';
      }
      if (this.ui.pauseHandBtn) {
        this.ui.pauseHandBtn.textContent = isSwapped
          ? '🖐️ 버튼 위치: 좌 SLIDE / 우 JUMP'
          : '🖐️ 버튼 위치: 좌 JUMP / 우 SLIDE';
      }
      if (this.ui.tutorialToast) {
        this.ui.tutorialToast.innerHTML = isSwapped
          ? '<span>◀ 왼쪽 <b>SLIDE</b> (꾹 유지) · ▶ 오른쪽 <b>JUMP</b> (2단)</span>'
          : '<span>◀ 왼쪽 <b>JUMP</b> (2단 점프) · ▶ 오른쪽 <b>SLIDE</b> (꾹 유지)</span>';
      }
    }

    syncSoundButtons() {
      const bgmOn = this.audio.bgmEnabled !== false;
      const muted = Boolean(this.audio.muted);
      if (this.ui.bgmBtn) this.ui.bgmBtn.classList.toggle('muted', !bgmOn);
      if (this.ui.muteBtn) {
        this.ui.muteBtn.classList.toggle('muted', muted);
        this.ui.muteBtn.innerHTML = muted
          ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>'
          : '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
      }
      if (this.ui.pauseBgmToggleBtn) this.ui.pauseBgmToggleBtn.textContent = bgmOn ? '🎵 BGM 켜짐' : '🔇 BGM 꺼짐';
      if (this.ui.pauseSfxToggleBtn) this.ui.pauseSfxToggleBtn.textContent = !muted ? '🔊 효과음 켜짐' : '🔇 전체 음소거';
      if (this.ui.settingsBgmBtn) {
        this.ui.settingsBgmBtn.textContent = bgmOn ? 'ON' : 'OFF';
        this.ui.settingsBgmBtn.className = `toggle-pill ${bgmOn ? 'on' : 'off'}`;
      }
      if (this.ui.settingsSfxBtn) {
        this.ui.settingsSfxBtn.textContent = !muted ? 'ON' : 'OFF';
        this.ui.settingsSfxBtn.className = `toggle-pill ${!muted ? 'on' : 'off'}`;
      }
    }

    openRanking() {
      if (!this.ui.rankingOverlay) return;
      this.ui.rankingOverlay.hidden = false;
      this.renderRanking();
    }

    closeRanking() {
      if (this.ui.rankingOverlay) this.ui.rankingOverlay.hidden = true;
    }

    async renderRanking() {
      if (!this.account || !this.ui.rankingTabs || !this.ui.rankingList) return;
      const tabs = [
        { id: 'weekly', label: '🔥 주간 랭킹' },
        { id: '1-1', label: '1-1' },
        { id: '1-2', label: '1-2' },
        { id: '1-3', label: '1-3' },
        { id: '1-4', label: '1-4' },
        { id: '1-FULL', label: '1-FULL' },
        { id: '2-1', label: '2-1' },
        { id: '2-2', label: '2-2' },
        { id: '2-3', label: '2-3' },
        { id: '2-4', label: '2-4' },
        { id: '2-FULL', label: '2-FULL' }
      ];
      if (this.ui.rankingSyncBadge) {
        this.ui.rankingSyncBadge.textContent = this.account.isCloudEnabled() ? '☁️ 실시간 랭킹' : '📱 로컬 랭킹';
      }
      if (this.ui.rankingSubtitle) {
        const wk = global.BibleRunAccount ? global.BibleRunAccount.getWeekKey() : '';
        this.ui.rankingSubtitle.textContent =
          this.selectedRankingTab === 'weekly'
            ? `${wk} 주간 최고 점수 순위 (매주 월요일 초기화)`
            : `${this.selectedRankingTab} 스테이지 최고 점수 순위`;
      }

      this.ui.rankingTabs.innerHTML = '';
      for (const t of tabs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tab-pill${t.id === this.selectedRankingTab ? ' active' : ''}`;
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedRankingTab = t.id;
          this.renderRanking();
        });
        this.ui.rankingTabs.appendChild(btn);
      }

      const list = await this.account.getLeaderboard(this.selectedRankingTab);
      const myKey = this.account.currentUser ? this.account.currentUser.key : null;
      if (!list || list.length === 0) {
        this.ui.rankingList.innerHTML = '<div class="rank-empty">아직 등록된 기록이 없어요! 첫 번째 1위에 도전해 보세요 🏃‍♂️✨</div>';
        return;
      }

      const medal = (r) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `${r}위`);
      this.ui.rankingList.innerHTML = list
        .map((row) => {
          const isMe = myKey && row.key === myKey;
          const rankClass = row.rank <= 3 ? ` rank-${row.rank}` : '';
          const starsTxt = row.stars > 0 ? '★'.repeat(row.stars) : '';
          return `
            <div class="rank-row${rankClass}${isMe ? ' rank-me' : ''}">
              <span class="rank-pos">${medal(row.rank)}</span>
              <span class="rank-name">${row.name}${isMe ? '<small>(나)</small>' : ''}</span>
              <span class="rank-meta">${row.stageId || ''} ${starsTxt}</span>
              <strong class="rank-score">${Number(row.score || 0).toLocaleString()}</strong>
            </div>
          `;
        })
        .join('');
    }

    openSettings() {
      if (!this.ui.settingsOverlay) return;
      this.syncSoundButtons();
      if (this.ui.settingsAccountName) {
        const acc = this.account ? this.account.getCurrentAccount() : null;
        this.ui.settingsAccountName.textContent = acc
          ? `${acc.name} (${this.account.isCloudEnabled() ? '☁️ 클라우드 동기화' : '📱 기기 저장'})`
          : '로그인 안 됨';
      }
      this.ui.settingsOverlay.hidden = false;
    }

    closeSettings() {
      if (this.ui.settingsOverlay) this.ui.settingsOverlay.hidden = true;
    }

    exportBackup() {
      if (!this.account || !this.progress) return;
      const jsonStr = this.account.exportBackupCode(this.progress.data);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const acc = this.account.getCurrentAccount();
      a.href = url;
      a.download = `bible-run-backup-${acc ? acc.name : 'player'}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    importBackupFile(file) {
      if (!this.account || !this.progress) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = this.account.importBackupCode(reader.result);
        if (!res.ok) {
          alert(res.error);
          return;
        }
        this.progress.replaceData(res.progress);
        if (res.bestScore > this.bestScore) {
          this.bestScore = res.bestScore;
          this.saveBestScore(this.bestScore);
        }
        this.updateTitleSummary();
        alert('백업 기록을 성공적으로 불러왔어요!');
      };
      reader.readAsText(file);
    }

    startSplashLoadingBar() {
      if (this.ui.splashUserTag) {
        const acc = this.account ? this.account.getCurrentAccount() : null;
        this.ui.splashUserTag.textContent = acc ? `주자: ${acc.name}` : '주자: 간편 로그인 준비';
      }
      if (!this.ui.splashLoadingFill || !this.ui.splashLoadingText) return;
      let pct = 0;
      const steps = [
        { p: 32, msg: '찬양과 말씀을 불러오는 중...' },
        { p: 68, msg: '푸른 초장을 준비하는 중...' },
        { p: 100, msg: '✨ 화면을 터치하여 시작! (100%)' }
      ];
      let idx = 0;
      const tick = () => {
        if (idx >= steps.length) return;
        const cur = steps[idx++];
        pct = cur.p;
        this.ui.splashLoadingFill.style.width = `${pct}%`;
        this.ui.splashLoadingText.textContent = pct < 100 ? `${cur.msg} ${pct}%` : cur.msg;
        if (idx < steps.length) setTimeout(tick, 320);
      };
      setTimeout(tick, 120);
    }

    renderLobbyRankList() {
      if (!this.account || !this.ui.lobbyRankList) return;
      const entry = this.progress ? this.progress.getSelectedStageEntry() : null;
      const stageId = entry ? entry.stage.id : '1-1';
      const mode = this.lobbyRankMode === 'stage' ? stageId : 'weekly';

      if (this.ui.lobbyRankTabWeekly) this.ui.lobbyRankTabWeekly.classList.toggle('active', this.lobbyRankMode === 'weekly');
      if (this.ui.lobbyRankTabStage) {
        this.ui.lobbyRankTabStage.classList.toggle('active', this.lobbyRankMode === 'stage');
        this.ui.lobbyRankTabStage.textContent = `${stageId} 랭킹`;
      }
      if (this.ui.lobbyRankSummary) {
        this.ui.lobbyRankSummary.textContent =
          this.lobbyRankMode === 'stage' ? `🎵 ${stageId} 스테이지 최고 점수` : '🏆 이번 주 최고 점수 순위';
      }

      const list = this.account.getLocalLeaderboard(mode);
      const myKey = this.account.currentUser ? this.account.currentUser.key : null;
      if (!list || list.length === 0) {
        this.ui.lobbyRankList.innerHTML =
          '<div class="rank-empty" style="padding:20px 10px;font-size:13px;">아직 등록된 기록이 없어요!<br/>오른쪽 <b>게임 시작</b>을 눌러 첫 1위에 도전하세요 🏃‍♂️</div>';
        return;
      }

      const medal = (r) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `${r}`);
      this.ui.lobbyRankList.innerHTML = list
        .slice(0, 10)
        .map((row) => {
          const isMe = myKey && row.key === myKey;
          const starsTxt = row.stars > 0 ? '★'.repeat(row.stars) : '';
          return `
            <div class="cr-rank-item${isMe ? ' is-me' : ''}">
              <span class="cr-rank-num">${medal(row.rank)}</span>
              <div class="cr-rank-player">
                <strong>${row.name}${isMe ? ' (나)' : ''}</strong>
                <span>${row.stageId || ''} ${starsTxt}</span>
              </div>
              <strong class="cr-rank-pts">${Number(row.score || 0).toLocaleString()}</strong>
            </div>
          `;
        })
        .join('');
    }

    updateTitleSummary() {
      if (!this.progress) return;
      const entry = this.progress.getSelectedStageEntry();
      const loadout = this.progress.getActiveLoadout();
      const stars = this.progress.getTotalStars();
      const acc = this.account ? this.account.getCurrentAccount() : null;
      if (this.ui.lobbyPlayerName) {
        this.ui.lobbyPlayerName.textContent = acc ? acc.name : '다윗 주자';
      }
      if (this.ui.lobbyLvBadge) {
        this.ui.lobbyLvBadge.textContent = `Lv.${loadout.mannaLevel}`;
      }
      if (this.ui.titleMannaName) {
        this.ui.titleMannaName.textContent = `${loadout.manna.name} Lv.${loadout.mannaLevel}`;
      }
      if (this.ui.titleSkinName) {
        this.ui.titleSkinName.textContent = loadout.skin.name;
      }
      if (this.ui.lobbyPetIcon) this.ui.lobbyPetIcon.textContent = loadout.pet.icon;
      if (this.ui.lobbyPetLv) this.ui.lobbyPetLv.textContent = `Lv.${loadout.petLevel}`;
      if (this.ui.lobbyPetName) this.ui.lobbyPetName.textContent = `${loadout.pet.icon} ${loadout.pet.name}`;
      if (this.ui.titleSelectedStageDesc && entry) {
        this.ui.titleSelectedStageDesc.textContent = `${entry.episode.title} · ${entry.stage.code} ${entry.stage.title}`;
      }
      if (this.ui.titleTalents) this.ui.titleTalents.textContent = this.progress.data.talents.toLocaleString();
      if (this.ui.titleStars) this.ui.titleStars.textContent = `${stars.earned}/${stars.max}`;
      if (this.ui.startBtnLabel && entry) {
        this.ui.startBtnLabel.textContent = `게임 시작 (${entry.stage.code})`;
      }
      if (this.ui.lobbyVerseCountChip && global.BibleRunProgress) {
        const totalV = global.BibleRunProgress.SCRIPTURE_CARDS.length;
        const ownedV = (this.progress.data.collectedVerseIds || []).length;
        this.ui.lobbyVerseCountChip.textContent = `📖 ${ownedV}/${totalV}`;
      }
      if (this.ui.lobbyMissionLabel && this.ui.lobbyMissionFill && global.BibleRunProgress) {
        const totalM = global.BibleRunProgress.MISSIONS.length;
        const doneM = (this.progress.data.claimedMissionIds || []).length;
        this.ui.lobbyMissionLabel.textContent = `🏆 도전 미션 ${doneM}/${totalM}`;
        this.ui.lobbyMissionFill.style.width = `${Math.round((doneM / Math.max(1, totalM)) * 100)}%`;
      }
      if (this.ui.missionNotifyDot) {
        this.ui.missionNotifyDot.hidden = this.progress.getClaimableMissionCount() <= 0;
      }
      this.renderLobbyRankList();
    }

    openCutscene(entry) {
      this.activeCutscene = { entry, index: 0 };
      this.ui.startOverlay.hidden = true;
      if (this.ui.stageSelectOverlay) this.ui.stageSelectOverlay.hidden = true;
      if (this.ui.cutsceneOverlay) this.ui.cutsceneOverlay.hidden = false;
      this.renderCutsceneStep();
    }

    renderCutsceneStep() {
      if (!this.activeCutscene) return;
      const { entry, index } = this.activeCutscene;
      const lines = entry.stage.story || [];
      const line = lines[index];
      if (!line) {
        this.finishCutscene();
        return;
      }
      if (this.ui.cutsceneStageBadge) this.ui.cutsceneStageBadge.textContent = `${entry.stage.code} ${entry.stage.title}`;
      if (this.ui.cutsceneSpeaker) this.ui.cutsceneSpeaker.textContent = line.speaker;
      if (this.ui.cutsceneText) this.ui.cutsceneText.textContent = line.text;
      if (this.ui.cutsceneStep) this.ui.cutsceneStep.textContent = `${index + 1} / ${lines.length}`;
      if (this.ui.cutsceneNextBtn) {
        this.ui.cutsceneNextBtn.textContent = index + 1 >= lines.length ? '달리기 시작! ▶' : '다음 ▶';
      }
    }

    advanceCutscene() {
      if (!this.activeCutscene) return;
      const lines = this.activeCutscene.entry.stage.story || [];
      if (this.activeCutscene.index + 1 < lines.length) {
        this.activeCutscene.index += 1;
        this.renderCutsceneStep();
      } else {
        this.finishCutscene();
      }
    }

    finishCutscene() {
      if (!this.activeCutscene) return;
      const stageId = this.activeCutscene.entry.stage.id;
      this.activeCutscene = null;
      if (this.ui.cutsceneOverlay) this.ui.cutsceneOverlay.hidden = true;
      if (this.progress) this.progress.markCutsceneSeen(stageId);
      this.startGame(undefined, stageId, true);
    }

    openJournal() {
      if (!this.progress || !this.ui.journalOverlay) return;
      this.renderJournal();
      this.ui.journalOverlay.hidden = false;
    }

    closeJournal() {
      if (this.ui.journalOverlay) this.ui.journalOverlay.hidden = true;
      this.updateTitleSummary();
    }

    renderJournal() {
      const P = global.BibleRunProgress;
      this.ui.journalWalletChip.textContent = `🪙 ${this.progress.data.talents.toLocaleString()} 달란트`;
      if (this.ui.journalTabMissions) this.ui.journalTabMissions.classList.toggle('active', this.selectedJournalTab === 'missions');
      if (this.ui.journalTabVerses) this.ui.journalTabVerses.classList.toggle('active', this.selectedJournalTab === 'verses');

      this.ui.journalGrid.innerHTML = '';

      if (this.selectedJournalTab === 'missions') {
        const claimable = this.progress.getClaimableMissionCount();
        const doneCount = this.progress.data.claimedMissionIds.length;
        this.ui.journalSummaryBar.innerHTML = `<span>🏆 완료한 미션: <b>${doneCount} / ${P.MISSIONS.length}</b></span><span>${claimable > 0 ? `✨ 수령 가능 보상 ${claimable}개!` : '미션을 깨고 달란트를 모아보세요!'}</span>`;

        for (const m of P.MISSIONS) {
          const claimed = this.progress.data.claimedMissionIds.includes(m.id);
          const ready = !claimed && m.check(this.progress);
          const progTxt = m.progressText ? ` (${m.progressText(this.progress)})` : '';

          const card = document.createElement('div');
          card.className = `skin-card${ready ? ' equipped' : ''}`;
          if (claimed) card.style.opacity = '0.72';

          let btnClass = 'equipped';
          let btnText = '진행 중';
          let disabled = true;
          if (claimed) {
            btnText = '✓ 보상 수령 완료';
          } else if (ready) {
            btnClass = 'buy';
            btnText = `🎁 +${m.rewardTalents} 달란트 받기!`;
            disabled = false;
          }

          card.innerHTML = `
            <div class="skin-avatar" style="font-size:30px;">${claimed ? '✅' : ready ? '🎁' : '🏆'}</div>
            <div class="skin-info">
              <span class="skin-tag">보상 🪙 ${m.rewardTalents} 달란트</span>
              <strong>${m.title}</strong>
              <span class="skin-desc">${m.desc}${progTxt}</span>
              <button class="skin-action-btn ${btnClass}" type="button" ${disabled ? 'disabled' : ''}>${btnText}</button>
            </div>
          `;

          const btn = card.querySelector('.skin-action-btn');
          if (btn && ready) {
            btn.addEventListener('click', () => {
              this.audio.playPowerup();
              this.progress.claimMission(m.id);
              this.renderJournal();
              this.updateTitleSummary();
            });
          }
          this.ui.journalGrid.appendChild(card);
        }
        return;
      }

      // 말씀 카드 도감 탭
      const collected = this.progress.data.collectedVerseIds || [];
      this.ui.journalSummaryBar.innerHTML = `<span>📖 수집한 말씀 카드: <b>${collected.length} / ${P.SCRIPTURE_CARDS.length}</b></span><span>스테이지를 달리면 오늘의 말씀 카드가 자동 수집돼요!</span>`;

      for (const v of P.SCRIPTURE_CARDS) {
        const owned = collected.includes(v.id);
        const card = document.createElement('div');
        card.className = `verse-collection-card${owned ? '' : ' locked'}`;
        card.innerHTML = owned
          ? `<span class="skin-tag">📖 ${v.ref} · ${v.title}</span><strong style="font-size:14px;line-height:1.45;">"${v.text}"</strong>`
          : `<span class="skin-tag">🔒 미수집 말씀 카드</span><span class="skin-desc">게임을 플레이하며 새로운 말씀 카드를 발견해 보세요!</span>`;
        this.ui.journalGrid.appendChild(card);
      }
    }

    openStageSelect() {
      if (!this.progress || !this.ui.stageSelectOverlay) return;
      const entry = this.progress.getSelectedStageEntry();
      if (entry) {
        this.selectedEpisodeId = entry.episode.id;
        this.selectedChapterId = entry.chapter.id;
      }
      this.renderStageSelect();
      this.ui.stageSelectOverlay.hidden = false;
    }

    closeStageSelect() {
      if (this.ui.stageSelectOverlay) this.ui.stageSelectOverlay.hidden = true;
      this.updateTitleSummary();
    }

    renderStageSelect() {
      const P = global.BibleRunProgress;
      const total = this.progress.getTotalStars();
      this.ui.stageSelectStarsChip.textContent = `★ ${total.earned} / ${total.max}`;

      // Episode tabs
      this.ui.episodeTabs.innerHTML = '';
      for (const ep of P.EPISODES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tab-pill${ep.id === this.selectedEpisodeId ? ' active' : ''}${ep.comingSoon ? ' locked' : ''}`;
        btn.textContent = ep.comingSoon ? `${ep.title} (예정)` : ep.title;
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedEpisodeId = ep.id;
          if (ep.chapters.length > 0) this.selectedChapterId = ep.chapters[0].id;
          this.renderStageSelect();
        });
        this.ui.episodeTabs.appendChild(btn);
      }

      const activeEp = P.EPISODES.find((e) => e.id === this.selectedEpisodeId) || P.EPISODES[0];

      // Chapter tabs
      this.ui.chapterTabs.innerHTML = '';
      if (activeEp.comingSoon || activeEp.chapters.length === 0) {
        this.ui.chapterMetaBar.innerHTML = `<span>✨ <b>${activeEp.title}</b> — ${activeEp.subtitle}</span><span>곧 업데이트 예정!</span>`;
        this.ui.stageGrid.innerHTML = `<div class="stage-item-card locked" style="grid-column:1/-1;text-align:center;padding:24px;"><strong>${activeEp.title} 에피소드 준비 중이에요!</strong><p class="stage-item-sub" style="margin-top:6px;">EP.1 다윗의 1장 푸른 초장을 먼저 완주해 보세요.</p></div>`;
        return;
      }

      for (const ch of activeEp.chapters) {
        const chStars = this.progress.getChapterStars(ch.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tab-pill${ch.id === this.selectedChapterId ? ' active' : ''}${ch.comingSoon ? ' locked' : ''}`;
        btn.textContent = ch.comingSoon ? `${ch.title} (예정)` : `${ch.title} (★${chStars.earned}/${chStars.max})`;
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedChapterId = ch.id;
          this.renderStageSelect();
        });
        this.ui.chapterTabs.appendChild(btn);
      }

      const activeCh = activeEp.chapters.find((c) => c.id === this.selectedChapterId) || activeEp.chapters[0];
      const chStars = this.progress.getChapterStars(activeCh.id);
      this.ui.chapterMetaBar.innerHTML = `<span>🎵 BGM: <b>${activeCh.bgmTitle}</b></span><span>★ ${chStars.earned} / ${chStars.max}</span>`;

      // Stage cards
      this.ui.stageGrid.innerHTML = '';
      const selectedId = this.progress.data.selectedStageId;
      for (const st of activeCh.stages) {
        const unlocked = !activeCh.comingSoon && this.progress.isStageUnlocked(st.id);
        const prog = this.progress.getStageProgress(st.id);
        const card = document.createElement('div');
        card.className = `stage-item-card${st.isFullSong ? ' full-song-card' : ''}${!unlocked ? ' locked' : ''}${st.id === selectedId ? ' selected' : ''}`;

        const starsHtml = [1, 2, 3]
          .map((n) => `<span class="${prog.bestStars >= n ? 'on' : ''}">★</span>`)
          .join('');
        const dur = P.formatDuration(st.endSec - st.startSec);
        const badges = `${prog.noHit ? ' 🛡️NO HIT' : ''}${prog.perfect ? ' 👑PERFECT' : ''}`;
        const bestText = prog.cleared ? `최고 ${prog.bestRate}%${badges}` : (activeCh.comingSoon ? '업데이트 예정' : (unlocked ? '도전 가능!' : '이전 스테이지 클리어 필요'));

        card.innerHTML = `
          <div class="stage-item-top">
            <span class="stage-code-badge">${st.code}</span>
            <span class="stage-item-stars">${starsHtml}</span>
          </div>
          <div>
            <h3 class="stage-item-title">${st.title}</h3>
            <p class="stage-item-sub">${st.subtitle}</p>
          </div>
          <div class="stage-item-foot">
            <span>⏱ ${dur} · ${bestText}</span>
            <button class="stage-play-btn" type="button" ${unlocked ? '' : 'disabled'}>${unlocked ? '▶ 달리기' : '🔒 잠김'}</button>
          </div>
        `;

        const playBtn = card.querySelector('.stage-play-btn');
        if (unlocked && playBtn) {
          playBtn.addEventListener('click', () => {
            this.audio.playClick();
            this.progress.selectStage(st.id);
            this.closeStageSelect();
            this.startGame(undefined, st.id);
          });
        }
        this.ui.stageGrid.appendChild(card);
      }
    }

    openCloset() {
      if (!this.progress || !this.ui.closetOverlay) return;
      this.renderCloset();
      this.ui.closetOverlay.hidden = false;
    }

    closeCloset() {
      if (this.ui.closetOverlay) this.ui.closetOverlay.hidden = true;
      this.updateTitleSummary();
    }

    renderCloset() {
      const P = global.BibleRunProgress;
      this.ui.closetWalletChip.textContent = `🪙 ${this.progress.data.talents.toLocaleString()} 달란트`;

      if (this.ui.closetTabSkins) this.ui.closetTabSkins.classList.toggle('active', this.selectedClosetTab === 'skins');
      if (this.ui.closetTabPets) this.ui.closetTabPets.classList.toggle('active', this.selectedClosetTab === 'pets');

      if (this.selectedClosetTab === 'pets') {
        this.ui.mannaTabs.innerHTML = '';
        if (this.ui.closetSummaryBar) {
          const eqPet = this.progress.getEquippedPet();
          const eqLv = this.progress.getPetLevel(eqPet.id);
          this.ui.closetSummaryBar.hidden = false;
          this.ui.closetSummaryBar.innerHTML = `<span>🐾 장착 펫 (1슬롯 · 교차 장착): <b>${eqPet.icon} ${eqPet.name} Lv.${eqLv}</b></span><span>${eqPet.getStats(eqLv).summary}</span>`;
        }

        this.ui.skinGrid.innerHTML = '';
        for (const pet of P.PETS) {
          const unlocked = this.progress.isPetUnlocked(pet.id);
          const equipped = this.progress.data.equippedPetId === pet.id;
          const lv = this.progress.getPetLevel(pet.id);
          const stats = pet.getStats(lv);
          const upCost = P.getLevelUpCost(lv);
          const canBuy = this.progress.data.talents >= pet.costTalents;
          const canUp = unlocked && upCost !== null && this.progress.data.talents >= upCost;

          const card = document.createElement('div');
          card.className = `skin-card${equipped ? ' equipped' : ''}`;

          let mainBtnClass = 'buy';
          let mainBtnText = `🪙 ${pet.costTalents} 해금`;
          let mainDisabled = !canBuy;
          if (equipped) {
            mainBtnClass = 'equipped';
            mainBtnText = '✓ 동행 중';
            mainDisabled = true;
          } else if (unlocked) {
            mainBtnClass = 'equip';
            mainBtnText = '장착하기';
            mainDisabled = false;
          }

          const upBtnHtml = unlocked
            ? `<button class="skin-action-btn buy pet-up-btn" type="button" ${canUp ? '' : 'disabled'}>${
                upCost === null ? 'MAX Lv.5' : `⬆️ Lv.${lv + 1} (🪙 ${upCost})`
              }</button>`
            : '';

          card.innerHTML = `
            <div class="skin-avatar" style="font-size:34px;box-shadow:inset 0 0 0 4px ${pet.color};">${pet.icon}</div>
            <div class="skin-info">
              <span class="skin-tag">${pet.role} · Lv.${lv}/${P.MAX_LEVEL}</span>
              <strong>${pet.name}</strong>
              <span class="skin-desc">${stats.summary}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
                <button class="skin-action-btn ${mainBtnClass} pet-main-btn" type="button" ${mainDisabled ? 'disabled' : ''}>${mainBtnText}</button>
                ${upBtnHtml}
              </div>
            </div>
          `;

          const mainBtn = card.querySelector('.pet-main-btn');
          if (mainBtn && !mainDisabled) {
            mainBtn.addEventListener('click', () => {
              this.audio.playClick();
              if (unlocked) {
                this.progress.equipPet(pet.id);
              } else {
                const res = this.progress.buyPet(pet.id);
                if (res.ok) this.audio.playPowerup();
              }
              this.renderCloset();
              this.updateTitleSummary();
            });
          }

          const upBtn = card.querySelector('.pet-up-btn');
          if (upBtn && canUp) {
            upBtn.addEventListener('click', () => {
              this.audio.playPowerup();
              this.progress.upgradePet(pet.id);
              this.renderCloset();
              this.updateTitleSummary();
            });
          }

          this.ui.skinGrid.appendChild(card);
        }
        return;
      }

      // 만나 레벨업 + 순수 코스메틱 스킨 탭
      const manna = this.progress.getEquippedManna();
      const mannaLv = this.progress.getMannaLevel(manna.id);
      const mannaStats = P.getMannaStats(mannaLv);
      const mannaUpCost = P.getLevelUpCost(mannaLv);
      const canMannaUp = mannaUpCost !== null && this.progress.data.talents >= mannaUpCost;

      if (this.ui.closetSummaryBar) {
        this.ui.closetSummaryBar.hidden = false;
        this.ui.closetSummaryBar.innerHTML = `
          <span>🌟 <b>${manna.name} Lv.${mannaLv}/${P.MAX_LEVEL}</b> · ${mannaStats.summary}</span>
          <button class="stage-play-btn" id="upgradeMannaBtn" type="button" ${canMannaUp ? '' : 'disabled'}>${
            mannaUpCost === null ? 'MAX 레벨' : `⬆️ 레벨업 (🪙 ${mannaUpCost})`
          }</button>
        `;
        const upBtn = this.ui.closetSummaryBar.querySelector('#upgradeMannaBtn');
        if (upBtn && canMannaUp) {
          upBtn.addEventListener('click', () => {
            this.audio.playPowerup();
            this.progress.upgradeManna(manna.id);
            this.renderCloset();
            this.updateTitleSummary();
          });
        }
      }

      this.ui.mannaTabs.innerHTML = '';
      for (const m of P.MANNAS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tab-pill${m.id === this.selectedMannaId ? ' active' : ''}${m.comingSoon ? ' locked' : ''}`;
        btn.textContent = m.comingSoon ? `${m.name} (예정)` : m.name;
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.selectedMannaId = m.id;
          this.renderCloset();
        });
        this.ui.mannaTabs.appendChild(btn);
      }

      const activeManna = P.MANNAS.find((m) => m.id === this.selectedMannaId) || P.MANNAS[0];
      const skins = P.SKINS.filter((sk) => sk.mannaId === activeManna.id);
      this.ui.skinGrid.innerHTML = '';

      if (activeManna.comingSoon || skins.length === 0) {
        this.ui.skinGrid.innerHTML = `<div class="skin-card" style="grid-column:1/-1;justify-content:center;padding:24px;opacity:0.75;"><strong>${activeManna.name} — ${activeManna.desc}</strong></div>`;
        return;
      }

      for (const sk of skins) {
        const unlocked = this.progress.isSkinUnlocked(sk.id);
        const equipped = this.progress.data.equippedSkinId === sk.id;
        const canAfford = !sk.comingSoon && this.progress.data.talents >= sk.costTalents;

        const card = document.createElement('div');
        card.className = `skin-card${equipped ? ' equipped' : ''}`;
        if (sk.comingSoon) card.style.opacity = '0.68';

        let btnClass = 'buy';
        let btnText = `🪙 ${sk.costTalents} 달란트로 해금`;
        let disabled = !canAfford;
        if (sk.comingSoon) {
          btnClass = 'equipped';
          btnText = '업데이트 예정';
          disabled = true;
        } else if (equipped) {
          btnClass = 'equipped';
          btnText = '✓ 착용 중';
          disabled = true;
        } else if (unlocked) {
          btnClass = 'equip';
          btnText = '착용하기';
          disabled = false;
        }

        const tintStyle = sk.tint ? `box-shadow: inset 0 0 0 4px ${sk.tint};` : '';
        card.innerHTML = `
          <div class="skin-avatar" style="${tintStyle}">
            <img src="${sk.portrait}" alt="${sk.name}" />
          </div>
          <div class="skin-info">
            <span class="skin-tag">${sk.tag}</span>
            <strong>${sk.name}</strong>
            <span class="skin-desc">${sk.desc}</span>
            <span class="skin-desc" style="color:#137a56;font-weight:700;">🎨 이펙트: ${sk.fxDesc}</span>
            <span class="skin-desc" style="opacity:0.8;">능력치 영향 0% · ${sk.unlockDesc}</span>
            <button class="skin-action-btn ${btnClass}" type="button" ${disabled ? 'disabled' : ''}>${btnText}</button>
          </div>
        `;

        const actionBtn = card.querySelector('.skin-action-btn');
        if (actionBtn && !disabled) {
          actionBtn.addEventListener('click', () => {
            this.audio.playClick();
            if (unlocked) {
              this.progress.equipSkin(sk.id);
            } else {
              const res = this.progress.buySkin(sk.id);
              if (res.ok) this.audio.playPowerup();
            }
            this.renderCloset();
            this.updateTitleSummary();
          });
        }
        this.ui.skinGrid.appendChild(card);
      }
    }

    togglePause(shouldPause) {
      if (shouldPause && this.state.mode === 'playing') {
        this.state.mode = 'paused';
        this.input.jumpHeld = false;
        this.input.slideHeld = false;
        this.state.player.isSliding = false;
        this.audio.setBgmMode('stopped');
        this.ui.pauseOverlay.hidden = false;
      } else if (!shouldPause && this.state.mode === 'paused') {
        this.state.mode = 'playing';
        this.ui.pauseOverlay.hidden = true;
        this.lastFrameTime = performance.now();
        this.syncBgmMode();
      }
    }

    showStageBanner(sub, title) {
      this.ui.stageBannerSub.textContent = sub;
      this.ui.stageBannerTitle.textContent = title;
      this.ui.stageBanner.hidden = false;
      this.bannerTimer = 2.1;
    }

    syncBgmMode() {
      if (this.state.mode !== 'playing') {
        this.audio.setBgmMode('stopped');
      } else if (this.state.graceTime > 0) {
        this.audio.setBgmMode('grace');
      } else if (this.state.wingsTime > 0) {
        this.audio.setBgmMode('fast');
      } else {
        this.audio.setBgmMode('normal');
      }
    }

    triggerJump() {
      if (this.state.graceTime > 0) return;

      const p = this.state.player;
      const canFirst = p.onGround || p.coyoteTime > 0;
      if (canFirst && p.jumpsUsed === 0) {
        this.performJump(false);
      } else if (p.jumpsUsed < 2) {
        this.performJump(true);
      } else {
        this.input.jumpBufferTime = 0.13;
      }
    }

    performJump(isDouble) {
      const p = this.state.player;
      p.onGround = false;
      p.coyoteTime = 0;
      p.isSliding = false;
      p.vy = isDouble ? CONFIG.doubleJumpVelocity : CONFIG.jumpVelocity;
      p.jumpsUsed = isDouble ? 2 : 1;
      p.scaleX = 0.86;
      p.scaleY = 1.18;

      if (isDouble) {
        p.spinning = true;
        p.spinAngle = 0;
      }

      const jumpCol = (this.state.skinVfx && this.state.skinVfx.jumpColor) || '#fff8e1';
      this.audio.playJump(isDouble);
      this.spawnRing(p.x + p.width * 0.5, p.y - 2, 16, isDouble ? 68 : 48, isDouble ? jumpCol : '#fff8e1', true);
      this.spawnBurst(p.x + p.width * 0.5, p.y - 4, isDouble ? 12 : 7, jumpCol, isDouble ? 'star' : 'circle');
    }

    setSlide(active) {
      this.input.slideHeld = active;
      if (this.state.mode !== 'playing' || this.state.graceTime > 0) return;

      const p = this.state.player;
      if (active && p.onGround && !p.isSliding) {
        p.isSliding = true;
        p.scaleX = 1.14;
        p.scaleY = 0.86;
        this.audio.playSlide();
      } else if (!active && p.isSliding) {
        p.isSliding = false;
        p.scaleX = 0.94;
        p.scaleY = 1.08;
      }
    }

    loop(now) {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Math.min(0.05, Math.max(0, rawDt));

      if (this.state.mode === 'title') {
        this.state.time += dt;
        this.state.worldScroll += 215 * dt;
      } else if (this.state.mode === 'playing') {
        if (this.state.hitstopTime > 0) {
          this.state.hitstopTime = Math.max(0, this.state.hitstopTime - dt);
        } else {
          this.updateGame(dt);
        }
      } else if (this.state.mode === 'dying') {
        this.updateDying(dt);
      } else if (this.state.mode === 'gameover') {
        this.updateEffects(dt);
      }

      this.renderer.render(this.state);
      requestAnimationFrame(this.loop);
    }

    updateGame(dt) {
      const s = this.state;
      const p = s.player;

      s.time += dt;

      if (this.bannerTimer > 0) {
        this.bannerTimer = Math.max(0, this.bannerTimer - dt);
        if (this.bannerTimer === 0) this.ui.stageBanner.hidden = true;
      }

      // 버프 타이머 감소
      if (s.wingsTime > 0) s.wingsTime = Math.max(0, s.wingsTime - dt);
      if (s.shieldTime > 0) s.shieldTime = Math.max(0, s.shieldTime - dt);
      if (s.magnetTime > 0) s.magnetTime = Math.max(0, s.magnetTime - dt);

      // 거대화(믿음의 방패) 부드러운 스케일 보간
      const targetGiant = s.shieldTime > 0 ? 1.62 : 1;
      p.giantScale += (targetGiant - p.giantScale) * Math.min(1, dt * 8);

      // 은혜 타임 처리
      if (s.graceTime > 0) {
        s.graceTime = Math.max(0, s.graceTime - dt);
        if (s.graceTime === 0) {
          this.exitGraceTime();
        }
      }

      this.syncBgmMode();

      // 속도 계산 (스테이지 난이도 배율 + 독수리 날개 1.82배 광속질주!)
      const stageSpeedScale = s.stageMeta ? (s.stageMeta.stage.speedScale || 1) : 1;
      const difficulty = Math.min(1, s.distance / 1500);
      const baseRunSpeed = (CONFIG.baseSpeed + (CONFIG.maxSpeed - CONFIG.baseSpeed) * difficulty * 0.45) * stageSpeedScale;
      const speedMult = s.wingsTime > 0 ? 1.82 : s.graceTime > 0 ? 1.28 : 1;
      s.speed = baseRunSpeed * speedMult;

      const moveX = s.speed * dt;
      s.worldScroll += moveX;
      s.distance = Math.floor(s.worldScroll / 46);
      s.score += moveX * (s.graceTime > 0 ? 0.14 : 0.08);

      // 무한 모드일 때만 배경 자동 순환 (스테이지 모드에서는 해당 장의 배경 유지)
      if (!s.stageMeta && s.graceTime <= 0) {
        const newStage = Math.floor(s.distance / 450) % STAGES.length;
        if (newStage !== s.stageIndex) {
          s.stageIndex = newStage;
          const st = STAGES[newStage];
          this.showStageBanner(st.sub, st.name);
        }
      }

      // 체력 감소 (은혜 타임 중에는 체력이 줄지 않음!)
      if (s.graceTime <= 0) {
        const drainScale = s.stageMeta ? (s.stageMeta.stage.hpDrainScale || 1) : 1;
        s.hp = Math.max(0, s.hp - CONFIG.hpDrainPerSec * drainScale * dt);
        if (s.hp <= 0) {
          this.startDying('믿음의 경주를 마쳤어요!', 'exhausted');
          return;
        }
      }

      if (s.combo > 0) {
        s.comboTimer -= dt;
        if (s.comboTimer <= 0) s.combo = 0;
      }

      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (p.invincibleTime > 0) p.invincibleTime = Math.max(0, p.invincibleTime - dt);
      if (p.hurtExpressionTime > 0) p.hurtExpressionTime = Math.max(0, p.hurtExpressionTime - dt);
      if (this.input.jumpBufferTime > 0) this.input.jumpBufferTime = Math.max(0, this.input.jumpBufferTime - dt);
      if (s.scorePopTimer > 0) {
        s.scorePopTimer = Math.max(0, s.scorePopTimer - dt);
        if (s.scorePopTimer === 0) this.ui.scoreBox.classList.remove('pop');
      }

      // 오브젝트 이동
      s.nextSpawnX -= moveX;
      s.graceSpawnX -= moveX;
      s.obstacles.forEach((o) => { o.x -= moveX; });
      s.jellies.forEach((j) => { j.x -= moveX; });
      s.pits.forEach((pit) => { pit.x -= moveX; });

      // 지나간 미수집 음표·열매·달란트 카운트 (달성률 분모 공정 계산)
      const isStageCollectible = (kind) =>
        kind === 'manna' || kind === 'starFruit' || kind === 'rainbowFruit' ||
        kind === 'giantStar' || kind === 'giantTalent' || kind === 'talent' || kind === 'coin';
      for (const j of s.jellies) {
        if (!j.collected && !j.counted && j.x < p.x - 42 && isStageCollectible(j.kind)) {
          j.counted = true;
          s.passedStageNotes += 1;
        }
      }

      s.obstacles = s.obstacles.filter((o) => o.x + o.width > -140);
      s.jellies = s.jellies.filter((j) => !j.collected && j.x > -90);
      s.pits = s.pits.filter((pit) => pit.x + pit.width > -140);

      // 스폰 & 스테이지 완주 체크
      if (s.graceTime > 0) {
        this.ensureGraceSpawned();
        if (s.rhythm && s.rhythm.enabled) {
          if (this.audio.isBgmPlaying()) s.rhythm.songTime = this.audio.getBgmTime();
          else s.rhythm.songTime += dt;
        }
      } else if (s.rhythm && s.rhythm.enabled) {
        this.ensureRhythmSpawned(dt);
      } else {
        this.ensureWorldSpawned();
      }

      if (s.stageMeta && !s.stageMeta.isEditorTest && s.rhythm && s.rhythm.songTime >= s.stageMeta.endSec) {
        this.completeStage();
        return;
      }

      // 플레이어 물리
      this.updatePlayerPhysics(dt);

      // 자석(목자의 빛 / 광속질주) 끌어당기기!
      this.applyMagnetPull(dt);

      // 펫 동행 + 코스메틱 잔상 업데이트
      this.updatePetAndCosmetics(dt);
      this.checkJellyPickups();
      if (s.graceTime <= 0) {
        this.checkObstacleCollisions();
      }

      this.updateEffects(dt);
      this._hudAccum = (this._hudAccum || 0) + dt;
      if (this._hudAccum >= 0.09) {
        this._hudAccum = 0;
        this.updateHud();
      }
    }

    updatePetAndCosmetics(dt) {
      const s = this.state;
      const p = s.player;

      // 동반자 펫 부드러운 추종 위치
      const targetX = p.x - 56;
      const targetY = p.y - (p.isSliding ? 88 : 138) + Math.sin(s.time * 4.5) * 10;
      s.petPos.x += (targetX - s.petPos.x) * Math.min(1, dt * 8);
      s.petPos.y += (targetY - s.petPos.y) * Math.min(1, dt * 8);

      // 순수 코스메틱: 스킨별 달리기 잔상 파티클 (능력치 영향 0%)
      if (p.onGround && !p.isSliding && Math.random() < 0.22) {
        s.particles.push({
          x: p.x + 10,
          y: CONFIG.groundY - 14 - Math.random() * 18,
          vx: -140 - Math.random() * 80,
          vy: -25 - Math.random() * 35,
          size: 3 + Math.random() * 3,
          color: (s.skinVfx && s.skinVfx.trailColor) || '#b7f0a6',
          shape: Math.random() < 0.4 ? 'star' : 'circle',
          life: 0.32,
          maxLife: 0.32
        });
      }

      // 점수/콤보형 펫 (🎵 작은 수금): 주기적 보너스 음표 파도 생성
      if (s.graceTime <= 0 && s.pet && s.pet.id === 'pet_harp' && s.petStats.waveIntervalSec) {
        s.petHarpTimer -= dt;
        if (s.petHarpTimer <= 0) {
          s.petHarpTimer = s.petStats.waveIntervalSec;
          const count = s.petStats.waveCount || 5;
          this.audio.playLetter();
          this.spawnRing(s.petPos.x, s.petPos.y, 10, 56, '#ffe066', false);
          this.spawnFloatingText(s.petPos.x, s.petPos.y - 26, '🎵 작은 수금 음표!', '#ffe066', 22);
          for (let i = 0; i < count; i++) {
            s.jellies.push({
              x: p.x + 210 + i * 54,
              y: CONFIG.groundY - 90 - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 85,
              kind: i === Math.floor(count / 2) ? 'starFruit' : 'manna',
              phase: i * 0.45,
              collected: false,
              counted: true // 보너스 음표라 달성률 페널티 없음
            });
          }
        }
      }
    }

    ensureRhythmSpawned(dt) {
      const s = this.state;
      const r = s.rhythm;
      const chart = this.chartStore && this.chartStore.chart;
      if (!r || !chart) return;

      // 실제 찬양 MP3 재생 시간에 동기화 (재생 중이 아니면 dt로 보정)
      if (this.audio.isBgmPlaying()) {
        const t = this.audio.getBgmTime();
        if (t + 1.0 < r.lastBgmTime) {
          // 곡이 처음으로 루프됨 -> 채보 인덱스 리셋
          r.nextEventIdx = 0;
          r.nextBeatJelly = chart.offset + 0.5;
        }
        r.songTime = t;
        r.lastBgmTime = t;
      } else {
        r.songTime += dt || 0;
      }

      const lookAheadSec = (CONFIG.width + 260 - CONFIG.playerX) / Math.max(300, s.speed);
      const stageCutoff = s.stageMeta && !s.stageMeta.isEditorTest ? s.stageMeta.endSec - 0.35 : Infinity;
      const horizon = Math.min(r.songTime + lookAheadSec, stageCutoff);
      const beatSec = 60 / chart.bpm;
      const halfBeat = beatSec * 0.5;

      // 1. 채보 이벤트 스폰 (정확한 도달 시각 기준 X 계산)
      while (r.nextEventIdx < chart.events.length && chart.events[r.nextEventIdx].time <= horizon) {
        const ev = chart.events[r.nextEventIdx];
        r.nextEventIdx += 1;
        const spawnX = CONFIG.playerX + (ev.time - r.songTime) * s.speed;
        this.spawnRhythmEvent(ev, spawnX);
      }

      // 2. 쿠키런 정석 배치: 바닥 1줄 촘촘 + 위쪽 하늘엔 '안 먹어도 되지만 화면을 꽉 채우는' 보너스 왕젤리/천장 라인!
      const lineStep = beatSec * 0.34;
      while (r.nextBeatJelly <= horizon) {
        const jt = r.nextBeatJelly;
        r.nextBeatJelly += lineStep;
        const jx = CONFIG.playerX + (jt - r.songTime) * s.speed;
        if (jx < CONFIG.playerX + 80) continue;

        const stepIdx = Math.round((jt - chart.offset) / lineStep);
        const mod16 = ((stepIdx % 16) + 16) % 16;

        // 하늘 보너스 젤리 무리 (매 16스텝마다 — 안 먹어도 달성률 감점 없음: counted=true!)
        if (mod16 === 4) {
          this.spawnSkyBonusCluster(jx, Math.floor(stepIdx / 16));
        }

        // 장애물 바로 근처에는 자동 점프/슬라이드 아치가 있으므로 바닥 중복만 피함
        const nearObs = s.obstacles.some((o) => {
          const halfClear = o.kind === 'rock' ? 235 : o.kind === 'thorn' ? 165 : 145;
          return Math.abs((o.x + o.width * 0.5) - jx) < halfClear;
        });
        if (!nearObs) {
          let kind = 'manna';
          let jy = CONFIG.groundY - 72;
          if (mod16 === 8) {
            kind = 'starFruit';
          } else if (mod16 % 4 === 3) {
            kind = 'coin';
          }
          s.jellies.push({
            x: jx,
            y: jy,
            kind,
            colorIdx: Math.floor(stepIdx / 4) % 3,
            phase: stepIdx * 0.35,
            collected: false
          });
        }
      }
    }

    // 쿠키런 스샷 스타일: 꼭 안 먹어도 되지만(달성률 페널티 X) 하늘을 보물창고처럼 꽉 채우는 왕젤리·천장 보너스!
    spawnSkyBonusCluster(startX, clusterIdx) {
      const s = this.state;
      const pattern = ((clusterIdx % 3) + 3) % 3;
      const pushBonus = (x, y, kind, phase, colorIdx) => {
        s.jellies.push({
          x,
          y,
          kind,
          colorIdx: colorIdx || 0,
          phase: phase || 0,
          collected: false,
          counted: true // 보너스 젤리: 놓쳐도 스테이지 달성률 감점 없음!
        });
      };

      if (pattern === 0) {
        // 패턴 A: 왕 황금열매 2+2 + 위쪽 천장 2줄 금화/별열매 (쿠키런 스샷 1번 스타일!)
        pushBonus(startX + 40, 320, 'giantStar', 0.1);
        pushBonus(startX + 175, 320, 'giantStar', 0.5);
        pushBonus(startX + 360, 320, 'giantStar', 0.9);
        pushBonus(startX + 495, 320, 'giantStar', 1.3);
        for (let i = 0; i < 8; i++) {
          const x = startX + 10 + i * 74;
          pushBonus(x, 148, i % 2 === 0 ? 'coin' : 'starFruit', i * 0.3);
          pushBonus(x + 36, 212, 'manna', i * 0.3 + 0.5, 1);
        }
      } else if (pattern === 1) {
        // 패턴 B: 왕 황금열매 W자 4연타 + 하단 금화 쌍 (쿠키런 스샷 2번 스타일!)
        pushBonus(startX + 30, 290, 'giantStar', 0.2);
        pushBonus(startX + 175, 168, 'giantStar', 0.6);
        pushBonus(startX + 320, 285, 'giantStar', 1.0);
        pushBonus(startX + 465, 168, 'giantStar', 1.4);
        pushBonus(startX + 20, 385, 'coin', 0.3);
        pushBonus(startX + 76, 385, 'coin', 0.5);
        pushBonus(startX + 440, 385, 'coin', 0.7);
        pushBonus(startX + 496, 385, 'coin', 0.9);
      } else {
        // 패턴 C: 왕 달란트 2개 + 상단 2연타 금화·열매 쌍 (쿠키런 스샷 3번 스타일!)
        pushBonus(startX + 110, 220, 'giantTalent', 0.2);
        pushBonus(startX + 420, 210, 'giantTalent', 0.8);
        for (let g = 0; g < 3; g++) {
          const bx = startX + 18 + g * 180;
          pushBonus(bx, 155, 'coin', g * 0.4);
          pushBonus(bx + 54, 155, 'coin', g * 0.4 + 0.2);
          pushBonus(bx, 220, 'starFruit', g * 0.4 + 0.4);
          pushBonus(bx + 54, 220, 'starFruit', g * 0.4 + 0.6);
        }
      }
    }

    spawnRhythmEvent(ev, x) {
      const s = this.state;
      const gY = CONFIG.groundY;
      const runSpeed = Math.max(460, s.speed || CONFIG.baseSpeed);
      const v1 = Math.abs(CONFIG.jumpVelocity);
      const gUp = CONFIG.gravity;
      const gDown = CONFIG.gravity * CONFIG.fallGravityMultiplier;
      const tUp = v1 / gUp;
      const peak1 = (v1 * v1) / (2 * gUp);
      const tDown = Math.sqrt((2 * peak1) / gDown);
      const totalAir1 = tUp + tDown;
      const bodyCenterOffset = CONFIG.standHeight * 0.52;

      if (ev.type === 'thorn') {
        s.obstacles.push({ x: x - 39, y: gY - 88, width: 78, height: 88, kind: 'thorn', hit: false });
        // 실제 1단 점프 물리 궤적에 1:1 동기화된 7개 음표 아치 (정점: 왕 황금열매!)
        const count = 7;
        for (let idx = 0; idx < count; idx++) {
          const frac = 0.08 + (idx / (count - 1)) * 0.84;
          const t = frac * totalAir1;
          let jumpH = 0;
          if (t <= tUp) {
            jumpH = v1 * t - 0.5 * gUp * t * t;
          } else {
            const td = t - tUp;
            jumpH = Math.max(0, peak1 - 0.5 * gDown * td * td);
          }
          const jx = x + (t - tUp) * runSpeed;
          const jy = Math.max(125, gY - bodyCenterOffset - jumpH);
          s.jellies.push({
            x: jx,
            y: jy,
            kind: idx === 3 ? 'giantStar' : (idx === 2 || idx === 4 ? 'starFruit' : 'manna'),
            colorIdx: 1,
            phase: idx * 0.45,
            collected: false
          });
        }
      } else if (ev.type === 'rock') {
        s.obstacles.push({ x: x - 47, y: gY - 168, width: 94, height: 168, kind: 'rock', hit: false });
        // 실제 2단 점프 궤적(체력바 근처 높이!)에 왕황금열매-왕달란트-왕황금열매 3연타 콤보!
        const v2 = Math.abs(CONFIG.doubleJumpVelocity);
        const tJump2 = tUp * 0.78;
        const hAtJump2 = v1 * tJump2 - 0.5 * gUp * tJump2 * tJump2;
        const tUp2 = v2 / gUp;
        const peak2 = hAtJump2 + (v2 * v2) / (2 * gUp);
        const tPeak2 = tJump2 + tUp2;
        const tDown2 = Math.sqrt((2 * peak2) / gDown);
        const totalAir2 = tPeak2 + tDown2;
        const count = 7;
        for (let idx = 0; idx < count; idx++) {
          const frac = 0.12 + (idx / (count - 1)) * 0.76;
          const t = frac * totalAir2;
          let jumpH = 0;
          if (t <= tJump2) {
            jumpH = v1 * t - 0.5 * gUp * t * t;
          } else if (t <= tPeak2) {
            const dt2 = t - tJump2;
            jumpH = hAtJump2 + v2 * dt2 - 0.5 * gUp * dt2 * dt2;
          } else {
            const td = t - tPeak2;
            jumpH = Math.max(0, peak2 - 0.5 * gDown * td * td);
          }
          const jx = x + (t - tPeak2) * runSpeed * 0.92;
          const jy = Math.max(125, gY - bodyCenterOffset - jumpH);
          const kind = idx === 3 ? 'giantTalent' : (idx === 2 || idx === 4 ? 'giantStar' : 'manna');
          s.jellies.push({
            x: jx,
            y: jy,
            kind,
            phase: idx * 0.45,
            collected: false
          });
        }
      } else if (ev.type === 'cloud') {
        s.obstacles.push({ x: x - 82, y: 0, width: 164, height: gY - 94, kind: 'cloud', hit: false });
        // 슬라이드 유도 하단 풍성한 달란트+음표 줄 + 끝에 왕달란트!
        for (let i = -2; i <= 2; i++) {
          s.jellies.push({
            x: x + i * 48,
            y: gY - 44,
            kind: i === 2 ? 'giantTalent' : (i % 2 === 0 ? 'coin' : 'manna'),
            phase: i * 0.4,
            collected: false
          });
        }
      } else if (ev.type === 'fruit') {
        s.jellies.push({ x, y: gY - 155, kind: 'rainbowFruit', phase: 0, collected: false });
      } else if (ev.type === 'water') {
        s.jellies.push({ x, y: gY - 125, kind: 'water', phase: 0, collected: false });
      } else if (ev.type === 'powerup') {
        const pool = ['wings', 'shield', 'magnet'];
        const kind = ev.subType && pool.includes(ev.subType) ? ev.subType : pool[Math.floor(Math.random() * pool.length)];
        s.jellies.push({ x, y: gY - 145, kind, phase: 0, collected: false });
      } else if (ev.type === 'grace') {
        if (s.graceTime <= 0) {
          this.enterGraceTime();
        }
      }
    }

    ensureWorldSpawned() {
      const s = this.state;
      const diff = Math.min(1, s.distance / 1500);
      const hpRatio = s.hp / s.maxHp;

      while (s.nextSpawnX < CONFIG.width + 720) {
        const chunk = this.patterns.spawnNext(s.nextSpawnX, diff, hpRatio, s.graceCollectedCount);
        s.obstacles.push(...chunk.obstacles);
        s.jellies.push(...chunk.jellies);
        s.pits.push(...chunk.pits);
        s.nextSpawnX += chunk.width;
      }
    }

    ensureGraceSpawned() {
      const s = this.state;
      while (s.graceSpawnX < CONFIG.width + 700) {
        const wave = this.patterns.spawnGraceWave(s.graceSpawnX);
        s.jellies.push(...wave.jellies);
        s.graceSpawnX += wave.width;
      }
    }

    enterGraceTime() {
      const s = this.state;
      const p = s.player;
      s.graceTime = CONFIG.graceDuration;
      s.obstacles = [];
      s.pits = [];
      s.jellies = [];
      s.graceSpawnX = CONFIG.width + 40;
      p.isSliding = false;
      p.onGround = false;
      p.y = 330;
      p.vy = 0;
      p.spinning = false;
      p.spinAngle = 0;

      this.audio.playGraceStart();
      this.showStageBanner('BONUS TIME', '🌈 은혜 타임!');
      this.ui.jumpBtn.classList.add('grace-fly');
      this.ui.jumpBtnMain.textContent = 'FLY';
      this.ui.jumpBtnSub.textContent = '누르면 상승!';
      this.ensureGraceSpawned();
    }

    exitGraceTime() {
      const s = this.state;
      const p = s.player;
      s.graceCollectedCount = 0;
      s.jellies = [];
      s.obstacles = [];
      s.pits = [];
      s.nextSpawnX = CONFIG.width + 240;
      p.invincibleTime = 2.0;
      p.vy = 0;
      p.jumpsUsed = 0;

      this.updateGraceSlotsUI();
      this.ui.jumpBtn.classList.remove('grace-fly');
      this.ui.jumpBtnMain.textContent = 'JUMP';
      this.ui.jumpBtnSub.textContent = 'Space / ↑ (2단)';
      this.ensureWorldSpawned();
    }

    updatePlayerPhysics(dt) {
      const s = this.state;
      const p = s.player;

      // 은혜 타임: 쿠키런 보너스 타임 비행 조작 (누르면 상승, 떼면 부드럽게 하강)
      if (s.graceTime > 0) {
        const accel = this.input.jumpHeld ? -1750 : 1250;
        p.vy = Math.max(-440, Math.min(440, p.vy + accel * dt));
        p.y = Math.max(170, Math.min(545, p.y + p.vy * dt));
        p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 12);
        p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 12);

        // 하늘 비행 반짝이 잔상
        s.afterimageTimer -= dt;
        if (s.afterimageTimer <= 0) {
          s.afterimageTimer = 0.055;
          s.afterimages.push({
            x: p.x + p.width * 0.5,
            y: p.y,
            drawH: 168 * p.giantScale,
            spriteKey: 'david_doublejump',
            spinAngle: 0,
            life: 0.24,
            maxLife: 0.24
          });
        }
        return;
      }

      // 광속질주 중에는 구덩이도 날아서 통과!
      const footLeft = p.x + 14;
      const footRight = p.x + p.width - 14;
      p.overPit = s.wingsTime <= 0 && s.pits.some((pit) => footLeft > pit.x + 8 && footRight < pit.x + pit.width - 8);

      if (p.onGround) {
        if (p.overPit) {
          p.onGround = false;
          p.isSliding = false;
          p.coyoteTime = 0.09;
        } else {
          p.coyoteTime = 0.09;
          if (this.input.slideHeld && !p.isSliding) {
            p.isSliding = true;
            this.audio.playSlide();
          }
          if (p.isSliding && Math.random() < 0.4) {
            s.particles.push({
              x: p.x + 8,
              y: CONFIG.groundY - 4,
              vx: -150 - Math.random() * 90,
              vy: -30 - Math.random() * 40,
              size: 3.5 + Math.random() * 3.5,
              color: (s.skinVfx && s.skinVfx.slideColor) || '#fff3c4',
              shape: 'circle',
              life: 0.28,
              maxLife: 0.28
            });
          }
        }
      } else {
        if (p.coyoteTime > 0) p.coyoteTime = Math.max(0, p.coyoteTime - dt);

        const gravityMul = p.vy > 0 ? CONFIG.fallGravityMultiplier : 1;
        const fastFall = this.input.slideHeld && p.vy > -120 ? 1.55 : 1;
        p.vy += CONFIG.gravity * gravityMul * fastFall * dt;
        const prevY = p.y;
        p.y += p.vy * dt;
        // 2단 점프 최고점: 체력바에 닿을 만큼 시원하게 올라가되 화면 밖으로 잘리지 않게 상한 유지
        if (p.y < 198) {
          p.y = 198;
          if (p.vy < 0) p.vy = 0;
        }

        if (p.spinning) {
          p.spinAngle += Math.PI * 5.2 * dt;
          if (p.spinAngle >= Math.PI * 2) {
            p.spinAngle = 0;
            p.spinning = false;
          }
        }

        if (!p.overPit && prevY <= CONFIG.groundY + 18 && p.y >= CONFIG.groundY && p.vy >= 0) {
          p.y = CONFIG.groundY;
          p.vy = 0;
          p.onGround = true;
          p.jumpsUsed = 0;
          p.spinning = false;
          p.spinAngle = 0;
          p.scaleX = 1.15;
          p.scaleY = 0.86;

          this.audio.playLand();
          this.spawnBurst(p.x + p.width * 0.5, CONFIG.groundY - 2, 6, '#e6d3a7', 'circle');
          if (s.shieldTime > 0) {
            // 거대화 착지 진동!
            s.shakeTime = 0.14;
            s.shakeMagnitude = 5;
          }

          if (this.input.jumpBufferTime > 0) {
            this.input.jumpBufferTime = 0;
            this.performJump(false);
          } else if (this.input.slideHeld) {
            p.isSliding = true;
          }
        }

        if (p.y > CONFIG.groundY + 145) {
          this.handlePitFall();
        }
      }

      // 2단 점프 또는 광속질주 잔상
      if (p.spinning || s.wingsTime > 0) {
        s.afterimageTimer -= dt;
        if (s.afterimageTimer <= 0) {
          s.afterimageTimer = 0.04;
          s.afterimages.push({
            x: p.x + p.width * 0.5,
            y: p.y,
            drawH: (p.isSliding ? 116 : 168) * p.giantScale,
            spriteKey: p.isSliding ? 'david_slide' : 'david_doublejump',
            spinAngle: p.spinAngle,
            life: 0.2,
            maxLife: 0.2
          });
        }
      }

      p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
      p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);
    }

    handlePitFall() {
      const s = this.state;
      const p = s.player;
      if (s.hp > CONFIG.pitRescueDamage + 2) {
        s.hp = Math.max(1, s.hp - CONFIG.pitRescueDamage);
        s.combo = 0;
        p.y = CONFIG.groundY - 14;
        p.vy = -900;
        p.onGround = false;
        p.jumpsUsed = 1;
        p.invincibleTime = 1.5;
        p.hurtExpressionTime = 0.6;
        s.shakeTime = 0.26;
        s.shakeMagnitude = 9;
        this.audio.playRescue();
        this.spawnRing(p.x + p.width * 0.5, CONFIG.groundY, 20, 82, '#fff9db', true);
        this.spawnBurst(p.x + p.width * 0.5, CONFIG.groundY, 16, '#ffe066', 'star');
        this.spawnFloatingText(p.x + p.width * 0.5, CONFIG.groundY - 120, '은혜의 구조! -24 HP', '#ffe066', 24);
      } else {
        s.hp = 0;
        this.startDying('골짜기 아래로 떨어졌어요!', 'pit');
      }
    }

    applyMagnetPull(dt) {
      const s = this.state;
      const petMagnet = (s.petStats && s.petStats.magnetRadius) || 0;
      if (s.magnetTime <= 0 && s.wingsTime <= 0 && petMagnet <= 0) return;

      const p = s.player;
      const px = p.x + p.width * 0.5;
      const py = p.y - (p.isSliding ? p.slideHeight : p.standHeight) * 0.55 * p.giantScale;
      const radius = s.magnetTime > 0 ? 390 : s.wingsTime > 0 ? 280 : petMagnet;
      const pullSpeed = s.magnetTime > 0 ? 1150 : s.wingsTime > 0 ? 920 : 680;

      for (const j of s.jellies) {
        if (j.collected) continue;
        const dx = px - j.x;
        const dy = py - j.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < radius) {
          const pull = pullSpeed * dt;
          j.x += (dx / dist) * pull;
          j.y += (dy / dist) * pull;
        }
      }
    }

    getPlayerHitbox() {
      const p = this.state.player;
      const gs = p.giantScale;
      const h = (p.isSliding ? p.slideHeight : p.standHeight) * gs;
      const w = p.width * gs;
      const cx = p.x + p.width * 0.5;
      return {
        x: cx - w * 0.38,
        y: p.y - h + (p.isSliding ? 6 : 12),
        width: w * 0.76,
        height: h - (p.isSliding ? 8 : 16)
      };
    }

    checkJellyPickups() {
      const s = this.state;
      const p = s.player;
      const h = (p.isSliding ? p.slideHeight : p.standHeight) * p.giantScale;
      const px = p.x + p.width * 0.5;
      const py = p.y - h * 0.52;
      const pickupR = (p.isSliding ? 78 : 92) * p.giantScale;

      for (const j of s.jellies) {
        if (j.collected) continue;
        const dx = j.x - px;
        const dy = j.y - py;
        const bonusR = (j.kind === 'giantStar' || j.kind === 'giantTalent') ? 26 : 0;
        const r = pickupR + bonusR;
        if (dx * dx + dy * dy <= r * r) {
          j.collected = true;
          this.collectItem(j);
        }
      }
    }

    collectItem(item) {
      const s = this.state;

      if (item.kind === 'water') {
        s.hp = Math.min(s.maxHp, s.hp + CONFIG.waterHeal);
        s.score += 350;
        this.triggerScorePop();
        this.audio.playPotion();
        this.spawnRing(item.x, item.y, 12, 62, '#6ec9ff', false);
        this.spawnBurst(item.x, item.y, 14, '#74c0fc', 'star');
        this.spawnFloatingText(item.x, item.y - 20, `생명의 물 +${CONFIG.waterHeal} HP`, '#6ec9ff', 24);
        return;
      }

      if (item.kind === 'wings') {
        s.wingsTime = CONFIG.wingsDuration;
        s.score += 500;
        this.triggerScorePop();
        this.audio.playPowerup();
        this.spawnRing(item.x, item.y, 14, 80, '#ffe066', false);
        this.spawnBurst(item.x, item.y, 18, '#ffe066', 'star');
        this.spawnFloatingText(item.x, item.y - 24, '🦅 독수리 날개! 광속질주!', '#ffe066', 26);
        return;
      }

      if (item.kind === 'shield') {
        s.shieldTime = CONFIG.shieldDuration;
        s.score += 500;
        this.triggerScorePop();
        this.audio.playPowerup();
        this.spawnRing(item.x, item.y, 14, 80, '#5ce0a8', false);
        this.spawnBurst(item.x, item.y, 18, '#5ce0a8', 'star');
        this.spawnFloatingText(item.x, item.y - 24, '🛡️ 믿음의 방패! 거대돌파!', '#63e6be', 26);
        return;
      }

      if (item.kind === 'magnet') {
        s.magnetTime = CONFIG.magnetDuration;
        s.score += 400;
        this.triggerScorePop();
        this.audio.playPowerup();
        this.spawnRing(item.x, item.y, 14, 76, '#74c0fc', false);
        this.spawnBurst(item.x, item.y, 16, '#74c0fc', 'star');
        this.spawnFloatingText(item.x, item.y - 24, '✨ 목자의 빛! 자석 발동!', '#74c0fc', 25);
        return;
      }

      if (item.kind === 'letter') {
        s.graceCollectedCount = Math.min(6, s.graceCollectedCount + 1);
        s.score += 600;
        this.triggerScorePop();
        this.audio.playLetter();
        this.updateGraceSlotsUI();
        this.spawnRing(item.x, item.y, 14, 74, '#ffe066', false);
        this.spawnBurst(item.x, item.y, 16, '#ffe066', 'star');
        this.spawnFloatingText(item.x, item.y - 24, `「${item.char}」 획득!`, '#ffe066', 26);

        if (s.graceCollectedCount >= 6) {
          this.enterGraceTime();
        }
        return;
      }

      // 일반 수집품: 음표 / 황금 열매 / 무지개 열매 / 달란트
      s.jelliesCollected += 1;
      s.collectedStageNotes += 1;
      if (!item.counted) {
        item.counted = true;
        s.passedStageNotes += 1;
      }
      s.combo += 1;
      s.comboTimer = 1.7;

      const mult = s.combo >= 30 ? 1.3 : s.combo >= 15 ? 1.15 : 1;
      const petComboMult = (s.combo >= 5 && s.petStats && s.petStats.comboScoreMult) ? s.petStats.comboScoreMult : 1;
      let base = 120;
      let color = (s.skinVfx && s.skinVfx.pickupColor) || '#fff3bf';
      let showText = false;

      if (item.kind === 'starFruit') {
        base = 420;
        color = '#ffe066';
        showText = true;
      } else if (item.kind === 'rainbowFruit') {
        base = 750;
        color = '#ff85b3';
        showText = true;
      } else if (item.kind === 'giantStar') {
        base = 1500;
        color = '#ffe066';
        showText = true;
      } else if (item.kind === 'giantTalent') {
        base = 1000;
        s.coins += 5;
        color = '#ffd43b';
        showText = true;
      } else if (item.kind === 'talent' || item.kind === 'coin') {
        base = 180;
        const extraChance = (s.petStats && s.petStats.extraTalentChance) || 0;
        const bonusTalent = extraChance > 0 && Math.random() < extraChance ? 1 : 0;
        s.coins += 1 + bonusTalent;
        color = '#ffd43b';
      }

      const gained = Math.round(base * mult * petComboMult * (s.mannaScoreMult || 1));
      s.score += gained;

      const isGiantItem = item.kind === 'giantStar' || item.kind === 'giantTalent';
      this.audio.playJelly(isGiantItem ? 'rainbowFruit' : item.kind);
      this.spawnRing(item.x, item.y, isGiantItem ? 16 : 9, isGiantItem ? 78 : (item.kind === 'rainbowFruit' ? 50 : 30), color, false);
      this.spawnBurst(item.x, item.y, isGiantItem ? 16 : (item.kind === 'rainbowFruit' ? 12 : 6), color, item.kind === 'manna' ? 'circle' : 'star');

      if (showText) {
        this.triggerScorePop();
        const label = item.kind === 'giantTalent' ? `+5 달란트! +${gained}` : `+${gained}`;
        this.spawnFloatingText(item.x, item.y - 20, label, color, isGiantItem ? 28 : (item.kind === 'rainbowFruit' ? 24 : 20));
      }
    }

    checkObstacleCollisions() {
      const s = this.state;
      const p = s.player;
      const box = this.getPlayerHitbox();
      const canSmash = s.wingsTime > 0 || s.shieldTime > 0;

      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const obs = s.obstacles[i];
        const ox = obs.x + 8;
        const oy = obs.y + 8;
        const ow = obs.width - 16;
        const oh = obs.height - 14;

        const hit =
          box.x < ox + ow &&
          box.x + box.width > ox &&
          box.y < oy + oh &&
          box.y + box.height > oy;

        if (!hit) continue;

        if (canSmash) {
          // 믿음의 방패 / 독수리 날개 → 장애물 쾅! 날려버리기!
          s.obstacles.splice(i, 1);
          this.launchFlyingObstacle(obs, true);
          s.score += 500;
          this.triggerScorePop();
          s.shakeTime = 0.16;
          s.shakeMagnitude = 7;
          this.audio.playSmash();
          this.spawnBurst(obs.x + obs.width * 0.5, obs.y + obs.height * 0.5, 16, '#ffe066', 'star');
          this.spawnFloatingText(obs.x + obs.width * 0.5, obs.y - 16, '+500 돌파!', '#ffe066', 25);
        } else if (p.invincibleTime <= 0) {
          // 일반 충돌도 장애물이 화면 밖으로 쾅! 날아가며 히트스톱!
          s.obstacles.splice(i, 1);
          this.launchFlyingObstacle(obs, false);
          this.handleObstacleHit(obs);
          break;
        }
      }
    }

    launchFlyingObstacle(obs, smashed) {
      this.state.flyingObstacles.push({
        kind: obs.kind,
        x: obs.x,
        y: obs.y,
        width: obs.width,
        height: obs.height,
        vx: smashed ? 780 + Math.random() * 240 : 480,
        vy: smashed ? -620 - Math.random() * 180 : -440,
        angle: 0,
        vAngle: smashed ? 12 : 8,
        life: 0.75
      });
    }

    handleObstacleHit(obs) {
      const s = this.state;
      const p = s.player;

      // 생존/방어형 펫 (🐑 어린 양): 충돌 1~2회 완전 방어!
      if (s.petShieldHits > 0) {
        s.petShieldHits -= 1;
        p.invincibleTime = 1.2;
        s.shakeTime = 0.16;
        s.shakeMagnitude = 6;
        this.audio.playSmash();
        this.spawnRing(p.x + p.width * 0.5, p.y - 68, 20, 95, '#63e6be', false);
        this.spawnBurst(p.x + p.width * 0.5, p.y - 68, 16, '#63e6be', 'star');
        this.spawnFloatingText(p.x + p.width * 0.5, p.y - 145, `🐑 어린 양 방어! (남은 ${s.petShieldHits}회)`, '#63e6be', 24);
        return;
      }

      const dmgReduction = (s.petStats && s.petStats.damageReduction) || 0;
      const actualDamage = Math.max(4, Math.round(CONFIG.obstacleDamage * (1 - dmgReduction)));
      s.hitCount += 1;
      s.hp = Math.max(0, s.hp - actualDamage);
      s.combo = 0;
      s.hitstopTime = 0.048; // 묵직한 쿠키런 타격 히트스톱!
      p.invincibleTime = CONFIG.invincibleDuration;
      p.hurtExpressionTime = 0.65;
      p.scaleX = 1.2;
      p.scaleY = 0.82;
      s.shakeTime = 0.28;
      s.shakeMagnitude = 11;

      this.audio.playHit();
      this.spawnBurst(p.x + p.width * 0.5, p.y - 68, 16, '#ffd8a8', 'circle');
      this.spawnBurst(obs.x + obs.width * 0.5, obs.y + obs.height * 0.5, 10, '#ff6b6b', 'star');
      this.spawnFloatingText(p.x + p.width * 0.5, p.y - 140, `-${CONFIG.obstacleDamage} HP`, '#ff6b6b', 25);

      if (s.hp <= 0) {
        this.startDying('장애물에 부딪혀 경주를 마쳤어요!', 'hit');
      }
    }

    getCollectionRate() {
      const s = this.state;
      if (s.passedStageNotes <= 0) return 0;
      return Math.min(100, Math.round((s.collectedStageNotes / s.passedStageNotes) * 100));
    }

    completeStage() {
      const s = this.state;
      s.mode = 'gameover';
      this.input.jumpHeld = false;
      this.input.slideHeld = false;
      this.audio.setBgmMode('stopped');
      this.audio.playGraceStart();

      const rate = this.getCollectionRate();
      const finalScore = Math.floor(s.score);
      const isNewRecord = finalScore > this.bestScore;
      if (isNewRecord) {
        this.bestScore = finalScore;
        this.saveBestScore(finalScore);
      }

      const stage = s.stageMeta ? s.stageMeta.stage : null;
      const isNoHit = s.hitCount === 0;
      const isPerfect = rate >= 100;
      const clearRes = this.progress && stage
        ? this.progress.recordStageClear(stage.id, {
            score: finalScore,
            collectionRate: rate,
            earnedTalents: s.coins,
            collectedNotes: s.jelliesCollected,
            noHit: isNoHit,
            perfect: isPerfect
          })
        : { stars: global.BibleRunProgress ? global.BibleRunProgress.calcStars(rate, true) : 1, clearBonusTalents: 0, newlyUnlockedSkins: [], nextStageId: null };

      this.pendingNextStageId = clearRes.nextStageId || null;

      const cards = global.BibleRunProgress ? global.BibleRunProgress.SCRIPTURE_CARDS : SCRIPTURE_VERSES;
      const verse = (stage && stage.verse) || cards[Math.floor(Math.random() * cards.length)];
      const isNewVerse = this.progress && verse.id ? this.progress.collectVerse(verse.id) : false;
      this.ui.verseText.textContent = `"${verse.text}"`;
      this.ui.verseRef.textContent = verse.ref;

      if (this.ui.resultBadges) {
        const badgeHtml = [];
        if (isNoHit) badgeHtml.push('<span class="skill-badge badge-nohit">🛡️ NO HIT!</span>');
        if (isPerfect) badgeHtml.push('<span class="skill-badge badge-perfect">👑 PERFECT 100%!</span>');
        if (isNewVerse) badgeHtml.push('<span class="skill-badge badge-verse">📖 새 말씀 카드 획득!</span>');
        this.ui.resultBadges.innerHTML = badgeHtml.join('');
        this.ui.resultBadges.hidden = badgeHtml.length === 0;
      }

      this.ui.hud.hidden = true;
      this.ui.touchControls.hidden = true;
      this.ui.stageBanner.hidden = true;
      this.ui.gameOverOverlay.hidden = false;
      this.ui.newRecordBadge.hidden = !isNewRecord;
      if (this.ui.resultSprite) this.ui.resultSprite.src = 'assets/david_portrait.png';
      if (this.ui.resultStageTag && stage) this.ui.resultStageTag.textContent = `${stage.code} ${stage.title}`;
      this.ui.gameOverTitle.textContent = '🎉 STAGE CLEAR!';

      if (this.ui.resultStars) {
        this.ui.resultStars.hidden = false;
        this.ui.resultStars.querySelectorAll('.star-icon').forEach((el) => {
          const n = Number(el.dataset.star);
          el.classList.toggle('earned', n <= clearRes.stars);
        });
      }

      if (this.ui.resultUnlockBanner) {
        if (clearRes.newlyUnlockedSkins && clearRes.newlyUnlockedSkins.length > 0) {
          const names = clearRes.newlyUnlockedSkins.map((sk) => sk.name).join(', ');
          this.ui.resultUnlockBanner.textContent = `✨ 새 스킨 해금: 「${names}」! 만나 옷장에서 착용해 보세요!`;
          this.ui.resultUnlockBanner.hidden = false;
        } else {
          this.ui.resultUnlockBanner.hidden = true;
        }
      }

      if (this.ui.nextStageBtn) {
        if (this.pendingNextStageId) {
          this.ui.nextStageBtn.hidden = false;
          if (this.ui.nextStageBtnLabel) this.ui.nextStageBtnLabel.textContent = `다음 스테이지 (${this.pendingNextStageId}) ▶`;
        } else {
          this.ui.nextStageBtn.hidden = true;
        }
      }

      this.ui.finalScore.textContent = finalScore.toLocaleString();
      if (this.ui.finalRate) this.ui.finalRate.textContent = `${rate}%`;
      this.ui.finalJellies.textContent = `${s.jelliesCollected.toLocaleString()}개`;
      this.ui.finalCoins.textContent = clearRes.clearBonusTalents > 0
        ? `${s.coins.toLocaleString()} (+${clearRes.clearBonusTalents})`
        : `${s.coins.toLocaleString()}개`;
      this.ui.finalBest.textContent = this.bestScore.toLocaleString();
      this.ui.startBestScore.textContent = this.bestScore.toLocaleString();
      if (this.account && this.account.isLoggedIn()) {
        const rival = this.account.submitScore({
          stageId: stage ? stage.id : '1-1',
          score: finalScore,
          stars: clearRes.stars,
          rate,
          cleared: true
        });
        if (this.progress) this.account.saveAccountProgress(this.progress.data, this.bestScore);
        if (this.ui.resultRivalBanner) {
          this.ui.resultRivalBanner.textContent = rival ? rival.message : '';
          this.ui.resultRivalBanner.hidden = !rival;
        }
      } else if (this.ui.resultRivalBanner) {
        this.ui.resultRivalBanner.hidden = true;
      }
      this.updateTitleSummary();
    }

    startDying(reasonTitle, cause) {
      const s = this.state;
      if (s.mode === 'dying' || s.mode === 'gameover') return;
      const p = s.player;

      s.mode = 'dying';
      s.hp = 0;
      s.dyingTimer = 0;
      s.dyingDuration = cause === 'pit' ? 0.85 : 1.65;
      s.dyingReason = reasonTitle;
      s.dyingCause = cause || 'exhausted';
      s.dyingLanded = p.onGround && cause !== 'hit' && cause !== 'pit';

      this.input.jumpHeld = false;
      this.input.slideHeld = false;
      p.isSliding = false;
      p.spinning = false;
      p.spinAngle = 0;
      p.invincibleTime = 0;

      if (this.ui.touchControls) this.ui.touchControls.hidden = true;
      this.audio.setBgmMode('stopped');
      this.audio.playGameOver();

      if (cause === 'hit') {
        p.vy = -420;
        p.onGround = false;
        p.hurtExpressionTime = 0.6;
        p.scaleX = 1.18;
        p.scaleY = 0.84;
      } else if (cause === 'exhausted') {
        p.hurtExpressionTime = 0;
        if (p.onGround) {
          p.scaleX = 1.16;
          p.scaleY = 0.84;
          this.spawnBurst(p.x + p.width * 0.5, CONFIG.groundY - 4, 8, '#e6d3a7', 'circle');
        }
      }

      this.updateHud();
    }

    updateDying(dt) {
      const s = this.state;
      const p = s.player;

      s.time += dt;
      s.dyingTimer = (s.dyingTimer || 0) + dt;
      if (s.shakeTime > 0) s.shakeTime = Math.max(0, s.shakeTime - dt);
      if (p.hurtExpressionTime > 0) p.hurtExpressionTime = Math.max(0, p.hurtExpressionTime - dt);

      // 쿠키런식 감속 정지 (배경과 바닥이 힘없이 스르륵 멈춤)
      const decel = s.dyingCause === 'hit' ? 880 : 540;
      s.speed = Math.max(0, s.speed - decel * dt);
      const moveX = s.speed * dt;
      if (moveX > 0) {
        s.worldScroll += moveX;
        s.obstacles.forEach((o) => { o.x -= moveX; });
        s.jellies.forEach((j) => { j.x -= moveX; });
        s.pits.forEach((pit) => { pit.x -= moveX; });
      }

      // 플레이어 낙하 & 바닥 주저앉기
      if (s.dyingCause === 'pit') {
        p.vy += CONFIG.gravity * dt;
        p.y += p.vy * dt;
      } else if (!p.onGround) {
        p.vy += CONFIG.gravity * 1.15 * dt;
        p.y += p.vy * dt;
        if (p.y >= CONFIG.groundY) {
          p.y = CONFIG.groundY;
          p.vy = 0;
          p.onGround = true;
          if (!s.dyingLanded) {
            s.dyingLanded = true;
            p.scaleX = 1.2;
            p.scaleY = 0.8;
            this.audio.playLand();
            this.spawnBurst(p.x + p.width * 0.5, CONFIG.groundY - 4, 10, '#e6d3a7', 'circle');
          }
        }
      }

      p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 10);
      p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 10);

      // 펫은 다윗 옆으로 걱정스럽게 다가옴
      if (s.petPos) {
        const targetX = p.x - 52;
        const targetY = Math.min(CONFIG.groundY - 60, p.y - 110) + Math.sin(s.time * 3.2) * 6;
        s.petPos.x += (targetX - s.petPos.x) * Math.min(1, dt * 6);
        s.petPos.y += (targetY - s.petPos.y) * Math.min(1, dt * 6);
      }

      this.updateEffects(dt);

      if (s.dyingTimer >= (s.dyingDuration || 1.65)) {
        this.endGame(s.dyingReason || '믿음의 경주를 마쳤어요!', true);
      }
    }

    endGame(reasonTitle, soundAlreadyPlayed) {
      const s = this.state;
      s.mode = 'gameover';
      this.input.jumpHeld = false;
      this.input.slideHeld = false;
      this.audio.setBgmMode('stopped');
      if (!soundAlreadyPlayed) {
        this.audio.playGameOver();
      }

      const rate = this.getCollectionRate();
      const finalScore = Math.floor(s.score);
      const isNewRecord = finalScore > this.bestScore;
      if (isNewRecord) {
        this.bestScore = finalScore;
        this.saveBestScore(finalScore);
      }

      const stage = s.stageMeta ? s.stageMeta.stage : null;
      if (this.progress && stage) {
        this.progress.recordStageAttempt(stage.id, s.coins, s.jelliesCollected);
      }
      this.pendingNextStageId = null;

      // 오늘의 말씀 카드 랜덤 선택 & 도감 자동 수집
      const cards = global.BibleRunProgress ? global.BibleRunProgress.SCRIPTURE_CARDS : SCRIPTURE_VERSES;
      const verse = cards[Math.floor(Math.random() * cards.length)];
      const isNewVerse = this.progress && verse.id ? this.progress.collectVerse(verse.id) : false;
      this.ui.verseText.textContent = `"${verse.text}"`;
      this.ui.verseRef.textContent = verse.ref;
      if (this.ui.resultBadges) {
        this.ui.resultBadges.innerHTML = isNewVerse ? '<span class="skill-badge badge-verse">📖 새 말씀 카드 획득!</span>' : '';
        this.ui.resultBadges.hidden = !isNewVerse;
      }

      this.ui.hud.hidden = true;
      this.ui.touchControls.hidden = true;
      this.ui.stageBanner.hidden = true;
      this.ui.gameOverOverlay.hidden = false;
      this.ui.newRecordBadge.hidden = !isNewRecord;
      if (this.ui.resultSprite) this.ui.resultSprite.src = 'assets/david_tired.png';
      if (this.ui.resultStageTag) this.ui.resultStageTag.textContent = stage ? `${stage.code} ${stage.title}` : '바이블런';
      if (this.ui.resultStars) this.ui.resultStars.hidden = true;
      if (this.ui.resultUnlockBanner) this.ui.resultUnlockBanner.hidden = true;
      if (this.ui.nextStageBtn) this.ui.nextStageBtn.hidden = true;
      this.ui.gameOverTitle.textContent = reasonTitle;
      this.ui.finalScore.textContent = finalScore.toLocaleString();
      if (this.ui.finalRate) this.ui.finalRate.textContent = `${rate}%`;
      this.ui.finalJellies.textContent = `${s.jelliesCollected.toLocaleString()}개`;
      this.ui.finalCoins.textContent = `${s.coins.toLocaleString()}개`;
      this.ui.finalBest.textContent = this.bestScore.toLocaleString();
      this.ui.startBestScore.textContent = this.bestScore.toLocaleString();
      if (this.account && this.account.isLoggedIn() && finalScore > 0) {
        const rival = this.account.submitScore({
          stageId: stage ? stage.id : '1-1',
          score: finalScore,
          stars: 0,
          rate,
          cleared: false
        });
        if (this.progress) this.account.saveAccountProgress(this.progress.data, this.bestScore);
        if (this.ui.resultRivalBanner) {
          this.ui.resultRivalBanner.textContent = rival ? rival.message : '';
          this.ui.resultRivalBanner.hidden = !rival;
        }
      } else if (this.ui.resultRivalBanner) {
        this.ui.resultRivalBanner.hidden = true;
      }
      this.updateTitleSummary();
    }

    triggerScorePop() {
      this.state.scorePopTimer = 0.12;
      this.ui.scoreBox.classList.add('pop');
    }

    spawnRing(x, y, startRadius, endRadius, color, flat) {
      this.state.rings.push({ x, y, startRadius, endRadius, color, flat: Boolean(flat), life: 0.28, maxLife: 0.28 });
    }

    spawnBurst(x, y, count, color, shape) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 80 + Math.random() * 210;
        const life = 0.28 + Math.random() * 0.24;
        this.state.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
          size: 3.5 + Math.random() * 4.5,
          color,
          shape: shape || 'circle',
          life,
          maxLife: life
        });
      }
    }

    spawnFloatingText(x, y, text, color, size) {
      this.state.floatingTexts.push({ x, y, vy: -75, text, color, size: size || 22, life: 0.78, maxLife: 0.78 });
    }

    updateEffects(dt) {
      const s = this.state;
      const moveX = s.mode === 'playing' ? s.speed * dt * 0.45 : 0;

      s.particles.forEach((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 480 * dt;
        pt.life -= dt;
      });
      s.particles = s.particles.filter((pt) => pt.life > 0);

      s.rings.forEach((r) => {
        r.x -= moveX;
        r.life -= dt;
      });
      s.rings = s.rings.filter((r) => r.life > 0);

      s.afterimages.forEach((g) => {
        g.x -= s.speed * dt * 0.6;
        g.life -= dt;
      });
      s.afterimages = s.afterimages.filter((g) => g.life > 0);

      s.flyingObstacles.forEach((fo) => {
        fo.x += fo.vx * dt;
        fo.y += fo.vy * dt;
        fo.vy += 1800 * dt;
        fo.angle += fo.vAngle * dt;
        fo.life -= dt;
      });
      s.flyingObstacles = s.flyingObstacles.filter((fo) => fo.life > 0);

      s.floatingTexts.forEach((ft) => {
        ft.y += ft.vy * dt;
        ft.life -= dt;
      });
      s.floatingTexts = s.floatingTexts.filter((ft) => ft.life > 0);
    }

    updateGraceSlotsUI() {
      this.ui.graceSlots.forEach((slot, idx) => {
        slot.classList.toggle('collected', idx < this.state.graceCollectedCount);
      });
    }

    updateHud() {
      const s = this.state;
      const pct = Math.max(0, Math.min(100, (s.hp / s.maxHp) * 100));

      this.ui.hpBarFill.style.width = `${pct.toFixed(1)}%`;
      this.ui.hpBarText.textContent = `${Math.ceil(s.hp)} / ${s.maxHp}`;

      const low = pct < 28;
      this.ui.hpBarFill.classList.toggle('danger', low);
      this.ui.hpHeart.classList.toggle('low', low);

      const stage = STAGES[s.stageIndex % STAGES.length];
      if (s.graceTime > 0) {
        this.ui.stageChip.textContent = '🌈 은혜 타임!';
        this.ui.stageChip.style.background = 'linear-gradient(180deg, #f59f00, #e8590c)';
      } else if (s.stageMeta) {
        this.ui.stageChip.textContent = `${s.stageMeta.stage.code} ${s.stageMeta.stage.title}`;
        this.ui.stageChip.style.background = s.stageMeta.chapter.accent || stage.color;
      } else {
        this.ui.stageChip.textContent = stage.name;
        this.ui.stageChip.style.background = stage.color;
      }

      const rate = this.getCollectionRate();
      if (this.ui.rateValue) {
        const starHint = rate >= 90 ? '★★★' : rate >= 70 ? '★★' : '★';
        this.ui.rateValue.textContent = `달성 ${rate}% ${starHint}`;
      }

      if (this.ui.stageProgressFill && this.ui.stageProgressText && s.stageMeta && s.rhythm) {
        const span = Math.max(1, s.stageMeta.endSec - s.stageMeta.startSec);
        const progPct = Math.max(0, Math.min(100, ((s.rhythm.songTime - s.stageMeta.startSec) / span) * 100));
        this.ui.stageProgressFill.style.width = `${progPct.toFixed(1)}%`;
        this.ui.stageProgressText.textContent = `${Math.floor(progPct)}%`;
      }

      this.ui.scoreValue.textContent = Math.floor(s.score).toLocaleString();
      this.ui.distanceValue.textContent = `${s.distance.toLocaleString()}m`;
      this.ui.coinValue.textContent = s.coins.toLocaleString();

      if (s.combo >= 5) {
        this.ui.comboBadge.hidden = false;
        this.ui.comboBadge.textContent = `COMBO x${s.combo}`;
      } else {
        this.ui.comboBadge.hidden = true;
      }

      if (this.ui.hudNextTarget && this.account) {
        const curScore = Math.floor(s.score);
        const list = this.account.getLocalLeaderboard('weekly');
        const higher = list.filter((r) => r.score > curScore);
        if (higher.length > 0) {
          const target = higher[higher.length - 1];
          this.ui.hudNextTarget.hidden = false;
          if (this.ui.hudNextTargetRank) this.ui.hudNextTargetRank.textContent = `${target.rank}등 ${target.name}`;
          if (this.ui.hudNextTargetScore) this.ui.hudNextTargetScore.textContent = (target.score - curScore).toLocaleString();
        } else if (list.length > 0) {
          this.ui.hudNextTarget.hidden = false;
          if (this.ui.hudNextTargetRank) this.ui.hudNextTargetRank.textContent = '👑 1등 돌파!';
          if (this.ui.hudNextTargetScore) this.ui.hudNextTargetScore.textContent = 'NEW TOP';
        } else {
          this.ui.hudNextTarget.hidden = true;
        }
      }

      // 활성 버프 + 펫 상태 바 렌더
      const buffs = [];
      if (s.petShieldHits > 0) buffs.push({ label: `🐑 방어 x${s.petShieldHits}`, pct: 100, color: '#63e6be' });
      if (s.pet && s.pet.id === 'pet_harp' && s.petStats.waveIntervalSec) {
        const pct = Math.max(0, Math.min(100, (1 - s.petHarpTimer / s.petStats.waveIntervalSec) * 100));
        buffs.push({ label: '🎵 수금', pct, color: '#ffd43b' });
      }
      if (s.pet && s.pet.id === 'pet_dove') buffs.push({ label: '🕊️ 자석', pct: 100, color: '#74c0fc' });
      if (s.graceTime > 0) buffs.push({ label: '🌈 은혜', pct: (s.graceTime / CONFIG.graceDuration) * 100, color: '#ff922b' });
      if (s.wingsTime > 0) buffs.push({ label: '🦅 날개', pct: (s.wingsTime / CONFIG.wingsDuration) * 100, color: '#ffd43b' });
      if (s.shieldTime > 0) buffs.push({ label: '🛡️ 방패', pct: (s.shieldTime / CONFIG.shieldDuration) * 100, color: '#5ce0a8' });
      if (s.magnetTime > 0) buffs.push({ label: '✨ 자석', pct: (s.magnetTime / CONFIG.magnetDuration) * 100, color: '#74c0fc' });

      const nextBuffHtml = buffs
        .map(
          (b) =>
            `<div class="buff-pill"><span>${b.label}</span><div class="buff-bar"><div class="buff-bar-fill" style="width:${Math.round(
              b.pct
            )}%;background:${b.color}"></div></div></div>`
        )
        .join('');
      if (this._lastBuffHtml !== nextBuffHtml) {
        this._lastBuffHtml = nextBuffHtml;
        this.ui.buffList.innerHTML = nextBuffHtml;
      }
    }
  }

  global.addEventListener('DOMContentLoaded', () => {
    const game = new BibleRunGame();
    if (global.BibleRunEditor) {
      game.editor = new global.BibleRunEditor(game);
      const openFromTitle = document.getElementById('openEditorTitleBtn');
      const openFromHud = document.getElementById('editorHudBtn');
      if (openFromTitle) openFromTitle.addEventListener('click', () => game.openEditor());
      if (openFromHud) openFromHud.addEventListener('click', () => game.openEditor());
    }
  });
})(window);
