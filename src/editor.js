(function (global) {
  'use strict';

  class RhythmChartEditor {
    constructor(game) {
      this.game = game;
      this.chartStore = game.chartStore;
      this.audio = game.audio;
      this.meta = global.BibleRunChart.EVENT_META;

      this.openFlag = false;
      this.selectedTool = 'thorn';
      this.selectedEventId = null;
      this.recordMode = false;
      this.snapToHalfBeat = true;
      this.pixelsPerSec = 110;
      this.viewStartSec = 0;
      this.playheadSec = 0;
      this.rafId = null;

      this.ui = {
        overlay: document.getElementById('editorOverlay'),
        canvas: document.getElementById('editorTimelineCanvas'),
        playBtn: document.getElementById('edPlayBtn'),
        backBtn: document.getElementById('edBackBtn'),
        fwdBtn: document.getElementById('edFwdBtn'),
        timeDisplay: document.getElementById('edTimeDisplay'),
        bpmInput: document.getElementById('edBpmInput'),
        offsetInput: document.getElementById('edOffsetInput'),
        snapCheck: document.getElementById('edSnapCheck'),
        recordBtn: document.getElementById('edRecordBtn'),
        testBtn: document.getElementById('edTestBtn'),
        saveBtn: document.getElementById('edSaveBtn'),
        exportBtn: document.getElementById('edExportBtn'),
        importBtn: document.getElementById('edImportBtn'),
        importFile: document.getElementById('edImportFile'),
        resetBtn: document.getElementById('edResetBtn'),
        closeBtn: document.getElementById('edCloseBtn'),
        deleteBtn: document.getElementById('edDeleteBtn'),
        palette: document.getElementById('edPalette'),
        statusMsg: document.getElementById('edStatusMsg'),
        scrollRange: document.getElementById('edScrollRange')
      };

      if (!this.ui.overlay || !this.ui.canvas) return;
      this.ctx = this.ui.canvas.getContext('2d');
      this.buildPalette();
      this.bindEvents();
    }

    isOpen() {
      return this.openFlag;
    }

    setStatus(msg) {
      if (this.ui.statusMsg) this.ui.statusMsg.textContent = msg;
    }

    buildPalette() {
      this.ui.palette.innerHTML = '';
      Object.entries(this.meta).forEach(([type, info]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ed-tool-btn' + (type === this.selectedTool ? ' active' : '');
        btn.dataset.type = type;
        btn.innerHTML = `<span class="ed-dot" style="background:${info.color}"></span>[${info.key}] ${info.label}`;
        btn.addEventListener('click', () => {
          this.selectedTool = type;
          this.ui.palette.querySelectorAll('.ed-tool-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.type === type);
          });
        });
        this.ui.palette.appendChild(btn);
      });
    }

    bindEvents() {
      this.ui.playBtn.addEventListener('click', () => this.togglePlay());
      this.ui.backBtn.addEventListener('click', () => this.seek(this.playheadSec - 5));
      this.ui.fwdBtn.addEventListener('click', () => this.seek(this.playheadSec + 5));

      this.ui.bpmInput.addEventListener('change', () => {
        const v = Number(this.ui.bpmInput.value);
        if (v >= 40 && v <= 240) {
          this.chartStore.chart.bpm = v;
          this.setStatus(`BPM을 ${v}로 변경했습니다.`);
        }
      });

      this.ui.offsetInput.addEventListener('change', () => {
        const v = Number(this.ui.offsetInput.value);
        if (Number.isFinite(v) && v >= -5 && v <= 10) {
          this.chartStore.chart.offset = v;
          this.setStatus(`첫 박자 오프셋을 ${v.toFixed(3)}초로 변경했습니다.`);
        }
      });

      this.ui.snapCheck.addEventListener('change', () => {
        this.snapToHalfBeat = this.ui.snapCheck.checked;
      });

      this.ui.recordBtn.addEventListener('click', () => {
        this.recordMode = !this.recordMode;
        this.ui.recordBtn.classList.toggle('recording', this.recordMode);
        this.ui.recordBtn.textContent = this.recordMode ? '⏺ 녹화 중 (1~7키)' : '🎙️ 탭 녹화';
        this.setStatus(
          this.recordMode
            ? '녹화 ON: 찬양을 재생하고 숫자 1~7 키를 박자에 맞춰 누르면 바로 찍힙니다!'
            : '녹화 OFF'
        );
      });

      this.ui.testBtn.addEventListener('click', () => {
        const startFrom = Math.max(0, this.playheadSec - 1.5);
        this.chartStore.save();
        this.close(true);
        this.game.startGame(startFrom);
      });

      this.ui.saveBtn.addEventListener('click', () => {
        this.chartStore.save();
        this.setStatus(`저장 완료! (총 ${this.chartStore.chart.events.length}개 이벤트)`);
      });

      this.ui.exportBtn.addEventListener('click', () => {
        const blob = new Blob([this.chartStore.exportJson()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'bible_run_chart_stage1.json';
        a.click();
        URL.revokeObjectURL(url);
        this.setStatus('채보 JSON 파일을 다운로드했습니다.');
      });

      this.ui.importBtn.addEventListener('click', () => this.ui.importFile.click());
      this.ui.importFile.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            this.chartStore.importJson(String(reader.result));
            this.syncInputs();
            this.setStatus(`불러오기 완료! (${this.chartStore.chart.events.length}개 이벤트)`);
          } catch (err) {
            this.setStatus('오류: ' + err.message);
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });

      this.ui.resetBtn.addEventListener('click', () => {
        if (!confirm('기본 자동 분석 채보로 초기화할까요?')) return;
        this.chartStore.reset();
        this.selectedEventId = null;
        this.syncInputs();
        this.setStatus('기본 채보로 초기화했습니다.');
      });

      this.ui.deleteBtn.addEventListener('click', () => this.deleteSelected());
      this.ui.closeBtn.addEventListener('click', () => this.close(false));

      this.ui.scrollRange.addEventListener('input', () => {
        this.viewStartSec = Number(this.ui.scrollRange.value) || 0;
      });

      // 캔버스 마우스 조작 (좌클릭: 상단바=시크, 이벤트=선택, 빈곳=추가 / 우클릭: 삭제)
      this.ui.canvas.addEventListener('mousedown', (e) => this.handleCanvasMouse(e, false));
      this.ui.canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        this.handleCanvasMouse(e, true);
      });
      this.ui.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const maxStart = Math.max(0, (this.chartStore.chart.duration || 243) - 8);
        this.viewStartSec = Math.max(0, Math.min(maxStart, this.viewStartSec + (e.deltaY + e.deltaX) * 0.01));
        this.ui.scrollRange.value = String(this.viewStartSec);
      });

      // 에디터 전용 단축키
      global.addEventListener('keydown', (e) => {
        if (!this.openFlag) return;
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

        if (e.code === 'Escape') {
          e.preventDefault();
          this.close(false);
          return;
        }
        if (e.code === 'Space') {
          e.preventDefault();
          this.togglePlay();
          return;
        }
        if (e.code === 'Delete' || e.code === 'Backspace') {
          e.preventDefault();
          this.deleteSelected();
          return;
        }
        if (e.code === 'ArrowLeft') {
          e.preventDefault();
          this.seek(this.playheadSec - 1);
          return;
        }
        if (e.code === 'ArrowRight') {
          e.preventDefault();
          this.seek(this.playheadSec + 1);
          return;
        }

        // 숫자 1~7: 툴 선택 (녹화 모드 켜져 있으면 현재 재생 시각에 바로 이벤트 찍기!)
        const keyMap = { Digit1: 'thorn', Digit2: 'rock', Digit3: 'cloud', Digit4: 'fruit', Digit5: 'water', Digit6: 'powerup', Digit7: 'grace' };
        const mapped = keyMap[e.code];
        if (mapped) {
          e.preventDefault();
          this.selectedTool = mapped;
          this.ui.palette.querySelectorAll('.ed-tool-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.type === mapped);
          });
          if (this.recordMode) {
            this.addEventAt(this.playheadSec, mapped);
          }
        }
      });
    }

    syncInputs() {
      const c = this.chartStore.chart;
      this.ui.bpmInput.value = String(c.bpm);
      this.ui.offsetInput.value = String(c.offset);
      this.ui.scrollRange.max = String(Math.max(10, Math.floor((c.duration || 243) - 6)));
    }

    open(initialSec) {
      this.openFlag = true;
      this.ui.overlay.hidden = false;
      this.syncInputs();
      this.playheadSec = Math.max(0, Number(initialSec) || 0);
      this.viewStartSec = Math.max(0, this.playheadSec - 2);
      this.ui.scrollRange.value = String(this.viewStartSec);
      this.audio.seekBgmTrack(this.playheadSec);
      this.audio.pauseBgmTrack();
      this.ui.playBtn.textContent = '▶ 재생';
      this.setStatus('타임라인을 클릭해 이벤트를 추가하거나 우클릭으로 삭제하세요. (Space: 재생/정지)');
      this.renderLoop();
    }

    close(forTest) {
      this.openFlag = false;
      this.recordMode = false;
      this.ui.recordBtn.classList.remove('recording');
      this.ui.recordBtn.textContent = '🎙️ 탭 녹화';
      this.ui.overlay.hidden = true;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      if (!forTest) {
        this.audio.pauseBgmTrack();
      }
    }

    togglePlay() {
      if (this.audio.isBgmPlaying()) {
        this.audio.pauseBgmTrack();
        this.ui.playBtn.textContent = '▶ 재생';
      } else {
        this.audio.seekBgmTrack(this.playheadSec);
        this.audio.resumeBgmTrack();
        this.ui.playBtn.textContent = '⏸ 정지';
      }
    }

    seek(sec) {
      const dur = this.chartStore.chart.duration || 243;
      this.playheadSec = Math.max(0, Math.min(dur, sec));
      this.audio.seekBgmTrack(this.playheadSec);
      this.viewStartSec = Math.max(0, this.playheadSec - 2);
      this.ui.scrollRange.value = String(this.viewStartSec);
    }

    snapTime(sec) {
      if (!this.snapToHalfBeat) return Number(sec.toFixed(3));
      const c = this.chartStore.chart;
      const halfBeat = (60 / c.bpm) * 0.5;
      const idx = Math.round((sec - c.offset) / halfBeat);
      return Number(Math.max(0, c.offset + idx * halfBeat).toFixed(3));
    }

    addEventAt(sec, type) {
      const t = this.snapTime(sec);
      const id = 'ev_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      this.chartStore.chart.events.push({ id, time: t, type });
      this.chartStore.chart.events.sort((a, b) => a.time - b.time);
      this.selectedEventId = id;
      const info = this.meta[type];
      this.setStatus(`${t.toFixed(2)}초에 [${info ? info.short : type}] 추가됨`);
    }

    deleteSelected() {
      if (!this.selectedEventId) return;
      const events = this.chartStore.chart.events;
      const idx = events.findIndex((ev) => ev.id === this.selectedEventId);
      if (idx >= 0) {
        events.splice(idx, 1);
        this.selectedEventId = null;
        this.setStatus('선택한 이벤트를 삭제했습니다.');
      }
    }

    handleCanvasMouse(e, isRightClick) {
      const rect = this.ui.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * this.ui.canvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * this.ui.canvas.height;
      const sec = this.viewStartSec + x / this.pixelsPerSec;

      // 상단 눈금 영역(y < 42) 클릭 -> 재생 위치 이동
      if (y < 42 && !isRightClick) {
        this.playheadSec = Math.max(0, sec);
        this.audio.seekBgmTrack(this.playheadSec);
        return;
      }

      // 기존 이벤트 히트 테스트
      const hit = this.findEventAt(x, y);
      if (hit) {
        if (isRightClick) {
          this.selectedEventId = hit.id;
          this.deleteSelected();
        } else {
          this.selectedEventId = hit.id;
          const info = this.meta[hit.type];
          this.setStatus(`선택됨: ${hit.time.toFixed(2)}초 [${info ? info.label : hit.type}] (Delete 키로 삭제)`);
        }
        return;
      }

      if (!isRightClick) {
        this.addEventAt(sec, this.selectedTool);
      }
    }

    findEventAt(px, py) {
      const events = this.chartStore.chart.events;
      for (let i = events.length - 1; i >= 0; i--) {
        const ev = events[i];
        const ex = (ev.time - this.viewStartSec) * this.pixelsPerSec;
        const lane = (this.meta[ev.type] && this.meta[ev.type].lane) || 0;
        const ey = 66 + lane * 62;
        if (Math.abs(px - ex) <= 22 && Math.abs(py - ey) <= 22) {
          return ev;
        }
      }
      return null;
    }

    renderLoop() {
      if (!this.openFlag) return;
      if (this.audio.isBgmPlaying()) {
        this.playheadSec = this.audio.getBgmTime();
        const visibleSec = this.ui.canvas.width / this.pixelsPerSec;
        if (this.playheadSec > this.viewStartSec + visibleSec * 0.75 || this.playheadSec < this.viewStartSec) {
          this.viewStartSec = Math.max(0, this.playheadSec - visibleSec * 0.25);
          this.ui.scrollRange.value = String(this.viewStartSec);
        }
      }
      this.drawTimeline();
      this.rafId = requestAnimationFrame(() => this.renderLoop());
    }

    drawTimeline() {
      const ctx = this.ctx;
      const w = this.ui.canvas.width;
      const h = this.ui.canvas.height;
      const c = this.chartStore.chart;
      const beatSec = 60 / c.bpm;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#181c2b';
      ctx.fillRect(0, 0, w, h);

      // 3개 레인 배경 (상단: 아이템/보너스, 중단: 슬라이드/공중, 하단: 점프/바닥)
      const laneNames = ['아이템 · 보너스', '공중 (슬라이드)', '바닥 (점프)'];
      for (let i = 0; i < 3; i++) {
        const ly = 42 + i * 62;
        ctx.fillStyle = i % 2 === 0 ? '#1f2538' : '#232a40';
        ctx.fillRect(0, ly, w, 60);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.font = 'bold 12px "Noto Sans KR", sans-serif';
        ctx.fillText(laneNames[i], 10, ly + 18);
      }

      // 상단 눈금 바
      ctx.fillStyle = '#121622';
      ctx.fillRect(0, 0, w, 42);

      const visibleSec = w / this.pixelsPerSec;
      const startBeat = Math.max(0, Math.floor((this.viewStartSec - c.offset) / beatSec));
      const endBeat = Math.ceil((this.viewStartSec + visibleSec - c.offset) / beatSec);

      for (let b = startBeat; b <= endBeat; b++) {
        const t = c.offset + b * beatSec;
        const x = (t - this.viewStartSec) * this.pixelsPerSec;
        const isBar = b % 4 === 0;
        ctx.strokeStyle = isBar ? 'rgba(255,220,120,0.45)' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = isBar ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(x, isBar ? 0 : 26);
        ctx.lineTo(x, h);
        ctx.stroke();

        if (isBar) {
          const barNum = Math.floor(b / 4) + 1;
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 12px monospace';
          ctx.fillText(`M${barNum} (${t.toFixed(1)}s)`, x + 4, 16);
        }
      }

      // 이벤트 블록 그리기
      for (const ev of c.events) {
        const x = (ev.time - this.viewStartSec) * this.pixelsPerSec;
        if (x < -30 || x > w + 30) continue;
        const info = this.meta[ev.type] || { short: ev.type, color: '#94a3b8', lane: 0 };
        const y = 66 + info.lane * 62;
        const selected = ev.id === this.selectedEventId;

        ctx.save();
        ctx.fillStyle = info.color;
        ctx.strokeStyle = selected ? '#ffffff' : '#0f172a';
        ctx.lineWidth = selected ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(x - 20, y - 16, 40, 32, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px "Noto Sans KR", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(info.short, x, y);
        ctx.restore();
      }

      // 재생 헤드
      const px = (this.playheadSec - this.viewStartSec) * this.pixelsPerSec;
      if (px >= 0 && px <= w) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
        ctx.stroke();
      }

      // 상단 시간/마디 표시 갱신
      const curBeat = Math.max(0, (this.playheadSec - c.offset) / beatSec);
      const bar = Math.floor(curBeat / 4) + 1;
      const beatInBar = (curBeat % 4) + 1;
      this.ui.timeDisplay.textContent = `${this.playheadSec.toFixed(2)}s · ${bar}마디 ${beatInBar.toFixed(1)}박`;
    }
  }

  global.BibleRunEditor = RhythmChartEditor;
})(window);
