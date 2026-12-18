(function (global) {
  'use strict';

  const OUTLINE = '#472515';

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawStar(ctx, x, y, outerR, innerR, points) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / points - Math.PI / 2;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawSparkle(ctx, x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.quadraticCurveTo(x + size * 0.18, y - size * 0.18, x + size, y);
    ctx.quadraticCurveTo(x + size * 0.18, y + size * 0.18, x, y + size);
    ctx.quadraticCurveTo(x - size * 0.18, y + size * 0.18, x - size, y);
    ctx.quadraticCurveTo(x - size * 0.18, y - size * 0.18, x, y - size);
    ctx.closePath();
  }

  class GameRenderer {
    constructor(canvas, config) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = config.width;
      this.height = config.height;
      this.groundY = config.groundY;

      // 이미지 자산 로딩 (다윗 만나 8포즈 + 에덴 3레이어 + 아이템/장애물 12종)
      this.images = {};
      this.loadAssets({
        david_run1: 'assets/david_run1.png',
        david_run2: 'assets/david_run2.png',
        david_run3: 'assets/david_run3.png',
        david_run4: 'assets/david_run4.png',
        david_jump: 'assets/david_jump.png',
        david_doublejump: 'assets/david_doublejump.png',
        david_fall: 'assets/david_fall.png',
        david_slide: 'assets/david_slide.png',
        david_hurt: 'assets/david_hurt.png',
        david_tired: 'assets/david_tired.png',
        eden_far: 'assets/eden_far.png',
        eden_mid: 'assets/eden_mid.png',
        eden_ground: 'assets/eden_ground.png',
        item_praise_note: 'assets/item_praise_note.png',
        item_fruit_light: 'assets/item_fruit_light.png',
        item_talent: 'assets/item_talent.png',
        item_living_water: 'assets/item_living_water.png',
        power_wings: 'assets/power_wings.png',
        power_shield: 'assets/power_shield.png',
        power_lantern: 'assets/power_lantern.png',
        item_grace_medal: 'assets/item_grace_medal.png',
        obs_thorn: 'assets/obs_thorn.png',
        obs_rock: 'assets/obs_rock.png',
        obs_cloud: 'assets/obs_cloud.png',
        obs_pillar: 'assets/obs_pillar.png'
      });

      this.stars = Array.from({ length: 48 }, (_, i) => ({
        x: (i * 197) % this.width,
        y: 28 + ((i * 83) % Math.max(240, this.groundY - 260)),
        size: 2.2 + (i % 4) * 1.4,
        phase: i * 0.7
      }));

      this.fgMotes = Array.from({ length: 14 }, (_, i) => ({
        x: (i * 233) % this.width,
        y: 140 + ((i * 137) % Math.max(300, this.groundY - 180)),
        r: 2.4 + (i % 3) * 1.5,
        phase: i * 1.1
      }));
    }

    loadAssets(map) {
      this.processedCache = this.processedCache || {};
      Object.entries(map).forEach(([key, src]) => {
        if (!src) return;
        const img = new Image();
        img.src = src;
        this.images[key] = img;
      });
    }

    // 모바일 렉 0%: 배경 원경/중경을 로드 후 1회만 채도 낮추고 부드럽게 블러 캐싱
    getSoftBgCanvas(key, isMid) {
      this.processedCache = this.processedCache || {};
      const cacheKey = `softbg_${key}`;
      if (this.processedCache[cacheKey]) return this.processedCache[cacheKey];
      const img = this.images[key];
      if (!img || !img.complete || img.naturalWidth <= 0) return null;
      if (typeof document === 'undefined') return img;

      const w = Math.min(1280, img.naturalWidth);
      const h = Math.round(w * (img.naturalHeight / img.naturalWidth));
      // 1단계: 0.42x 다운샘플링으로 자연스러운 저비용 블러
      const small = document.createElement('canvas');
      small.width = Math.max(64, Math.round(w * 0.42));
      small.height = Math.max(64, Math.round(h * 0.42));
      const sctx = small.getContext('2d');
      sctx.imageSmoothingEnabled = true;
      sctx.drawImage(img, 0, 0, small.width, small.height);

      // 2단계: 원래 크기로 업샘플링 + 채도/대비를 누르는 대기 베일 오버레이
      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const octx = out.getContext('2d');
      octx.imageSmoothingEnabled = true;
      if (typeof octx.filter === 'string') {
        octx.filter = isMid ? 'saturate(0.62) brightness(0.92)' : 'saturate(0.68) brightness(0.95)';
      }
      octx.drawImage(small, 0, 0, w, h);
      if (typeof octx.filter === 'string') octx.filter = 'none';
      // Safari 등 filter 미지원 환경까지 확실히 채도/대비 눌러주는 소프트 대기막
      octx.fillStyle = isMid ? 'rgba(28, 44, 58, 0.22)' : 'rgba(26, 46, 66, 0.16)';
      octx.fillRect(0, 0, w, h);

      out.naturalWidth = w;
      out.naturalHeight = h;
      this.processedCache[cacheKey] = out;
      return out;
    }

    // 1회성 굵은 진갈색 외곽선 캐시 (캐릭터/아이템이 배경에서 팝! 튀어나오게)
    getOutlinedSprite(key, strokeColor, thickness) {
      this.processedCache = this.processedCache || {};
      const cacheKey = `outline_${key}_${strokeColor}_${thickness}`;
      if (this.processedCache[cacheKey]) return this.processedCache[cacheKey];
      const img = this.images[key];
      if (!img || !img.complete || img.naturalWidth <= 0) return null;
      if (typeof document === 'undefined') return img;

      const pad = Math.ceil(thickness) + 2;
      const w = img.naturalWidth + pad * 2;
      const h = img.naturalHeight + pad * 2;

      // 실루엣 마스크
      const mask = document.createElement('canvas');
      mask.width = img.naturalWidth;
      mask.height = img.naturalHeight;
      const mctx = mask.getContext('2d');
      mctx.drawImage(img, 0, 0);
      mctx.globalCompositeOperation = 'source-in';
      mctx.fillStyle = strokeColor;
      mctx.fillRect(0, 0, mask.width, mask.height);

      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const octx = out.getContext('2d');
      // 8방향 오프셋으로 매끈하고 굵은 외곽선
      const dirs = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
        [-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]
      ];
      dirs.forEach(([dx, dy]) => {
        octx.drawImage(mask, pad + dx * thickness, pad + dy * thickness);
      });
      octx.drawImage(img, pad, pad);

      out.naturalWidth = w;
      out.naturalHeight = h;
      this.processedCache[cacheKey] = out;
      return out;
    }

    // 하늘색 음표를 배경에서 100% 튀는 웜톤(주황/분홍/황금) + 굵은 진갈색 테두리로 1회 캐싱
    getWarmNoteSprite(variantIndex) {
      this.processedCache = this.processedCache || {};
      const palette = ['#ff7a2f', '#ff548e', '#ffbe0b'];
      const v = ((variantIndex % palette.length) + palette.length) % palette.length;
      const cacheKey = `warm_note_${v}`;
      if (this.processedCache[cacheKey]) return this.processedCache[cacheKey];
      const img = this.images.item_praise_note;
      if (!img || !img.complete || img.naturalWidth <= 0) return null;
      if (typeof document === 'undefined') return img;

      const thickness = 5;
      const pad = thickness + 2;
      const w = img.naturalWidth + pad * 2;
      const h = img.naturalHeight + pad * 2;

      // 1) 웜톤 채색 음표
      const tinted = document.createElement('canvas');
      tinted.width = img.naturalWidth;
      tinted.height = img.naturalHeight;
      const tctx = tinted.getContext('2d');
      tctx.drawImage(img, 0, 0);
      tctx.globalCompositeOperation = 'source-atop';
      tctx.fillStyle = palette[v];
      tctx.globalAlpha = 0.72;
      tctx.fillRect(0, 0, tinted.width, tinted.height);
      // 젤리 광택감
      tctx.globalAlpha = 0.28;
      tctx.fillStyle = '#fff9db';
      tctx.fillRect(0, 0, tinted.width, tinted.height * 0.42);
      tctx.globalAlpha = 1;

      // 2) 진갈색 실루엣 외곽선
      const mask = document.createElement('canvas');
      mask.width = img.naturalWidth;
      mask.height = img.naturalHeight;
      const mctx = mask.getContext('2d');
      mctx.drawImage(img, 0, 0);
      mctx.globalCompositeOperation = 'source-in';
      mctx.fillStyle = '#3a1604';
      mctx.fillRect(0, 0, mask.width, mask.height);

      const out = document.createElement('canvas');
      out.width = w;
      out.height = h;
      const octx = out.getContext('2d');
      const dirs = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
        [-0.72, -0.72], [0.72, -0.72], [-0.72, 0.72], [0.72, 0.72]
      ];
      dirs.forEach(([dx, dy]) => {
        octx.drawImage(mask, pad + dx * thickness, pad + dy * thickness);
      });
      octx.drawImage(tinted, pad, pad);

      out.naturalWidth = w;
      out.naturalHeight = h;
      this.processedCache[cacheKey] = out;
      return out;
    }

    // 챕터별 커스텀 3레이어 배경 등록 (이미지 파일이 없으면 자동으로 테마 배경 폴백)
    setChapterBgAssets(chapterId, bgAssets) {
      if (!chapterId || !bgAssets) return;
      ['far', 'mid', 'ground'].forEach((layer) => {
        const src = bgAssets[layer];
        const key = `${chapterId}_${layer}`;
        if (src && !this.images[key]) {
          const img = new Image();
          img.src = src;
          this.images[key] = img;
        }
      });
    }

    isReady(key) {
      const img = this.images[key];
      return Boolean(img && img.complete && img.naturalWidth > 0);
    }

    drawSeamlessLayer(ctx, img, scrollPx, yOffset, targetH) {
      const h = targetH || this.height;
      const ratio = img && img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 16 / 9;
      const tileW = Math.max(this.width, Math.round(h * ratio));
      const shift = Math.round(((scrollPx % tileW) + tileW) % tileW);
      for (let x = -shift; x < this.width; x += tileW) {
        ctx.drawImage(img, x, yOffset, tileW, h);
      }
    }

    render(state) {
      const ctx = this.ctx;
      ctx.save();

      if (state.shakeTime > 0) {
        const mag = Math.min(4.5, (state.shakeMagnitude || 6) * 0.4 * (state.shakeTime / 0.28));
        ctx.translate(Math.round((Math.random() - 0.5) * mag * 2), Math.round((Math.random() - 0.5) * mag * 2));
      }

      if (state.graceTime > 0) {
        this.drawGraceSkyBackground(ctx, state);
      } else {
        this.drawStageBackground(ctx, state);
        this.drawGround(ctx, state);
      }

      this.drawObstacles(ctx, state);
      this.drawFlyingObstacles(ctx, state);
      this.drawJellies(ctx, state);
      this.drawRings(ctx, state);
      this.drawAfterimages(ctx, state);
      this.drawCompanionPet(ctx, state);
      this.drawPlayer(ctx, state);
      this.drawParticles(ctx, state);
      this.drawSpeedLines(ctx, state);
      this.drawForegroundDust(ctx, state);
      this.drawFloatingTexts(ctx, state);
      this.drawLowHpVignette(ctx, state);

      ctx.restore();
    }

    /* ==================== 스테이지별 3단 패럴랙스 배경 ==================== */
    drawStageBackground(ctx, state) {
      const stage = state.stageIndex % 3;
      const scroll = state.worldScroll;
      const chapterId = state.stageMeta && state.stageMeta.chapter ? state.stageMeta.chapter.id : null;

      // 챕터 전용 커스텀 PNG가 준비돼 있으면 최우선 사용 (세로 비율에서도 원본 비율 유지!)
      const customFar = chapterId && this.isReady(`${chapterId}_far`) ? `${chapterId}_far` : null;
      const customMid = chapterId && this.isReady(`${chapterId}_mid`) ? `${chapterId}_mid` : null;
      const farH = Math.max(this.groundY + 80, 720);
      const midH = 720;
      const midY = this.groundY - 560;
      if (customFar) {
        const farImg = this.getSoftBgCanvas(customFar, false) || this.images[customFar];
        this.drawSeamlessLayer(ctx, farImg, scroll * 0.1, 0, farH);
        if (customMid) {
          const midImg = this.getSoftBgCanvas(customMid, true) || this.images[customMid];
          this.drawSeamlessLayer(ctx, midImg, scroll * 0.42, midY, midH);
        }
        return;
      }

      if (stage === 0) {
        // 1장: 나노바나나3 푸른 초장(에덴) — 원경·중경은 부드럽게 누르고, 땅만 선명하게!
        if (this.isReady('eden_far')) {
          const farImg = this.getSoftBgCanvas('eden_far', false) || this.images.eden_far;
          this.drawSeamlessLayer(ctx, farImg, scroll * 0.1, 0, farH);
        } else {
          const sky = ctx.createLinearGradient(0, 0, 0, this.height);
          sky.addColorStop(0, '#4c8fb8');
          sky.addColorStop(1, '#dce8e0');
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, this.width, this.height);
        }

        if (this.isReady('eden_mid')) {
          const midImg = this.getSoftBgCanvas('eden_mid', true) || this.images.eden_mid;
          this.drawSeamlessLayer(ctx, midImg, scroll * 0.42, midY, midH);
        }
      } else if (stage === 1) {
        // 2장: 엘라 골짜기 (노을 협곡 · 진영 깃발 · 시냇가 테마)
        this.drawElahValleyBackground(ctx, state);
      } else {
        // 3장: 예루살렘 성 / 광야의 별밤
        this.drawWildernessNightBackground(ctx, state);
      }
    }

    drawElahValleyBackground(ctx, state) {
      const w = this.width;
      const gY = this.groundY;
      const scroll = state.worldScroll;
      const t = state.time;

      // 1) 노을빛 엘라 골짜기 하늘
      const sky = ctx.createLinearGradient(0, 0, 0, gY);
      sky.addColorStop(0, '#4a2545');
      sky.addColorStop(0.42, '#c85a2b');
      sky.addColorStop(0.78, '#f59f3d');
      sky.addColorStop(1, '#ffe49e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, gY);

      // 따뜻한 태양 + 후광
      const sunX = w * 0.72;
      const sunY = gY * 0.34;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 16, sunX, sunY, 165);
      sunGlow.addColorStop(0, 'rgba(255, 248, 210, 0.95)');
      sunGlow.addColorStop(0.45, 'rgba(255, 198, 92, 0.42)');
      sunGlow.addColorStop(1, 'rgba(255, 150, 60, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 165, 0, Math.PI * 2);
      ctx.fill();

      // 2) 원경 협곡 산맥 (느린 패럴랙스)
      ctx.fillStyle = '#8f3f27';
      ctx.beginPath();
      ctx.moveTo(0, gY);
      const farShift = (scroll * 0.1) % 320;
      for (let x = -320; x <= w + 320; x += 160) {
        const px = x - farShift;
        ctx.lineTo(px, gY - 195);
        ctx.lineTo(px + 55, gY - 235);
        ctx.lineTo(px + 115, gY - 220);
        ctx.lineTo(px + 160, gY - 170);
      }
      ctx.lineTo(w, gY);
      ctx.closePath();
      ctx.fill();

      // 3) 중경 엘라 언덕 + 진영 천막 & 깃발
      ctx.fillStyle = '#b4532a';
      ctx.beginPath();
      ctx.moveTo(0, gY);
      const midShift = (scroll * 0.28) % 260;
      for (let x = -260; x <= w + 260; x += 260) {
        const px = x - midShift;
        ctx.quadraticCurveTo(px + 130, gY - 145, px + 260, gY - 82);
      }
      ctx.lineTo(w, gY);
      ctx.closePath();
      ctx.fill();

      // 진영 천막 & 나부끼는 깃발
      const campShift = (scroll * 0.34) % 420;
      for (let x = -420; x <= w + 420; x += 420) {
        const cx = x - campShift + 180;
        const baseY = gY - 72;
        // 천막
        ctx.fillStyle = '#f6e2b3';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx - 34, baseY);
        ctx.lineTo(cx, baseY - 46);
        ctx.lineTo(cx + 34, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 깃대 + 깃발
        ctx.beginPath();
        ctx.moveTo(cx + 46, baseY);
        ctx.lineTo(cx + 46, baseY - 68);
        ctx.stroke();
        const wave = Math.sin(t * 6 + cx * 0.02) * 5;
        ctx.fillStyle = '#e03131';
        ctx.beginPath();
        ctx.moveTo(cx + 46, baseY - 66);
        ctx.quadraticCurveTo(cx + 66, baseY - 62 + wave, cx + 82, baseY - 56);
        ctx.lineTo(cx + 46, baseY - 46);
        ctx.closePath();
        ctx.fill();
      }

      // 4) 시냇가 반짝임 (길 바로 뒤)
      const brookGrad = ctx.createLinearGradient(0, gY - 38, 0, gY);
      brookGrad.addColorStop(0, '#38bdf8');
      brookGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = brookGrad;
      ctx.fillRect(0, gY - 32, w, 32);
      ctx.fillStyle = 'rgba(255, 250, 220, 0.45)';
      const waterShift = (scroll * 0.55) % 120;
      for (let x = -120; x < w + 120; x += 120) {
        ctx.fillRect(x - waterShift, gY - 22, 46, 4);
        ctx.fillRect(x - waterShift + 52, gY - 12, 32, 3);
      }
    }

    drawRedSeaBackground(ctx, state) {
      const w = this.width;
      const scroll = state.worldScroll;
      const t = state.time;

      // 청량한 홍해 하늘 + 빛나는 구름기둥
      const sky = ctx.createLinearGradient(0, 0, 0, this.groundY);
      sky.addColorStop(0, '#0ea5e9');
      sky.addColorStop(0.55, '#67e8f9');
      sky.addColorStop(1, '#fef3c7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, this.height);

      // 원경 구름기둥
      const pillarX = ((920 - scroll * 0.08) % (w + 300) + (w + 300)) % (w + 300) - 150;
      const pillarGrad = ctx.createLinearGradient(pillarX - 75, 0, pillarX + 75, 0);
      pillarGrad.addColorStop(0, 'rgba(255,255,255,0)');
      pillarGrad.addColorStop(0.5, 'rgba(255,253,240,0.88)');
      pillarGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = pillarGrad;
      ctx.fillRect(pillarX - 75, 0, 150, this.groundY);

      // 양옆으로 웅장하게 갈라진 에메랄드 물벽 (2중 패럴랙스)
      this.drawWaterWall(ctx, scroll * 0.22, this.groundY - 190, '#14b8a6', '#99f6e4', '#0f766e', t, 1.0);
      this.drawWaterWall(ctx, scroll * 0.44, this.groundY - 125, '#06b6d4', '#ecfeff', '#0e7490', t * 1.4, 0.85);
    }

    drawWaterWall(ctx, offset, topY, bodyCol, foamCol, strokeCol, t, amp) {
      const span = 220;
      const start = Math.floor(offset / span) - 1;
      const count = Math.ceil(this.width / span) + 3;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-40, this.groundY + 40);
      for (let i = 0; i <= count; i++) {
        const idx = start + i;
        const x = idx * span - offset;
        const crestY = topY + Math.sin(idx * 1.6 + t * 2.2) * 26 * amp;
        const nextX = (idx + 1) * span - offset;
        if (i === 0) ctx.lineTo(x, crestY);
        ctx.bezierCurveTo(x + span * 0.35, crestY - 42 * amp, x + span * 0.65, crestY + 18, nextX, crestY);
      }
      ctx.lineTo(this.width + 60, this.groundY + 40);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, topY - 40, 0, this.groundY);
      grad.addColorStop(0, bodyCol);
      grad.addColorStop(1, strokeCol);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = foamCol;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    drawWildernessNightBackground(ctx, state) {
      const w = this.width;
      const scroll = state.worldScroll;
      const t = state.time;

      // 깊은 별밤 하늘
      const sky = ctx.createLinearGradient(0, 0, 0, this.groundY);
      sky.addColorStop(0, '#1e1b4b');
      sky.addColorStop(0.55, '#3b2f7a');
      sky.addColorStop(1, '#7c4d8a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, this.height);

      // 아브라함의 별들
      this.stars.forEach((st) => {
        const sx = ((st.x - scroll * 0.05) % w + w) % w;
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3 + st.phase));
        ctx.fillStyle = `rgba(255, 246, 184, ${alpha.toFixed(3)})`;
        drawSparkle(ctx, sx, st.y, st.size);
        ctx.fill();
      });

      // 원경 불기둥
      const fireX = ((880 - scroll * 0.09) % (w + 320) + (w + 320)) % (w + 320) - 160;
      const fireGlow = ctx.createRadialGradient(fireX, this.groundY - 190, 12, fireX, this.groundY - 190, 210);
      fireGlow.addColorStop(0, 'rgba(255, 224, 130, 0.92)');
      fireGlow.addColorStop(0.4, 'rgba(255, 140, 66, 0.42)');
      fireGlow.addColorStop(1, 'rgba(255, 120, 50, 0)');
      ctx.fillStyle = fireGlow;
      ctx.fillRect(fireX - 210, 0, 420, this.groundY);

      // 사막 모래 언덕 (2겹)
      this.drawSandDunes(ctx, scroll * 0.18, this.groundY - 70, 95, 360, '#8d5b6c', '#c88c7d');
      this.drawSandDunes(ctx, scroll * 0.36, this.groundY - 24, 65, 290, '#b57b5c', '#f0c086');
    }

    drawSandDunes(ctx, offset, baseY, amp, span, bodyCol, rimCol) {
      const start = Math.floor(offset / span) - 1;
      const count = Math.ceil(this.width / span) + 3;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-40, this.groundY + 40);
      for (let i = 0; i <= count; i++) {
        const idx = start + i;
        const x = idx * span - offset;
        const peak = baseY - amp * (0.6 + 0.4 * Math.sin(idx * 1.4));
        const nextX = (idx + 1) * span - offset;
        if (i === 0) ctx.lineTo(x, baseY);
        ctx.quadraticCurveTo((x + nextX) * 0.5, peak, nextX, baseY);
      }
      ctx.lineTo(this.width + 60, this.groundY + 40);
      ctx.closePath();
      ctx.fillStyle = bodyCol;
      ctx.fill();
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
    }

    /* ==================== 은혜 타임 무지개 하늘 배경 ==================== */
    drawGraceSkyBackground(ctx, state) {
      const w = this.width;
      const h = this.height;
      const t = state.time;

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.45, '#fde68a');
      sky.addColorStop(0.85, '#fbcfe8');
      sky.addColorStop(1, '#fffbeb');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 대형 무지개 아치
      const rainbowColors = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#b197fc'];
      rainbowColors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 28;
        ctx.beginPath();
        ctx.arc(w * 0.5, h + 120, 620 - i * 28, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // 빠르게 흐르는 하얀 뭉게구름
      const shift = (state.worldScroll * 0.65) % (w + 300);
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 270 - shift) % (w + 300) + (w + 300)) % (w + 300) - 140;
        const cy = 110 + (i % 3) * 210 + Math.sin(t * 2 + i) * 14;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.arc(cx + 42, cy - 14, 52, 0, Math.PI * 2);
        ctx.arc(cx + 88, cy, 40, 0, Math.PI * 2);
        ctx.fill();
      }

      // 은혜 타임 상단 문구 안내
      ctx.save();
      ctx.font = '900 28px "CookieRun", "Jua", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = OUTLINE;
      const pulse = 1 + Math.sin(t * 7) * 0.04;
      ctx.translate(w * 0.5, 165);
      ctx.scale(pulse, pulse);
      ctx.strokeText('✨ 은혜 타임! 점프 버튼을 꾹 눌러 하늘을 날아요! ✨', 0, 0);
      ctx.fillStyle = '#fff9c4';
      ctx.fillText('✨ 은혜 타임! 점프 버튼을 꾹 눌러 하늘을 날아요! ✨', 0, 0);
      ctx.restore();
    }

    /* ==================== 달리는 길 (에덴 PNG + 구덩이 클리핑!) ==================== */
    drawGround(ctx, state) {
      const groundY = this.groundY;
      const groundH = this.height - groundY;
      const stage = state.stageIndex % 3;

      const pits = state.pits
        .filter((p) => p.x + p.width > -30 && p.x < this.width + 30)
        .sort((a, b) => a.x - b.x);

      const segments = [];
      let cursor = -30;
      for (const pit of pits) {
        if (pit.x > cursor) {
          segments.push({ start: cursor, end: pit.x, hasRightEdge: true });
        }
        cursor = Math.max(cursor, pit.x + pit.width);
      }
      if (cursor < this.width + 30) {
        segments.push({ start: cursor, end: this.width + 30, hasRightEdge: false });
      }

      // 구덩이 어두운 깊이감
      pits.forEach((pit) => {
        const chasm = ctx.createLinearGradient(0, groundY, 0, this.height);
        chasm.addColorStop(0, 'rgba(30, 20, 15, 0.14)');
        chasm.addColorStop(1, 'rgba(20, 14, 10, 0.72)');
        ctx.fillStyle = chasm;
        ctx.fillRect(pit.x, groundY - 8, pit.width, groundH + 16);
      });

      const chapterId = state.stageMeta && state.stageMeta.chapter ? state.stageMeta.chapter.id : null;
      const customGroundKey = chapterId && this.isReady(`${chapterId}_ground`) ? `${chapterId}_ground` : null;
      const useEdenPng = !customGroundKey && stage === 0 && this.isReady('eden_ground');
      // eden_ground.png에서 돌길 윗면이 y=516 부근 -> groundY(585)에 딱 맞추기 위해 yOffset = +69
      // (동시에 우하단 로고 영역 y=655~705가 724+로 자연스럽게 캔버스 아래로 빠짐!)
      const edenGroundYOffset = groundY - 516;

      segments.forEach((seg) => {
        const segW = seg.end - seg.start;
        if (segW <= 0) return;

        ctx.save();
        // 세그먼트 좌우만 클리핑 (위쪽 풀잎 장식은 그대로 살림!)
        ctx.beginPath();
        ctx.rect(seg.start, groundY - 52, segW, groundH + 64);
        ctx.clip();

        if (customGroundKey || useEdenPng) {
          // 세로 화면 하단(컨트롤 영역)까지 따뜻한 대지 그라데이션으로 자연스럽게 연장
          const soilGrad = ctx.createLinearGradient(0, groundY + 60, 0, this.height);
          soilGrad.addColorStop(0, '#7c4a26');
          soilGrad.addColorStop(0.55, '#593218');
          soilGrad.addColorStop(1, '#3b200e');
          ctx.fillStyle = soilGrad;
          ctx.fillRect(seg.start, groundY + 20, segW, this.height - groundY);
          const gImg = customGroundKey ? this.images[customGroundKey] : this.images.eden_ground;
          this.drawSeamlessLayer(ctx, gImg, state.worldScroll, edenGroundYOffset, 720);
        } else {
          this.drawFallbackGround(ctx, seg, stage, state.worldScroll);
        }
        ctx.restore();

        // 절벽 경고 표지
        if (seg.hasRightEdge && seg.end > 0 && seg.end < this.width) {
          this.drawPitMarker(ctx, seg.end - 12, groundY - 8);
        }
      });
    }

    drawFallbackGround(ctx, seg, stage, scroll) {
      const groundY = this.groundY - 14;
      const h = this.height - groundY + 14;
      const topColor = stage === 1 ? '#fde68a' : '#e6b87d';
      const bodyTop = stage === 1 ? '#d9a45b' : '#b87644';
      const bodyBot = stage === 1 ? '#8f5b28' : '#6e3f21';

      const grad = ctx.createLinearGradient(0, groundY, 0, this.height);
      grad.addColorStop(0, bodyTop);
      grad.addColorStop(1, bodyBot);
      ctx.fillStyle = grad;
      ctx.fillRect(seg.start, groundY, seg.end - seg.start, h);

      ctx.fillStyle = topColor;
      ctx.fillRect(seg.start, groundY, seg.end - seg.start, 24);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(seg.start, groundY + 2, seg.end - seg.start, 6);

      // 조약돌 / 모래결
      const step = 64;
      const off = scroll % step;
      ctx.fillStyle = 'rgba(71, 37, 21, 0.22)';
      for (let x = -off; x < this.width + step; x += step) {
        ctx.beginPath();
        ctx.ellipse(x + 20, groundY + 48, 12, 6, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(seg.start, groundY);
      ctx.lineTo(seg.end, groundY);
      ctx.stroke();
    }

    drawPitMarker(ctx, x, y) {
      ctx.save();
      roundRectPath(ctx, x - 5, y - 30, 10, 30, 4);
      ctx.fillStyle = '#ffe066';
      ctx.fill();
      ctx.fillStyle = '#eb5846';
      ctx.fillRect(x - 4, y - 24, 8, 7);
      ctx.fillRect(x - 4, y - 12, 8, 7);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.8;
      roundRectPath(ctx, x - 5, y - 30, 10, 30, 4);
      ctx.stroke();
      ctx.restore();
    }

    /* ==================== 장애물 (일반 + 쾅! 날아가는 장애물) ==================== */
    drawObstacles(ctx, state) {
      state.obstacles.forEach((obs) => {
        if (obs.x + obs.width < -90 || obs.x > this.width + 90) return;
        this.drawSingleObstacle(ctx, obs, state.time);
      });
    }

    drawFlyingObstacles(ctx, state) {
      state.flyingObstacles.forEach((fo) => {
        ctx.save();
        const cx = fo.x + fo.width * 0.5;
        const cy = fo.y + fo.height * 0.5;
        ctx.globalAlpha = Math.max(0, Math.min(1, fo.life * 2));
        ctx.translate(cx, cy);
        ctx.rotate(fo.angle);
        ctx.translate(-cx, -cy);
        this.drawSingleObstacle(ctx, fo, state.time);
        ctx.restore();
      });
    }

    drawSingleObstacle(ctx, obs, time) {
      ctx.save();
      if (obs.kind === 'bramble' || obs.kind === 'thorn') {
        this.drawBramble(ctx, obs);
      } else if (obs.kind === 'rock') {
        this.drawSandstoneRock(ctx, obs);
      } else if (obs.kind === 'cloud') {
        this.drawStormCloud(ctx, obs, time);
      }
      ctx.restore();
    }

    drawBramble(ctx, obs) {
      const { x, y, width, height } = obs;

      // 붉은 위험 바닥 그림자 (젤리와 0.1초 만에 구분!)
      ctx.fillStyle = 'rgba(215, 28, 38, 0.34)';
      ctx.beginPath();
      ctx.ellipse(x + width * 0.5, y + height + 2, width * 0.72, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.isReady('obs_thorn')) {
        const img = this.getOutlinedSprite('obs_thorn', '#240808', 5) || this.images.obs_thorn;
        const drawW = Math.max(width * 1.52, 126);
        const drawH = drawW * (img.naturalHeight / img.naturalWidth);
        ctx.drawImage(img, x + (width - drawW) * 0.5, y + height - drawH + 8, drawW, drawH);
        return;
      }

      // 뾰족 가시덤불 (쿠키런풍 굵은 외곽선 + 림라이트)
      const spikes = Math.max(3, Math.round(width / 24));
      const sw = width / spikes;
      for (let i = 0; i < spikes; i++) {
        const sx = x + i * sw;
        const peak = y + (i % 2 === 0 ? 0 : 12);
        ctx.beginPath();
        ctx.moveTo(sx, y + height - 8);
        ctx.quadraticCurveTo(sx + sw * 0.3, peak + height * 0.25, sx + sw * 0.5, peak);
        ctx.quadraticCurveTo(sx + sw * 0.7, peak + height * 0.25, sx + sw, y + height - 8);
        ctx.closePath();

        const g = ctx.createLinearGradient(0, peak, 0, y + height);
        g.addColorStop(0, '#9d4edd');
        g.addColorStop(0.45, '#5a2d52');
        g.addColorStop(1, '#3b1c2e');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.8;
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 220, 245, 0.5)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx + sw * 0.48, peak + 8);
        ctx.lineTo(sx + sw * 0.34, y + height - 18);
        ctx.stroke();
      }

      // 덩굴 받침
      roundRectPath(ctx, x - 4, y + height - 18, width + 8, 18, 9);
      ctx.fillStyle = '#5c3324';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.8;
      ctx.stroke();
    }

    drawSandstoneRock(ctx, obs) {
      const { x, y, width, height } = obs;

      // 붉은 위험 바닥 그림자
      ctx.fillStyle = 'rgba(215, 28, 38, 0.34)';
      ctx.beginPath();
      ctx.ellipse(x + width * 0.5, y + height + 2, width * 0.72, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      const key = (obs.variant === 'pillar' || (Math.floor(Math.abs(obs.height)) % 2 === 1)) && this.isReady('obs_pillar')
        ? 'obs_pillar'
        : 'obs_rock';
      if (this.isReady(key)) {
        const img = this.getOutlinedSprite(key, '#240808', 5) || this.images[key];
        const drawH = height * 1.18;
        const drawW = drawH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, x + (width - drawW) * 0.5, y + height - drawH + 8, drawW, drawH);
        return;
      }

      // 고대 돌기둥/광야 바위 (2단 적층)
      const grad = ctx.createLinearGradient(x, y, x + width, y + height);
      grad.addColorStop(0, '#f3c583');
      grad.addColorStop(0.55, '#d18d4e');
      grad.addColorStop(1, '#8c5328');

      ctx.beginPath();
      ctx.moveTo(x + 6, y + height);
      ctx.lineTo(x + 2, y + height * 0.35);
      ctx.lineTo(x + width * 0.22, y + 6);
      ctx.lineTo(x + width * 0.78, y + 2);
      ctx.lineTo(x + width - 2, y + height * 0.3);
      ctx.lineTo(x + width - 6, y + height);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4.2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // 햇살 림라이트 & 금 간 무늬
      ctx.strokeStyle = 'rgba(255, 248, 220, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + width * 0.22, y + 11);
      ctx.lineTo(x + width * 0.74, y + 8);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(71, 37, 21, 0.45)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + width * 0.35, y + height * 0.4);
      ctx.lineTo(x + width * 0.55, y + height * 0.56);
      ctx.lineTo(x + width * 0.44, y + height * 0.74);
      ctx.stroke();
    }

    drawStormCloud(ctx, obs, time) {
      const { x, y, width, height } = obs;

      // 하단 슬라이드 통과 영역 안내
      const guide = ctx.createLinearGradient(0, y + height, 0, this.groundY);
      guide.addColorStop(0, 'rgba(92, 62, 148, 0.16)');
      guide.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = guide;
      ctx.fillRect(x + 12, y + height, width - 24, this.groundY - (y + height));

      // 공중 먹구름 본체 (슬라이드 통과!)
      const bob = Math.sin(time * 5 + x * 0.01) * 3;
      const cy = y + bob;

      if (this.isReady('obs_cloud')) {
        const img = this.getOutlinedSprite('obs_cloud', '#240808', 5) || this.images.obs_cloud;
        const drawW = Math.max(width * 1.24, 186);
        const drawH = drawW * (img.naturalHeight / img.naturalWidth);
        // 먹구름 하단이 슬라이드 통과 경계(y + height)에 딱 맞도록 배치
        ctx.drawImage(img, x + (width - drawW) * 0.5, cy + height - drawH + 14, drawW, drawH);

        // 아래 슬라이드 유도 화살표
        const mx = x + width * 0.5;
        const arrowY = cy + height + 18 + Math.sin(time * 8) * 3.5;
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(mx - 12, arrowY - 5);
        ctx.lineTo(mx + 12, arrowY - 5);
        ctx.lineTo(mx, arrowY + 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return;
      }

      const grad = ctx.createLinearGradient(x, cy, x, cy + height);
      grad.addColorStop(0, '#7c6aa8');
      grad.addColorStop(0.55, '#4c3b73');
      grad.addColorStop(1, '#2f224d');

      ctx.fillStyle = grad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4.2;

      // 뭉게 먹구름 실루엣
      roundRectPath(ctx, x, cy + 26, width, height - 26, 26);
      ctx.fill();
      ctx.stroke();

      const puffs = Math.max(3, Math.round(width / 62));
      const step = (width - 44) / Math.max(1, puffs - 1);
      for (let i = 0; i < puffs; i++) {
        const px = x + 22 + i * step;
        const r = i % 2 === 0 ? 34 : 28;
        ctx.beginPath();
        ctx.arc(px, cy + 32, r, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      }
      // 내부 이음 덮기
      roundRectPath(ctx, x + 5, cy + 29, width - 10, height - 32, 22);
      ctx.fillStyle = grad;
      ctx.fill();

      // 찡그린 눈 & 번개 엠블럼
      const mx = x + width * 0.5;
      const my = cy + height * 0.56;
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(mx + 4, my - 20);
      ctx.lineTo(mx - 10, my + 2);
      ctx.lineTo(mx + 1, my + 2);
      ctx.lineTo(mx - 6, my + 22);
      ctx.lineTo(mx + 13, my - 4);
      ctx.lineTo(mx + 2, my - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 아래 슬라이드 화살표
      const arrowY = cy + height + 16 + Math.sin(time * 8) * 3.5;
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(mx - 13, arrowY - 6);
      ctx.lineTo(mx + 13, arrowY - 6);
      ctx.lineTo(mx, arrowY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    /* ==================== 수집품 & 특수 아이템 (쿠키런급 존재감) ==================== */
    drawJellies(ctx, state) {
      const t = state.time;

      state.jellies.forEach((j) => {
        if (j.collected) return;
        if (j.x < -120 || j.x > this.width + 120) return;

        const bob = Math.sin(t * 5.4 + j.phase) * 4.5;
        ctx.save();
        ctx.translate(j.x, j.y + bob);

        if (j.kind === 'manna') {
          this.drawManna(ctx, t, j.colorIdx || 0);
        } else if (j.kind === 'starFruit') {
          this.drawStarFruit(ctx, '#ffe066', '#f59f00', 1.12, t + j.phase, false);
        } else if (j.kind === 'rainbowFruit') {
          this.drawStarFruit(ctx, '#ff85b3', '#e83e8c', 1.28, t + j.phase, true);
        } else if (j.kind === 'giantStar') {
          this.drawGiantStarFruit(ctx, t + j.phase);
        } else if (j.kind === 'giantTalent') {
          this.drawGiantTalentCoin(ctx, t + j.phase);
        } else if (j.kind === 'talent' || j.kind === 'coin') {
          this.drawTalentCoin(ctx, t + j.phase);
        } else if (j.kind === 'water') {
          this.drawLivingWater(ctx, t);
        } else if (j.kind === 'letter') {
          this.drawGraceLetter(ctx, j.char, t);
        } else if (j.kind === 'wings' || j.kind === 'shield' || j.kind === 'magnet') {
          this.drawPowerupIcon(ctx, j.kind, t);
        }

        ctx.restore();
      });
    }

    drawManna(ctx, t, colorIdx) {
      if (this.isReady('item_praise_note')) {
        const img = this.getWarmNoteSprite(colorIdx || 0) || this.images.item_praise_note;
        const time = Number(t) || 0;
        const beatPhase = ((time - 0.07) * (110 / 60)) % 1;
        const beatPulse = 1 + Math.pow(Math.max(0, 1 - Math.abs(beatPhase)), 4) * 0.1;
        const drawH = 66 * beatPulse;
        const drawW = drawH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        return;
      }

      // 하늘의 만나 (폭신하고 빛나는 크림 꿀과자)
      const glow = ctx.createRadialGradient(0, 0, 5, 0, 0, 30);
      glow.addColorStop(0, 'rgba(255, 250, 210, 0.85)');
      glow.addColorStop(1, 'rgba(255, 250, 210, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, 22);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.55, '#fff3c4');
      g.addColorStop(1, '#f5c469');

      ctx.fillStyle = g;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 17, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.ellipse(-6, -5.5, 6.5, 3.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    drawStarFruit(ctx, lightCol, darkCol, scale, t, isRainbow) {
      ctx.scale(scale, scale);

      if (this.isReady('item_fruit_light')) {
        const img = this.getOutlinedSprite('item_fruit_light', '#3a1604', 4) || this.images.item_fruit_light;
        const drawH = isRainbow ? 78 : 68;
        const drawW = drawH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        return;
      }

      const aura = ctx.createRadialGradient(0, 0, 5, 0, 0, 32);
      aura.addColorStop(0, isRainbow ? 'rgba(255, 135, 190, 0.8)' : 'rgba(255, 224, 102, 0.78)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(-5, -6, 2, 0, 0, 22);
      grad.addColorStop(0, '#fffdf0');
      grad.addColorStop(0.35, lightCol);
      grad.addColorStop(1, darkCol);
      ctx.fillStyle = grad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.6;
      ctx.lineJoin = 'round';
      drawStar(ctx, 0, 0, 21, 10.5, 5);
      ctx.fill();
      ctx.stroke();

      // 귀여운 눈 미소
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(-4.5, 0, 2, 0, Math.PI * 2);
      ctx.arc(4.5, 0, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff';
      drawSparkle(ctx, 16, -13, 6.5 * (0.7 + 0.3 * Math.sin(t * 7)));
      ctx.fill();
    }

    drawGiantStarFruit(ctx, t) {
      const pulse = 1 + Math.sin(t * 6.5) * 0.06;
      ctx.scale(pulse, pulse);

      // 쿠키런 왕곰젤리급 찬란한 황금 후광
      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 68);
      aura.addColorStop(0, 'rgba(255, 232, 110, 0.92)');
      aura.addColorStop(0.55, 'rgba(255, 190, 50, 0.35)');
      aura.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.fill();

      if (this.isReady('item_fruit_light')) {
        const img = this.images.item_fruit_light;
        const drawH = 112;
        const drawW = drawH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      } else {
        const grad = ctx.createRadialGradient(-12, -14, 4, 0, 0, 50);
        grad.addColorStop(0, '#fffef2');
        grad.addColorStop(0.4, '#ffe066');
        grad.addColorStop(1, '#f08c00');
        ctx.fillStyle = grad;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4.6;
        ctx.lineJoin = 'round';
        drawStar(ctx, 0, 0, 48, 25, 5);
        ctx.fill();
        ctx.stroke();
      }

      // 반짝이 2개
      ctx.fillStyle = '#ffffff';
      drawSparkle(ctx, 36, -30, 10 * (0.75 + 0.25 * Math.sin(t * 8)));
      ctx.fill();
      drawSparkle(ctx, -34, 24, 7 * (0.75 + 0.25 * Math.cos(t * 7)));
      ctx.fill();
    }

    drawGiantTalentCoin(ctx, phase) {
      const pulse = 1 + Math.sin(phase * 5.5) * 0.05;
      ctx.scale(pulse, pulse);

      // 쿠키런 왕금화급 찬란한 금빛 후광
      const aura = ctx.createRadialGradient(0, 0, 12, 0, 0, 64);
      aura.addColorStop(0, 'rgba(255, 220, 90, 0.88)');
      aura.addColorStop(0.55, 'rgba(245, 159, 0, 0.3)');
      aura.addColorStop(1, 'rgba(255, 212, 59, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 64, 0, Math.PI * 2);
      ctx.fill();

      if (this.isReady('item_talent')) {
        const img = this.images.item_talent;
        const size = 106;
        ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
      } else {
        ctx.fillStyle = '#c97a08';
        ctx.beginPath();
        ctx.arc(4, 0, 44, 0, Math.PI * 2);
        ctx.fill();

        const g = ctx.createRadialGradient(-12, -12, 4, 0, 0, 44);
        g.addColorStop(0, '#fff9c4');
        g.addColorStop(0.5, '#ffd43b');
        g.addColorStop(1, '#e67700');
        ctx.fillStyle = g;
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fffbe0';
        ctx.fillRect(-5, -20, 10, 40);
        ctx.fillRect(-18, -5, 36, 10);
      }

      ctx.fillStyle = '#ffffff';
      drawSparkle(ctx, -30, -30, 9 * (0.75 + 0.25 * Math.sin(phase * 7.5)));
      ctx.fill();
    }

    drawTalentCoin(ctx, phase) {
      const spin = 0.72 + 0.28 * Math.abs(Math.cos(phase * 3.8));
      ctx.scale(spin, 1);

      if (this.isReady('item_talent')) {
        const img = this.getOutlinedSprite('item_talent', '#3a1604', 4) || this.images.item_talent;
        const size = 62;
        ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
        return;
      }

      ctx.fillStyle = '#c97a08';
      ctx.beginPath();
      ctx.arc(2.8, 0, 16.5, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(-5, -5, 2, 0, 0, 17);
      g.addColorStop(0, '#fff7bd');
      g.addColorStop(0.55, '#ffd43b');
      g.addColorStop(1, '#e69100');
      ctx.fillStyle = g;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(0, 0, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 십자가/별 양각
      ctx.fillStyle = '#fffbe0';
      ctx.fillRect(-2.5, -8.5, 5, 17);
      ctx.fillRect(-7.5, -2.5, 15, 5);
    }

    drawLivingWater(ctx, t) {
      const pulse = 1 + Math.sin(t * 7) * 0.08;
      ctx.scale(pulse, pulse);

      if (this.isReady('item_living_water')) {
        const img = this.images.item_living_water;
        const drawH = 66;
        const drawW = drawH * (img.naturalWidth / img.naturalHeight);
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        return;
      }

      const aura = ctx.createRadialGradient(0, 3, 6, 0, 3, 38);
      aura.addColorStop(0, 'rgba(94, 218, 255, 0.85)');
      aura.addColorStop(1, 'rgba(94, 218, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 3, 38, 0, Math.PI * 2);
      ctx.fill();

      // 금색 뚜껑 (팬킷 Energy Potion 감성!)
      roundRectPath(ctx, -8, -26, 16, 10, 4);
      ctx.fillStyle = '#ffd43b';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.4;
      ctx.stroke();

      // 둥근 유리병
      const bottle = ctx.createRadialGradient(-6, -3, 2, 0, 5, 22);
      bottle.addColorStop(0, '#e0faff');
      bottle.addColorStop(0.45, '#4cc9f0');
      bottle.addColorStop(1, '#0077b6');
      ctx.fillStyle = bottle;
      ctx.beginPath();
      ctx.arc(0, 5, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 하트 물방울
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-12, 5, -11, -5, 0, 1);
      ctx.bezierCurveTo(11, -5, 12, 5, 0, 14);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.ellipse(-9, -4, 5, 2.8, -0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    drawGraceLetter(ctx, char, t) {
      const pulse = 1 + Math.sin(t * 8) * 0.09;
      ctx.scale(pulse, pulse);

      if (this.isReady('item_grace_medal')) {
        const img = this.images.item_grace_medal;
        const size = 66;
        ctx.drawImage(img, -size * 0.5, -size * 0.5, size, size);
        ctx.font = '900 25px "CookieRun", "Jua", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 4;
        ctx.strokeStyle = OUTLINE;
        ctx.strokeText(char, 0, 2);
        ctx.fillStyle = '#fff';
        ctx.fillText(char, 0, 2);
        return;
      }

      const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 38);
      aura.addColorStop(0, 'rgba(255, 224, 102, 0.92)');
      aura.addColorStop(0.55, 'rgba(255, 130, 180, 0.4)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createLinearGradient(0, -24, 0, 24);
      g.addColorStop(0, '#fff3a1');
      g.addColorStop(0.5, '#ffbe2e');
      g.addColorStop(1, '#f76707');
      ctx.fillStyle = g;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 26px "CookieRun", "Jua", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText(char, 0, 2);
      ctx.fillStyle = '#fff';
      ctx.fillText(char, 0, 2);
    }

    drawPowerupIcon(ctx, kind, t) {
      const pulse = 1 + Math.sin(t * 7.5) * 0.09;
      ctx.scale(pulse, pulse);

      const spriteKey = { wings: 'power_wings', shield: 'power_shield', magnet: 'power_lantern' }[kind];
      if (spriteKey && this.isReady(spriteKey)) {
        const auraCol = {
          wings: 'rgba(135, 215, 255, 0.72)',
          shield: 'rgba(255, 210, 90, 0.72)',
          magnet: 'rgba(255, 200, 100, 0.78)'
        }[kind];
        const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 46);
        aura.addColorStop(0, auraCol);
        aura.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, 46, 0, Math.PI * 2);
        ctx.fill();

        const img = this.images[spriteKey];
        const maxSide = kind === 'wings' ? 84 : 74;
        const ratio = img.naturalWidth / img.naturalHeight;
        const drawW = ratio >= 1 ? maxSide : maxSide * ratio;
        const drawH = ratio >= 1 ? maxSide / ratio : maxSide;
        ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        return;
      }

      const theme = {
        wings: { aura: 'rgba(255, 215, 70, 0.85)', top: '#fff3b0', bot: '#f59f00', emoji: '🦅' },
        shield: { aura: 'rgba(80, 230, 165, 0.85)', top: '#b2f2bb', bot: '#20c997', emoji: '🛡️' },
        magnet: { aura: 'rgba(110, 195, 255, 0.85)', top: '#d0ebff', bot: '#339af0', emoji: '✨' }
      }[kind];

      const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 42);
      aura.addColorStop(0, theme.aura);
      aura.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createLinearGradient(0, -26, 0, 26);
      g.addColorStop(0, theme.top);
      g.addColorStop(1, theme.bot);
      ctx.fillStyle = g;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 흰 광택
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.ellipse(-8, -11, 9, 4.5, -0.45, 0, Math.PI * 2);
      ctx.fill();

      // 중앙 심볼
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(theme.emoji, 0, 2);

      // 회전 반짝이
      ctx.fillStyle = '#fff';
      drawSparkle(ctx, Math.cos(t * 4) * 28, Math.sin(t * 4) * 28, 7);
      ctx.fill();
    }

    /* ==================== 소년 다윗 (8포즈 고해상도 스프라이트!) ==================== */
    drawPlayer(ctx, state) {
      const p = state.player;
      if (p.invincibleTime > 0 && state.shieldTime <= 0 && state.wingsTime <= 0 && Math.floor(p.invincibleTime * 18) % 2 === 0) {
        return;
      }

      const giantScale = p.giantScale || 1;
      const cx = p.x + p.width * 0.5;

      ctx.save();

      // 바닥 그림자
      if (state.graceTime <= 0 && !p.overPit && p.y <= this.groundY + 8) {
        const dist = Math.max(0, this.groundY - p.y);
        const shadowScale = Math.max(0.26, 1 - dist / 340) * giantScale;
        ctx.fillStyle = 'rgba(54, 28, 12, 0.28)';
        ctx.beginPath();
        ctx.ellipse(cx, this.groundY + 5, (p.isSliding ? 56 : 44) * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 어떤 스프라이트를 그릴지 결정
      let spriteKey = 'david_run1';
      if (state.mode === 'gameover') {
        spriteKey = 'david_tired';
      } else if (state.mode === 'dying') {
        spriteKey = (state.dyingCause === 'hit' && (state.dyingTimer || 0) < 0.55) ? 'david_hurt' : 'david_tired';
      } else if (p.hurtExpressionTime > 0) {
        spriteKey = 'david_hurt';
      } else if (p.isSliding) {
        spriteKey = 'david_slide';
      } else if (state.graceTime > 0 || state.wingsTime > 0) {
        spriteKey = 'david_doublejump';
      } else if (!p.onGround) {
        spriteKey = p.jumpsUsed >= 2 ? 'david_doublejump' : 'david_jump';
      } else {
        const runFrames = ['david_run1', 'david_run2', 'david_run3', 'david_run4'];
        const frameIdx = Math.floor(state.time * 16) % runFrames.length;
        spriteKey = runFrames[frameIdx];
      }

      // 달리기: 4컷 다리 교차 + 역동적인 앞기울기(6°)와 경쾌한 질주 바운스!
      const isRunning = p.onGround && !p.isSliding && state.mode !== 'gameover' && state.mode !== 'dying' && p.hurtExpressionTime <= 0;
      const runPhase = state.time * 28;
      const runBounce = isRunning ? Math.abs(Math.sin(runPhase)) * 7 : 0;

      ctx.translate(cx, p.y - runBounce);

      // 활성 버프 시각 오라 (뒤쪽 레이어)
      if (state.magnetTime > 0) {
        this.drawMagnetAura(ctx, giantScale, state.time);
      }
      if (state.wingsTime > 0) {
        this.drawEagleWingsAura(ctx, giantScale, state.time);
      }

      ctx.scale(p.scaleX * giantScale, p.scaleY * giantScale);

      // 2단 점프 회전 (쿠키런 비율: 캐릭터가 화면 높이의 ~27%를 차지해 존재감 UP!)
      const baseDrawH = p.isSliding ? 156 : 194;
      if (p.spinAngle !== 0) {
        ctx.translate(0, -baseDrawH * 0.5);
        ctx.rotate(p.spinAngle);
        ctx.translate(0, baseDrawH * 0.5);
      } else if (isRunning) {
        // 달릴 때 살짝 앞으로 기울어지는 쿠키런식 속도감!
        ctx.rotate(0.105 + Math.sin(runPhase) * 0.028);
      }

      // 슬라이드 속도 바람선
      if (p.isSliding && state.mode === 'playing') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const lx = -62 - ((state.time * 320 + i * 32) % 42);
          const ly = -22 - i * 18;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx - 30, ly);
          ctx.stroke();
        }
      }

      // 소년 다윗 10프레임 스프라이트 + 굵은 진갈색 외곽선으로 배경과 완벽 분리!
      if (this.isReady(spriteKey)) {
        const img = this.getOutlinedSprite(spriteKey, '#2b1204', 4) || this.images[spriteKey];
        const aspect = img.naturalWidth / img.naturalHeight;
        const drawH = baseDrawH;
        const drawW = drawH * aspect;
        ctx.drawImage(img, -drawW * 0.5, -drawH + 6, drawW, drawH);
      } else {
        ctx.fillStyle = '#f5c469';
        ctx.beginPath();
        ctx.arc(0, -60, 42, 0, Math.PI * 2);
        ctx.fill();
      }

      // 체력 고갈 주저앉음 연출: 머리 옆 귀여운 파란 땀방울 💧
      if ((state.mode === 'dying' || state.mode === 'gameover') && spriteKey === 'david_tired') {
        const dropPhase = (state.time * 1.8) % 1;
        const dropY = -baseDrawH + 34 + dropPhase * 22;
        const dropAlpha = dropPhase < 0.75 ? 0.92 : (1 - dropPhase) * 3.6;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, dropAlpha));
        ctx.fillStyle = '#5ecbff';
        ctx.strokeStyle = '#1b5e8a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(46, dropY - 12);
        ctx.quadraticCurveTo(55, dropY + 2, 46, dropY + 10);
        ctx.quadraticCurveTo(37, dropY + 2, 46, dropY - 12);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 믿음의 방패 (거대화 황금 보호막 오라)
      if (state.shieldTime > 0) {
        this.drawShieldAura(ctx, baseDrawH, state.time);
      }

      ctx.restore();
    }

    drawEagleWingsAura(ctx, giantScale, t) {
      const flap = Math.sin(t * 28) * 18;
      ctx.save();
      ctx.translate(-34 * giantScale, -86 * giantScale);
      ctx.scale(giantScale, giantScale);

      // 황금빛 독수리 날개 실루엣
      const grad = ctx.createLinearGradient(-70, -50, 10, 30);
      grad.addColorStop(0, '#fff9c4');
      grad.addColorStop(0.55, '#ffd43b');
      grad.addColorStop(1, '#f59f00');
      ctx.fillStyle = grad;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;

      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(-45, -52 + flap, -88, -28 + flap);
      ctx.quadraticCurveTo(-56, -6 + flap * 0.5, -72, 14 + flap * 0.3);
      ctx.quadraticCurveTo(-34, 16, 10, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawShieldAura(ctx, drawH, t) {
      const cy = -drawH * 0.5;
      const r = drawH * 0.58 + Math.sin(t * 10) * 3;
      const grad = ctx.createRadialGradient(0, cy, r * 0.35, 0, cy, r);
      grad.addColorStop(0, 'rgba(255, 240, 140, 0.05)');
      grad.addColorStop(0.75, 'rgba(255, 224, 102, 0.28)');
      grad.addColorStop(1, 'rgba(255, 248, 190, 0.72)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 245, 175, 0.9)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    drawMagnetAura(ctx, giantScale, t) {
      const cy = -75 * giantScale;
      const phase = (t * 2.2) % 1;
      const r = (120 - phase * 70) * giantScale;
      ctx.save();
      ctx.strokeStyle = `rgba(116, 192, 252, ${(1 - phase) * 0.7})`;
      ctx.lineWidth = 3.5;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.arc(0, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    /* ==================== 동반자 펫 & 이펙트 ==================== */
    drawCompanionPet(ctx, state) {
      if (state.mode !== 'playing' || !state.pet || !state.petPos) return;
      const x = state.petPos.x;
      const y = state.petPos.y;
      const col = state.pet.color || '#ffe066';

      ctx.save();
      ctx.translate(x, y);

      // 부드러운 빛 오라
      const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
      aura.addColorStop(0, `${col}cc`);
      aura.addColorStop(1, `${col}00`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();

      // 동반자 펫 버블 프레임
      ctx.fillStyle = '#fffdf5';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 펫 아이콘
      ctx.font = '22px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.pet.icon || '🐑', 0, 1);

      // 어린 양 방어막 잔여 표시
      if (state.pet.id === 'pet_lamb' && state.petShieldHits > 0) {
        ctx.strokeStyle = '#63e6be';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawRings(ctx, state) {
      state.rings.forEach((ring) => {
        const progress = 1 - ring.life / ring.maxLife;
        const radius = ring.startRadius + (ring.endRadius - ring.startRadius) * progress;
        ctx.save();
        ctx.globalAlpha = Math.max(0, ring.life / ring.maxLife) * 0.85;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = Math.max(2, 6 * (1 - progress));
        ctx.beginPath();
        if (ring.flat) ctx.ellipse(ring.x, ring.y, radius, radius * 0.34, 0, 0, Math.PI * 2);
        else ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }

    drawAfterimages(ctx, state) {
      state.afterimages.forEach((g) => {
        if (!this.isReady(g.spriteKey)) return;
        const img = this.images[g.spriteKey];
        const aspect = img.naturalWidth / img.naturalHeight;
        const drawH = g.drawH;
        const drawW = drawH * aspect;
        ctx.save();
        ctx.globalAlpha = (g.life / g.maxLife) * 0.34;
        ctx.translate(g.x, g.y);
        if (g.spinAngle) {
          ctx.translate(0, -drawH * 0.5);
          ctx.rotate(g.spinAngle);
          ctx.translate(0, drawH * 0.5);
        }
        ctx.drawImage(img, -drawW * 0.5, -drawH + 6, drawW, drawH);
        ctx.restore();
      });
    }

    drawParticles(ctx, state) {
      state.particles.forEach((pt) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.translate(pt.x, pt.y);
        if (pt.shape === 'star') {
          ctx.rotate(pt.life * 6);
          ctx.fillStyle = pt.color;
          drawSparkle(ctx, 0, 0, pt.size * 1.5);
          ctx.fill();
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });
    }

    drawSpeedLines(ctx, state) {
      if (state.mode !== 'playing') return;
      const isBoost = state.wingsTime > 0 || state.graceTime > 0;
      ctx.save();
      ctx.strokeStyle = state.wingsTime > 0
        ? 'rgba(255, 245, 175, 0.58)'
        : state.graceTime > 0
          ? 'rgba(255, 255, 255, 0.48)'
          : 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = isBoost ? 4 : 2.2;
      ctx.lineCap = 'round';
      const count = isBoost ? 10 : 5;
      const len = isBoost ? 165 : 95;
      const spd = isBoost ? 1900 : 1250;
      const spanW = this.width + 260;
      for (let i = 0; i < count; i++) {
        const y = isBoost
          ? (60 + i * 64 + Math.sin(state.time * 12 + i) * 14)
          : (110 + i * 95 + Math.sin(state.time * 7 + i * 1.7) * 18);
        const x = ((spanW - (state.time * spd + i * 310)) % spanW + spanW) % spanW - 120;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawForegroundDust(ctx, state) {
      const w = this.width;
      const scroll = state.worldScroll;
      const t = state.time;
      ctx.save();
      this.fgMotes.forEach((m) => {
        const mx = ((m.x - scroll * 1.3) % w + w) % w;
        const my = m.y + Math.sin(t * 2.2 + m.phase) * 14;
        ctx.fillStyle = `rgba(255, 252, 224, ${(0.18 + 0.16 * Math.sin(t * 3 + m.phase)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    drawFloatingTexts(ctx, state) {
      state.floatingTexts.forEach((ft) => {
        const progress = 1 - ft.life / ft.maxLife;
        const scale = progress < 0.18 ? 0.72 + (progress / 0.18) * 0.44 : Math.max(1, 1.16 - (progress - 0.18) * 0.3);
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, (ft.life / ft.maxLife) * 1.4));
        ctx.translate(ft.x, ft.y);
        ctx.scale(scale, scale);
        ctx.font = `900 ${ft.size}px "CookieRun", "Jua", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = OUTLINE;
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      });
    }

    drawLowHpVignette(ctx, state) {
      if (state.mode !== 'playing') return;
      const ratio = state.hp / state.maxHp;
      if (ratio >= 0.28) return;
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 8.5);
      const strength = (1 - ratio / 0.28) * (0.2 + 0.16 * pulse);
      const grad = ctx.createRadialGradient(this.width * 0.5, this.height * 0.5, this.width * 0.28, this.width * 0.5, this.height * 0.5, this.width * 0.65);
      grad.addColorStop(0, 'rgba(255, 32, 72, 0)');
      grad.addColorStop(1, `rgba(255, 24, 68, ${strength.toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  global.BibleRunRenderer = GameRenderer;
})(window);
