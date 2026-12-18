(function (global) {
  'use strict';

  const GRACE_CHARS = ['믿', '음', '소', '망', '사', '랑'];

  function makeItem(x, y, kind, extra) {
    return Object.assign(
      {
        x,
        y,
        kind,
        phase: (x * 0.025) % (Math.PI * 2),
        collected: false
      },
      extra || {}
    );
  }

  function addLine(list, startX, count, stepX, y, kind) {
    for (let i = 0; i < count; i++) {
      list.push(makeItem(startX + i * stepX, y, kind));
    }
  }

  function addArc(list, centerX, count, spanX, baseY, peak, kind, topKind) {
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const x = centerX - spanX * 0.5 + spanX * t;
      const p = 4 * t * (1 - t);
      const y = baseY - peak * p;
      const k = topKind && p > 0.82 ? topKind : kind;
      list.push(makeItem(x, y, k));
    }
  }

  class PatternGenerator {
    constructor(groundY) {
      this.groundY = groundY;
      this.reset();
    }

    reset() {
      this.chunksSpawned = 0;
      this.chunksSinceWater = 0;
      this.chunksSincePowerup = 0;
      this.chunksSinceLetter = 0;
      this.powerupCursor = 0;
      this.lastPattern = '';
    }

    spawnGraceWave(startX) {
      const jellies = [];
      const rows = [165, 255, 345, 435];
      const waveType = Math.floor(Math.random() * 3);

      if (waveType === 0) {
        // 무지개 사인 물결
        for (let i = 0; i < 16; i++) {
          const x = startX + i * 44;
          const y = 300 + Math.sin(i * 0.55) * 140;
          jellies.push(makeItem(x, y, i % 4 === 0 ? 'rainbowFruit' : 'starFruit'));
          jellies.push(makeItem(x, y + 66, 'manna'));
        }
        return { width: 720, jellies };
      }

      if (waveType === 1) {
        // 황금 다이아몬드 폭탄
        for (let i = 0; i < 12; i++) {
          const x = startX + i * 48;
          rows.forEach((ry, rIdx) => {
            if ((i + rIdx) % 2 === 0) {
              jellies.push(makeItem(x, ry, rIdx === 1 ? 'rainbowFruit' : rIdx === 2 ? 'talent' : 'starFruit'));
            }
          });
        }
        return { width: 620, jellies };
      }

      // 3단 하늘 계단
      for (let i = 0; i < 14; i++) {
        const x = startX + i * 44;
        const y = 430 - Math.abs(((i % 8) - 4)) * 62;
        jellies.push(makeItem(x, y, i % 3 === 0 ? 'rainbowFruit' : 'starFruit'));
        jellies.push(makeItem(x, y - 56, 'talent'));
      }
      return { width: 650, jellies };
    }

    spawnNext(startX, difficulty, hpRatio, nextLetterIndex) {
      this.chunksSpawned += 1;
      this.chunksSinceWater += 1;
      this.chunksSincePowerup += 1;
      this.chunksSinceLetter += 1;

      const g = this.groundY;
      const obstacles = [];
      const jellies = [];
      const pits = [];

      let chosen;
      if (this.chunksSpawned === 1) {
        chosen = 'edenRibbon';
      } else if (this.chunksSpawned === 2) {
        chosen = 'brambleArc';
      } else {
        const pool = [
          'brambleArc',
          'twinBrambleRhythm',
          'cloudSlideTunnel',
          'doubleJumpRock',
          'jumpThenSlide',
          'pitLeapRibbon',
          'starStaircase',
          'mannaFeastWave'
        ];
        if (difficulty >= 0.22) {
          pool.push('slideThenJump', 'twinRockVault');
        }
        if (difficulty >= 0.45) {
          pool.push('heroGauntlet', 'doublePitLeap');
        }
        const filtered = pool.filter((p) => p !== this.lastPattern);
        chosen = filtered[Math.floor(Math.random() * filtered.length)];
      }

      this.lastPattern = chosen;
      let width = 680;

      switch (chosen) {
        case 'edenRibbon': {
          // 쿠키런처럼 촘촘한 만나 리본 (따다다다!)
          for (let i = 0; i < 16; i++) {
            const x = startX + 32 + i * 40;
            const y = g - 58 - Math.sin(i * 0.55) * 34;
            jellies.push(makeItem(x, y, i % 5 === 4 ? 'starFruit' : 'manna'));
          }
          width = 680;
          break;
        }

        case 'brambleArc': {
          addLine(jellies, startX + 24, 5, 40, g - 56, 'manna');
          obstacles.push({ kind: 'bramble', x: startX + 275, y: g - 72, width: 82, height: 72 });
          addArc(jellies, startX + 316, 9, 270, g - 62, 138, 'manna', 'starFruit');
          addLine(jellies, startX + 490, 5, 40, g - 56, 'talent');
          width = 700;
          break;
        }

        case 'twinBrambleRhythm': {
          addLine(jellies, startX + 20, 3, 40, g - 56, 'manna');
          obstacles.push({ kind: 'bramble', x: startX + 185, y: g - 70, width: 76, height: 70 });
          addArc(jellies, startX + 223, 7, 220, g - 58, 128, 'manna', 'starFruit');

          addLine(jellies, startX + 365, 3, 40, g - 56, 'manna');
          obstacles.push({ kind: 'bramble', x: startX + 530, y: g - 76, width: 88, height: 76 });
          addArc(jellies, startX + 574, 7, 235, g - 58, 142, 'starFruit', 'rainbowFruit');
          width = 780;
          break;
        }

        case 'cloudSlideTunnel': {
          addLine(jellies, startX + 24, 4, 40, g - 56, 'manna');
          obstacles.push({
            kind: 'cloud',
            x: startX + 205,
            y: g - 82 - 112,
            width: 280,
            height: 112
          });
          // 슬라이드 자세로 싹쓸이하는 2줄 촘촘 달란트/만나!
          addLine(jellies, startX + 200, 8, 38, g - 38, 'talent');
          addLine(jellies, startX + 525, 5, 40, g - 56, 'starFruit');
          width = 740;
          break;
        }

        case 'doubleJumpRock': {
          addLine(jellies, startX + 24, 4, 40, g - 56, 'manna');
          obstacles.push({ kind: 'rock', x: startX + 295, y: g - 132, width: 86, height: 132 });
          // 2단 점프 대형 아치 (위쪽 무지개 열매!)
          addArc(jellies, startX + 338, 11, 355, g - 74, 215, 'starFruit', 'rainbowFruit');
          addLine(jellies, startX + 545, 4, 40, g - 56, 'manna');
          width = 720;
          break;
        }

        case 'jumpThenSlide': {
          obstacles.push({ kind: 'bramble', x: startX + 150, y: g - 72, width: 78, height: 72 });
          addArc(jellies, startX + 189, 7, 210, g - 60, 128, 'manna', 'starFruit');

          obstacles.push({
            kind: 'cloud',
            x: startX + 435,
            y: g - 82 - 112,
            width: 240,
            height: 112
          });
          addLine(jellies, startX + 440, 7, 38, g - 38, 'manna');
          addLine(jellies, startX + 715, 3, 42, g - 56, 'rainbowFruit');
          width = 850;
          break;
        }

        case 'slideThenJump': {
          obstacles.push({
            kind: 'cloud',
            x: startX + 115,
            y: g - 82 - 112,
            width: 220,
            height: 112
          });
          addLine(jellies, startX + 120, 6, 38, g - 38, 'talent');

          addLine(jellies, startX + 370, 3, 38, g - 56, 'manna');
          obstacles.push({ kind: 'rock', x: startX + 515, y: g - 112, width: 80, height: 112 });
          addArc(jellies, startX + 555, 9, 275, g - 66, 175, 'starFruit', 'rainbowFruit');
          width = 790;
          break;
        }

        case 'pitLeapRibbon': {
          addLine(jellies, startX + 24, 5, 40, g - 56, 'manna');
          const pitX = startX + 255;
          const pitW = 160 + Math.round(difficulty * 35);
          pits.push({ x: pitX, width: pitW });
          addArc(jellies, pitX + pitW * 0.5, 9, pitW + 115, g - 60, 145, 'starFruit', 'rainbowFruit');
          addLine(jellies, pitX + pitW + 75, 5, 40, g - 56, 'manna');
          width = pitW + 580;
          break;
        }

        case 'starStaircase': {
          for (let i = 0; i < 7; i++) {
            jellies.push(makeItem(startX + 60 + i * 44, g - 56 - i * 32, i === 6 ? 'rainbowFruit' : 'talent'));
          }
          obstacles.push({ kind: 'rock', x: startX + 380, y: g - 128, width: 82, height: 128 });
          for (let i = 0; i < 6; i++) {
            jellies.push(makeItem(startX + 472 + i * 42, g - 190 + i * 26, i % 2 === 0 ? 'starFruit' : 'manna'));
          }
          width = 750;
          break;
        }

        case 'mannaFeastWave': {
          // 2층 만나 웨이브 (먹는 손맛 최고 구간!)
          for (let i = 0; i < 14; i++) {
            const x = startX + 36 + i * 42;
            jellies.push(makeItem(x, g - 56, 'manna'));
            if (i % 2 === 0) {
              jellies.push(makeItem(x, g - 160 - Math.sin(i * 0.6) * 32, 'starFruit'));
            }
          }
          obstacles.push({ kind: 'bramble', x: startX + 315, y: g - 70, width: 76, height: 70 });
          width = 660;
          break;
        }

        case 'twinRockVault': {
          obstacles.push({ kind: 'rock', x: startX + 185, y: g - 104, width: 78, height: 104 });
          addArc(jellies, startX + 224, 7, 230, g - 64, 165, 'manna', 'starFruit');

          obstacles.push({ kind: 'rock', x: startX + 545, y: g - 136, width: 86, height: 136 });
          addArc(jellies, startX + 588, 9, 300, g - 72, 215, 'starFruit', 'rainbowFruit');
          width = 840;
          break;
        }

        case 'heroGauntlet': {
          obstacles.push({ kind: 'bramble', x: startX + 135, y: g - 72, width: 76, height: 72 });
          addArc(jellies, startX + 173, 7, 200, g - 60, 128, 'manna', 'starFruit');

          obstacles.push({ kind: 'cloud', x: startX + 405, y: g - 82 - 112, width: 205, height: 112 });
          addLine(jellies, startX + 412, 6, 36, g - 38, 'talent');

          obstacles.push({ kind: 'bramble', x: startX + 730, y: g - 76, width: 84, height: 76 });
          addArc(jellies, startX + 772, 7, 220, g - 60, 140, 'starFruit', 'rainbowFruit');
          width = 960;
          break;
        }

        case 'doublePitLeap': {
          const p1 = startX + 150;
          pits.push({ x: p1, width: 155 });
          addArc(jellies, p1 + 78, 7, 225, g - 58, 136, 'manna', 'starFruit');

          addLine(jellies, p1 + 205, 4, 38, g - 56, 'manna');

          const p2 = startX + 530;
          pits.push({ x: p2, width: 170 });
          addArc(jellies, p2 + 85, 7, 245, g - 58, 150, 'starFruit', 'rainbowFruit');
          width = 870;
          break;
        }
      }

      // 1) 생명 물약(생명의 물) 주기 배치
      const waterInterval = hpRatio < 0.55 ? 3 : 4;
      if (this.chunksSinceWater >= waterInterval) {
        this.chunksSinceWater = 0;
        jellies.push(makeItem(startX + width - 68, g - 150, 'water'));
      }

      // 2) 쿠키런 쾌감 3대 성경 아이템 (독수리 날개 / 믿음의 방패 / 목자의 빛)
      if (this.chunksSincePowerup >= 3 && this.chunksSpawned >= 3) {
        this.chunksSincePowerup = 0;
        const order = ['magnet', 'shield', 'wings'];
        const pKind = order[this.powerupCursor % order.length];
        this.powerupCursor += 1;
        jellies.push(makeItem(startX + width * 0.52, g - 215, pKind));
      }

      // 3) 믿·음·소·망·사·랑 보너스 글자 배치
      if (this.chunksSinceLetter >= 2 && nextLetterIndex >= 0 && nextLetterIndex < GRACE_CHARS.length) {
        this.chunksSinceLetter = 0;
        jellies.push(
          makeItem(startX + width - 135, g - 195, 'letter', {
            char: GRACE_CHARS[nextLetterIndex],
            letterIndex: nextLetterIndex
          })
        );
      }

      return { width, obstacles, jellies, pits };
    }
  }

  global.BibleRunPatterns = PatternGenerator;
  global.BIBLE_GRACE_CHARS = GRACE_CHARS;
})(window);
