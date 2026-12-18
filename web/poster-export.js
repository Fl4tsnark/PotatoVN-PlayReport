(function () {
  'use strict';

  const FONT_SANS = '"Segoe UI Variable Text", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", sans-serif';

  function getThemeTokens(theme) {
    if (theme === 'light') {
      return {
        bg: '#F4F5F8',
        card: '#FFFFFF',
        cardSubtle: '#F6F7FA',
        track: 'rgba(15, 23, 42, 0.068)',
        border: 'rgba(15, 23, 42, 0.085)',
        guideLine: 'rgba(15, 23, 42, 0.075)',
        textPrimary: '#14171F',
        textSecondary: '#565F73',
        textMuted: '#8790A3',
        watermark: 'rgba(15, 23, 42, 0.045)',
        accent: '#436EE8',
        accentSoft: 'rgba(67, 110, 232, 0.11)',
        gold: '#B8822E',
        goldSoft: 'rgba(184, 130, 46, 0.13)',
        upFg: '#1F8F63',
        upBg: 'rgba(31, 143, 99, 0.12)',
        downFg: '#B86F24',
        downBg: 'rgba(184, 111, 36, 0.12)',
        palette: ['#CC7419', '#188C73', '#C4486A', '#7352CC', '#548C34', '#646F84'],
        entityPalette: ['#CC7419', '#188C73', '#C4486A', '#7352CC', '#548C34', '#2C88BF', '#CC6F52', '#6A9D54'],
        statusColors: {
          played: '#1F8F63',
          playing: '#436EE8',
          shelved: '#CF8C40',
          abandoned: '#C65F7A',
          want: '#7D64D6',
          none: '#8B94A6'
        },
        heat: ['rgba(15,23,42,0.055)', 'rgba(67,110,232,0.22)', 'rgba(67,110,232,0.42)', 'rgba(67,110,232,0.68)', '#3C66E0'],
        goldBorder: 'rgba(184, 130, 46, 0.38)',
        calTheme: {
          fills: ['#FAFBFD', '#F0F4FC', '#E2EBFA', '#CFE0FA', '#BAD3F8'],
          borders: ['rgba(15,23,42,0.075)', 'rgba(67,110,232,0.14)', 'rgba(67,110,232,0.22)', 'rgba(67,110,232,0.31)', 'rgba(67,110,232,0.42)'],
          texts: ['#949DAD', '#1E2534', '#182135', '#132042', '#0F1D44'],
          futureBorder: 'rgba(15,23,42,0.18)',
          futureText: 'rgba(20,23,31,0.33)',
          todayBorder: 'rgba(58,100,224,0.72)',
          pipBg: 'rgba(255,255,255,0.76)',
          pipBorder: 'rgba(67,110,232,0.12)',
          wdWeekend: 'rgba(67,110,232,0.72)'
        },
        glowAlpha: 0.13
      };
    }
    return {
      bg: '#111215',
      card: '#17191E',
      cardSubtle: '#1D2027',
      track: 'rgba(255, 255, 255, 0.062)',
      border: 'rgba(255, 255, 255, 0.075)',
      guideLine: 'rgba(255, 255, 255, 0.068)',
      textPrimary: '#F2F4F8',
      textSecondary: '#9BA3B5',
      textMuted: '#697184',
      watermark: 'rgba(255, 255, 255, 0.042)',
      accent: '#638FFF',
      accentSoft: 'rgba(99, 143, 255, 0.16)',
      gold: '#E0B168',
      goldSoft: 'rgba(224, 177, 104, 0.16)',
      upFg: '#58C496',
      upBg: 'rgba(88, 196, 150, 0.14)',
      downFg: '#E09F5A',
      downBg: 'rgba(224, 159, 90, 0.14)',
      palette: ['#E6A154', '#42C4A5', '#E37895', '#A58AF0', '#94C76B', '#8A94A8'],
      entityPalette: ['#E6A154', '#42C4A5', '#E37895', '#A58AF0', '#94C76B', '#56B4E2', '#DE8468', '#84B56E'],
      statusColors: {
        played: '#58C496',
        playing: '#638FFF',
        shelved: '#DB9D57',
        abandoned: '#D4748D',
        want: '#937CE8',
        none: '#5E6678'
      },
      heat: ['rgba(255,255,255,0.045)', 'rgba(99,143,255,0.23)', 'rgba(99,143,255,0.44)', 'rgba(99,143,255,0.70)', '#7BA2FF'],
      goldBorder: 'rgba(224, 177, 104, 0.38)',
      calTheme: {
        fills: ['rgba(255,255,255,0.028)', 'rgba(158,170,196,0.085)', 'rgba(158,170,196,0.155)', 'rgba(158,170,196,0.24)', 'rgba(158,170,196,0.345)'],
        borders: ['rgba(255,255,255,0.075)', 'rgba(158,170,196,0.155)', 'rgba(168,180,206,0.24)', 'rgba(182,194,220,0.34)', 'rgba(202,214,238,0.46)'],
        texts: ['rgba(242,244,248,0.48)', 'rgba(242,244,248,0.86)', 'rgba(242,244,248,0.92)', '#F5F7FB', '#FFFFFF'],
        futureBorder: 'rgba(255,255,255,0.17)',
        futureText: 'rgba(242,244,248,0.35)',
        todayBorder: 'rgba(126,164,255,0.76)',
        pipBg: 'rgba(17,18,21,0.56)',
        pipBorder: 'rgba(255,255,255,0.12)',
        wdWeekend: 'rgba(154,180,240,0.78)'
      },
      glowAlpha: 0.18
    };
  }

  function loadImageSafe(url) {
    return new Promise(resolve => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => resolve(null), 4000);
      img.onload = () => {
        clearTimeout(timer);
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          resolve(img);
        } else {
          resolve(null);
        }
      };
      img.onerror = () => {
        clearTimeout(timer);
        resolve(null);
      };
      img.src = url;
    });
  }

  function extractDominantRgb(img) {
    if (!img) return [99, 143, 255];
    try {
      const c = document.createElement('canvas');
      c.width = 20;
      c.height = 20;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 20, 20);
      const d = ctx.getImageData(0, 0, 20, 20).data;
      let r = 0, g = 0, b = 0, wSum = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 180) continue;
        const max = Math.max(d[i], d[i + 1], d[i + 2]);
        const min = Math.min(d[i], d[i + 1], d[i + 2]);
        const lum = (max + min) / 2;
        if (lum < 26 || lum > 230) continue;
        const sat = max === 0 ? 0 : (max - min) / max;
        const w = 0.35 + sat * 1.5;
        r += d[i] * w;
        g += d[i + 1] * w;
        b += d[i + 2] * w;
        wSum += w;
      }
      if (wSum > 0) {
        return [
          Math.round((r / wSum) * 0.82 + 120 * 0.18),
          Math.round((g / wSum) * 0.82 + 132 * 0.18),
          Math.round((b / wSum) * 0.82 + 165 * 0.18)
        ];
      }
    } catch (_) {}
    return [99, 143, 255];
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    if (typeof r === 'number') {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
      return;
    }
    const [tl, tr, br, bl] = r;
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  function drawBentoCard(ctx, x, y, w, h, tk, radius = 18) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = tk.card;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = tk.border;
    ctx.stroke();
  }

  function drawSubtleTile(ctx, x, y, w, h, tk, radius = 12) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = tk.cardSubtle;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = tk.border;
    ctx.stroke();
  }

  function drawDashedHLine(ctx, x1, x2, y, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
  }

  function drawSolidHLine(ctx, x1, x2, y, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  }

  function drawDot(ctx, cx, cy, r, color) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawCoverImage(ctx, img, title, x, y, w, h, radius, tk) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
    if (img) {
      const imgRatio = img.width / Math.max(1, img.height);
      const boxRatio = w / Math.max(1, h);
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    } else {
      ctx.fillStyle = tk.cardSubtle;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = tk.textMuted;
      ctx.font = `700 ${Math.round(w * 0.34)}px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ch = (title || 'G').trim().charAt(0).toUpperCase();
      ctx.fillText(ch, x + w / 2, y + h / 2);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
    ctx.restore();

    roundRectPath(ctx, x, y, w, h, radius);
    ctx.lineWidth = 1;
    ctx.strokeStyle = tk.border;
    ctx.stroke();
  }

  function ellipsize(ctx, text, maxWidth) {
    const s = String(text || '');
    if (ctx.measureText(s).width <= maxWidth) return s;
    let lo = 0, hi = s.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (ctx.measureText(s.slice(0, mid) + '…').width <= maxWidth) lo = mid;
      else hi = mid - 1;
    }
    return s.slice(0, Math.max(1, lo)) + '…';
  }

  /**
   * Word-aware CJK + Latin smart line wrapper (never splits normal English words,
   * and gracefully wraps extra-long unbroken tokens across lines without overflow).
   */
  function wrapLines(ctx, text, maxWidth, maxLines = 2) {
    const rawTokens = String(text || '').match(/[《「『（(]*[A-Za-z0-9_'.+-]+[～~！!？?》〉）)”’]*|\s+|[《「『（(]?.[～~！!？?》〉）)”’、，。]*/gu) || [];
    const tokens = [];
    for (const tok of rawTokens) {
      if (ctx.measureText(tok).width > maxWidth && tok.trim().length > 1) {
        const chars = Array.from(tok);
        for (let i = 0; i < chars.length; i++) {
          if (i === 0 && /^[《「『（(]$/.test(chars[0]) && chars.length > 1) {
            tokens.push(chars[0] + chars[1]);
            i++;
          } else {
            tokens.push(chars[i]);
          }
        }
      } else {
        tokens.push(tok);
      }
    }

    const lines = [];
    let current = '';

    for (const tok of tokens) {
      const candidate = current + tok;
      if (ctx.measureText(candidate).width > maxWidth && current.trim().length > 0) {
        lines.push(current.trimEnd());
        current = tok.trimStart();
        if (lines.length >= maxLines) {
          lines[maxLines - 1] = ellipsize(ctx, lines[maxLines - 1] + current, maxWidth);
          return lines;
        }
      } else {
        current = candidate;
      }
    }
    if (current.trim().length > 0) {
      lines.push(ellipsize(ctx, current.trimEnd(), maxWidth));
    }
    return lines;
  }

  function fmtDur(mins) {
    const m = Math.max(0, Math.round(mins || 0));
    if (m <= 0) return '0 分钟';
    if (m < 60) return `${m} 分钟`;
    const h = m / 60;
    return h >= 1000 ? `${Math.round(h).toLocaleString()} 小时` : `${h.toFixed(1)} 小时`;
  }

  function fmtCompact(mins) {
    const m = Math.max(0, Math.round(mins || 0));
    if (m <= 0) return '0';
    if (m < 60) return `${m}m`;
    const h = m / 60;
    return h >= 100 ? `${Math.round(h)}h` : `${h.toFixed(1)}h`;
  }

  function fmtBigDur(mins) {
    const m = Math.max(0, Math.round(mins || 0));
    if (m < 60) return { val: String(m), unit: '分钟' };
    const h = m / 60;
    return { val: h >= 1000 ? Math.round(h).toLocaleString() : h.toFixed(1), unit: '小时' };
  }

  function fmtPct(ratio) {
    const p = Math.max(0, (ratio || 0) * 100);
    if (p === 0) return '0%';
    if (p < 1) return '<1%';
    return `${p >= 10 ? Math.round(p) : p.toFixed(1)}%`;
  }

  function drawPill(ctx, text, x, y, fg, bg, fontSize = 11, height = 20) {
    ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
    const padX = 8.5;
    const w = ctx.measureText(text).width + padX * 2;
    roundRectPath(ctx, x, y, w, height, 999);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.fillText(text, x + padX, y + height * 0.71);
    return w;
  }

  function drawStatusBadgePill(ctx, g, x, y, tk) {
    if (g.completedInPeriod) {
      return drawPill(ctx, '本期通关', x, y, tk.upFg, tk.upBg, 10, 18);
    }
    if (g.playStatus === 'played') {
      return drawPill(ctx, g.playStatusLabel || '已通关', x, y, tk.upFg, tk.upBg, 10, 18);
    }
    if (g.playStatus === 'playing') {
      return drawPill(ctx, g.playStatusLabel || '攻略中', x, y, tk.accent, tk.accentSoft, 10, 18);
    }
    return drawPill(ctx, g.playStatusLabel || '未标记', x, y, tk.textSecondary, tk.track, 10, 18);
  }

  async function renderLongPosterPng(view, dataset, theme, options = {}) {
    const tk = getThemeTokens(theme);
    const monthChartStyle = options && options.monthChartStyle === 'calendar' ? 'calendar' : 'bars';
    const W = 1000;
    const PAD = 34;
    const INNER_W = W - PAD * 2; // 932
    const GAP = 14;

    const maxGames = view.mode === 'year' ? 10 : 8;
    const topGames = (view.games || []).slice(0, maxGames);
    const coverImages = await Promise.all(topGames.map(g => loadImageSafe(g.coverUrl)));
    const heroImg = coverImages[0] || null;
    const glowRgb = extractDominantRgb(heroImg);

    const addedThumbs = (view.mode === 'month' && view.appreciation && view.appreciation.newAddedGames)
      ? await Promise.all(view.appreciation.newAddedGames.slice(0, 4).map(ng => loadImageSafe(ng.coverUrl)))
      : [];

    const col7W = Math.round((INNER_W - GAP) * 0.575); // 528
    const col5W = INNER_W - GAP - col7W;              // 390

    const headerH = 132;
    const kpiH = 108;
    let bodyH = 0;

    // Precompute exact section heights per mode
    const yearRunners = view.mode === 'year' ? topGames.slice(4) : [];
    const hasYearPortrait = view.mode === 'year' &&
      ((view.studios && view.studios.length > 0) || (view.tags && view.tags.length > 0));
    const yearHeatmapH = 186;
    const yearTrendMilestoneH = 232;
    const yearRunnerRows = Math.ceil(yearRunners.length / 2);
    const yearHonorHallH = topGames.length > 0
      ? (50 + 354 + (yearRunnerRows > 0 ? (28 + yearRunnerRows * 70 + Math.max(0, yearRunnerRows - 1) * 10) : 0) + 20)
      : 0;
    const yearPortraitH = hasYearPortrait ? 226 : 0;

    const hasPeriodPortrait = ((view.studios && view.studios.length > 0) || (view.tags && view.tags.length > 0));
    const periodStudiosShown = Math.min(3, (view.studios && view.studios.length) || 0);
    const periodPortraitH = hasPeriodPortrait
      ? (62 + Math.max(88, Math.max(1, periodStudiosShown) * 38) + 16)
      : 0;

    // Weekly exact heights (7:5 Split with #01 + #02..#05 unified in right card, #06+ overflow if >5 games, + consistent Period Portrait)
    const weekInlineRunners = view.mode === 'week' ? topGames.slice(1, 5) : [];
    const weekOverflowRunners = view.mode === 'week' ? topGames.slice(5) : [];
    const weekRightNeededH = weekInlineRunners.length > 0
      ? (50 + 168 + 14 + weekInlineRunners.length * 66 + Math.max(0, weekInlineRunners.length - 1) * 8 + 18)
      : 318;
    const weekSplitH = Math.max(336, weekRightNeededH);
    const weekOverflowRows = Math.ceil(weekOverflowRunners.length / 2);
    const weekOverflowH = weekOverflowRows > 0
      ? (50 + weekOverflowRows * 70 + Math.max(0, weekOverflowRows - 1) * 10 + 18)
      : 0;

    // Monthly exact heights:
    // Row 1: Full-width 31-day chart (exact same height for Stacked Bars & Calendar Heatmap!)
    // Row 2: Full-width Hero Banner + 2-Col Ranking (tight natural height for 1..7 games, zero empty void!)
    // Row 3: Equal-Height 7:5 Split (Left: Side-by-side W1..W5 & Mon..Sun Rhythm; Right: Appreciation Overview)
    // Row 4: Full-width Consistent Monthly Studio & Tag Imprint
    const monthChartH = 248;
    const monthRunners = view.mode === 'month' ? topGames.slice(1, 7) : [];
    const monthRunnerRows = Math.ceil(monthRunners.length / 2);
    const monthRankingH = topGames.length > 0
      ? (46 + 168 + (monthRunnerRows > 0 ? (28 + monthRunnerRows * 70 + Math.max(0, monthRunnerRows - 1) * 10) : 0) + 18)
      : 0;
    const monthRhythmAppSplitH = 236;

    if (view.mode === 'year') {
      bodyH = yearHeatmapH + GAP + yearTrendMilestoneH;
      if (yearHonorHallH > 0) bodyH += GAP + yearHonorHallH;
      if (yearPortraitH > 0) bodyH += GAP + yearPortraitH;
    } else if (view.mode === 'week') {
      bodyH = weekSplitH
        + (weekOverflowH > 0 ? GAP + weekOverflowH : 0)
        + (periodPortraitH > 0 ? GAP + periodPortraitH : 0);
    } else {
      bodyH = monthChartH
        + (monthRankingH > 0 ? GAP + monthRankingH : 0)
        + GAP + monthRhythmAppSplitH
        + (periodPortraitH > 0 ? GAP + periodPortraitH : 0);
    }

    const footerH = 48;
    const totalH = PAD + headerH + GAP + kpiH + GAP + bodyH + footerH + 14;

    const DPR = 2;
    const canvas = document.createElement('canvas');
    canvas.width = W * DPR;
    canvas.height = totalH * DPR;
    const ctx = canvas.getContext('2d');
    ctx.scale(DPR, DPR);

    // 1. Canvas Background + Subtle Ambient Glow
    ctx.fillStyle = tk.bg;
    ctx.fillRect(0, 0, W, totalH);

    const grad = ctx.createRadialGradient(W * 0.78, 86, 20, W * 0.78, 86, 460);
    grad.addColorStop(0, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, ${tk.glowAlpha})`);
    grad.addColorStop(1, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 480);

    let y = PAD;

    // 2. Editorial Masthead Card
    drawMasthead(ctx, PAD, y, INNER_W, headerH, view, glowRgb, tk);
    y += headerH + GAP;

    // 3. 4-Column Bento KPI Strip
    drawKpiStrip(ctx, PAD, y, INNER_W, kpiH, GAP, view, tk);
    y += kpiH + GAP;

    // 4. Mode-Specific Balanced Bento Stage
    if (view.mode === 'year') {
      drawAnnualHeatmapCard(ctx, PAD, y, INNER_W, yearHeatmapH, view, tk);
      y += yearHeatmapH + GAP;

      drawAnnual12MonthCard(ctx, PAD, y, col7W, yearTrendMilestoneH, view, tk);
      drawAnnualMilestonesCard(ctx, PAD + col7W + GAP, y, col5W, yearTrendMilestoneH, view, tk);
      y += yearTrendMilestoneH + GAP;

      if (yearHonorHallH > 0) {
        drawAnnualHonorHallCard(
          ctx,
          PAD,
          y,
          INNER_W,
          yearHonorHallH,
          view,
          topGames.slice(0, 4),
          coverImages.slice(0, 4),
          yearRunners,
          coverImages.slice(4),
          tk
        );
        y += yearHonorHallH + GAP;
      }

      if (yearPortraitH > 0) {
        const halfW = (INNER_W - GAP) / 2;
        drawStudiosCard(ctx, PAD, y, halfW, yearPortraitH, view, tk);
        drawTagsCard(ctx, PAD + halfW + GAP, y, halfW, yearPortraitH, view, tk);
        y += yearPortraitH + GAP;
      }
    } else if (view.mode === 'week') {
      drawWeeklyRhythmCard(ctx, PAD, y, col7W, weekSplitH, view, tk);
      drawUnifiedRankingSideCard(
        ctx,
        PAD + col7W + GAP,
        y,
        col5W,
        weekSplitH,
        '本周主打与作品单',
        '#01 本周主打',
        view,
        topGames[0],
        heroImg,
        weekInlineRunners,
        coverImages.slice(1, 5),
        glowRgb,
        tk
      );
      y += weekSplitH + GAP;

      if (weekOverflowH > 0) {
        drawTwoColRunnerUpCard(ctx, PAD, y, INNER_W, weekOverflowH, '更多本周涉猎作品', (view.games || []).length, weekOverflowRunners, coverImages.slice(5), false, tk);
        y += weekOverflowH + GAP;
      }

      if (periodPortraitH > 0) {
        drawPeriodPortraitFullCard(ctx, PAD, y, INNER_W, periodPortraitH, view, '本周', tk);
        y += periodPortraitH + GAP;
      }
    } else {
      // Monthly Row 1: Full-Width 31-Day Stacked Bars OR Compact Equal-Height Calendar Heatmap
      if (monthChartStyle === 'calendar') {
        drawPeriodMonthCalendarCard(ctx, PAD, y, INNER_W, monthChartH, view, tk);
      } else {
        drawPeriodStackedBarsCard(ctx, PAD, y, INNER_W, monthChartH, view, tk);
      }
      y += monthChartH + GAP;

      // Monthly Row 2: Full-Width Editorial Hero Banner + 2-Column Ranking
      if (monthRankingH > 0) {
        drawMonthlyHeroAndRankingCard(
          ctx,
          PAD,
          y,
          INNER_W,
          monthRankingH,
          view,
          topGames[0],
          heroImg,
          monthRunners,
          coverImages.slice(1, 7),
          glowRgb,
          tk
        );
        y += monthRankingH + GAP;
      }

      // Monthly Row 3: Equal-Height 7:5 Split (Left: Side-by-side W1..W5 & Weekdays; Right: Appreciation Overview)
      drawMonthlyRhythmDualCard(ctx, PAD, y, col7W, monthRhythmAppSplitH, view, tk);
      drawMonthlyAppreciationCard(ctx, PAD + col7W + GAP, y, col5W, monthRhythmAppSplitH, view, addedThumbs, tk);
      y += monthRhythmAppSplitH + GAP;

      // Monthly Row 4: Full-Width Consistent Studio & Thematic Tag Imprint
      if (periodPortraitH > 0) {
        drawPeriodPortraitFullCard(ctx, PAD, y, INNER_W, periodPortraitH, view, '本月', tk);
        y += periodPortraitH + GAP;
      }
    }

    // 5. Editorial Footer Colophon
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('POTATOVN PLAY REPORT  ·  PERSONAL VISUAL NOVEL ALMANAC', PAD + 4, y + 16);

    const stamp = `离线生成于 ${(dataset && dataset.today) || new Date().toISOString().slice(0, 10)}`;
    ctx.textAlign = 'right';
    ctx.fillText(stamp, PAD + INNER_W - 4, y + 16);
    ctx.textAlign = 'left';

    return canvas.toDataURL('image/png');
  }

  /* ================= MASTHEAD & KPIS ================= */

  function drawMasthead(ctx, x, y, w, h, view, glowRgb, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 20);

    ctx.save();
    roundRectPath(ctx, x, y, w, h, 20);
    ctx.clip();
    const g = ctx.createRadialGradient(x + w - 110, y + h / 2, 10, x + w - 110, y + h / 2, 260);
    g.addColorStop(0, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, ${tk.glowAlpha})`);
    g.addColorStop(1, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);

    const wmText = view.mode === 'year'
      ? String(view.anchor)
      : (view.mode === 'month' ? String(view.anchor).replace('-', '.') : 'WEEKLY');
    ctx.font = `800 64px ${FONT_SANS}`;
    const wmWidth = ctx.measureText(wmText).width;
    ctx.fillStyle = tk.watermark;
    ctx.textAlign = 'right';
    ctx.fillText(wmText, x + w - 22, y + h - 22);
    ctx.textAlign = 'left';
    ctx.restore();

    const modeTag = view.mode === 'week'
      ? 'POTATOVN · WEEKLY BRIEF'
      : (view.mode === 'year' ? 'POTATOVN · ANNUAL ALMANAC' : 'POTATOVN · MONTHLY REPORT');
    const pillW = drawPill(ctx, modeTag, x + 24, y + 18, tk.accent, tk.accentSoft, 10.5, 20);

    const safeTextMaxW = Math.max(360, w - 48 - wmWidth - 26);

    ctx.font = `400 12px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(ellipsize(ctx, view.periodSubtitle || '', Math.max(200, w - 48 - pillW - 14)), x + 24 + pillW + 10, y + 32);

    ctx.font = `700 28px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(ellipsize(ctx, view.periodTitle || '游玩报告', safeTextMaxW), x + 24, y + 72);

    ctx.font = `400 13px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    const lines = wrapLines(ctx, view.headlineInsight || '', safeTextMaxW, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, x + 24, y + 98 + idx * 18);
    });
  }

  function drawKpiStrip(ctx, x, y, w, h, gap, view, tk) {
    const kpiW = (w - gap * 3) / 4;
    const kpi = view.kpi || {};
    const tDur = fmtBigDur(kpi.totalMinutes);
    const aDur = fmtBigDur(kpi.activeDailyAvgMinutes);
    const prevLbl = view.mode === 'week' ? '上周' : (view.mode === 'year' ? '去年' : '上月');

    const items = [
      {
        label: '总游玩时长',
        badge: kpi.deltaText || '持平',
        badgeDir: kpi.deltaDirection || 'flat',
        val: tDur.val,
        unit: tDur.unit,
        sub: `${(kpi.totalMinutes || 0).toLocaleString()} 分钟 · ${prevLbl} ${fmtDur(kpi.prevTotalMinutes)}`
      },
      {
        label: '活跃日均时长',
        badge: '真实强度',
        badgeDir: 'flat',
        val: aDur.val,
        unit: `${aDur.unit}/活跃日`,
        sub: `自然日均 ${fmtDur(kpi.calendarDailyAvgMinutes)}（按 ${kpi.elapsedCalendarDays || 0} 天）`
      },
      {
        label: '活跃与连续打卡',
        badge: `连续 ${kpi.longestStreakDays || 0} 天`,
        badgeDir: 'flat',
        val: String(kpi.activeDays || 0),
        unit: '天活跃',
        sub: kpi.longestStreakDays > 0 ? `连续区间 ${kpi.streakRangeText}` : '暂无连续记录'
      },
      {
        label: '作品涉猎与完结',
        badge: `通关 ${kpi.completedInPeriodCount || 0} 部`,
        badgeDir: kpi.completedInPeriodCount > 0 ? 'up' : 'flat',
        val: String(kpi.playedGamesCount || 0),
        unit: '部作品',
        sub: `本期新入库 ${kpi.newAddedCount || 0} 部作品`
      }
    ];

    items.forEach((item, i) => {
      const kx = x + i * (kpiW + gap);
      drawBentoCard(ctx, kx, y, kpiW, h, tk, 16);

      let bFg = tk.textSecondary, bBg = tk.track;
      if (item.badgeDir === 'up') { bFg = tk.upFg; bBg = tk.upBg; }
      else if (item.badgeDir === 'down') { bFg = tk.downFg; bBg = tk.downBg; }

      ctx.font = `600 10.5px ${FONT_SANS}`;
      const badgeText = ellipsize(ctx, item.badge, kpiW * 0.48);
      const bw = ctx.measureText(badgeText).width + 17;
      drawPill(ctx, badgeText, kx + kpiW - 14 - bw, y + 11, bFg, bBg, 10.5, 19);

      ctx.font = `600 12px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.fillText(ellipsize(ctx, item.label, Math.max(48, kpiW - bw - 36)), kx + 16, y + 25);

      ctx.font = `500 12px ${FONT_SANS}`;
      const unitW = ctx.measureText(item.unit).width;
      const maxValLineW = kpiW - 32;
      let valFontSize = 26;
      ctx.font = `700 ${valFontSize}px ${FONT_SANS}`;
      let vw = ctx.measureText(item.val).width;
      while (vw + unitW + 6 > maxValLineW && valFontSize > 18) {
        valFontSize -= 2;
        ctx.font = `700 ${valFontSize}px ${FONT_SANS}`;
        vw = ctx.measureText(item.val).width;
      }

      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(item.val, kx + 16, y + 64);

      ctx.font = `500 12px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(ellipsize(ctx, item.unit, Math.max(30, maxValLineW - vw - 5)), kx + 16 + vw + 5, y + 63);

      ctx.font = `400 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(ellipsize(ctx, item.sub, kpiW - 30), kx + 16, y + 89);
    });
  }

  /* ================= WEEKLY & MONTHLY UNIFIED SECTIONS ================= */

  function drawChartLegendRow(ctx, games, startX, endX, baselineY, tk) {
    let lx = startX;
    const shown = (games || []).slice(0, 5);
    const items = shown.map(g => ({
      color: tk.palette[g.colorIndex] || tk.palette[0],
      label: g.title
    }));
    if ((games || []).length > 5) {
      items.push({
        color: tk.palette[5],
        label: `其余 ${games.length - 5} 部作品`
      });
    }

    const maxItemW = Math.max(76, Math.floor((endX - startX) / Math.max(1, items.length)) - 22);
    items.forEach(item => {
      ctx.font = `500 10.5px ${FONT_SANS}`;
      const name = ellipsize(ctx, item.label, maxItemW);
      const itemTotalW = 12 + ctx.measureText(name).width + 14;
      if (lx + itemTotalW > endX + 6) return;

      roundRectPath(ctx, lx, baselineY - 7.5, 7.5, 7.5, 2);
      ctx.fillStyle = item.color;
      ctx.fill();

      ctx.fillStyle = tk.textSecondary;
      ctx.fillText(name, lx + 11.5, baselineY);
      lx += itemTotalW;
    });
  }

  function drawWeeklyRhythmCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('本周每日节奏', x + 20, y + 28);

    const tag = '自然周 · 7 Days';
    ctx.font = `600 10.5px ${FONT_SANS}`;
    const tw = ctx.measureText(tag).width + 17;
    drawPill(ctx, tag, x + w - 18 - tw, y + 13, tk.textSecondary, tk.track, 10.5, 19);

    // 3-item Weekly Pulse Strip
    const days = view.days || [];
    const peakDay = [...days].sort((a, b) => (b.totalMinutes || 0) - (a.totalMinutes || 0))[0];
    const weekdayMins = days.filter(d => d.weekdayIndex < 5).reduce((s, d) => s + (d.totalMinutes || 0), 0);
    const weekendMins = days.filter(d => d.weekdayIndex >= 5).reduce((s, d) => s + (d.totalMinutes || 0), 0);
    const splitText = weekendMins > 0 && weekdayMins > 0
      ? `平日 ${fmtCompact(weekdayMins)} · 周末 ${fmtCompact(weekendMins)}`
      : (weekendMins > 0 ? `集中于周末 (${fmtCompact(weekendMins)})` : `集中于工作日 (${fmtCompact(weekdayMins)})`);

    const pulses = [
      { lbl: '单日最高投入', val: peakDay && peakDay.totalMinutes > 0 ? `${peakDay.label} · ${fmtDur(peakDay.totalMinutes)}` : '暂无峰值' },
      { lbl: '时段重心分布', val: splitText },
      { lbl: '活跃打卡节奏', val: `${view.kpi.activeDays} / ${view.kpi.elapsedCalendarDays} 天已打卡` }
    ];

    const pGap = 8;
    const pW = (w - 40 - pGap * 2) / 3;
    pulses.forEach((p, idx) => {
      const px = x + 20 + idx * (pW + pGap);
      drawSubtleTile(ctx, px, y + 44, pW, 46, tk, 10);
      ctx.font = `500 10px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(p.lbl, px + 10, y + 60);
      ctx.font = `680 12px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, p.val, pW - 18), px + 10, y + 79);
    });

    // 7-Day Stacked Plot with Left Y-Axis Gutter
    const axisGutter = 42;
    const plotX = x + 20 + axisGutter;
    const plotW = w - 40 - axisGutter;
    const plotTop = y + 118;
    const baseY = y + h - 82;
    const plotH = Math.max(100, baseY - plotTop);
    const maxMins = Math.max(60, ...days.map(d => d.totalMinutes || 0));

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop + plotH / 2, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(fmtCompact(maxMins), plotX - 6, plotTop + 3);
    ctx.fillText(fmtCompact(Math.round(maxMins / 2)), plotX - 6, plotTop + plotH / 2 + 3);
    ctx.textAlign = 'left';

    const slotW = plotW / Math.max(1, days.length);
    const barW = Math.min(42, slotW * 0.56);

    days.forEach((d, idx) => {
      const cx = plotX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;

      if (d.totalMinutes > 0 && !d.isFuture) {
        const totalBarH = Math.max(6, (d.totalMinutes / maxMins) * plotH);
        let curBottom = baseY;
        d.breakdown.forEach((seg, sIdx) => {
          const segH = (seg.minutes / d.totalMinutes) * totalBarH;
          curBottom -= segH;
          const isTop = sIdx === d.breakdown.length - 1;
          roundRectPath(ctx, bx, curBottom, barW, Math.max(2, segH - 0.8), isTop ? [6, 6, 2, 2] : 2);
          ctx.fillStyle = tk.palette[seg.colorIndex] || tk.palette[5];
          ctx.fill();
        });

        ctx.font = `650 10.5px ${FONT_SANS}`;
        ctx.fillStyle = d.totalMinutes === maxMins ? tk.accent : tk.textSecondary;
        ctx.textAlign = 'center';
        ctx.fillText(fmtCompact(d.totalMinutes), cx, baseY - totalBarH - 6);
        ctx.textAlign = 'left';
      } else if (!d.isFuture) {
        roundRectPath(ctx, cx - barW * 0.4, baseY - 3, barW * 0.8, 3, 2);
        ctx.fillStyle = tk.track;
        ctx.fill();
      } else {
        drawDashedHLine(ctx, cx - barW * 0.36, cx + barW * 0.36, baseY - 1, tk.border);
      }

      ctx.font = `${d.isToday ? '700' : '500'} 11px ${FONT_SANS}`;
      ctx.fillStyle = d.isToday ? tk.accent : tk.textMuted;
      ctx.textAlign = 'center';
      ctx.fillText(d.label, cx, baseY + 17);
      ctx.textAlign = 'left';
    });

    // Complete Legend + Rhythm Footer Strip
    drawChartLegendRow(ctx, view.games, x + 20, x + w - 20, y + h - 42, tk);

    drawSubtleTile(ctx, x + 20, y + h - 32, w - 40, 22, tk, 7);
    drawDot(ctx, x + 30, y + h - 21, 3, tk.accent);
    ctx.font = `400 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, view.rhythmComment || '', w - 64), x + 38, y + h - 17);
  }

  function drawPeriodStackedBarsCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('当月每日游玩足迹', x + 22, y + 28);

    const days = view.days || [];
    ctx.font = `400 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(`全月 ${days.length} 天游玩密度与主力作品构成`, x + w - 22, y + 28);
    ctx.textAlign = 'left';

    if (days.length === 0) return;

    const axisGutter = 42;
    const plotX = x + 22 + axisGutter;
    const plotW = w - 44 - axisGutter;
    const plotTop = y + 52;
    const plotH = h - 104;
    const baseY = plotTop + plotH;
    const maxMins = Math.max(60, ...days.map(d => d.totalMinutes || 0));

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop + plotH / 2, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(fmtCompact(maxMins), plotX - 6, plotTop + 3);
    ctx.fillText(fmtCompact(Math.round(maxMins / 2)), plotX - 6, plotTop + plotH / 2 + 3);
    ctx.textAlign = 'left';

    const slotW = plotW / days.length;
    const barW = Math.min(18, slotW * 0.66);

    days.forEach((d, idx) => {
      const cx = plotX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;

      if (d.totalMinutes > 0 && !d.isFuture) {
        const totalBarH = Math.max(6, (d.totalMinutes / maxMins) * plotH);
        let curBottom = baseY;
        d.breakdown.forEach((seg, sIdx) => {
          const segH = (seg.minutes / d.totalMinutes) * totalBarH;
          curBottom -= segH;
          const isTop = sIdx === d.breakdown.length - 1;
          roundRectPath(ctx, bx, curBottom, barW, Math.max(2, segH - 0.8), isTop ? [4.5, 4.5, 1.5, 1.5] : 1.5);
          ctx.fillStyle = tk.palette[seg.colorIndex] || tk.palette[5];
          ctx.fill();
        });
      } else if (!d.isFuture) {
        roundRectPath(ctx, cx - barW * 0.4, baseY - 3, barW * 0.8, 3, 2);
        ctx.fillStyle = tk.track;
        ctx.fill();
      }

      const showLbl = d.dayOfMonth === 1 || d.dayOfMonth % 3 === 0 || idx === days.length - 1 || d.isToday;
      if (showLbl) {
        ctx.font = `${d.isToday ? '700' : '500'} 10.5px ${FONT_SANS}`;
        ctx.fillStyle = d.isToday ? tk.accent : tk.textMuted;
        ctx.textAlign = 'center';
        ctx.fillText(String(d.dayOfMonth), cx, baseY + 16);
        ctx.textAlign = 'left';
      }
    });

    drawChartLegendRow(ctx, view.games, x + 22, x + w - 22, y + h - 15, tk);
  }

  function drawPeriodMonthCalendarCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const cs = tk.calTheme;

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('当月每日游玩足迹 · 月历热力图', x + 22, y + 28);

    const days = view.days || [];
    ctx.font = `400 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(`全月 ${days.length} 天游玩密度与主力作品构成`, x + w - 22, y + 28);
    ctx.textAlign = 'left';

    if (days.length === 0) return;

    const padX = 22;
    const innerW = w - padX * 2;
    const colGap = 6;
    const leadPads = days[0].weekdayIndex || 0;
    const numRows = Math.max(4, Math.ceil((leadPads + days.length) / 7));
    const rowGap = numRows >= 6 ? 4.5 : 5.5;
    const cellW = (innerW - colGap * 6) / 7;

    // Weekday Headers (subtle tint on Sat/Sun)
    const wdLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const wdY = y + 48;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    wdLabels.forEach((lbl, col) => {
      ctx.fillStyle = col >= 5 ? cs.wdWeekend : tk.textMuted;
      ctx.fillText(lbl, x + padX + col * (cellW + colGap) + cellW / 2, wdY);
    });
    ctx.textAlign = 'left';

    const gridTop = y + 56;
    const gridBottom = y + h - 34;
    const gridH = Math.max(100, gridBottom - gridTop);
    const cellH = (gridH - rowGap * (numRows - 1)) / numRows;

    const top5Ids = new Set((view.games || []).slice(0, 5).map(g => g.id));
    const hrsWeights = [500, 560, 600, 660, 700];
    const hrsAlphas = [0.6, 0.84, 0.90, 0.96, 1.0];

    days.forEach((d, idx) => {
      const slot = leadPads + idx;
      const col = slot % 7;
      const row = Math.floor(slot / 7);
      const cx = x + padX + col * (cellW + colGap);
      const cy = gridTop + row * (cellH + rowGap);

      const isActive = !d.isFuture && d.totalMinutes > 0;
      const lvl = d.isFuture ? 0 : Math.max(0, Math.min(4, d.level || 0));

      const grouped = [];
      if (isActive) {
        let otherMins = 0;
        (d.breakdown || []).forEach(sl => {
          if (!sl || sl.minutes <= 0) return;
          if (top5Ids.has(sl.id)) grouped.push({ minutes: sl.minutes, colorIndex: sl.colorIndex });
          else otherMins += sl.minutes;
        });
        if (otherMins > 0) grouped.push({ minutes: otherMins, colorIndex: 5 });
      }

      if (d.isFuture) {
        ctx.save();
        roundRectPath(ctx, cx, cy, cellW, cellH, 8);
        ctx.strokeStyle = cs.futureBorder;
        ctx.lineWidth = 1;
        ctx.setLineDash([3.5, 3]);
        ctx.stroke();
        ctx.restore();
      } else {
        roundRectPath(ctx, cx, cy, cellW, cellH, 8);
        ctx.fillStyle = cs.fills[lvl];
        ctx.fill();
        ctx.lineWidth = d.isToday ? 1.4 : 1;
        ctx.strokeStyle = d.isToday ? cs.todayBorder : cs.borders[lvl];
        ctx.stroke();
      }

      // Left 2.8px primary game accent bar
      if (isActive && grouped.length > 0) {
        const leadColor = tk.palette[grouped[0].colorIndex] || tk.palette[5];
        roundRectPath(ctx, cx + 1, cy + 3.5, 2.8, Math.max(6, cellH - 7), [0, 2, 2, 0]);
        ctx.fillStyle = leadColor;
        ctx.fill();
      }

      const midY = cy + cellH / 2;

      // Left: Day number (+ subtle accent dot for Today)
      ctx.textBaseline = 'middle';
      ctx.font = `${d.isToday ? '750' : (isActive ? '650' : '560')} 11px ${FONT_SANS}`;
      ctx.fillStyle = d.isToday ? tk.accent : (d.isFuture ? cs.futureText : cs.texts[lvl]);
      ctx.fillText(String(d.dayOfMonth), cx + 9.5, midY + 0.5);
      if (d.isToday) {
        const numW = ctx.measureText(String(d.dayOfMonth)).width;
        drawDot(ctx, cx + 9.5 + numW + 5, midY, 2.3, tk.accent);
      }

      // Right: Compact hours + ringed micro-capsule with colored game dots
      if (isActive) {
        const hrsText = fmtCompact(d.totalMinutes);
        ctx.font = `${hrsWeights[lvl]} 10.5px ${FONT_SANS}`;
        ctx.fillStyle = cs.texts[lvl];
        ctx.globalAlpha = hrsAlphas[lvl];
        ctx.textAlign = 'right';
        ctx.fillText(hrsText, cx + cellW - 8, midY + 0.5);
        const hrsW = ctx.measureText(hrsText).width;
        ctx.textAlign = 'left';
        ctx.globalAlpha = 1;

        const slices = grouped.slice(0, 3);
        if (slices.length > 0) {
          const dotR = 2.4;
          const dotStep = 7;
          const pillW = slices.length * dotStep + 5;
          const pillH = 11;
          const pillX = cx + cellW - 8 - hrsW - 5 - pillW;
          if (pillX > cx + 28) {
            roundRectPath(ctx, pillX, midY - pillH / 2, pillW, pillH, 999);
            ctx.fillStyle = cs.pipBg;
            ctx.fill();
            ctx.lineWidth = 0.8;
            ctx.strokeStyle = cs.pipBorder;
            ctx.stroke();

            slices.forEach((sl, sIdx) => {
              const dc = tk.palette[sl.colorIndex] || tk.palette[5];
              drawDot(ctx, pillX + 5 + sIdx * dotStep, midY, dotR, dc);
            });
          }
        }
      }
      ctx.textBaseline = 'alphabetic';
    });

    // Bottom Unified Footer: Full-width Game Legend (No redundant scale)
    const footY = y + h - 14;
    drawChartLegendRow(ctx, view.games, x + padX, x + w - padX, footY, tk);
  }

  /**
   * Unified Hero + Single-Column Integrated Ranking Card (used in Weekly Right Col).
   */
  function drawUnifiedRankingSideCard(ctx, x, y, w, h, cardTitle, heroKicker, view, hero, heroImg, runners, runnerImgs, glowRgb, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.save();
    roundRectPath(ctx, x, y, w, h, 18);
    ctx.clip();
    const grad = ctx.createRadialGradient(x + 90, y + 90, 10, x + 90, y + 90, 260);
    grad.addColorStop(0, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, ${tk.glowAlpha})`);
    grad.addColorStop(1, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, 240);
    ctx.restore();

    const padX = 18;
    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(cardTitle, x + padX, y + 28);

    const countTag = `共 ${(view.games || []).length} 部`;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    const ctw = ctx.measureText(countTag).width + 17;
    drawPill(ctx, countTag, x + w - padX - ctw, y + 13, tk.textSecondary, tk.track, 10.5, 19);

    if (!hero) return;

    // 1. Featured #01 Hero Box
    const heroBoxY = y + 46;
    const heroBoxH = 168;
    const innerW = w - padX * 2;
    drawSubtleTile(ctx, x + padX, heroBoxY, innerW, heroBoxH, tk, 13);

    const cw = 102;
    const ch = 144;
    drawCoverImage(ctx, heroImg, hero.title, x + padX + 12, heroBoxY + 12, cw, ch, 9, tk);

    const mx = x + padX + 128;
    const mw = innerW - 142;
    drawPill(ctx, heroKicker, mx, heroBoxY + 12, tk.gold, tk.goldSoft, 10, 19);

    ctx.font = `700 16.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    const titleLines = wrapLines(ctx, hero.title, mw, 2);
    titleLines.forEach((ln, idx) => {
      ctx.fillText(ln, mx, heroBoxY + 50 + idx * 20);
    });

    const metaY = heroBoxY + 50 + titleLines.length * 20;
    ctx.font = `400 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, `${hero.developer} · 活跃 ${hero.activeDays} 天`, mw), mx, metaY);

    let px = mx;
    px += drawStatusBadgePill(ctx, hero, px, metaY + 8, tk) + 6;
    if (hero.ratingValue && hero.ratingValue > 0) {
      const rType = hero.ratingIsPersonal ? '个人' : '综合';
      drawPill(ctx, `★ ${Number(hero.ratingValue).toFixed(1)} ${rType}`, px, metaY + 8, tk.gold, tk.goldSoft, 10, 18);
    }

    // Bottom share bar inside #01 Hero Box
    const shareY = heroBoxY + heroBoxH - 22;
    ctx.font = `700 17px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(fmtDur(hero.minutes), mx, shareY);

    ctx.font = `500 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.textAlign = 'right';
    ctx.fillText(`占本期 ${fmtPct(hero.shareRatio)}`, x + padX + innerW - 14, shareY);
    ctx.textAlign = 'left';

    roundRectPath(ctx, mx, heroBoxY + heroBoxH - 12, mw, 5.5, 99);
    ctx.fillStyle = tk.track;
    ctx.fill();

    const heroRatio = Math.max(0, Math.min(1, hero.shareRatio || 0));
    if (heroRatio > 0) {
      roundRectPath(ctx, mx, heroBoxY + heroBoxH - 12, Math.max(5, mw * heroRatio), 5.5, 99);
      ctx.fillStyle = tk.palette[0];
      ctx.fill();
    }

    // 2. Runner-up Single-Column Integrated Rows (#02..#07) OR Solo Immersion Summary
    let curY = heroBoxY + heroBoxH + 14;
    if (runners && runners.length > 0) {
      runners.forEach((g, idx) => {
        const barColor = tk.palette[g.colorIndex] || tk.palette[0];
        drawSingleIntegratedGameTile(ctx, x + padX, curY, innerW, 66, g, runnerImgs[idx], barColor, tk);
        curY += 66 + 8;
      });
    } else {
      drawSubtleTile(ctx, x + padX, curY, innerW, 56, tk, 11);
      ctx.font = `650 12.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText('100% 专一沉浸周期', x + padX + 14, curY + 23);
      ctx.font = `400 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(`单作活跃日均 ${fmtDur(Math.round(hero.minutes / Math.max(1, hero.activeDays)))} · 独享本期全部推作时光`, x + padX + 14, curY + 42);
    }
  }

  /**
   * Monthly Full-Width Editorial Hero Banner + 2-Column Integrated Ranking Card.
   * Adapts tightly to any game count (1..7+ games) with zero empty black void.
   */
  function drawMonthlyHeroAndRankingCard(ctx, x, y, w, h, view, hero, heroImg, runners, runnerImgs, glowRgb, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.save();
    roundRectPath(ctx, x, y, w, h, 18);
    ctx.clip();
    const grad = ctx.createRadialGradient(x + 120, y + 90, 10, x + 120, y + 90, 320);
    grad.addColorStop(0, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, ${tk.glowAlpha})`);
    grad.addColorStop(1, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, 240);
    ctx.restore();

    const padX = 20;
    const innerW = w - padX * 2;

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('本月主打与作品排行', x + padX, y + 28);

    const countTag = `共 ${(view.games || []).length} 部参演`;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    const ctw = ctx.measureText(countTag).width + 17;
    drawPill(ctx, countTag, x + w - padX - ctw, y + 13, tk.textSecondary, tk.track, 10.5, 19);

    if (!hero) return;

    // 1. Wide Editorial #01 Hero Banner (Left: Cover + Title + Share Bar | Right: 3 Focus Metric Tiles)
    const heroBoxY = y + 46;
    const heroBoxH = 168;
    drawSubtleTile(ctx, x + padX, heroBoxY, innerW, heroBoxH, tk, 14);

    const leftZoneW = Math.round(innerW * 0.59);
    const rightZoneX = x + padX + leftZoneW + 18;
    const rightZoneW = innerW - leftZoneW - 32;

    drawCoverImage(ctx, heroImg, hero.title, x + padX + 14, heroBoxY + 12, 102, 144, 9, tk);

    const mx = x + padX + 130;
    const mw = leftZoneW - 134;
    drawPill(ctx, '#01 本月主打', mx, heroBoxY + 12, tk.gold, tk.goldSoft, 10, 19);

    ctx.font = `700 17px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    const titleLines = wrapLines(ctx, hero.title, mw, 2);
    titleLines.forEach((ln, idx) => {
      ctx.fillText(ln, mx, heroBoxY + 50 + idx * 21);
    });

    const metaY = heroBoxY + 50 + titleLines.length * 21;
    ctx.font = `400 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, `${hero.developer} · 本月活跃 ${hero.activeDays} 天`, mw), mx, metaY);

    let px = mx;
    px += drawStatusBadgePill(ctx, hero, px, metaY + 8, tk) + 6;
    if (hero.ratingValue && hero.ratingValue > 0) {
      const rType = hero.ratingIsPersonal ? '个人' : '综合';
      drawPill(ctx, `★ ${Number(hero.ratingValue).toFixed(1)} ${rType}`, px, metaY + 8, tk.gold, tk.goldSoft, 10, 18);
    }

    const shareY = heroBoxY + heroBoxH - 22;
    ctx.font = `700 18px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(fmtDur(hero.minutes), mx, shareY);

    ctx.font = `500 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.textAlign = 'right';
    ctx.fillText(`占全月 ${fmtPct(hero.shareRatio)}`, mx + mw, shareY);
    ctx.textAlign = 'left';

    roundRectPath(ctx, mx, heroBoxY + heroBoxH - 12, mw, 5.5, 99);
    ctx.fillStyle = tk.track;
    ctx.fill();

    const heroRatio = Math.max(0, Math.min(1, hero.shareRatio || 0));
    if (heroRatio > 0) {
      roundRectPath(ctx, mx, heroBoxY + heroBoxH - 12, Math.max(5, mw * heroRatio), 5.5, 99);
      ctx.fillStyle = tk.palette[0];
      ctx.fill();
    }

    // Vertical divider & 3 Focus Tiles on right side of #01 Banner
    ctx.strokeStyle = tk.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + padX + leftZoneW + 4, heroBoxY + 16);
    ctx.lineTo(x + padX + leftZoneW + 4, heroBoxY + heroBoxH - 16);
    ctx.stroke();

    const fGap = 8;
    const halfFW = (rightZoneW - fGap) / 2;
    const topTileY = heroBoxY + 16;
    const tileH = 64;

    // Focus Tile 1: Active daily avg
    roundRectPath(ctx, rightZoneX, topTileY, halfFW, tileH, 10);
    ctx.fillStyle = tk.card;
    ctx.fill();
    ctx.strokeStyle = tk.border;
    ctx.stroke();
    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('单作活跃日均', rightZoneX + 11, topTileY + 18);
    ctx.font = `700 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(fmtDur(Math.round(hero.minutes / Math.max(1, hero.activeDays))), rightZoneX + 11, topTileY + 39);
    ctx.font = `400 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('主打作品日均强度', rightZoneX + 11, topTileY + 54);

    // Focus Tile 2: Active days coverage
    const f2X = rightZoneX + halfFW + fGap;
    const totalActiveDays = Math.max(1, (view.kpi && view.kpi.activeDays) || 1);
    const covPct = Math.round((hero.activeDays / totalActiveDays) * 100);
    roundRectPath(ctx, f2X, topTileY, halfFW, tileH, 10);
    ctx.fillStyle = tk.card;
    ctx.fill();
    ctx.strokeStyle = tk.border;
    ctx.stroke();
    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('当月陪伴密度', f2X + 11, topTileY + 18);
    ctx.font = `700 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(`${hero.activeDays} / ${totalActiveDays} 天`, f2X + 11, topTileY + 39);
    ctx.font = `400 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(`覆盖 ${covPct}% 活跃日`, f2X + 11, topTileY + 54);

    // Focus Tile 3: Lead Studio (span 2)
    const botTileY = topTileY + tileH + fGap;
    roundRectPath(ctx, rightZoneX, botTileY, rightZoneW, tileH, 10);
    ctx.fillStyle = tk.card;
    ctx.fill();
    ctx.strokeStyle = tk.border;
    ctx.stroke();
    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('主创制作会社', rightZoneX + 11, botTileY + 18);
    ctx.font = `700 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(ellipsize(ctx, hero.developer || '未知会社', rightZoneW - 22), rightZoneX + 11, botTileY + 39);
    ctx.font = `400 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    const subLead = (view.games || []).length === 1
      ? '独享本月全部推作时光'
      : `领衔本月 ${(view.games || []).length} 部涉猎作品`;
    ctx.fillText(subLead, rightZoneX + 11, botTileY + 54);

    // 2. 2-Column Runner-Up Ranking (#02..#07)
    if (runners && runners.length > 0) {
      const divY = heroBoxY + heroBoxH + 14;
      drawSolidHLine(ctx, x + padX, x + w - padX, divY, tk.border);
      drawCompactTwoColRows(ctx, x + padX, divY + 14, innerW, runners, runnerImgs, false, tk);
    }
  }

  /**
   * Consistent Full-Width Period Studio & Thematic Tag Imprint Card (used in Weekly & Monthly posters).
   */
  function drawPeriodPortraitFullCard(ctx, x, y, w, h, view, periodWord, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const padX = 20;
    const innerW = w - padX * 2;
    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(`${periodWord}会社与题材印记`, x + padX, y + 27);

    const rightBadge = `会社 ${(view.studios || []).length} 家 · 题材 ${(view.tags || []).length} 项`;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    const rbw = ctx.measureText(rightBadge).width + 17;
    drawPill(ctx, rightBadge, x + w - padX - rbw, y + 13, tk.textSecondary, tk.track, 10.5, 19);

    const leftColW = Math.round(innerW * 0.43);
    const divX = x + padX + leftColW + 18;
    const rightColX = divX + 18;
    const rightColW = x + w - padX - rightColX;

    // Vertical divider
    ctx.strokeStyle = tk.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(divX, y + 42);
    ctx.lineTo(divX, y + h - 16);
    ctx.stroke();

    // Left: Top Studios (1..3)
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('主创会社投入', x + padX, y + 50);

    const studios = (view.studios || []).slice(0, 3);
    if (studios.length === 0) {
      ctx.font = `400 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(`${periodWord}作品暂未登记制作会社`, x + padX, y + 76);
    } else {
      studios.forEach((s, idx) => {
        const sy = y + 63 + idx * 38;
        const stColor = tk.entityPalette[idx % tk.entityPalette.length];

        drawDot(ctx, x + padX + 4, sy + 7, 3.2, stColor);

        const metaStr = `${fmtDur(s.minutes)} · 占 ${fmtPct(s.shareRatio)}`;
        ctx.font = `500 11px ${FONT_SANS}`;
        const metaW = ctx.measureText(metaStr).width;

        ctx.font = `650 12px ${FONT_SANS}`;
        ctx.fillStyle = tk.textPrimary;
        ctx.fillText(ellipsize(ctx, `${idx + 1}. ${s.name} 《${s.representativeGame}》`, leftColW - metaW - 22), x + padX + 12, sy + 11);

        ctx.font = `500 11px ${FONT_SANS}`;
        ctx.fillStyle = tk.textSecondary;
        ctx.textAlign = 'right';
        ctx.fillText(metaStr, x + padX + leftColW, sy + 11);
        ctx.textAlign = 'left';

        roundRectPath(ctx, x + padX, sy + 19, leftColW, 4.5, 99);
        ctx.fillStyle = tk.track;
        ctx.fill();

        const trueShare = Math.max(0, Math.min(1, s.shareRatio || 0));
        if (trueShare > 0) {
          roundRectPath(ctx, x + padX, sy + 19, Math.max(4, leftColW * trueShare), 4.5, 99);
          ctx.fillStyle = stColor;
          ctx.fill();
        }
      });
    }

    // Right: Weighted Thematic Tag Capsules
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('高频题材 Tag 画像', rightColX, y + 50);

    const tags = (view.tags || []).slice(0, 10);
    if (tags.length === 0) {
      ctx.font = `400 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(`${periodWord}作品暂未包含题材标签`, rightColX, y + 76);
    } else {
      let cx = rightColX;
      let cy = y + 62;
      tags.forEach((t, idx) => {
        ctx.font = `600 11px ${FONT_SANS}`;
        const hasDot = idx < 4;
        const maxLabelW = Math.max(48, rightColW - (hasDot ? 32 : 24));
        const label = ellipsize(ctx, `#${t.name}  ${fmtCompact(t.minutes)}`, maxLabelW);
        const tw = ctx.measureText(label).width + (hasDot ? 28 : 19);
        if (cx + tw > rightColX + rightColW) {
          cx = rightColX;
          cy += 30;
        }
        if (cy + 23 <= y + h - 10) {
          const isTop = idx < 3;
          roundRectPath(ctx, cx, cy, tw, 23, 999);
          ctx.fillStyle = isTop ? tk.accentSoft : tk.cardSubtle;
          ctx.fill();
          if (!isTop) {
            ctx.lineWidth = 1;
            ctx.strokeStyle = tk.border;
            ctx.stroke();
          }
          if (hasDot) {
            const dotColor = tk.entityPalette[(idx + 2) % tk.entityPalette.length];
            drawDot(ctx, cx + 11, cy + 11.5, 3, dotColor);
          }
          ctx.fillStyle = isTop ? tk.accent : tk.textPrimary;
          ctx.fillText(label, cx + (hasDot ? 18 : 9.5), cy + 15.5);
          cx += tw + 7;
        }
      });
    }
  }

  function drawSingleIntegratedGameTile(ctx, tx, ty, tileW, tileH, g, img, barColor, tk) {
    drawSubtleTile(ctx, tx, ty, tileW, tileH, tk, 11);

    ctx.font = `700 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(`#${String(g.rank).padStart(2, '0')}`, tx + 10, ty + 37);

    drawCoverImage(ctx, img, g.title, tx + 38, ty + 8, 36, 50, 6, tk);

    const textX = tx + 84;
    const rightEdge = tx + tileW - 12;

    const durStr = fmtDur(g.minutes);
    ctx.font = `700 12.5px ${FONT_SANS}`;
    const durW = ctx.measureText(durStr).width;
    ctx.fillStyle = tk.textPrimary;
    ctx.textAlign = 'right';
    ctx.fillText(durStr, rightEdge, ty + 22);
    ctx.textAlign = 'left';

    drawDot(ctx, textX + 3.5, ty + 18, 3.2, barColor);

    const statusText = g.completedInPeriod ? '本期通关' : (g.playStatusLabel || '未标记');
    ctx.font = `600 10px ${FONT_SANS}`;
    const badgeW = ctx.measureText(statusText).width + 22;
    const fullTitleSpace = Math.max(40, (rightEdge - durW - 10) - (textX + 11));
    const showInlineBadge = (fullTitleSpace - badgeW - 6) >= 48;
    const maxTitleW = showInlineBadge ? (fullTitleSpace - badgeW - 6) : fullTitleSpace;

    ctx.font = `650 12.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    const cleanTitle = ellipsize(ctx, g.title, maxTitleW);
    ctx.fillText(cleanTitle, textX + 11, ty + 22);
    const actualTitleW = ctx.measureText(cleanTitle).width;

    if (showInlineBadge) {
      drawStatusBadgePill(ctx, g, textX + 11 + actualTitleW + 6, ty + 9, tk);
    }

    const ratingNote = g.ratingValue ? ` · ★ ${Number(g.ratingValue).toFixed(1)}` : '';
    ctx.font = `400 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(ellipsize(ctx, `${g.developer} · 活跃 ${g.activeDays} 天${ratingNote}`, tileW - 160), textX, ty + 40);

    ctx.font = `500 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(`占 ${fmtPct(g.shareRatio)}`, rightEdge, ty + 40);
    ctx.textAlign = 'left';

    const barW = rightEdge - textX;
    roundRectPath(ctx, textX, ty + 51, barW, 4, 99);
    ctx.fillStyle = tk.track;
    ctx.fill();

    const trueRatio = Math.max(0, Math.min(1, g.shareRatio || 0));
    if (trueRatio > 0) {
      roundRectPath(ctx, textX, ty + 51, Math.max(3.5, barW * trueRatio), 4, 99);
      ctx.fillStyle = barColor;
      ctx.fill();
    }
  }

  function drawMonthlyRhythmDualCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const padX = 18;
    const innerW = w - padX * 2;
    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('月内节奏与星期习惯', x + padX, y + 27);

    const leftW = Math.round((innerW - 22) * 0.42);
    const rightX = x + padX + leftW + 22;
    const rightW = innerW - leftW - 22;

    // Left Mini-Plot: W1..W5 Intra-month Weeks
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('月内按周推进', x + padX, y + 50);
    drawMiniBaselineBars(ctx, x + padX, y + 68, leftW, 96, view.monthWeeks || [], false, tk);

    // Right Mini-Plot: Mon..Sun Weekday Distribution
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('周一至周日习惯分布', rightX, y + 50);
    drawMiniBaselineBars(ctx, rightX, y + 68, rightW, 96, view.weekdays || [], true, tk);

    // Bottom Rhythm Insight Strip
    drawSubtleTile(ctx, x + padX, y + h - 36, innerW, 22, tk, 7);
    drawDot(ctx, x + padX + 10, y + h - 25, 3, tk.accent);
    ctx.font = `400 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, view.rhythmComment || '', innerW - 26), x + padX + 18, y + h - 21);
  }

  function drawMiniBaselineBars(ctx, plotX, plotTop, plotW, plotH, items, trimWeekPrefix, tk) {
    if (!items || items.length === 0) return;
    const baseY = plotTop + plotH;
    const maxVal = Math.max(30, ...items.map(d => d.minutes || 0));

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    const slotW = plotW / items.length;
    const barW = Math.min(24, slotW * 0.56);

    items.forEach((item, idx) => {
      const cx = plotX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;

      if (item.minutes > 0) {
        const bh = Math.max(6, (item.minutes / maxVal) * plotH);
        const by = baseY - bh;
        roundRectPath(ctx, bx, by, barW, bh, [5, 5, 2, 2]);
        ctx.fillStyle = tk.accent;
        ctx.globalAlpha = item.isPeak ? 1 : 0.44;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.font = `${item.isPeak ? '700' : '500'} 9.5px ${FONT_SANS}`;
        ctx.fillStyle = item.isPeak ? tk.accent : tk.textMuted;
        ctx.textAlign = 'center';
        ctx.fillText(fmtCompact(item.minutes), cx, by - 4);
      } else {
        roundRectPath(ctx, cx - barW * 0.4, baseY - 2.5, barW * 0.8, 2.5, 1.5);
        ctx.fillStyle = tk.track;
        ctx.fill();
      }

      const lbl = trimWeekPrefix ? String(item.label || '').replace('周', '') : String(item.label || '');
      ctx.font = `${item.isPeak ? '700' : '500'} 10.5px ${FONT_SANS}`;
      ctx.fillStyle = item.isPeak ? tk.accent : tk.textMuted;
      ctx.textAlign = 'center';
      ctx.fillText(lbl, cx, baseY + 15);
      ctx.textAlign = 'left';
    });
  }

  function drawMonthlyAppreciationCard(ctx, x, y, w, h, view, addedThumbs, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const padX = 18;
    const innerW = w - padX * 2;
    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('本月鉴赏概览', x + padX, y + 27);

    const app = view.appreciation || {};
    const dist = app.statusDistribution || [];

    // Status Multi-Segment Bar
    const barY = y + 44;
    roundRectPath(ctx, x + padX, barY, innerW, 7, 99);
    ctx.fillStyle = tk.track;
    ctx.fill();

    let segX = x + padX;
    dist.forEach(s => {
      const sw = Math.max(6, innerW * (s.shareRatio || 0));
      const clampedW = Math.min(sw, x + padX + innerW - segX);
      if (clampedW > 1) {
        roundRectPath(ctx, segX, barY, Math.max(2, clampedW - 1.5), 7, 3.5);
        ctx.fillStyle = tk.statusColors[s.status] || tk.statusColors.none;
        ctx.fill();
        segX += clampedW;
      }
    });

    // Status Legend Row
    let lx = x + padX;
    dist.forEach(s => {
      const txt = `${s.label} ${s.count}`;
      ctx.font = `500 10.5px ${FONT_SANS}`;
      const itemW = 12 + ctx.measureText(txt).width + 12;
      if (lx + itemW <= x + w - padX + 4) {
        roundRectPath(ctx, lx, barY + 17, 7, 7, 2);
        ctx.fillStyle = tk.statusColors[s.status] || tk.statusColors.none;
        ctx.fill();
        ctx.fillStyle = tk.textSecondary;
        ctx.fillText(txt, lx + 10, barY + 24);
        lx += itemW;
      }
    });

    // 2 Metric Tiles: Average Rating + Completion Progress
    const tileY = barY + 38;
    const tileW = (innerW - 10) / 2;
    drawSubtleTile(ctx, x + padX, tileY, tileW, 56, tk, 10);
    drawSubtleTile(ctx, x + padX + tileW + 10, tileY, tileW, 56, tk, 10);

    const avgLbl = app.averageRating
      ? (app.ratingIsPersonal ? `个人均分 (${app.ratedCount}部)` : `综合均分 (${app.ratedCount}部)`)
      : '涉猎作品均分';
    const avgVal = app.averageRating ? `★ ${Number(app.averageRating).toFixed(1)}` : '暂无评分';

    ctx.font = `500 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(ellipsize(ctx, avgLbl, tileW - 22), x + padX + 11, tileY + 19);
    ctx.font = `700 16.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.gold;
    ctx.fillText(ellipsize(ctx, avgVal, tileW - 22), x + padX + 11, tileY + 43);

    const rx = x + padX + tileW + 10;
    ctx.font = `500 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('完结 / 涉猎进度', rx + 11, tileY + 19);
    ctx.font = `700 16.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(ellipsize(ctx, `${(view.kpi && view.kpi.completedInPeriodCount) || 0} / ${(view.games || []).length} 部`, tileW - 22), rx + 11, tileY + 43);

    // Newly Added Games Strip at Bottom
    const addY = tileY + 72;
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('本月新入库作品', x + padX, addY);
    ctx.textAlign = 'right';
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(`${view.kpi.newAddedCount || 0} 部`, x + w - padX, addY);
    ctx.textAlign = 'left';

    const addedList = (app.newAddedGames || []).slice(0, 4);
    if (addedList.length === 0) {
      ctx.font = `400 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText('本月暂未登记新入库作品', x + padX, addY + 22);
    } else {
      let cx = x + padX;
      let cy = addY + 10;
      addedList.forEach((ng, idx) => {
        ctx.font = `500 11px ${FONT_SANS}`;
        const tStr = ellipsize(ctx, ng.title, 118);
        const chipW = 28 + ctx.measureText(tStr).width + 12;
        if (cx + chipW > x + w - padX) {
          cx = x + padX;
          cy += 32;
        }
        if (cy + 26 <= y + h - 10) {
          drawSubtleTile(ctx, cx, cy, chipW, 26, tk, 7);
          drawCoverImage(ctx, addedThumbs[idx], ng.title, cx + 4, cy + 3, 16, 20, 3, tk);
          ctx.font = `500 11px ${FONT_SANS}`;
          ctx.fillStyle = tk.textPrimary;
          ctx.fillText(tStr, cx + 25, cy + 17);
          cx += chipW + 6;
        }
      });

      const extra = Math.max(0, (view.kpi.newAddedCount || 0) - addedList.length);
      if (extra > 0) {
        const moreTxt = `+${extra} 部更多`;
        ctx.font = `500 10.5px ${FONT_SANS}`;
        const mw = ctx.measureText(moreTxt).width + 18;
        if (cx + mw > x + w - padX) {
          cx = x + padX;
          cy += 32;
        }
        if (cy + 26 <= y + h - 10) {
          drawPill(ctx, moreTxt, cx, cy + 3, tk.textMuted, tk.cardSubtle, 10.5, 20);
        }
      }
    }
  }

  /* ================= ANNUAL YEAR IN REVIEW SECTIONS ================= */

  function drawAnnualHeatmapCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(`${view.anchor} 全年推作日历热力图`, x + 22, y + 27);

    ctx.font = `400 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(`全年累计 ${(view.kpi && view.kpi.activeDays) || 0} 个活跃日`, x + 190, y + 27);

    const legRight = x + w - 22;
    ctx.font = `500 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText('多', legRight, y + 26);
    for (let lv = 4; lv >= 0; lv--) {
      const bx = legRight - 18 - (4 - lv) * 14 - 10;
      roundRectPath(ctx, bx, y + 16, 10.5, 10.5, 2.5);
      ctx.fillStyle = tk.heat[lv];
      ctx.fill();
      if (lv === 0) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = tk.border;
        ctx.stroke();
      }
    }
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('少', legRight - 18 - 5 * 14 - 4, y + 26);
    ctx.textAlign = 'left';

    const days = view.days || [];
    if (days.length === 0) return;

    const firstWd = days[0].weekdayIndex;
    const numWeeks = Math.ceil((firstWd + days.length) / 7);
    const leftAxisW = 30;
    const hx = x + 22 + leftAxisW;
    const hy = y + 54;
    const availW = w - 44 - leftAxisW;
    const step = availW / numWeeks;
    const gap = Math.max(2.6, Math.min(3.4, step * 0.2));
    const cell = step - gap;

    let lastM = -1;
    days.forEach((d, idx) => {
      const slot = firstWd + idx;
      const col = Math.floor(slot / 7);
      const row = slot % 7;
      const cx = hx + col * step;
      const cy = hy + row * (cell + gap);

      const m = Number(d.date.slice(5, 7));
      if (m !== lastM && d.dayOfMonth <= 7) {
        ctx.font = `500 10px ${FONT_SANS}`;
        ctx.fillStyle = tk.textMuted;
        ctx.fillText(`${m}月`, cx, hy - 6);
        lastM = m;
      }

      roundRectPath(ctx, cx, cy, cell, cell, 3);
      ctx.fillStyle = d.isFuture ? tk.track : (tk.heat[d.level] || tk.heat[0]);
      ctx.fill();
    });

    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    const rowStep = cell + gap;
    ctx.fillText('周一', x + 22, hy + cell * 0.82);
    ctx.fillText('周三', x + 22, hy + 2 * rowStep + cell * 0.82);
    ctx.fillText('周五', x + 22, hy + 4 * rowStep + cell * 0.82);
    ctx.fillText('周日', x + 22, hy + 6 * rowStep + cell * 0.82);
  }

  function drawAnnual12MonthCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const ms = view.milestones || {};
    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('12 个月游玩趋势', x + 20, y + 27);

    if (ms.peakMonthLabel) {
      const tag = `峰值：${ms.peakMonthLabel}`;
      ctx.font = `600 10.5px ${FONT_SANS}`;
      const tw = ctx.measureText(tag).width + 17;
      drawPill(ctx, tag, x + w - 18 - tw, y + 13, tk.accent, tk.accentSoft, 10.5, 19);
    }

    const months = view.months || [];
    const axisGutter = 42;
    const plotX = x + 18 + axisGutter;
    const plotW = w - 36 - axisGutter;
    const plotTop = y + 60;
    const plotH = h - 92;
    const baseY = plotTop + plotH;
    const maxM = Math.max(60, ...months.map(m => m.minutes || 0));

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop + plotH / 2, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    ctx.font = `500 9.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(fmtCompact(maxM), plotX - 6, plotTop + 3);
    ctx.fillText(fmtCompact(Math.round(maxM / 2)), plotX - 6, plotTop + plotH / 2 + 3);
    ctx.textAlign = 'left';

    const slotW = plotW / 12;
    const barW = Math.min(25, slotW * 0.62);

    months.forEach((m, idx) => {
      const cx = plotX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;

      if (m.minutes > 0) {
        const barH = Math.max(6, (m.minutes / maxM) * plotH);
        const by = baseY - barH;
        roundRectPath(ctx, bx, by, barW, barH, [6, 6, 2, 2]);
        ctx.fillStyle = tk.accent;
        ctx.globalAlpha = m.isPeak ? 1 : 0.46;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.font = `${m.isPeak ? '700' : '500'} 10px ${FONT_SANS}`;
        ctx.fillStyle = m.isPeak ? tk.accent : tk.textSecondary;
        ctx.textAlign = 'center';
        ctx.fillText(fmtCompact(m.minutes), cx, by - 5);
      } else {
        roundRectPath(ctx, cx - barW * 0.42, baseY - 3, barW * 0.84, 3, 2);
        ctx.fillStyle = tk.track;
        ctx.fill();
      }

      ctx.font = `${m.isPeak ? '700' : '500'} 11px ${FONT_SANS}`;
      ctx.fillStyle = m.isPeak ? tk.accent : tk.textSecondary;
      ctx.textAlign = 'center';
      ctx.fillText(m.label, cx, baseY + 17);
      ctx.textAlign = 'left';
    });
  }

  function drawAnnualMilestonesCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('年度高光里程碑', x + 20, y + 27);

    const ms = view.milestones || {};
    const tiles = [
      {
        kicker: '单日最高肝度',
        big: fmtDur(ms.peakDayMinutes),
        sub: `${ms.peakDayDate || '—'} · 《${ms.peakDayTopGame || '—'}》`
      },
      {
        kicker: '最活跃月份',
        big: ms.peakMonthLabel || '—',
        sub: `${fmtDur(ms.peakMonthMinutes)} · 活跃 ${ms.peakMonthActiveDays || 0} 天`
      },
      {
        kicker: '最长连续打卡',
        big: `${ms.longestStreakDays || 0} 天`,
        sub: ms.longestStreakRange || '—'
      },
      {
        kicker: '全年通关成就',
        big: `${ms.completedCount || 0} 部完结`,
        sub: `涉猎 ${ms.playedCount || 0} 部 · 新入库 ${ms.newAddedCount || 0} 部`
      }
    ];

    const pad = 16;
    const gap = 10;
    const tw = (w - pad * 2 - gap) / 2;
    const th = (h - 44 - pad - gap) / 2;

    tiles.forEach((t, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const tx = x + pad + col * (tw + gap);
      const ty = y + 42 + row * (th + gap);

      drawSubtleTile(ctx, tx, ty, tw, th, tk, 12);

      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(t.kicker, tx + 12, ty + 20);

      ctx.font = `700 18.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, t.big, tw - 24), tx + 12, ty + 47);

      ctx.font = `400 10.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.fillText(ellipsize(ctx, t.sub, tw - 24), tx + 12, ty + th - 12);
    });
  }

  function drawAnnualHonorHallCard(ctx, x, y, w, h, view, top4, top4Imgs, runners, runnerImgs, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const padX = 20;
    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('年度作品海报墙 & Top 排行', x + padX, y + 29);

    const countBadge = `年度共 ${(view.games || []).length} 部`;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    const cbw = ctx.measureText(countBadge).width + 17;
    drawPill(ctx, countBadge, x + w - padX - cbw, y + 14, tk.textSecondary, tk.track, 10.5, 20);

    const pGap = 14;
    const innerW = w - padX * 2;
    const cols = Math.max(2, Math.min(4, top4.length));
    const cardW = (innerW - pGap * (cols - 1)) / cols;
    const posterH = 354;
    const posterY = y + 50;

    top4.forEach((g, idx) => {
      const cx = x + padX + idx * (cardW + pGap);
      drawSubtleTile(ctx, cx, posterY, cardW, posterH, tk, 14);

      if (idx === 0) {
        roundRectPath(ctx, cx, posterY, cardW, posterH, 14);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = tk.goldBorder || 'rgba(224, 177, 104, 0.38)';
        ctx.stroke();
      }

      const cw = cardW - 20;
      const ch = 216;
      drawCoverImage(ctx, top4Imgs[idx], g.title, cx + 10, posterY + 10, cw, ch, 9, tk);

      const rankTxt = idx === 0 ? '#01 年度桂冠' : `#0${g.rank}`;
      drawPill(
        ctx,
        rankTxt,
        cx + 17,
        posterY + 17,
        idx === 0 ? '#F3C87A' : '#F2F4F8',
        'rgba(17, 18, 21, 0.82)',
        10,
        19
      );

      const infoY = posterY + ch + 27;
      ctx.font = `680 13.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, g.title, cw), cx + 10, infoY);

      ctx.font = `400 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      const daysSuffix = ` · 活跃 ${g.activeDays} 天`;
      const daysSuffixW = ctx.measureText(daysSuffix).width;
      const devClean = ellipsize(ctx, g.developer || '未知会社', Math.max(40, cw - daysSuffixW));
      ctx.fillText(devClean + daysSuffix, cx + 10, infoY + 18);

      let pillX = cx + 10;
      pillX += drawStatusBadgePill(ctx, g, pillX, infoY + 27, tk) + 6;
      if (g.ratingValue && g.ratingValue > 0) {
        const rType = g.ratingIsPersonal ? '个人' : '综合';
        const rTxt = `★ ${Number(g.ratingValue).toFixed(1)} ${rType}`;
        ctx.font = `600 10px ${FONT_SANS}`;
        const rW = ctx.measureText(rTxt).width + 17;
        if (pillX + rW <= cx + cardW - 8) {
          drawPill(ctx, rTxt, pillX, infoY + 27, tk.gold, tk.goldSoft, 10, 18);
        }
      }

      ctx.font = `700 14.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(fmtDur(g.minutes), cx + 10, posterY + posterH - 22);

      ctx.font = `500 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.textAlign = 'right';
      ctx.fillText(`占全年 ${fmtPct(g.shareRatio)}`, cx + cardW - 10, posterY + posterH - 22);
      ctx.textAlign = 'left';

      roundRectPath(ctx, cx + 10, posterY + posterH - 13, cw, 5, 99);
      ctx.fillStyle = tk.track;
      ctx.fill();

      const trueRatio = Math.max(0, Math.min(1, g.shareRatio || 0));
      if (trueRatio > 0) {
        roundRectPath(ctx, cx + 10, posterY + posterH - 13, Math.max(4, cw * trueRatio), 5, 99);
        ctx.fillStyle = idx === 0 ? tk.gold : tk.entityPalette[idx % tk.entityPalette.length];
        ctx.fill();
      }
    });

    if (runners && runners.length > 0) {
      const divY = posterY + posterH + 14;
      drawSolidHLine(ctx, x + padX, x + w - padX, divY, tk.border);
      drawCompactTwoColRows(ctx, x + padX, divY + 14, innerW, runners, runnerImgs, true, tk);
    }
  }

  function drawTwoColRunnerUpCard(ctx, x, y, w, h, title, totalGamesCount, games, imgs, useEntityPalette, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(title, x + 20, y + 28);

    ctx.font = `500 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(`本期共涉猎 ${totalGamesCount} 部作品`, x + w - 20, y + 28);
    ctx.textAlign = 'left';

    drawCompactTwoColRows(ctx, x + 20, y + 46, w - 40, games, imgs, useEntityPalette, tk);
  }

  function drawCompactTwoColRows(ctx, startX, startY, availW, games, imgs, useEntityPalette, tk) {
    const colGap = 12;
    const rowGap = 10;
    const halfW = (availW - colGap) / 2;
    const tileH = 70;

    games.forEach((g, idx) => {
      const isSingleFull = games.length === 1;
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx = startX + (isSingleFull ? 0 : col * (halfW + colGap));
      const tileW = isSingleFull ? availW : halfW;
      const ty = startY + row * (tileH + rowGap);

      const barColor = useEntityPalette
        ? tk.entityPalette[(g.rank - 1) % tk.entityPalette.length]
        : (tk.palette[g.colorIndex] || tk.accent);

      drawSingleIntegratedGameTile(ctx, tx, ty, tileW, tileH, g, imgs[idx], barColor, tk);
    });
  }

  function drawStudiosCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('偏爱制作会社 Top 榜', x + 20, y + 27);

    const studios = (view.studios || []).slice(0, 4);

    studios.forEach((s, idx) => {
      const sy = y + 48 + idx * 42;
      const stColor = tk.entityPalette[idx % tk.entityPalette.length];

      drawDot(ctx, x + 24, sy + 8, 3.3, stColor);

      ctx.font = `650 12.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, `${idx + 1}. ${s.name}  《${s.representativeGame}》`, w - 168), x + 32, sy + 12);

      ctx.font = `500 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.textAlign = 'right';
      ctx.fillText(`${fmtDur(s.minutes)} · 占 ${fmtPct(s.shareRatio)}`, x + w - 20, sy + 12);
      ctx.textAlign = 'left';

      roundRectPath(ctx, x + 20, sy + 21, w - 40, 5.5, 99);
      ctx.fillStyle = tk.track;
      ctx.fill();

      const trueShare = Math.max(0, Math.min(1, s.shareRatio || 0));
      if (trueShare > 0) {
        roundRectPath(ctx, x + 20, sy + 21, Math.max(4, (w - 40) * trueShare), 5.5, 99);
        ctx.fillStyle = stColor;
        ctx.fill();
      }
    });
  }

  function drawTagsCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('高频题材 Tag 画像', x + 20, y + 27);

    const tags = view.tags || [];
    const barTags = tags.slice(0, 2);
    barTags.forEach((t, idx) => {
      const ty = y + 48 + idx * 38;
      const tgColor = tk.entityPalette[(idx + 2) % tk.entityPalette.length];

      drawDot(ctx, x + 24, ty + 7, 3.3, tgColor);

      ctx.font = `650 12.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, `# ${t.name} (${t.gamesCount} 部)`, w - 180), x + 32, ty + 11);

      ctx.font = `500 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.textAlign = 'right';
      ctx.fillText(`${fmtDur(t.minutes)} · 覆盖 ${fmtPct(t.weightRatio)}`, x + w - 20, ty + 11);
      ctx.textAlign = 'left';

      roundRectPath(ctx, x + 20, ty + 19, w - 40, 5.5, 99);
      ctx.fillStyle = tk.track;
      ctx.fill();

      const trueCov = Math.max(0, Math.min(1, t.weightRatio || 0));
      if (trueCov > 0) {
        roundRectPath(ctx, x + 20, ty + 19, Math.max(4, (w - 40) * trueCov), 5.5, 99);
        ctx.fillStyle = tgColor;
        ctx.fill();
      }
    });

    const capsules = tags.slice(2, 11);
    let cx = x + 20;
    let cy = y + 132;
    capsules.forEach((t, idx) => {
      ctx.font = `600 11.5px ${FONT_SANS}`;
      const label = ellipsize(ctx, `#${t.name} · ${fmtCompact(t.minutes)}`, w - 62);
      const tw = ctx.measureText(label).width + 20;
      if (cx + tw > x + w - 18) {
        cx = x + 20;
        cy += 31;
      }
      if (cy + 24 <= y + h - 12) {
        const isHighlight = idx < 2;
        roundRectPath(ctx, cx, cy, tw, 24, 999);
        ctx.fillStyle = isHighlight ? tk.accentSoft : tk.cardSubtle;
        ctx.fill();
        if (!isHighlight) {
          ctx.lineWidth = 1;
          ctx.strokeStyle = tk.border;
          ctx.stroke();
        }
        ctx.fillStyle = isHighlight ? tk.accent : tk.textPrimary;
        ctx.fillText(label, cx + 10, cy + 16);
        cx += tw + 7;
      }
    });
  }

  window.PlayReportPoster = {
    renderLongPosterPng
  };
})();
