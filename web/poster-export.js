(function () {
  'use strict';

  const FONT_SANS = '"Segoe UI Variable Text", "Segoe UI", "PingFang SC", "Microsoft YaHei UI", sans-serif';
  const MONO_BLUE_STEPS = [1, 0.75, 0.56, 0.42, 0.34, 0.28];
  const NATIVE_STATUS_LABELS = {
    playing: '在玩',
    played: '玩过',
    shelved: '搁置',
    abandoned: '抛弃',
    want: '想玩',
    none: '未设置'
  };

  function normalizeStatusLabel(playStatus, rawLabel) {
    if (playStatus && NATIVE_STATUS_LABELS[playStatus]) {
      return NATIVE_STATUS_LABELS[playStatus];
    }
    const s = String(rawLabel || '').trim();
    if (s === '攻略中') return '在玩';
    if (s === '已通关' || s === '本期通关') return '玩过';
    if (s === '弃坑') return '抛弃';
    if (s === '未标记' || !s) return '未设置';
    return s;
  }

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
        accentBorder: 'rgba(67, 110, 232, 0.24)',
        gold: '#B8822E',
        goldSoft: 'rgba(184, 130, 46, 0.13)',
        goldFade: 'rgba(184, 130, 46, 0.55)',
        champBorder: 'rgba(184, 130, 46, 0.26)',
        champGlowAlpha: 0.14,
        soloSubText: '#485266',
        emptyTroughFill: 'rgba(15, 23, 42, 0.038)',
        emptyTroughBorder: 'rgba(15, 23, 42, 0.08)',
        upFg: '#1F8F63',
        upBg: 'rgba(31, 143, 99, 0.12)',
        downFg: '#B86F24',
        downBg: 'rgba(184, 111, 36, 0.12)',
        palette: ['#CC7419', '#188C73', '#C4486A', '#7352CC', '#548C34', '#646F84'],
        entityPalette: ['#CC7419', '#188C73', '#C4486A', '#7352CC', '#548C34', '#2C88BF', '#CC6F52', '#6A9D54'],
        statusColors: {
          played: '#28A745',
          playing: '#3B68E8',
          shelved: '#D97E14',
          abandoned: '#C44B4B',
          want: '#D96B91',
          none: '#808896'
        },
        heat: ['rgba(15,23,42,0.055)', 'rgba(67,110,232,0.22)', 'rgba(67,110,232,0.42)', 'rgba(67,110,232,0.68)', '#3C66E0'],
        peakBarShadow: 'rgba(67, 110, 232, 0.28)',
        goldBorder: 'rgba(184, 130, 46, 0.38)',
        calTheme: {
          fills: ['#FAFBFD', 'rgba(67,110,232,0.08)', 'rgba(67,110,232,0.16)', 'rgba(67,110,232,0.27)', 'rgba(67,110,232,0.40)'],
          borders: ['rgba(15,23,42,0.075)', 'rgba(67,110,232,0.16)', 'rgba(67,110,232,0.26)', 'rgba(67,110,232,0.38)', 'rgba(67,110,232,0.54)'],
          texts: ['#6F7A8E', '#1E2A44', '#172446', '#10204C', '#0B1942'],
          futureBorder: 'rgba(15,23,42,0.18)',
          futureText: 'rgba(20,23,31,0.42)',
          todayBorder: 'rgba(58,100,224,0.80)',
          todayHighNum: '#183BB3',
          todayHighDot: '#2750D8',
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
      accentBorder: 'rgba(99, 143, 255, 0.28)',
      gold: '#E0B168',
      goldSoft: 'rgba(224, 177, 104, 0.16)',
      goldFade: 'rgba(224, 177, 104, 0.54)',
      champBorder: 'rgba(224, 177, 104, 0.22)',
      champGlowAlpha: 0.24,
      soloSubText: '#B2BACB',
      emptyTroughFill: 'rgba(255, 255, 255, 0.032)',
      emptyTroughBorder: 'rgba(255, 255, 255, 0.068)',
      upFg: '#58C496',
      upBg: 'rgba(88, 196, 150, 0.14)',
      downFg: '#E09F5A',
      downBg: 'rgba(224, 159, 90, 0.14)',
      palette: ['#E6A154', '#42C4A5', '#E37895', '#A58AF0', '#94C76B', '#8A94A8'],
      entityPalette: ['#E6A154', '#42C4A5', '#E37895', '#A58AF0', '#94C76B', '#56B4E2', '#DE8468', '#84B56E'],
      statusColors: {
        played: '#4CD26B',
        playing: '#638FFF',
        shelved: '#F0A038',
        abandoned: '#DD6B6B',
        want: '#F2A0BA',
        none: '#828A99'
      },
      heat: ['rgba(255,255,255,0.045)', 'rgba(99,143,255,0.23)', 'rgba(99,143,255,0.44)', 'rgba(99,143,255,0.70)', '#7BA2FF'],
      peakBarShadow: 'rgba(99, 143, 255, 0.34)',
      goldBorder: 'rgba(224, 177, 104, 0.38)',
      calTheme: {
        fills: ['rgba(255,255,255,0.026)', 'rgba(99,143,255,0.12)', 'rgba(99,143,255,0.23)', 'rgba(99,143,255,0.37)', 'rgba(99,143,255,0.54)'],
        borders: ['rgba(255,255,255,0.072)', 'rgba(99,143,255,0.22)', 'rgba(99,143,255,0.34)', 'rgba(99,143,255,0.48)', 'rgba(123,162,255,0.68)'],
        texts: ['rgba(242,244,248,0.64)', 'rgba(242,244,248,0.88)', 'rgba(242,244,248,0.94)', '#F5F8FF', '#FFFFFF'],
        futureBorder: 'rgba(255,255,255,0.17)',
        futureText: 'rgba(242,244,248,0.44)',
        todayBorder: 'rgba(132,170,255,0.88)',
        todayHighNum: '#FFFFFF',
        todayHighDot: '#DCE8FF',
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

  function fmtAxisTick(mins) {
    const m = Math.max(0, Math.round(mins || 0));
    if (m <= 0) return '0';
    if (m < 60) return `${m}m`;
    const h = m / 60;
    if (Math.abs(h - Math.round(h)) < 0.05 || h >= 4) {
      return `${Math.round(h)}h`;
    }
    return `${h.toFixed(1)}h`;
  }

  function computeNiceAxisScale(rawMaxMins) {
    const base = Math.max(60, Math.round(rawMaxMins || 0));
    let niceMaxMins;
    if (base <= 60) {
      niceMaxMins = 60;
    } else if (base <= 120) {
      niceMaxMins = 120;
    } else {
      const hrs = base / 60;
      let stepHrs = 2;
      if (hrs >= 100) stepHrs = 10;
      else if (hrs >= 30) stepHrs = 4;
      else stepHrs = 2;
      niceMaxMins = Math.ceil(hrs / stepHrs) * stepHrs * 60;
    }
    const midMins = Math.round(niceMaxMins / 2);
    return {
      maxMins: niceMaxMins,
      midMins,
      maxLabel: fmtAxisTick(niceMaxMins),
      midLabel: fmtAxisTick(midMins)
    };
  }

  function normalizePeriodTitle(view) {
    const raw = (view && view.periodTitle) || '游玩报告';
    if (view && view.mode === 'week') {
      return raw.replace(/(\d+)\s*月\s*(\d+)\s*日/g, '$1 月 $2 日');
    }
    return raw;
  }

  function normalizeStreakRangeText(raw, isOverview) {
    const s = String(raw || '').trim();
    if (!s || isOverview) return s;
    const singleCn = /^(\d{1,2})\s*月\s*(\d{1,2})\s*日$/.exec(s);
    if (singleCn) {
      return `${String(Number(singleCn[1])).padStart(2, '0')}.${String(Number(singleCn[2])).padStart(2, '0')}`;
    }
    const dotRange = /^(\d{1,2})\.(\d{1,2})\s*[–—-]\s*(\d{1,2})\.(\d{1,2})$/.exec(s);
    if (dotRange) {
      const p = v => String(Number(v)).padStart(2, '0');
      return `${p(dotRange[1])}.${p(dotRange[2])} – ${p(dotRange[3])}.${p(dotRange[4])}`;
    }
    return s;
  }

  function formatCompactPeakDayDate(rawDate, isOverview) {
    const s = String(rawDate || '').trim();
    if (!s || s === '暂无记录' || s === '—') return s || '—';
    if (isOverview) {
      const mFull = /^(\d{4})\.(\d{2})\.(\d{2})/.exec(s);
      if (mFull) return `${mFull[1].slice(2)}.${mFull[2]}.${mFull[3]}`;
      return s;
    }
    const mCn = /^(\d{1,2})\s*月\s*(\d{1,2})\s*日(?:\s*·\s*(周[一二三四五六日]))?$/.exec(s);
    if (mCn) {
      const mm = String(Number(mCn[1])).padStart(2, '0');
      const dd = String(Number(mCn[2])).padStart(2, '0');
      return mCn[3] ? `${mm}.${dd} ${mCn[3]}` : `${mm}.${dd}`;
    }
    return s;
  }

  function buildOverviewTimelineComment(timeline, isYearlyTimeline, todayYear) {
    const items = timeline || [];
    if (items.length === 0) return '暂无游玩趋势演进数据。';
    const activeItems = items.filter(t => (t.minutes || 0) > 0);
    if (activeItems.length === 0) return '尚未记录到按日统计的游玩时长演进。';

    const peak = [...activeItems].sort((a, b) => (b.minutes || 0) - (a.minutes || 0))[0];
    if (!isYearlyTimeline) {
      return `当前足迹分布于 ${activeItems.length} 个活跃月份，${peak.label}以 ${fmtDur(peak.minutes)} 居全年之首。`;
    }

    if (items.length >= 2) {
      const last = items[items.length - 1];
      const prev = items[items.length - 2];
      const lastLabel = String(last.label || '').replace(/\s+/g, '');
      const prevLabel = String(prev.label || '').replace(/\s+/g, '');
      const isOngoingYear = todayYear && String(last.key) === String(todayYear);

      if ((prev.minutes || 0) > 0 && (last.minutes || 0) > 0) {
        const diff = last.minutes - prev.minutes;
        const pct = Math.round((Math.abs(diff) / prev.minutes) * 100);
        const prefix = isOngoingYear ? `截至目前，${lastLabel}` : lastLabel;
        if (Math.abs(diff) < 30 || pct === 0) {
          return `${prefix}投入 ${fmtDur(last.minutes)}，与 ${prevLabel}基本持平（活跃 ${last.activeDays || 0} 天）。`;
        }
        if (diff > 0) {
          return `${prefix}较 ${prevLabel}增长 ${pct}%（+${fmtDur(diff)}），累计活跃 ${last.activeDays || 0} 天。`;
        }
        return `${prefix}已投入 ${fmtDur(last.minutes)}，较 ${prevLabel}低 ${pct}%（-${fmtDur(Math.abs(diff))}）。`;
      }
      if ((last.minutes || 0) > 0 && (prev.minutes || 0) <= 0) {
        return `${lastLabel}重启推作记录，累计投入 ${fmtDur(last.minutes)}（活跃 ${last.activeDays || 0} 天）。`;
      }
    }

    return `共跨越 ${activeItems.length} 个活跃年份，${String(peak.label || '').replace(/\s+/g, '')}以 ${fmtDur(peak.minutes)} 创生涯峰值。`;
  }

  function drawCollectorCardBg(ctx, x, y, w, h, radius, glowRgb, tk) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = tk.cardSubtle;
    ctx.fill();
    ctx.clip();

    const glowCx = x + w * 0.18;
    const glowCy = y + h * 0.22;
    const glowGrad = ctx.createRadialGradient(glowCx, glowCy, 8, glowCx, glowCy, Math.max(w * 0.68, 220));
    glowGrad.addColorStop(0, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, ${tk.champGlowAlpha})`);
    glowGrad.addColorStop(1, `rgba(${glowRgb[0]}, ${glowRgb[1]}, ${glowRgb[2]}, 0)`);
    ctx.fillStyle = glowGrad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    roundRectPath(ctx, x, y, w, h, radius);
    ctx.lineWidth = 1;
    ctx.strokeStyle = tk.champBorder;
    ctx.stroke();
  }

  function drawGoldRuler(ctx, x, y, w, ratio, tk) {
    const clamped = Math.max(0, Math.min(1, ratio));
    if (clamped < 1) {
      roundRectPath(ctx, x, y, w, 3, 99);
      ctx.fillStyle = tk.track;
      ctx.fill();
    }
    if (clamped > 0) {
      const fillW = clamped >= 1 ? w : Math.max(6, w * clamped);
      const goldGrad = ctx.createLinearGradient(x, 0, x + fillW, 0);
      goldGrad.addColorStop(0, tk.gold);
      goldGrad.addColorStop(1, tk.goldFade);
      roundRectPath(ctx, x, y, fillW, 3, 99);
      ctx.fillStyle = goldGrad;
      ctx.fill();
    }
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
    const lbl = normalizeStatusLabel(g.playStatus, g.playStatusLabel);
    if (g.playStatus === 'played') {
      return drawPill(ctx, lbl, x, y, tk.statusColors.played, tk.upBg, 10, 18);
    }
    if (g.playStatus === 'playing') {
      return drawPill(ctx, lbl, x, y, tk.statusColors.playing, tk.accentSoft, 10, 18);
    }
    return drawPill(ctx, lbl, x, y, tk.textSecondary, tk.track, 10, 18);
  }

  async function renderLongPosterPng(view, dataset, theme, options = {}) {
    const tk = getThemeTokens(theme);
    const monthChartStyle = options && options.monthChartStyle === 'calendar' ? 'calendar' : 'bars';
    const W = 1000;
    const PAD = 34;
    const INNER_W = W - PAD * 2; // 932
    const GAP = 14;

    const isOverview = view.mode === 'overview';
    const maxGames = (view.mode === 'year' || view.mode === 'month' || isOverview) ? 10 : 6;
    const topGames = (view.games || []).slice(0, maxGames);
    const coverImages = await Promise.all(topGames.map(g => loadImageSafe(g.coverUrl)));
    const heroImg = coverImages[0] || null;
    const glowRgb = extractDominantRgb(heroImg);

    const addedThumbs = ((view.mode === 'month' || isOverview) && view.appreciation && view.appreciation.newAddedGames)
      ? await Promise.all(view.appreciation.newAddedGames.slice(0, 4).map(ng => loadImageSafe(ng.coverUrl)))
      : [];

    const col7W = Math.round((INNER_W - GAP) * 0.575); // 528
    const col5W = INNER_W - GAP - col7W;              // 390

    const headerH = 132;
    const kpiH = 108;
    let bodyH = 0;

    // Precompute exact section heights per mode
    const yearPodium = (view.mode === 'year' || isOverview) ? topGames.slice(1, 4) : [];
    const yearRunners = (view.mode === 'year' || isOverview) ? topGames.slice(4) : [];
    const hasYearPortrait = (view.mode === 'year' || isOverview) &&
      ((view.studios && view.studios.length > 0) || (view.tags && view.tags.length > 0));
    const yearHeatmapH = 186;
    const yearTrendMilestoneH = 240;
    const yearRunnerRows = Math.ceil(yearRunners.length / 2);
    const honorUpperH = yearPodium.length === 0 ? 212 : 244;
    const honorDirH = yearRunnerRows > 0 ? (22 + yearRunnerRows * 56) : 0;
    const yearHonorHallH = topGames.length > 0
      ? (50 + honorUpperH + honorDirH + 18)
      : 0;
    const yearPortraitH = hasYearPortrait ? 238 : 0;
    const overviewHabitAppSplitH = 236;

    const hasPeriodPortrait = ((view.studios && view.studios.length > 0) || (view.tags && view.tags.length > 0));
    const periodStudiosShown = Math.min(3, (view.studios && view.studios.length) || 0);
    const periodPortraitH = hasPeriodPortrait
      ? (62 + Math.max(88, Math.max(1, periodStudiosShown) * 38) + 16)
      : 0;

    // Weekly exact heights (7:5 Split with 01 full-height cover collector card + inline companion directory; zero orphan bottom card)
    const totalWeekGames = (view.games || []).length;
    const weekInlineLimit = totalWeekGames <= 6 ? 5 : 4;
    const weekInlineRunners = view.mode === 'week' ? topGames.slice(1, 1 + weekInlineLimit) : [];
    const weekHiddenCount = view.mode === 'week' ? Math.max(0, totalWeekGames - 1 - weekInlineRunners.length) : 0;
    const weekChampBoxH = 200;
    const weekRightNeededH = weekInlineRunners.length > 0
      ? (46 + weekChampBoxH + 28 + weekInlineRunners.length * 56 + (weekHiddenCount > 0 ? 34 : 0) + 14)
      : (46 + weekChampBoxH + 14 + 58 + 16);
    const weekSplitH = Math.max(344, weekRightNeededH);

    // Monthly exact heights (Unified 1:1 Honor Hall matching Annual & Overview!):
    // Row 1: Full-width 31-day chart (exact same height for Stacked Bars & Calendar Heatmap!)
    // Row 2: Unified 1:1 Monthly Honor Hall (Solo Banner when 1 game, 1:1 Split + 05+ Directory when >= 2 games)
    // Row 3: Equal-Height 7:5 Split (Left: Side-by-side W1..W5 & Mon..Sun Rhythm; Right: Appreciation Overview)
    // Row 4: Full-width Consistent Monthly Studio & Tag Imprint
    const monthChartH = 248;
    const monthPodium = view.mode === 'month' ? topGames.slice(1, 4) : [];
    const monthRunners = view.mode === 'month' ? topGames.slice(4) : [];
    const monthRunnerRows = Math.ceil(monthRunners.length / 2);
    const monthHonorUpperH = monthPodium.length === 0 ? 212 : 244;
    const monthHonorDirH = monthRunnerRows > 0 ? (22 + monthRunnerRows * 56) : 0;
    const monthRankingH = topGames.length > 0
      ? (50 + monthHonorUpperH + monthHonorDirH + 18)
      : 0;
    const monthRhythmAppSplitH = 236;

    if (view.mode === 'year') {
      bodyH = yearHeatmapH + GAP + yearTrendMilestoneH;
      if (yearHonorHallH > 0) bodyH += GAP + yearHonorHallH;
      if (yearPortraitH > 0) bodyH += GAP + yearPortraitH;
    } else if (isOverview) {
      bodyH = yearTrendMilestoneH;
      if (yearHonorHallH > 0) bodyH += GAP + yearHonorHallH;
      bodyH += GAP + overviewHabitAppSplitH;
      if (yearPortraitH > 0) bodyH += GAP + yearPortraitH;
    } else if (view.mode === 'week') {
      bodyH = weekSplitH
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
          glowRgb,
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
    } else if (isOverview) {
      const todayYear = (dataset && dataset.today) ? Number(String(dataset.today).slice(0, 4)) : new Date().getFullYear();
      drawOverviewTimelineCard(ctx, PAD, y, col7W, yearTrendMilestoneH, view, todayYear, tk);
      drawOverviewMilestonesCard(ctx, PAD + col7W + GAP, y, col5W, yearTrendMilestoneH, view, tk);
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
          glowRgb,
          tk
        );
        y += yearHonorHallH + GAP;
      }

      drawOverviewWeekdayCard(ctx, PAD, y, col7W, overviewHabitAppSplitH, view, tk);
      drawMonthlyAppreciationCard(ctx, PAD + col7W + GAP, y, col5W, overviewHabitAppSplitH, view, addedThumbs, tk);
      y += overviewHabitAppSplitH + GAP;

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
        '本周游玩排行',
        '01 本周最常玩',
        view,
        topGames[0],
        heroImg,
        weekInlineRunners,
        coverImages.slice(1, 1 + weekInlineRunners.length),
        weekHiddenCount,
        glowRgb,
        tk
      );
      y += weekSplitH + GAP;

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

      // Monthly Row 2: Unified 1:1 Honor Hall (Solo Banner when 1 game, 1:1 Split + 05+ Directory when >= 2 games)
      if (monthRankingH > 0) {
        drawAnnualHonorHallCard(
          ctx,
          PAD,
          y,
          INNER_W,
          monthRankingH,
          view,
          topGames.slice(0, 4),
          coverImages.slice(0, 4),
          monthRunners,
          coverImages.slice(4),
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

    const ov = view.overview || {};
    const wmText = view.mode === 'year'
      ? String(view.anchor)
      : (view.mode === 'overview'
        ? String(ov.spanWatermark || 'ALL TIME')
        : (view.mode === 'month' ? String(view.anchor).replace('-', '.') : 'WEEKLY'));
    ctx.font = `800 64px ${FONT_SANS}`;
    const wmWidth = ctx.measureText(wmText).width;
    ctx.fillStyle = tk.watermark;
    ctx.textAlign = 'right';
    ctx.fillText(wmText, x + w - 22, y + h - 22);
    ctx.textAlign = 'left';
    ctx.restore();

    const modeTag = view.mode === 'week'
      ? 'POTATOVN · WEEKLY BRIEF'
      : (view.mode === 'year'
        ? 'POTATOVN · ANNUAL ALMANAC'
        : (view.mode === 'overview' ? 'POTATOVN · LIFETIME OVERVIEW' : 'POTATOVN · MONTHLY REPORT'));
    const pillW = drawPill(ctx, modeTag, x + 24, y + 18, tk.accent, tk.accentSoft, 10.5, 20);

    const safeTextMaxW = Math.max(360, w - 48 - wmWidth - 26);

    ctx.font = `400 12px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(ellipsize(ctx, view.periodSubtitle || '', Math.max(200, w - 48 - pillW - 14)), x + 24 + pillW + 10, y + 32);

    ctx.font = `700 28px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(ellipsize(ctx, normalizePeriodTitle(view), safeTextMaxW), x + 24, y + 72);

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
    const isOverview = view.mode === 'overview';
    const ov = view.overview || {};
    const prevLbl = view.mode === 'week' ? '上周' : (view.mode === 'year' ? '去年' : '上月');

    const items = isOverview
      ? (() => {
          const totalLib = ov.totalLibraryGames || kpi.newAddedCount || 0;
          const completedAll = ov.completedGamesCount || kpi.completedInPeriodCount || 0;
          const playedAll = ov.playedGamesCount || kpi.playedGamesCount || 0;
          const compRate = playedAll > 0 ? Math.round((completedAll / playedAll) * 100) : 0;
          const peakDayMins = ov.milestones && ov.milestones.peakDayMinutes ? ov.milestones.peakDayMinutes : 0;
          return [
            {
              label: '生涯总时长',
              badge: ov.spanYearsText || '生涯累计',
              badgeDir: 'flat',
              val: tDur.val,
              unit: tDur.unit,
              sub: `累计 ${(kpi.totalMinutes || 0).toLocaleString()} 分钟`
            },
            {
              label: '活跃日均时长',
              badge: '真实强度',
              badgeDir: 'flat',
              val: aDur.val,
              unit: `${aDur.unit} / 活跃日`,
              sub: peakDayMins > 0 ? `单日峰值 ${fmtDur(peakDayMins)}` : `自然日均 ${fmtDur(kpi.calendarDailyAvgMinutes)}`
            },
            {
              label: '累计活跃与连推',
              badge: `连续 ${kpi.longestStreakDays || 0} 天`,
              badgeDir: 'flat',
              val: String(kpi.activeDays || 0),
              unit: '天活跃',
              sub: kpi.longestStreakDays > 0 ? `最长区间：${kpi.streakRangeText}` : '暂无连续记录'
            },
            {
              label: '全库游玩统计',
              badge: `玩过 ${completedAll} 部`,
              badgeDir: completedAll > 0 ? 'up' : 'flat',
              val: String(playedAll),
              unit: '部作品',
              sub: `全库 ${totalLib} 部 · 玩过占比 ${compRate}%`
            }
          ];
        })()
      : [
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
            unit: `${aDur.unit} / 活跃日`,
            sub: `自然日均 ${fmtDur(kpi.calendarDailyAvgMinutes)}（按 ${kpi.elapsedCalendarDays || 0} 天）`
          },
          {
            label: '活跃与连续打卡',
            badge: `连续 ${kpi.longestStreakDays || 0} 天`,
            badgeDir: 'flat',
            val: String(kpi.activeDays || 0),
            unit: '天活跃',
            sub: kpi.longestStreakDays > 0 ? `连续区间：${normalizeStreakRangeText(kpi.streakRangeText, false)}` : '暂无连续记录'
          },
          {
            label: '游玩作品统计',
            badge: `玩过 ${kpi.completedInPeriodCount || 0} 部`,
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

    // 7-Day Primary-Blue Rhythm Plot with Left Y-Axis Gutter & Low-Profile Empty Troughs
    const axisGutter = 42;
    const plotX = x + 20 + axisGutter;
    const plotW = w - 40 - axisGutter;
    const plotTop = y + 116;
    const baseY = y + h - 62;
    const plotH = Math.max(100, baseY - plotTop);
    const rawPeak = Math.max(0, ...days.map(d => d.totalMinutes || 0));
    const axis = computeNiceAxisScale(rawPeak);

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop + plotH / 2, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(axis.maxLabel, plotX - 6, plotTop + 3);
    ctx.fillText(axis.midLabel, plotX - 6, plotTop + plotH / 2 + 3);
    ctx.textAlign = 'left';

    const slotW = plotW / Math.max(1, days.length);
    const barW = Math.min(42, slotW * 0.56);

    days.forEach((d, idx) => {
      const cx = plotX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;
      const isPeak = rawPeak > 0 && d.totalMinutes === rawPeak;

      if (d.totalMinutes > 0 && !d.isFuture) {
        const totalBarH = Math.max(7, (d.totalMinutes / axis.maxMins) * plotH);
        const by = baseY - totalBarH;
        roundRectPath(ctx, bx, by, barW, totalBarH, [7, 7, 3, 3]);
        ctx.fillStyle = tk.accent;
        ctx.globalAlpha = isPeak ? 1 : 0.48;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.font = `${isPeak ? '700' : '600'} 10.5px ${FONT_SANS}`;
        ctx.fillStyle = (isPeak || d.isToday) ? tk.accent : tk.textSecondary;
        ctx.textAlign = 'center';
        ctx.fillText(fmtCompact(d.totalMinutes), cx, by - 6);
        ctx.textAlign = 'left';
      } else if (!d.isFuture) {
        roundRectPath(ctx, bx, baseY - 14, barW, 14, [6, 6, 3, 3]);
        ctx.fillStyle = tk.emptyTroughFill;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = tk.emptyTroughBorder;
        ctx.stroke();
      } else {
        ctx.save();
        roundRectPath(ctx, bx, baseY - 10, barW, 10, [5, 5, 3, 3]);
        ctx.strokeStyle = tk.border;
        ctx.lineWidth = 1;
        ctx.setLineDash([3.5, 3]);
        ctx.stroke();
        ctx.restore();
      }

      ctx.font = `${d.isToday ? '700' : '500'} 11px ${FONT_SANS}`;
      ctx.fillStyle = d.isToday ? tk.accent : tk.textMuted;
      ctx.textAlign = 'center';
      ctx.fillText(d.label, cx, baseY + 17);
      ctx.textAlign = 'left';
    });

    // Rhythm Footer Strip
    drawSubtleTile(ctx, x + 20, y + h - 32, w - 40, 22, tk, 7);
    drawDot(ctx, x + 30, y + h - 21, 3, tk.accent);
    ctx.font = `400 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, view.rhythmComment || '', w - 64), x + 38, y + h - 17);
  }

  function buildMonthFootprintSummary(view) {
    const pastDays = (view.days || []).filter(d => !d.isFuture && (d.totalMinutes || 0) > 0);
    const kpi = view.kpi || {};
    if (pastDays.length === 0) return '本月暂无游玩记录';
    const peakDay = pastDays.reduce((best, cur) => ((cur.totalMinutes || 0) > (best.totalMinutes || 0) ? cur : best), pastDays[0]);
    const wNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const wName = wNames[peakDay.weekdayIndex] || '';
    const dateShort = peakDay.date ? peakDay.date.slice(5).replace('-', '.') : `${peakDay.dayOfMonth} 日`;
    return `单日峰值 ${dateShort} ${wName}（${fmtDur(peakDay.totalMinutes)}）· 本月活跃 ${kpi.activeDays || pastDays.length} / ${kpi.elapsedCalendarDays || (view.days || []).length} 天`;
  }

  function drawMonthFootprintFooter(ctx, startX, baselineY, availW, view, showBlueScale, tk) {
    const summary = buildMonthFootprintSummary(view);
    let rightReserved = 0;

    if (showBlueScale) {
      const cs = tk.calTheme;
      const boxS = 10;
      const boxGap = 4;
      const scaleW = 5 * boxS + 4 * boxGap;
      ctx.font = `500 10px ${FONT_SANS}`;
      const lessW = ctx.measureText('少').width;
      const moreW = ctx.measureText('多').width;
      const totalRightW = lessW + 6 + scaleW + 6 + moreW;
      const rx = startX + availW - totalRightW;

      ctx.fillStyle = tk.textMuted;
      ctx.fillText('少', rx, baselineY);
      const bx0 = rx + lessW + 6;
      for (let lv = 0; lv < 5; lv++) {
        const bx = bx0 + lv * (boxS + boxGap);
        roundRectPath(ctx, bx, baselineY - 8.5, boxS, boxS, 2.5);
        ctx.fillStyle = cs.fills[lv];
        ctx.fill();
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = cs.borders[lv];
        ctx.stroke();
      }
      ctx.fillStyle = tk.textMuted;
      ctx.fillText('多', bx0 + scaleW + 6, baselineY);
      rightReserved = totalRightW + 18;
    } else {
      const kpi = view.kpi || {};
      const rightHint = (kpi.activeDailyAvgMinutes || 0) > 0
        ? `活跃日均 ${fmtDur(kpi.activeDailyAvgMinutes)} · 高亮柱标注单日峰值`
        : '高亮柱标注单日峰值';
      ctx.font = `500 10.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.textAlign = 'right';
      ctx.fillText(rightHint, startX + availW, baselineY);
      ctx.textAlign = 'left';
      rightReserved = ctx.measureText(rightHint).width + 18;
    }

    drawDot(ctx, startX + 3.5, baselineY - 3.5, 3, tk.accent);
    ctx.font = `500 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, summary, Math.max(120, availW - rightReserved - 14)), startX + 13, baselineY);
  }

  function drawPeriodStackedBarsCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('当月每日足迹 · 每日柱状图', x + 22, y + 28);

    const days = view.days || [];
    ctx.font = `400 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(`全月 ${days.length} 天每日投入走势与节奏分布`, x + w - 22, y + 28);
    ctx.textAlign = 'left';

    if (days.length === 0) return;

    const axisGutter = 42;
    const plotX = x + 22 + axisGutter;
    const plotW = w - 44 - axisGutter;
    const plotTop = y + 52;
    const plotH = h - 104;
    const baseY = plotTop + plotH;
    const rawPeak = Math.max(0, ...days.filter(d => !d.isFuture).map(d => d.totalMinutes || 0));
    const axis = computeNiceAxisScale(rawPeak);

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop + plotH / 2, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(axis.maxLabel, plotX - 6, plotTop + 3);
    ctx.fillText(axis.midLabel, plotX - 6, plotTop + plotH / 2 + 3);
    ctx.textAlign = 'left';

    const slotW = plotW / days.length;
    const barW = Math.min(18, slotW * 0.66);

    days.forEach((d, idx) => {
      const cx = plotX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;

      if (d.totalMinutes > 0 && !d.isFuture) {
        const isPeak = rawPeak > 0 && d.totalMinutes === rawPeak;
        const totalBarH = Math.max(6, (d.totalMinutes / axis.maxMins) * plotH);
        ctx.save();
        if (isPeak) {
          ctx.shadowColor = tk.peakBarShadow;
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 3;
        }
        ctx.globalAlpha = isPeak ? 1 : 0.48;
        roundRectPath(ctx, bx, baseY - totalBarH, barW, totalBarH, [4.5, 4.5, 2, 2]);
        ctx.fillStyle = tk.accent;
        ctx.fill();
        ctx.restore();
      } else if (!d.isFuture) {
        roundRectPath(ctx, cx - barW * 0.4, baseY - 3, barW * 0.8, 3, 2);
        ctx.fillStyle = tk.track;
        ctx.fill();
      } else {
        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = tk.border;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([2.5, 2.5]);
        ctx.beginPath();
        ctx.moveTo(cx - barW * 0.38, baseY - 1.5);
        ctx.lineTo(cx + barW * 0.38, baseY - 1.5);
        ctx.stroke();
        ctx.restore();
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

    drawMonthFootprintFooter(ctx, x + 22, y + h - 15, w - 44, view, false, tk);
  }

  function drawPeriodMonthCalendarCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const cs = tk.calTheme;

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('当月每日足迹 · 月历热力图', x + 22, y + 28);

    const days = view.days || [];
    ctx.font = `400 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(`全月 ${days.length} 天每日投入走势与节奏分布`, x + w - 22, y + 28);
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

      const midY = cy + cellH / 2;

      // Left: Day number (+ subtle accent dot for Today)
      ctx.textBaseline = 'middle';
      ctx.font = `${d.isToday ? '750' : (isActive ? '650' : '560')} 11px ${FONT_SANS}`;
      const todayNumColor = lvl >= 3 ? cs.todayHighNum : tk.accent;
      const todayDotColor = lvl >= 3 ? cs.todayHighDot : tk.accent;
      ctx.fillStyle = d.isToday ? todayNumColor : (d.isFuture ? cs.futureText : cs.texts[lvl]);
      ctx.fillText(String(d.dayOfMonth), cx + 9.5, midY + 0.5);
      if (d.isToday) {
        const numW = ctx.measureText(String(d.dayOfMonth)).width;
        drawDot(ctx, cx + 9.5 + numW + 8, midY, 2.3, todayDotColor);
      }

      // Right: Clean compact hours only (Pure monochrome primary-blue heatmap)
      if (isActive) {
        const hrsText = fmtCompact(d.totalMinutes);
        ctx.font = `${hrsWeights[lvl]} 10.5px ${FONT_SANS}`;
        ctx.fillStyle = cs.texts[lvl];
        ctx.globalAlpha = hrsAlphas[lvl];
        ctx.textAlign = 'right';
        ctx.fillText(hrsText, cx + cellW - 9, midY + 0.5);
        ctx.textAlign = 'left';
        ctx.globalAlpha = 1;
      }
      ctx.textBaseline = 'alphabetic';
    });

    // Bottom Unified Footer: Peak/Rhythm Summary + Subtle Monochrome Blue Scale
    const footY = y + h - 14;
    drawMonthFootprintFooter(ctx, x + padX, footY, w - padX * 2, view, true, tk);
  }

  /**
   * Unified Hero + Single-Column Integrated Ranking Card (used in Weekly Right Col).
   */
  function drawUnifiedRankingSideCard(ctx, x, y, w, h, cardTitle, heroKicker, view, hero, heroImg, runners, runnerImgs, hiddenCount, glowRgb, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const padX = 18;
    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(cardTitle, x + padX, y + 28);

    const totalGamesCount = (view.games || []).length;
    const countTag = `本周共 ${totalGamesCount} 部`;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    const ctw = ctx.measureText(countTag).width + 17;
    drawPill(ctx, countTag, x + w - padX - ctw, y + 13, tk.textSecondary, tk.track, 10.5, 19);

    if (!hero) return;

    // 1. Featured 01 Collector Card (Full-Height Prominent Cover + Compact Right Stack)
    const heroBoxY = y + 46;
    const heroBoxH = 200;
    const innerW = w - padX * 2;
    drawCollectorCardBg(ctx, x + padX, heroBoxY, innerW, heroBoxH, 14, glowRgb, tk);

    const cPadX = 14;
    const cX = x + padX + cPadX;
    const cInnerW = innerW - cPadX * 2;
    const cw = 118;
    const ch = 170;
    const covY = heroBoxY + 15;
    drawCoverImage(ctx, heroImg, hero.title, cX, covY, cw, ch, 9, tk);

    const mx = cX + cw + 14;
    const mw = cInnerW - cw - 14;
    const kPillW = drawPill(ctx, heroKicker, mx, covY + 1, tk.gold, tk.goldSoft, 10, 19);
    if (hero.ratingValue && hero.ratingValue > 0) {
      const rVal = Number(hero.ratingValue).toFixed(hero.ratingIsPersonal && Number.isInteger(hero.ratingValue) ? 0 : 1);
      ctx.font = `650 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.gold;
      ctx.fillText(`★ ${rVal}`, mx + kPillW + 9, covY + 14);
    }

    ctx.font = `730 15.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    const titleLines = wrapLines(ctx, hero.title, mw, 2);
    titleLines.forEach((ln, idx) => {
      ctx.fillText(ln, mx, covY + 39 + idx * 19);
    });

    const metaY = covY + 39 + titleLines.length * 19 + 4;
    ctx.font = `400 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, `${hero.developer} · 本周陪伴 ${hero.activeDays} 天`, mw), mx, metaY);

    const stW = drawQuietStatusInline(ctx, hero, false, mx, metaY + 18, tk);
    if (hero.activeDays > 0) {
      const avgStr = `日均 ${fmtDur(Math.round(hero.minutes / hero.activeDays))}`;
      ctx.font = `400 10.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      if (mx + stW + 9 + ctx.measureText(avgStr).width <= mx + mw + 2) {
        ctx.fillText(avgStr, mx + stW + 9, metaY + 18);
      }
    }

    // Bottom of Right Column (flush with cover bottom): Divider + Hours + Generous Gap + True-Share Gold Ruler
    const covBotY = covY + ch;
    const footDivY = covBotY - 54;
    drawSolidHLine(ctx, mx, mx + mw, footDivY, tk.border);

    const footNumY = covBotY - 18;
    const hDur = fmtBigDur(hero.minutes);
    ctx.font = `760 23px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(hDur.val, mx, footNumY);
    const valW = ctx.measureText(hDur.val).width;

    ctx.font = `550 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(hDur.unit, mx + valW + 4, footNumY - 1);

    ctx.font = `500 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.textAlign = 'right';
    ctx.fillText(`占本周 ${fmtPct(hero.shareRatio)}`, mx + mw, footNumY - 1);
    ctx.textAlign = 'left';

    drawGoldRuler(ctx, mx, covBotY - 3, mw, hero.shareRatio || 0, tk);

    // 2. Inline Companion Directory (02..06 when <=6 total, or 02..05 + compact summary footer when >6) OR Solo Card
    const curY = heroBoxY + heroBoxH + 14;
    if (runners && runners.length > 0) {
      drawSolidHLine(ctx, x + padX, x + w - padX, curY - 4, tk.border);
      ctx.font = `600 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.fillText('本周同游作品', x + padX, curY + 10);
      ctx.textAlign = 'right';
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(`其余 ${Math.max(0, totalGamesCount - 1)} 部`, x + w - padX, curY + 10);
      ctx.textAlign = 'left';
      drawMinimalistDirectoryRows(ctx, x + padX, curY + 14, innerW, runners, runnerImgs, false, tk, true);

      if (hiddenCount > 0) {
        const hintY = curY + 14 + runners.length * 56 + 6;
        ctx.save();
        roundRectPath(ctx, x + padX, hintY, innerW, 26, 8);
        ctx.strokeStyle = tk.border;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.restore();
        ctx.font = `550 11px ${FONT_SANS}`;
        ctx.fillStyle = tk.textMuted;
        ctx.textAlign = 'center';
        ctx.fillText(`其余 ${hiddenCount} 部同游作品（本周共 ${totalGamesCount} 部）`, x + padX + innerW / 2, hintY + 17);
        ctx.textAlign = 'left';
      }
    } else {
      drawSubtleTile(ctx, x + padX, curY, innerW, 58, tk, 11);
      drawDot(ctx, x + padX + 14, curY + 19, 3, tk.accent);
      ctx.font = `650 12.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText('100% 专一沉浸周期', x + padX + 23, curY + 23);
      ctx.font = `400 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.soloSubText;
      ctx.fillText(ellipsize(ctx, `单作活跃日均 ${fmtDur(Math.round(hero.minutes / Math.max(1, hero.activeDays)))} · 独享本周全部推作时光`, innerW - 28), x + padX + 14, curY + 44);
    }
  }

  /**
   * Monthly Full-Width Collector Hero Banner + Lightweight 2-Column Directory.
   */
  function drawMonthlyHeroAndRankingCard(ctx, x, y, w, h, view, hero, heroImg, runners, runnerImgs, glowRgb, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const padX = 20;
    const innerW = w - padX * 2;

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('本月游玩排行', x + padX, y + 28);

    const countTag = `本月共 ${(view.games || []).length} 部`;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    const ctw = ctx.measureText(countTag).width + 17;
    drawPill(ctx, countTag, x + w - padX - ctw, y + 13, tk.textSecondary, tk.track, 10.5, 19);

    if (!hero) return;

    // 1. Wide Collector 01 Hero Banner (Full-Height Prominent Cover + Compact Right Stack)
    const heroBoxY = y + 46;
    const heroBoxH = 212;
    drawCollectorCardBg(ctx, x + padX, heroBoxY, innerW, heroBoxH, 15, glowRgb, tk);

    const leftZoneW = Math.round(innerW * 0.59);
    const rightZoneX = x + padX + leftZoneW + 18;
    const rightZoneW = innerW - leftZoneW - 32;

    const cX = x + padX + 16;
    const cInnerW = leftZoneW - 22;
    const cw = 130;
    const ch = 182;
    const covY = heroBoxY + 15;
    drawCoverImage(ctx, heroImg, hero.title, cX, covY, cw, ch, 10, tk);

    const mx = cX + cw + 16;
    const mw = cInnerW - cw - 16;
    const mPillW = drawPill(ctx, '01 本月最常玩', mx, covY + 2, tk.gold, tk.goldSoft, 10, 19);
    if (hero.ratingValue && hero.ratingValue > 0) {
      const rVal = Number(hero.ratingValue).toFixed(hero.ratingIsPersonal && Number.isInteger(hero.ratingValue) ? 0 : 1);
      ctx.font = `650 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.gold;
      ctx.fillText(`★ ${rVal}`, mx + mPillW + 10, covY + 15);
    }

    ctx.font = `740 17px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    const titleLines = wrapLines(ctx, hero.title, mw, 2);
    titleLines.forEach((ln, idx) => {
      ctx.fillText(ln, mx, covY + 42 + idx * 21);
    });

    const metaY = covY + 42 + titleLines.length * 21 + 5;
    ctx.font = `400 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, `${hero.developer} · 本月活跃 ${hero.activeDays} 天`, mw), mx, metaY);

    drawQuietStatusInline(ctx, hero, false, mx, metaY + 19, tk);

    // Bottom of Right Column (flush with cover bottom): Divider + Hours + Share + True-Share Gold Ruler
    const covBotY = covY + ch;
    const footDivY = covBotY - 54;
    drawSolidHLine(ctx, mx, mx + mw, footDivY, tk.border);

    const footNumY = covBotY - 16;
    const hDur = fmtBigDur(hero.minutes);
    ctx.font = `770 26px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(hDur.val, mx, footNumY);
    const valW = ctx.measureText(hDur.val).width;

    ctx.font = `550 12px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(hDur.unit, mx + valW + 5, footNumY - 1);

    ctx.font = `500 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.textAlign = 'right';
    ctx.fillText(`占全月 ${fmtPct(hero.shareRatio)}`, mx + mw, footNumY - 1);
    ctx.textAlign = 'left';

    drawGoldRuler(ctx, mx, covBotY - 3, mw, hero.shareRatio || 0, tk);

    // Vertical divider & 3 Focus Tiles on right side of 01 Banner
    ctx.strokeStyle = tk.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + padX + leftZoneW + 4, heroBoxY + 18);
    ctx.lineTo(x + padX + leftZoneW + 4, heroBoxY + heroBoxH - 18);
    ctx.stroke();

    const fGap = 9;
    const halfFW = (rightZoneW - fGap) / 2;
    const tileH = 82;
    const topTileY = heroBoxY + Math.round((heroBoxH - (tileH * 2 + fGap)) / 2);

    // Focus Tile 1: Active daily avg
    roundRectPath(ctx, rightZoneX, topTileY, halfFW, tileH, 10);
    ctx.fillStyle = tk.card;
    ctx.fill();
    ctx.strokeStyle = tk.border;
    ctx.stroke();
    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('单作活跃日均', rightZoneX + 12, topTileY + 22);
    ctx.font = `700 15px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(fmtDur(Math.round(hero.minutes / Math.max(1, hero.activeDays))), rightZoneX + 12, topTileY + 46);
    ctx.font = `400 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('活跃日投入强度', rightZoneX + 12, topTileY + 65);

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
    ctx.fillText('当月陪伴密度', f2X + 12, topTileY + 22);
    ctx.font = `700 15px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(`${hero.activeDays} / ${totalActiveDays} 天`, f2X + 12, topTileY + 46);
    ctx.font = `400 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(`覆盖 ${covPct}% 活跃日`, f2X + 12, topTileY + 65);

    // Focus Tile 3: Lead Studio (span 2)
    const botTileY = topTileY + tileH + fGap;
    roundRectPath(ctx, rightZoneX, botTileY, rightZoneW, tileH, 10);
    ctx.fillStyle = tk.card;
    ctx.fill();
    ctx.strokeStyle = tk.border;
    ctx.stroke();
    ctx.font = `500 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.fillText('主创制作会社', rightZoneX + 12, botTileY + 22);
    ctx.font = `700 15px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(ellipsize(ctx, hero.developer || '未知会社', rightZoneW - 24), rightZoneX + 12, botTileY + 46);
    ctx.font = `400 10px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    const subLead = (view.games || []).length === 1
      ? '独享本月全部推作时光'
      : `领衔本月 ${(view.games || []).length} 部游玩作品`;
    ctx.fillText(subLead, rightZoneX + 12, botTileY + 65);

    // 2. Lightweight 2-Column Runner-Up Directory (02..07)
    if (runners && runners.length > 0) {
      const divY = heroBoxY + heroBoxH + 14;
      drawSolidHLine(ctx, x + padX, x + w - padX, divY, tk.border);
      drawMinimalistDirectoryRows(ctx, x + padX, divY + 8, innerW, runners, runnerImgs, false, tk, false);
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
        const op = MONO_BLUE_STEPS[idx] ?? 0.34;

        const metaStr = `${fmtDur(s.minutes)} · 占 ${fmtPct(s.shareRatio)}`;
        ctx.font = `500 11px ${FONT_SANS}`;
        const metaW = ctx.measureText(metaStr).width;

        ctx.font = `650 12px ${FONT_SANS}`;
        ctx.fillStyle = tk.textPrimary;
        ctx.fillText(ellipsize(ctx, `${idx + 1}. ${s.name} 《${s.representativeGame}》`, leftColW - metaW - 12), x + padX, sy + 11);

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
          ctx.fillStyle = tk.accent;
          ctx.globalAlpha = op;
          ctx.fill();
          ctx.globalAlpha = 1;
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
        const maxLabelW = Math.max(48, rightColW - 22);
        const label = ellipsize(ctx, `#${t.name}  ${fmtCompact(t.minutes)}`, maxLabelW);
        const tw = ctx.measureText(label).width + 20;
        if (cx + tw > rightColX + rightColW) {
          cx = rightColX;
          cy += 30;
        }
        if (cy + 23 <= y + h - 10) {
          const isTop = idx < 3;
          roundRectPath(ctx, cx, cy, tw, 23, 999);
          ctx.fillStyle = isTop ? tk.accentSoft : tk.cardSubtle;
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = isTop ? tk.accentBorder : tk.border;
          ctx.stroke();
          ctx.fillStyle = isTop ? tk.accent : tk.textPrimary;
          ctx.fillText(label, cx + 10, cy + 15.5);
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

    const statusText = normalizeStatusLabel(g.playStatus, g.playStatusLabel);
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

    // Left Mini-Plot: W1..W5 Intra-month Weeks (Generous top clearance so peak labels never touch subheaders)
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('月内按周推进', x + padX, y + 49);
    drawMiniBaselineBars(ctx, x + padX, y + 78, leftW, 88, view.monthWeeks || [], false, tk);

    // Right Mini-Plot: Mon..Sun Weekday Distribution
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText('周一至周日习惯分布', rightX, y + 49);
    drawMiniBaselineBars(ctx, rightX, y + 78, rightW, 88, view.weekdays || [], true, tk);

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

    const isOverview = view.mode === 'overview';
    const ov = view.overview || {};
    const padX = 18;
    const innerW = w - padX * 2;
    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(isOverview ? '全库鉴赏概览' : '本月鉴赏概览', x + padX, y + 27);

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
      const txt = `${normalizeStatusLabel(s.status, s.label)} ${s.count}`;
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
      ? (app.ratingIsPersonal ? `个人均分 (${app.ratedCount} 部)` : `综合均分 (${app.ratedCount} 部)`)
      : '游玩作品均分';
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
    ctx.fillText(isOverview ? '全库玩过 / 已玩' : '玩过 / 本月游玩', rx + 11, tileY + 19);
    ctx.font = `700 16.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    const doneNum = isOverview ? (ov.completedGamesCount || 0) : ((view.kpi && view.kpi.completedInPeriodCount) || 0);
    ctx.fillText(ellipsize(ctx, `${doneNum} / ${(view.games || []).length} 部`, tileW - 22), rx + 11, tileY + 43);

    // Newly Added Games Strip at Bottom
    const addY = tileY + 72;
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(isOverview ? '最近入库作品' : '本月新入库作品', x + padX, addY);
    ctx.textAlign = 'right';
    ctx.fillStyle = tk.textMuted;
    ctx.fillText(isOverview ? `全库 ${ov.totalLibraryGames || 0} 部` : `${view.kpi.newAddedCount || 0} 部`, x + w - padX, addY);
    ctx.textAlign = 'left';

    const addedList = (app.newAddedGames || []).slice(0, 4);
    if (addedList.length === 0) {
      ctx.font = `400 11px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(isOverview ? '暂无入库日期记录' : '本月暂未登记新入库作品', x + padX, addY + 22);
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
    const rawMaxM = Math.max(60, ...months.map(m => m.minutes || 0));
    const axis = computeNiceAxisScale(rawMaxM);

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop + plotH / 2, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    ctx.font = `500 9.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(axis.maxLabel, plotX - 6, plotTop + 3);
    ctx.fillText(axis.midLabel, plotX - 6, plotTop + plotH / 2 + 3);
    ctx.textAlign = 'left';

    const slotW = plotW / 12;
    const barW = Math.min(25, slotW * 0.62);

    months.forEach((m, idx) => {
      const cx = plotX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;

      if (m.minutes > 0) {
        const barH = Math.max(6, (m.minutes / axis.maxMins) * plotH);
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
    const compactPeakDay = formatCompactPeakDayDate(ms.peakDayDate, false);
    const tiles = [
      {
        kicker: '单日最高肝度',
        big: fmtDur(ms.peakDayMinutes),
        sub: `${compactPeakDay} · 《${ms.peakDayTopGame || '—'}》`
      },
      {
        kicker: '最活跃月份',
        big: ms.peakMonthLabel || '—',
        sub: `${fmtDur(ms.peakMonthMinutes)} · 活跃 ${ms.peakMonthActiveDays || 0} 天`
      },
      {
        kicker: '最长连续打卡',
        big: `${ms.longestStreakDays || 0} 天`,
        sub: normalizeStreakRangeText(ms.longestStreakRange, false) || '—'
      },
      {
        kicker: '全年玩过记录',
        big: `${ms.completedCount || 0} 部玩过`,
        sub: `共游玩 ${ms.playedCount || 0} 部 · 新入库 ${ms.newAddedCount || 0} 部`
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

  function drawQuietStatusInline(ctx, g, isOverview, x, y, tk) {
    const text = normalizeStatusLabel(g.playStatus, g.playStatusLabel);
    const dotColor = tk.statusColors[g.playStatus] || tk.statusColors.none;
    drawDot(ctx, x + 3, y - 3.5, 2.8, dotColor);
    ctx.font = `500 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(text, x + 10, y);
    return 10 + ctx.measureText(text).width;
  }

  function drawAnnualHonorHallCard(ctx, x, y, w, h, view, top4, top4Imgs, runners, runnerImgs, glowRgb, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const isOverview = view.mode === 'overview';
    const isMonth = view.mode === 'month';
    const sharePrefix = isOverview ? '占总时长' : (isMonth ? '占全月' : '占全年');
    const cardTitle = isOverview
      ? '生涯作品殿堂 & Top 排行'
      : (isMonth ? '本月游玩排行' : '年度作品殿堂 & Top 排行');
    const countBadge = isOverview
      ? `累计共 ${(view.games || []).length} 部`
      : (isMonth ? `本月共 ${(view.games || []).length} 部` : `年度共 ${(view.games || []).length} 部`);
    const champKicker = isOverview
      ? '01 生涯之最'
      : (isMonth ? '01 本月最常玩' : '01 年度桂冠');
    const padX = 20;
    const innerW = w - padX * 2;

    ctx.font = `650 14.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(cardTitle, x + padX, y + 29);

    ctx.font = `600 10.5px ${FONT_SANS}`;
    const cbw = ctx.measureText(countBadge).width + 17;
    drawPill(ctx, countBadge, x + w - padX - cbw, y + 14, tk.textSecondary, tk.track, 10.5, 20);

    const champ = top4[0];
    if (!champ) return;

    const podium = top4.slice(1, 4);
    const upperY = y + 50;
    let cursorY = upperY;

    if (podium.length === 0) {
      // Solo Champion: full-width collector spotlight banner (212px, prominent full-height cover)
      const heroBoxH = 212;
      drawCollectorCardBg(ctx, x + padX, upperY, innerW, heroBoxH, 15, glowRgb, tk);

      const leftZoneW = Math.round(innerW * 0.6);
      const rightZoneX = x + padX + leftZoneW + 18;
      const rightZoneW = innerW - leftZoneW - 32;

      const cw = 130;
      const ch = 182;
      const covY = upperY + 15;
      drawCoverImage(ctx, top4Imgs[0], champ.title, x + padX + 16, covY, cw, ch, 10, tk);

      const mx = x + padX + 16 + cw + 16;
      const mw = leftZoneW - (16 + cw + 22);
      const sPillW = drawPill(ctx, champKicker, mx, covY + 2, tk.gold, tk.goldSoft, 10, 19);
      if (champ.ratingValue && champ.ratingValue > 0) {
        const rVal = Number(champ.ratingValue).toFixed(champ.ratingIsPersonal && Number.isInteger(champ.ratingValue) ? 0 : 1);
        ctx.font = `650 11px ${FONT_SANS}`;
        ctx.fillStyle = tk.gold;
        ctx.fillText(`★ ${rVal}`, mx + sPillW + 10, covY + 15);
      }

      ctx.font = `740 17px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      const titleLines = wrapLines(ctx, champ.title, mw, 2);
      titleLines.forEach((ln, idx) => {
        ctx.fillText(ln, mx, covY + 42 + idx * 21);
      });

      const metaY = covY + 42 + titleLines.length * 21 + 5;
      ctx.font = `400 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      const cDays = champ.activeDays > 0 ? ` · 活跃 ${champ.activeDays} 天` : ' · 历史累计';
      ctx.fillText(ellipsize(ctx, `${champ.developer || '未知会社'}${cDays}`, mw), mx, metaY);

      drawQuietStatusInline(ctx, champ, isOverview, mx, metaY + 19, tk);

      const covBotY = covY + ch;
      drawSolidHLine(ctx, mx, mx + mw, covBotY - 56, tk.border);

      const shareY = covBotY - 18;
      const cDur = fmtBigDur(champ.minutes);
      ctx.font = `770 26px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(cDur.val, mx, shareY);
      const valW = ctx.measureText(cDur.val).width;

      ctx.font = `550 12px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(cDur.unit, mx + valW + 5, shareY - 1);

      ctx.font = `500 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.textAlign = 'right';
      ctx.fillText(`${sharePrefix} ${fmtPct(champ.shareRatio)}`, mx + mw, shareY - 1);
      ctx.textAlign = 'left';

      drawGoldRuler(ctx, mx, covBotY - 3, mw, champ.shareRatio || 0, tk);

      // Right solo summary metrics (frameless soft tiles)
      const totalActive = Math.max(1, (view.kpi && view.kpi.activeDays) || 0);
      const fGap = 9;
      const halfFW = (rightZoneW - fGap) / 2;
      const tileH = 82;
      const topTileY = upperY + Math.round((heroBoxH - (tileH * 2 + fGap)) / 2);

      roundRectPath(ctx, rightZoneX, topTileY, halfFW, tileH, 10);
      ctx.fillStyle = tk.card;
      ctx.fill();
      ctx.font = `500 10px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(champ.activeDays > 0 ? '单作活跃日均' : '累计投入时长', rightZoneX + 12, topTileY + 23);
      ctx.font = `700 15.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, champ.activeDays > 0 ? fmtDur(Math.round(champ.minutes / champ.activeDays)) : fmtDur(champ.minutes), halfFW - 24), rightZoneX + 12, topTileY + 52);

      const t2x = rightZoneX + halfFW + fGap;
      roundRectPath(ctx, t2x, topTileY, halfFW, tileH, 10);
      ctx.fillStyle = tk.card;
      ctx.fill();
      ctx.font = `500 10px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText('陪伴活跃密度', t2x + 12, topTileY + 23);
      ctx.font = `700 15.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, champ.activeDays > 0 ? `${champ.activeDays} / ${totalActive} 天` : '100%', halfFW - 24), t2x + 12, topTileY + 52);

      const botTileY = topTileY + tileH + fGap;
      roundRectPath(ctx, rightZoneX, botTileY, rightZoneW, tileH, 10);
      ctx.fillStyle = tk.card;
      ctx.fill();
      ctx.font = `500 10px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText('主创制作会社', rightZoneX + 12, botTileY + 23);
      ctx.font = `700 15.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, champ.developer || '未知会社', rightZoneW - 24), rightZoneX + 12, botTileY + 52);

      cursorY = upperY + heroBoxH;
    } else {
      // Strict 1:1 Equal-Height Split (244px, 18px center gap aligned with 05+ 2-Col Directory!)
      const splitH = 244;
      const splitGap = 18;
      const leftW = (innerW - splitGap) / 2;
      const rightX = x + padX + leftW + splitGap;
      const rightW = leftW;

      // Left Col: 01 Collector Card (Full-Height Cover + Compact Right Stack)
      drawCollectorCardBg(ctx, x + padX, upperY, leftW, splitH, 15, glowRgb, tk);

      const cPadX = 16;
      const cX = x + padX + cPadX;
      const cInnerW = leftW - cPadX * 2;

      const covW = 142;
      const covH = 212;
      const covY = upperY + 16;
      drawCoverImage(ctx, top4Imgs[0], champ.title, cX, covY, covW, covH, 10, tk);

      const mX = cX + covW + 16;
      const mW = cInnerW - covW - 16;
      const cPillW = drawPill(ctx, champKicker, mX, covY + 2, tk.gold, tk.goldSoft, 10, 19);
      if (champ.ratingValue && champ.ratingValue > 0) {
        const rVal = Number(champ.ratingValue).toFixed(champ.ratingIsPersonal && Number.isInteger(champ.ratingValue) ? 0 : 1);
        ctx.font = `650 11px ${FONT_SANS}`;
        ctx.fillStyle = tk.gold;
        ctx.fillText(`★ ${rVal}`, mX + cPillW + 10, covY + 15);
      }

      ctx.font = `740 16.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      const cTitleLines = wrapLines(ctx, champ.title, mW, 2);
      cTitleLines.forEach((ln, li) => {
        ctx.fillText(ln, mX, covY + 43 + li * 21);
      });

      const cDevY = covY + 43 + cTitleLines.length * 21 + 6;
      ctx.font = `400 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      const cDaysTxt = champ.activeDays > 0 ? ` · 活跃 ${champ.activeDays} 天` : ' · 历史累计';
      ctx.fillText(ellipsize(ctx, `${champ.developer || '未知会社'}${cDaysTxt}`, mW), mX, cDevY);

      const stW = drawQuietStatusInline(ctx, champ, isOverview, mX, cDevY + 21, tk);
      if (champ.activeDays > 0) {
        const avgStr = `日均 ${fmtDur(Math.round(champ.minutes / champ.activeDays))}`;
        ctx.font = `400 11px ${FONT_SANS}`;
        ctx.fillStyle = tk.textMuted;
        if (mX + stW + 10 + ctx.measureText(avgStr).width <= mX + mW) {
          ctx.fillText(avgStr, mX + stW + 10, cDevY + 21);
        }
      }

      // Bottom of Right Column (flush with cover bottom): Divider + Big Hours + Generous Gap + True-Share Dark-Gold Ruler
      const covBotY = covY + covH;
      drawSolidHLine(ctx, mX, mX + mW, covBotY - 58, tk.border);

      const footNumY = covBotY - 19;
      const cDur = fmtBigDur(champ.minutes);
      ctx.font = `780 28px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(cDur.val, mX, footNumY);
      const valW = ctx.measureText(cDur.val).width;

      ctx.font = `550 12px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(cDur.unit, mX + valW + 5, footNumY - 1);

      ctx.font = `500 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.textAlign = 'right';
      ctx.fillText(`${sharePrefix} ${fmtPct(champ.shareRatio)}`, mX + mW, footNumY - 1);
      ctx.textAlign = 'left';

      drawGoldRuler(ctx, mX, covBotY - 3, mW, champ.shareRatio || 0, tk);

      // Right Col: 02..04 Equal-Height Ladder (3 Decoupled Lines -> Strict Identical Bar Track Width!)
      const rowGap = 8;
      const rowH = (splitH - rowGap * (podium.length - 1)) / podium.length;
      const ladderAlphas = [0.88, 0.68, 0.50];

      podium.forEach((g, idx) => {
        const ry = upperY + idx * (rowH + rowGap);
        roundRectPath(ctx, rightX, ry, rightW, rowH, 13);
        ctx.fillStyle = tk.cardSubtle;
        ctx.fill();

        const midY = ry + rowH / 2;

        // Translucent Tabular Rank 02 / 03 / 04
        ctx.save();
        ctx.font = `760 21px ${FONT_SANS}`;
        ctx.fillStyle = tk.textPrimary;
        ctx.globalAlpha = 0.22;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(g.rank).padStart(2, '0'), rightX + 22, midY + 1);
        ctx.restore();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        // Compact Cover (46x62)
        const lCovW = 46;
        const lCovH = Math.min(62, rowH - 12);
        drawCoverImage(ctx, top4Imgs[idx + 1], g.title, rightX + 42, midY - lCovH / 2, lCovW, lCovH, 7, tk);

        // Decoupled 3-Line Info Area
        const ix = rightX + 100;
        const iw = rightW - 114;
        const line1Y = midY - 13;
        const line2Y = midY + 6;
        const barY = midY + 18;

        // Line 1: Title + 24px Safety Gap + Hours & Share%
        const hrsTxt = fmtDur(g.minutes);
        const pctTxt = `${sharePrefix} ${fmtPct(g.shareRatio)}`;
        ctx.font = `500 10.5px ${FONT_SANS}`;
        const pctW = ctx.measureText(pctTxt).width;
        ctx.font = `700 13.5px ${FONT_SANS}`;
        const hrsW = ctx.measureText(hrsTxt).width;
        const rightMetricsW = hrsW + pctW + 7 + 24;

        ctx.font = `660 13.5px ${FONT_SANS}`;
        ctx.fillStyle = tk.textPrimary;
        ctx.fillText(ellipsize(ctx, g.title, Math.max(80, iw - rightMetricsW)), ix, line1Y);

        ctx.font = `500 10.5px ${FONT_SANS}`;
        ctx.fillStyle = tk.textMuted;
        ctx.textAlign = 'right';
        ctx.fillText(pctTxt, ix + iw, line1Y);
        ctx.font = `700 13.5px ${FONT_SANS}`;
        ctx.fillStyle = tk.textPrimary;
        ctx.fillText(hrsTxt, ix + iw - pctW - 7, line1Y);
        ctx.textAlign = 'left';

        // Line 2: Left-aligned Developer   ● Status   ★ Rating
        const statusTxt = normalizeStatusLabel(g.playStatus, g.playStatusLabel);
        const rTxt = (g.ratingValue && g.ratingValue > 0)
          ? `★ ${Number(g.ratingValue).toFixed(g.ratingIsPersonal && Number.isInteger(g.ratingValue) ? 0 : 1)}`
          : '';
        ctx.font = `500 10.5px ${FONT_SANS}`;
        const statusW = 10 + ctx.measureText(statusTxt).width;
        ctx.font = `600 10.5px ${FONT_SANS}`;
        const ratingW = rTxt ? (9 + ctx.measureText(rTxt).width) : 0;
        const maxDevW = Math.max(60, iw - statusW - ratingW - 14);

        ctx.font = `400 11px ${FONT_SANS}`;
        ctx.fillStyle = tk.textMuted;
        const devClean = ellipsize(ctx, g.developer || '未知会社', maxDevW);
        ctx.fillText(devClean, ix, line2Y);
        const devW = ctx.measureText(devClean).width;

        let mx2 = ix + devW + 10;
        const stDrawnW = drawQuietStatusInline(ctx, g, isOverview, mx2, line2Y, tk);
        if (rTxt) {
          mx2 += stDrawnW + 9;
          ctx.font = `600 10.5px ${FONT_SANS}`;
          ctx.fillStyle = tk.gold;
          ctx.fillText(rTxt, mx2, line2Y);
        }

        // Line 3: Strict Equal-Width Full Track (exact true shareRatio scale!)
        roundRectPath(ctx, ix, barY, iw, 4, 99);
        ctx.fillStyle = tk.track;
        ctx.fill();

        const trueRatio = Math.max(0.03, Math.min(1, g.shareRatio || 0));
        roundRectPath(ctx, ix, barY, Math.max(6, iw * trueRatio), 4, 99);
        ctx.fillStyle = tk.accent;
        ctx.globalAlpha = ladderAlphas[idx] ?? 0.50;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      cursorY = upperY + splitH;
    }

    // Lower Zone: 05+ Minimalist Borderless 2-Column Directory (18px center gap matching upper 1:1 split!)
    if (runners && runners.length > 0) {
      const topDivY = cursorY + 14;
      drawSolidHLine(ctx, x + padX, x + w - padX, topDivY, tk.border);
      drawMinimalistDirectoryRows(ctx, x + padX, topDivY + 8, innerW, runners, runnerImgs, isOverview, tk, false);
    }
  }

  /**
   * Unified Minimalist Borderless Game Directory Renderer (Weekly 02+, Monthly/Annual/Overview 05+).
   * Zero heavy boxes, zero colored bullet dots, zero solid pills, zero bottom colored bars;
   * renders quiet colored status dot + text, pure dark-gold ★ rating, and whisper-thin row dividers.
   */
  function drawMinimalistDirectoryRows(ctx, startX, startY, availW, games, imgs, isOverview, tk, singleCol = false) {
    if (!games || games.length === 0) return;
    const isSingle = singleCol || games.length === 1;
    const colGap = 18;
    const halfW = (availW - colGap) / 2;
    const rowH = 56;
    const totalRows = isSingle ? games.length : Math.ceil(games.length / 2);

    games.forEach((g, idx) => {
      const col = isSingle ? 0 : (idx % 2);
      const row = isSingle ? idx : Math.floor(idx / 2);
      const rx = startX + col * (halfW + colGap);
      const rw = isSingle ? availW : halfW;
      const ry = startY + row * rowH;
      const midY = ry + rowH / 2;

      if (row < totalRows - 1) {
        ctx.save();
        ctx.globalAlpha = 0.52;
        drawSolidHLine(ctx, rx, rx + rw, ry + rowH, tk.border);
        ctx.restore();
      }

      // Muted Tabular Rank (02 / 03 / 05 — no #)
      ctx.font = `650 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.textAlign = 'center';
      ctx.fillText(String(g.rank).padStart(2, '0'), rx + 12, midY + 4);
      ctx.textAlign = 'left';

      // Mini Cover (34x44)
      drawCoverImage(ctx, imgs[idx], g.title, rx + 28, midY - 22, 34, 44, 5, tk);

      // Right-aligned Hours + Share%
      const hrsTxt = fmtDur(g.minutes);
      const pctTxt = `占 ${fmtPct(g.shareRatio)}`;
      ctx.font = `680 12.5px ${FONT_SANS}`;
      const hrsW = ctx.measureText(hrsTxt).width;
      ctx.font = `500 10.5px ${FONT_SANS}`;
      const pctW = ctx.measureText(pctTxt).width;
      const rightBlockW = Math.max(hrsW, pctW) + 14;

      ctx.font = `680 12.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.textAlign = 'right';
      ctx.fillText(hrsTxt, rx + rw, midY - 3);
      ctx.font = `500 10.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      ctx.fillText(pctTxt, rx + rw, midY + 13);
      ctx.textAlign = 'left';

      // Center Title + Quiet Subline (developer · days  ● status  ★ rating)
      const tx = rx + 72;
      const tw = Math.max(60, rw - 72 - rightBlockW);
      ctx.font = `620 13px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, g.title, tw), tx, midY - 3);

      const dSuffix = g.activeDays > 0 ? ` · 活跃 ${g.activeDays} 天` : ' · 历史累计';
      const statusTxt = normalizeStatusLabel(g.playStatus, g.playStatusLabel);
      const rTxt = (g.ratingValue && g.ratingValue > 0)
        ? `★ ${Number(g.ratingValue).toFixed(g.ratingIsPersonal && Number.isInteger(g.ratingValue) ? 0 : 1)}`
        : '';

      ctx.font = `500 10.5px ${FONT_SANS}`;
      const stW = 10 + ctx.measureText(statusTxt).width;
      ctx.font = `600 10.5px ${FONT_SANS}`;
      const rW = rTxt ? (8 + ctx.measureText(rTxt).width) : 0;
      const devMaxW = Math.max(40, tw - stW - rW - 10);

      ctx.font = `400 10.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textMuted;
      const devStr = ellipsize(ctx, `${g.developer || '未知会社'}${dSuffix}`, devMaxW);
      ctx.fillText(devStr, tx, midY + 13);
      const drawnDevW = ctx.measureText(devStr).width;

      let sx = tx + drawnDevW + 9;
      if (sx + stW <= tx + tw + 2) {
        const drawnStW = drawQuietStatusInline(ctx, g, isOverview, sx, midY + 13, tk);
        sx += drawnStW + 8;
        if (rTxt && sx + ctx.measureText(rTxt).width <= tx + tw + 4) {
          ctx.font = `600 10.5px ${FONT_SANS}`;
          ctx.fillStyle = tk.gold;
          ctx.fillText(rTxt, sx, midY + 13);
        }
      }
    });
  }

  function drawTwoColRunnerUpCard(ctx, x, y, w, h, title, totalGamesCount, games, imgs, useEntityPalette, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(title, x + 20, y + 28);

    ctx.font = `500 11.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(`本周共游玩 ${totalGamesCount} 部作品`, x + w - 20, y + 28);
    ctx.textAlign = 'left';

    drawMinimalistDirectoryRows(ctx, x + 20, y + 46, w - 40, games, imgs, false, tk, false);
  }

  function drawCompactTwoColRows(ctx, startX, startY, availW, games, imgs, useEntityPalette, tk, tileH = 70) {
    const colGap = 12;
    const rowGap = 10;
    const halfW = (availW - colGap) / 2;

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
      const sy = y + 48 + idx * 44;
      const op = MONO_BLUE_STEPS[idx] ?? 0.42;

      ctx.font = `650 12.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, `${idx + 1}. ${s.name}  《${s.representativeGame}》`, w - 156), x + 20, sy + 12);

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
        ctx.fillStyle = tk.accent;
        ctx.globalAlpha = op;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    });
  }

  function drawTagsCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('高频题材 Tag 画像', x + 20, y + 27);

    const tags = view.tags || [];
    const barTags = tags.slice(0, 3);
    barTags.forEach((t, idx) => {
      const ty = y + 46 + idx * 36;
      const op = MONO_BLUE_STEPS[idx] ?? 0.56;

      ctx.font = `650 12.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, `# ${t.name} (${t.gamesCount} 部)`, w - 168), x + 20, ty + 11);

      ctx.font = `500 11.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.textAlign = 'right';
      ctx.fillText(`${fmtDur(t.minutes)} · 覆盖 ${fmtPct(t.weightRatio)}`, x + w - 20, ty + 11);
      ctx.textAlign = 'left';

      roundRectPath(ctx, x + 20, ty + 19, w - 40, 5, 99);
      ctx.fillStyle = tk.track;
      ctx.fill();

      const trueCov = Math.max(0, Math.min(1, t.weightRatio || 0));
      if (trueCov > 0) {
        roundRectPath(ctx, x + 20, ty + 19, Math.max(4, (w - 40) * trueCov), 5, 99);
        ctx.fillStyle = tk.accent;
        ctx.globalAlpha = op;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    });

    const capsules = tags.slice(3, 13);
    let cx = x + 20;
    let cy = y + 162;
    capsules.forEach(t => {
      ctx.font = `600 11px ${FONT_SANS}`;
      const label = ellipsize(ctx, `#${t.name}  ${fmtCompact(t.minutes)}`, w - 62);
      const tw = ctx.measureText(label).width + 20;
      if (cx + tw > x + w - 18) {
        cx = x + 20;
        cy += 30;
      }
      if (cy + 23 <= y + h - 10) {
        roundRectPath(ctx, cx, cy, tw, 23, 999);
        ctx.fillStyle = tk.cardSubtle;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = tk.border;
        ctx.stroke();
        ctx.fillStyle = tk.textPrimary;
        ctx.fillText(label, cx + 10, cy + 15.5);
        cx += tw + 7;
      }
    });
  }

  /* ================= OVERVIEW (LIFETIME ARCHIVE) SECTIONS ================= */

  function drawOverviewTimelineCard(ctx, x, y, w, h, view, todayYear, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const ov = view.overview || {};
    const ms = ov.milestones || {};
    const isYearly = ov.timelineGranularity === 'year';

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText(isYearly ? '历年游玩时长演进' : '生涯月度游玩走势', x + 20, y + 27);

    if (ms.peakPeriodLabel) {
      const tag = `峰值：${ms.peakPeriodLabel}`;
      ctx.font = `600 10.5px ${FONT_SANS}`;
      const tw = ctx.measureText(tag).width + 17;
      drawPill(ctx, tag, x + w - 18 - tw, y + 13, tk.accent, tk.accentSoft, 10.5, 19);
    }

    const items = ov.timeline || [];
    if (items.length === 0) return;

    const axisGutter = 42;
    const plotX = x + 18 + axisGutter;
    const plotW = w - 36 - axisGutter;
    const plotTop = y + 58;
    const plotH = h - 122;
    const baseY = plotTop + plotH;
    const rawMaxM = Math.max(60, ...items.map(t => t.minutes || 0));
    const axis = computeNiceAxisScale(rawMaxM);

    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop, tk.guideLine);
    drawDashedHLine(ctx, plotX, plotX + plotW, plotTop + plotH / 2, tk.guideLine);
    drawSolidHLine(ctx, plotX, plotX + plotW, baseY, tk.border);

    ctx.font = `500 9.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textMuted;
    ctx.textAlign = 'right';
    ctx.fillText(axis.maxLabel, plotX - 6, plotTop + 3);
    ctx.fillText(axis.midLabel, plotX - 6, plotTop + plotH / 2 + 3);
    ctx.textAlign = 'left';

    const isFewCols = isYearly && items.length <= 4;
    const slotW = isFewCols
      ? Math.min(plotW / items.length, items.length <= 2 ? 116 : 96)
      : (plotW / items.length);
    const startX = isFewCols
      ? (plotX + (plotW - slotW * items.length) / 2)
      : plotX;
    const barW = Math.min(isFewCols ? 40 : (isYearly ? 42 : 25), slotW * 0.54);

    items.forEach((t, idx) => {
      const cx = startX + idx * slotW + slotW / 2;
      const bx = cx - barW / 2;

      if (t.minutes > 0) {
        const barH = Math.max(6, (t.minutes / axis.maxMins) * plotH);
        const by = baseY - barH;
        roundRectPath(ctx, bx, by, barW, barH, [6, 6, 2, 2]);
        ctx.fillStyle = tk.accent;
        ctx.globalAlpha = t.isPeak ? 1 : 0.46;
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.font = `${t.isPeak ? '700' : '500'} 10px ${FONT_SANS}`;
        ctx.fillStyle = t.isPeak ? tk.accent : tk.textSecondary;
        ctx.textAlign = 'center';
        ctx.fillText(fmtCompact(t.minutes), cx, by - 5);
      } else {
        roundRectPath(ctx, cx - barW * 0.42, baseY - 3, barW * 0.84, 3, 2);
        ctx.fillStyle = tk.track;
        ctx.fill();
      }

      ctx.font = `${t.isPeak ? '700' : '500'} 11px ${FONT_SANS}`;
      ctx.fillStyle = t.isPeak ? tk.accent : tk.textSecondary;
      ctx.textAlign = 'center';
      ctx.fillText(t.label, cx, baseY + 17);
      ctx.textAlign = 'left';
    });

    // Bottom Comparison Commentary Strip (aligns visual density with right Milestones card)
    const comment = buildOverviewTimelineComment(items, isYearly, todayYear);
    drawSubtleTile(ctx, x + 20, y + h - 34, w - 40, 22, tk, 7);
    drawDot(ctx, x + 30, y + h - 23, 3, tk.accent);
    ctx.font = `400 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, comment, w - 64), x + 38, y + h - 19);
  }

  function drawOverviewMilestonesCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('生涯高光里程碑', x + 20, y + 27);

    const ms = (view.overview && view.overview.milestones) || {};
    const compactPeakDay = formatCompactPeakDayDate(ms.peakDayDate, true);
    const tiles = [
      {
        kicker: '启程初遇之日',
        big: ms.firstDateText || '暂无记录',
        sub: ms.firstGameTitle && ms.firstGameTitle !== '—' ? `《${ms.firstGameTitle}》` : '—'
      },
      {
        kicker: '单日最高肝度',
        big: fmtDur(ms.peakDayMinutes),
        sub: `${compactPeakDay} · 《${ms.peakDayTopGame || '—'}》`
      },
      {
        kicker: ms.peakPeriodKicker || '最活跃年份',
        big: ms.peakPeriodLabel || '暂无',
        sub: ms.peakPeriodSub || '—'
      },
      {
        kicker: '最长连续打卡',
        big: `${ms.longestStreakDays || 0} 天`,
        sub: ms.longestStreakRange || '—'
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

      ctx.font = `700 17.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textPrimary;
      ctx.fillText(ellipsize(ctx, t.big, tw - 24), tx + 12, ty + 47);

      ctx.font = `400 10.5px ${FONT_SANS}`;
      ctx.fillStyle = tk.textSecondary;
      ctx.fillText(ellipsize(ctx, t.sub, tw - 24), tx + 12, ty + th - 12);
    });
  }

  function drawOverviewWeekdayCard(ctx, x, y, w, h, view, tk) {
    drawBentoCard(ctx, x, y, w, h, tk, 18);

    const padX = 20;
    const innerW = w - padX * 2;
    ctx.font = `650 14px ${FONT_SANS}`;
    ctx.fillStyle = tk.textPrimary;
    ctx.fillText('全历史星期游玩习惯', x + padX, y + 27);

    drawMiniBaselineBars(ctx, x + padX, y + 58, innerW, 108, view.weekdays || [], false, tk);

    drawSubtleTile(ctx, x + padX, y + h - 36, innerW, 22, tk, 7);
    drawDot(ctx, x + padX + 10, y + h - 25, 3, tk.accent);
    ctx.font = `400 10.5px ${FONT_SANS}`;
    ctx.fillStyle = tk.textSecondary;
    ctx.fillText(ellipsize(ctx, view.rhythmComment || '', innerW - 26), x + padX + 18, y + h - 21);
  }

  window.PlayReportPoster = {
    renderLongPosterPng
  };
})();
