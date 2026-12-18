(function () {
  'use strict';

  const PALETTE_VARS = [
    'var(--c-slot-0)',
    'var(--c-slot-1)',
    'var(--c-slot-2)',
    'var(--c-slot-3)',
    'var(--c-slot-4)',
    'var(--c-slot-5)'
  ];

  const ENTITY_PALETTE_VARS = [
    'var(--c-slot-0)',
    'var(--c-slot-1)',
    'var(--c-slot-2)',
    'var(--c-slot-3)',
    'var(--c-slot-4)',
    'var(--c-rank-5)',
    'var(--c-rank-6)',
    'var(--c-rank-7)'
  ];

  const STATUS_COLORS = {
    played: 'var(--delta-up-fg)',
    playing: 'var(--accent-primary)',
    shelved: 'var(--c-slot-3)',
    abandoned: 'var(--c-slot-4)',
    want: 'var(--c-slot-1)',
    none: 'var(--c-slot-5)'
  };

  const STORAGE_KEY_MONTH_CHART = 'potatovn.playreport.monthChartStyle';

  function getUrlParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (_) {
      return null;
    }
  }

  function loadInitialMonthChartStyle() {
    const q = getUrlParam('monthChart');
    if (q === 'bars' || q === 'calendar') return q;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_MONTH_CHART);
      if (saved === 'bars' || saved === 'calendar') return saved;
    } catch (_) {}
    return 'bars';
  }

  function saveMonthChartStyle(style, notifyHost = true) {
    if (style !== 'bars' && style !== 'calendar') return;
    try {
      window.localStorage.setItem(STORAGE_KEY_MONTH_CHART, style);
    } catch (_) {}
    if (notifyHost) {
      postHostMessage({ type: 'savePrefs', monthChartStyle: style });
    }
  }

  function getCalScheme() {
    return document.documentElement.getAttribute('data-cal-scheme') === 'b' ? 'b' : 'a';
  }

  const state = {
    dataset: null,
    previewViews: null, // Used only in standalone browser preview mode
    mode: 'week',
    anchors: {
      week: '',
      month: '',
      year: ''
    },
    monthChartStyle: loadInitialMonthChartStyle(), // 'bars' | 'calendar'
    lockedLegendKey: null,
    expandedRanking: false,
    currentView: null,
    activityIndex: null,
    pickerOpen: false,
    pickerCursorYear: new Date().getFullYear(),
    pickerCursorMonth: new Date().getMonth() + 1,
    ambientCache: new Map(),
    toastTimer: null
  };

  const els = {
    modeEyebrow: document.getElementById('modeEyebrow'),
    periodSubtitle: document.getElementById('periodSubtitle'),
    periodTitle: document.getElementById('periodTitle'),
    headlineInsight: document.getElementById('headlineInsight'),
    periodNav: document.getElementById('periodNav'),
    navAnchorLabel: document.getElementById('navAnchorLabel'),
    navAnchorText: document.getElementById('navAnchorText'),
    periodPicker: document.getElementById('periodPicker'),
    btnPrev: document.getElementById('btnPrev'),
    btnNext: document.getElementById('btnNext'),
    btnCurrent: document.getElementById('btnCurrent'),
    btnRefresh: document.getElementById('btnRefresh'),
    btnExport: document.getElementById('btnExport'),
    exportBtnText: document.getElementById('exportBtnText'),
    toastBanner: document.getElementById('toastBanner'),
    toastText: document.getElementById('toastText'),
    bentoStage: document.getElementById('bentoStage'),
    tooltip: document.getElementById('chartTooltip'),
    kpiDeltaPill: document.getElementById('kpiDeltaPill'),
    kpiTotalMain: document.getElementById('kpiTotalMain'),
    kpiTotalUnit: document.getElementById('kpiTotalUnit'),
    kpiTotalSub: document.getElementById('kpiTotalSub'),
    kpiActiveAvgMain: document.getElementById('kpiActiveAvgMain'),
    kpiActiveAvgUnit: document.getElementById('kpiActiveAvgUnit'),
    kpiCalendarAvgSub: document.getElementById('kpiCalendarAvgSub'),
    kpiStreakBadge: document.getElementById('kpiStreakBadge'),
    kpiActiveDaysMain: document.getElementById('kpiActiveDaysMain'),
    kpiActiveDaysUnit: document.getElementById('kpiActiveDaysUnit'),
    kpiStreakSub: document.getElementById('kpiStreakSub'),
    kpiCompletedBadge: document.getElementById('kpiCompletedBadge'),
    kpiGamesMain: document.getElementById('kpiGamesMain'),
    kpiNewAddedSub: document.getElementById('kpiNewAddedSub')
  };

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtDurationParts(minutes) {
    const mins = Math.max(0, Math.round(minutes || 0));
    if (mins === 0) return { num: '0', unit: '分钟' };
    if (mins < 60) return { num: String(mins), unit: '分钟' };
    const hrs = mins / 60;
    return {
      num: hrs >= 1000 ? Math.round(hrs).toLocaleString() : hrs.toFixed(1),
      unit: '小时'
    };
  }

  function fmtDurationInline(minutes) {
    const mins = Math.max(0, Math.round(minutes || 0));
    if (mins <= 0) return '0 分钟';
    if (mins < 60) return `${mins} 分钟`;
    const hrs = mins / 60;
    return hrs >= 1000 ? `${Math.round(hrs).toLocaleString()} 小时` : `${hrs.toFixed(1)} 小时`;
  }

  function fmtCompactAxis(minutes) {
    const mins = Math.max(0, Math.round(minutes || 0));
    if (mins <= 0) return '0';
    if (mins < 60) return `${mins}m`;
    const h = mins / 60;
    return h >= 100 ? `${Math.round(h)}h` : `${h.toFixed(1)}h`;
  }

  function safeCssUrl(url) {
    if (!url) return '';
    return String(url)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\(/g, '%28')
      .replace(/\)/g, '%29')
      .replace(/\s/g, '%20');
  }

  /* ================= DATE & ACTIVITY INDEX HELPERS ================= */
  function parseIsoDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || '').trim());
    if (!m) return null;
    return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
  }

  function toIsoDate(y, m, d) {
    return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function getMondayIsoFromParts(y, m, d) {
    const dt = new Date(Date.UTC(y, m - 1, d));
    const dow = dt.getUTCDay(); // 0=Sun..6=Sat
    const diff = dow === 0 ? 6 : dow - 1;
    dt.setUTCDate(dt.getUTCDate() - diff);
    return toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  function addDaysIso(iso, deltaDays) {
    const p = parseIsoDate(iso);
    if (!p) return iso;
    const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + deltaDays));
    return toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  function rebuildActivityIndex(dataset) {
    const dailyMinutes = new Map();
    const weeklyMinutes = new Map();
    const monthlyMinutes = new Map();
    const yearlyMinutes = new Map();

    const todayStr = (dataset && dataset.today) || new Date().toISOString().slice(0, 10);
    const todayParts = parseIsoDate(todayStr) || {
      y: new Date().getFullYear(),
      m: new Date().getMonth() + 1,
      d: new Date().getDate()
    };
    const currentWeekMonday = (dataset && dataset.defaultAnchors && dataset.defaultAnchors.weekStart)
      || getMondayIsoFromParts(todayParts.y, todayParts.m, todayParts.d);
    const currentMonthKey = `${String(todayParts.y).padStart(4, '0')}-${String(todayParts.m).padStart(2, '0')}`;

    const yearSet = new Set([todayParts.y]);
    if (dataset && Array.isArray(dataset.availableYears)) {
      dataset.availableYears.forEach(y => {
        const yn = Number(y);
        if (yn >= 2000 && yn <= 2100) yearSet.add(yn);
      });
    }

    const games = (dataset && Array.isArray(dataset.games)) ? dataset.games : [];
    for (const g of games) {
      const daily = g && g.daily;
      if (!daily || typeof daily !== 'object') continue;
      for (const [dateStr, rawMins] of Object.entries(daily)) {
        const mins = Number(rawMins) || 0;
        if (mins <= 0) continue;
        const p = parseIsoDate(dateStr);
        if (!p) continue;
        dailyMinutes.set(dateStr, (dailyMinutes.get(dateStr) || 0) + mins);
        const monKey = getMondayIsoFromParts(p.y, p.m, p.d);
        weeklyMinutes.set(monKey, (weeklyMinutes.get(monKey) || 0) + mins);
        const mKey = `${String(p.y).padStart(4, '0')}-${String(p.m).padStart(2, '0')}`;
        monthlyMinutes.set(mKey, (monthlyMinutes.get(mKey) || 0) + mins);
        yearlyMinutes.set(p.y, (yearlyMinutes.get(p.y) || 0) + mins);
        yearSet.add(p.y);
      }
    }

    const minYear = Math.min(...yearSet, todayParts.y);
    const maxYear = Math.max(...yearSet, todayParts.y);
    const years = [];
    for (let y = minYear; y <= maxYear; y++) {
      if (y <= todayParts.y) years.push(y);
    }

    state.activityIndex = {
      dailyMinutes,
      weeklyMinutes,
      monthlyMinutes,
      yearlyMinutes,
      years,
      todayStr,
      todayParts,
      currentWeekMonday,
      currentMonthKey
    };
  }

  function fmtPct(ratio) {
    const pct = Math.max(0, (ratio || 0) * 100);
    if (pct === 0) return '0%';
    if (pct < 1) return '<1%';
    return `${pct >= 10 ? Math.round(pct) : pct.toFixed(1)}%`;
  }

  function postHostMessage(payload) {
    if (window.chrome && window.chrome.webview) {
      window.chrome.webview.postMessage(payload);
      return true;
    }
    return false;
  }

  function setTheme(theme) {
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function showToast(text, durationMs = 4500) {
    if (!els.toastBanner || !els.toastText) return;
    els.toastText.textContent = text;
    els.toastBanner.hidden = false;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      els.toastBanner.hidden = true;
    }, durationMs);
  }

  /* ================= AMBIENT GLOW EXTRACTOR ================= */
  function applyAmbientGlow(cardEl, imgUrl) {
    if (!cardEl || !imgUrl) return;
    if (state.ambientCache.has(imgUrl)) {
      cardEl.style.setProperty('--ambient-rgb', state.ambientCache.get(imgUrl));
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        let rSum = 0, gSum = 0, bSum = 0, weightSum = 0;
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = (max + min) / 2;
          if (lum < 26 || lum > 232) continue;
          const sat = max === 0 ? 0 : (max - min) / max;
          const w = 0.35 + sat * 1.65;
          rSum += r * w;
          gSum += g * w;
          bSum += b * w;
          weightSum += w;
        }

        let rOut = 99, gOut = 143, bOut = 255;
        if (weightSum > 0) {
          rOut = Math.round(rSum / weightSum);
          gOut = Math.round(gSum / weightSum);
          bOut = Math.round(bSum / weightSum);
          // Blend 20% toward neutral soft slate to keep saturation restrained & refined
          rOut = Math.round(rOut * 0.82 + 120 * 0.18);
          gOut = Math.round(gOut * 0.82 + 132 * 0.18);
          bOut = Math.round(bOut * 0.82 + 165 * 0.18);
        }

        const rgbStr = `${rOut}, ${gOut}, ${bOut}`;
        state.ambientCache.set(imgUrl, rgbStr);
        if (cardEl.isConnected) {
          cardEl.style.setProperty('--ambient-rgb', rgbStr);
        }
      } catch (_) {
        // Fallback default glow preserved
      }
    };
    img.src = imgUrl;
  }

  /* ================= COVER RENDERING ================= */
  function buildCoverInnerHtml(coverUrl, title, extraClass = '') {
    const firstChar = (title || 'G').trim().charAt(0).toUpperCase();
    const fallbackHtml = `<div class="cover-fallback"><span class="cover-fallback-char">${esc(firstChar)}</span><span class="cover-fallback-title">${esc(title)}</span></div>`;
    if (!coverUrl) {
      return `<div class="cover-frame ${extraClass}">${fallbackHtml}</div>`;
    }
    return `
      <div class="cover-frame ${extraClass}">
        <img src="${esc(coverUrl)}" alt="${esc(title)}" crossorigin="anonymous" loading="lazy" data-fallback-char="${esc(firstChar)}" data-fallback-title="${esc(title)}" />
      </div>
    `;
  }

  function bindCoverFallbacks(container) {
    container.querySelectorAll('.cover-frame img').forEach(img => {
      img.addEventListener('error', () => {
        const frame = img.closest('.cover-frame');
        if (!frame) return;
        const ch = img.getAttribute('data-fallback-char') || 'G';
        const tt = img.getAttribute('data-fallback-title') || '';
        frame.innerHTML = `<div class="cover-fallback"><span class="cover-fallback-char">${esc(ch)}</span><span class="cover-fallback-title">${esc(tt)}</span></div>`;
      }, { once: true });
    });
    container.querySelectorAll('.added-chip img').forEach(img => {
      img.addEventListener('error', () => img.remove(), { once: true });
    });
  }

  function renderRatingBadge(ratingValue, ratingIsPersonal) {
    if (!ratingValue || ratingValue <= 0) return '';
    const prefix = ratingIsPersonal ? '我的评分' : '综合';
    const score = Number(ratingValue).toFixed(ratingIsPersonal && Number.isInteger(ratingValue) ? 0 : 1);
    return `<span class="rating-pill" title="${ratingIsPersonal ? '个人评分' : '搜刮综合评分'}">★ ${esc(score)} <small style="opacity:0.78;font-weight:500">${prefix}</small></span>`;
  }

  function renderStatusBadge(playStatus, playStatusLabel, completedInPeriod = false) {
    if (completedInPeriod) {
      return `<span class="status-pill is-played">本期通关</span>`;
    }
    const cls = playStatus === 'played' ? 'is-played' : (playStatus === 'playing' ? 'is-playing' : '');
    return `<span class="status-pill ${cls}">${esc(playStatusLabel || '未标记')}</span>`;
  }

  /* ================= TOOLTIP ENGINE ================= */
  function showTooltip(evt, htmlContent) {
    const tt = els.tooltip;
    if (!tt) return;
    tt.innerHTML = htmlContent;
    tt.hidden = false;
    positionTooltip(evt);
  }

  function positionTooltip(evt) {
    const tt = els.tooltip;
    if (!tt || tt.hidden) return;
    const pad = 14;
    const rect = tt.getBoundingClientRect();
    let x = evt.clientX + pad;
    let y = evt.clientY + pad;

    if (x + rect.width + 12 > window.innerWidth) {
      x = evt.clientX - rect.width - pad;
    }
    if (y + rect.height + 12 > window.innerHeight) {
      y = evt.clientY - rect.height - pad;
    }
    tt.style.left = `${Math.max(8, x)}px`;
    tt.style.top = `${Math.max(8, y)}px`;
  }

  function showTooltipAboveAnchor(anchorEl, htmlContent) {
    const tt = els.tooltip;
    if (!tt || !anchorEl) return;
    tt.innerHTML = htmlContent;
    tt.hidden = false;
    const aRect = anchorEl.getBoundingClientRect();
    const tRect = tt.getBoundingClientRect();
    let x = aRect.right - tRect.width;
    if (x < 10) x = 10;
    if (x + tRect.width + 10 > window.innerWidth) {
      x = window.innerWidth - tRect.width - 10;
    }
    let y = aRect.top - tRect.height - 10;
    if (y < 10) y = aRect.bottom + 10;
    tt.style.left = `${Math.round(x)}px`;
    tt.style.top = `${Math.round(y)}px`;
  }

  function hideTooltip() {
    if (els.tooltip) els.tooltip.hidden = true;
  }

  function buildDayTooltipHtml(day, peakMinutes = 0) {
    const wNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const wName = wNames[day.weekdayIndex] || '';
    const isPeak = !day.isFuture && peakMinutes > 0 && day.totalMinutes === peakMinutes;
    const totalStr = day.isFuture ? '未来日期' : (day.totalMinutes > 0 ? fmtDurationInline(day.totalMinutes) : '未游玩');
    let rowsHtml = '';

    if (day.breakdown && day.breakdown.length > 0) {
      const shown = day.breakdown.slice(0, 6);
      const dayTotal = Math.max(1, day.totalMinutes || 1);
      rowsHtml = `<div class="tt-list">` + shown.map(item => `
        <div class="tt-row">
          <span class="tt-game">
            <span class="tt-dot" style="background:${PALETTE_VARS[item.colorIndex] || PALETTE_VARS[5]}"></span>
            <span class="tt-name">${esc(item.title)}</span>
          </span>
          <span class="tt-mins">${fmtDurationInline(item.minutes)}<span class="tt-pct">${fmtPct(item.minutes / dayTotal)}</span></span>
        </div>
      `).join('');
      if (day.breakdown.length > 6) {
        rowsHtml += `<div class="tt-row"><span class="tt-name">其余 ${day.breakdown.length - 6} 部作品</span><span></span></div>`;
      }
      rowsHtml += `</div>`;
    } else {
      rowsHtml = `<div style="color:var(--text-muted);font-size:11.5px">${day.isFuture ? '尚未到来' : '当日无推作记录'}</div>`;
    }

    return `
      <div class="tt-head">
        <span class="tt-date">${esc(day.date)} · ${wName}${isPeak ? '<span class="tt-peak-badge">✦ 峰值</span>' : ''}</span>
        <span class="tt-total">${esc(totalStr)}</span>
      </div>
      ${rowsHtml}
    `;
  }

  function bindTooltipTargets(container, resolver) {
    container.querySelectorAll('[data-tt-idx]').forEach(el => {
      el.addEventListener('mouseenter', evt => {
        const idx = Number(el.getAttribute('data-tt-idx'));
        const html = resolver(idx, el);
        if (html) showTooltip(evt, html);
      });
      el.addEventListener('mousemove', positionTooltip);
      el.addEventListener('mouseleave', hideTooltip);
    });
  }

  /* ================= HEADER & KPI RENDER ================= */
  function renderTopbarAndKpis(view) {
    const eyebrowMap = {
      week: 'WEEKLY BRIEF · 自然周报',
      month: 'MONTHLY REPORT · 月度报告',
      year: 'ANNUAL ALMANAC · 年度年鉴'
    };
    els.modeEyebrow.textContent = eyebrowMap[view.mode] || 'PLAY REPORT';
    els.periodTitle.textContent = view.periodTitle || '游玩报告';
    els.periodSubtitle.textContent = view.periodSubtitle || '';
    els.headlineInsight.textContent = view.headlineInsight || '';

    if (els.navAnchorText) {
      els.navAnchorText.textContent = formatNavAnchor(view);
    } else {
      els.navAnchorLabel.textContent = formatNavAnchor(view);
    }
    els.btnNext.disabled = !view.canGoNext;
    if (els.btnCurrent) {
      els.btnCurrent.disabled = !!view.isCurrentPeriod;
      const curTip = view.mode === 'week' ? '回到本周' : (view.mode === 'year' ? '回到今年' : '回到本月');
      els.btnCurrent.title = view.isCurrentPeriod ? `当前已处于${curTip.slice(2)}` : curTip;
      els.btnCurrent.setAttribute('aria-label', curTip);
    }

    const hasExportableData = !!(view.kpi && view.kpi.totalMinutes > 0 && view.games && view.games.length > 0);
    if (!els.btnExport.classList.contains('is-busy')) {
      els.btnExport.disabled = !hasExportableData;
      els.btnExport.title = hasExportableData ? '导出当前周期 2x 高清总结长图' : '当前周期暂无游玩记录可导出';
    }

    document.querySelectorAll('.seg-btn').forEach(btn => {
      const active = btn.getAttribute('data-mode') === view.mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const kpi = view.kpi || {};
    const totalParts = fmtDurationParts(kpi.totalMinutes);
    els.kpiTotalMain.textContent = totalParts.num;
    els.kpiTotalUnit.textContent = totalParts.unit;

    const prevLabel = view.mode === 'week' ? '上周' : (view.mode === 'year' ? '去年' : '上月');
    els.kpiTotalSub.textContent = `累计 ${(kpi.totalMinutes || 0).toLocaleString()} 分钟 · ${prevLabel} ${fmtDurationInline(kpi.prevTotalMinutes || 0)}`;

    els.kpiDeltaPill.textContent = kpi.deltaText || '持平';
    els.kpiDeltaPill.className = `delta-pill is-${kpi.deltaDirection || 'flat'}`;

    const activeAvgParts = fmtDurationParts(kpi.activeDailyAvgMinutes);
    els.kpiActiveAvgMain.textContent = activeAvgParts.num;
    els.kpiActiveAvgUnit.textContent = `${activeAvgParts.unit} / 活跃日`;
    els.kpiCalendarAvgSub.textContent = `自然日均 ${fmtDurationInline(kpi.calendarDailyAvgMinutes)}（按 ${kpi.elapsedCalendarDays || 0} 天计）`;

    els.kpiActiveDaysMain.textContent = String(kpi.activeDays || 0);
    const activeRate = kpi.elapsedCalendarDays > 0
      ? Math.round((kpi.activeDays / kpi.elapsedCalendarDays) * 100)
      : 0;
    els.kpiActiveDaysUnit.textContent = `天活跃 (${activeRate}%)`;
    els.kpiStreakBadge.textContent = `最长连续 ${kpi.longestStreakDays || 0} 天`;
    els.kpiStreakSub.textContent = kpi.longestStreakDays > 0
      ? `连续打卡区间：${kpi.streakRangeText}`
      : '本期暂无连续打卡记录';

    els.kpiGamesMain.textContent = String(kpi.playedGamesCount || 0);
    els.kpiCompletedBadge.textContent = `通关 ${kpi.completedInPeriodCount || 0} 部`;
    els.kpiNewAddedSub.textContent = `本期新入库 ${kpi.newAddedCount || 0} 部作品`;
  }

  function formatNavAnchor(view) {
    if (view.mode === 'year') return `${view.anchor} 年`;
    if (view.mode === 'month') return view.anchor.replace('-', ' / ');
    if (view.mode === 'week' && view.days && view.days.length === 7) {
      const d0 = view.days[0].date.slice(5).replace('-', '.');
      const d6 = view.days[6].date.slice(5).replace('-', '.');
      return `${d0} – ${d6}`;
    }
    return view.anchor;
  }

  /* ================= SHARED CHART BUILDERS ================= */
  function buildGameLegendHtml(games, singleRow = false, interactive = false) {
    const shown = (games || []).slice(0, 5);
    const interCls = interactive ? ' is-interactive' : '';
    const legendItems = shown.map(g => `
      <span class="legend-item${interCls}" ${interactive ? `data-legend-key="${esc(g.id)}" role="button" tabindex="0"` : ''} title="${esc(g.title)}${interactive ? '（悬停高亮，点击锁定）' : ''}">
        <span class="legend-swatch" style="background:${PALETTE_VARS[g.colorIndex] || PALETTE_VARS[5]}"></span>
        <span class="legend-name">${esc(g.title)}</span>
      </span>
    `);
    if ((games || []).length > 5) {
      legendItems.push(`
        <span class="legend-item${interCls}" ${interactive ? `data-legend-key="__other__" role="button" tabindex="0"` : ''} title="其余 ${games.length - 5} 部作品${interactive ? '（悬停高亮，点击锁定）' : ''}">
          <span class="legend-swatch" style="background:${PALETTE_VARS[5]}"></span>
          <span class="legend-name">其余 ${games.length - 5} 部作品</span>
        </span>
      `);
    }
    if (legendItems.length === 0) return '<div class="chart-legend is-single-row"></div>';
    return `<div class="chart-legend ${singleRow ? 'is-single-row' : ''}">${legendItems.join('')}</div>`;
  }

  function buildStackedBarsHtml(days, games, isMonthMode, omitLegend = false) {
    const rawPeak = Math.max(0, ...days.map(d => d.totalMinutes || 0));
    const maxMins = Math.max(60, rawPeak);
    const midMins = Math.round(maxMins / 2);

    const barsHtml = days.map((d, idx) => {
      const isWeekend = d.weekdayIndex >= 5;
      const isPeak = rawPeak > 0 && d.totalMinutes === rawPeak;
      const cls = [
        'bar-col',
        d.isToday ? 'is-today' : '',
        isPeak ? 'is-peak' : '',
        isWeekend ? 'is-weekend' : ''
      ].filter(Boolean).join(' ');

      let stackHtml = '';
      if (d.isFuture) {
        stackHtml = `<div class="bar-stack is-future"></div>`;
      } else if (!d.totalMinutes || d.totalMinutes <= 0) {
        stackHtml = `<div class="bar-stack is-empty"></div>`;
      } else {
        const heightPct = Math.max(6, Math.min(100, (d.totalMinutes / maxMins) * 100));
        const segs = d.breakdown.map(slice => {
          const segPct = (slice.minutes / d.totalMinutes) * 100;
          const color = PALETTE_VARS[slice.colorIndex] || PALETTE_VARS[5];
          return `<div class="bar-seg" style="height:${segPct.toFixed(2)}%;background:${color}"></div>`;
        }).join('');
        const topValHtml = !isMonthMode
          ? `<span class="bar-top-val">${esc(fmtCompactAxis(d.totalMinutes))}</span>`
          : '';
        stackHtml = `
          <div class="bar-stack-wrap" style="height:${heightPct.toFixed(2)}%">
            ${topValHtml}
            <div class="bar-stack">${segs}</div>
          </div>
        `;
      }

      const showXLabel = !isMonthMode || d.dayOfMonth === 1 || d.dayOfMonth % 3 === 0 || d.dayOfMonth === days.length || d.isToday;
      const xText = isMonthMode ? String(d.dayOfMonth) : d.label;

      return `
        <div class="${cls}" data-tt-idx="${idx}">
          ${stackHtml}
          <span class="bar-x-label">${showXLabel ? esc(xText) : ''}</span>
        </div>
      `;
    }).join('');

    const topOffset = isMonthMode ? 24 : 32;
    const plotHtml = `
      <div class="stacked-bars-plot ${isMonthMode ? 'is-month' : ''}">
        <div class="plot-guide-line" style="bottom:calc(100% - ${topOffset}px)">
          <span class="plot-guide-label">${fmtCompactAxis(maxMins)}</span>
        </div>
        <div class="plot-guide-line" style="bottom:calc((100% - ${topOffset}px) / 2 + 13px)">
          <span class="plot-guide-label">${fmtCompactAxis(midMins)}</span>
        </div>
        ${barsHtml}
      </div>
    `;

    if (omitLegend) return plotHtml;

    return `
      <div class="chart-wrap">
        ${plotHtml}
        ${(games || []).length > 0 ? buildGameLegendHtml(games, false) : ''}
      </div>
    `;
  }

  function buildIntegratedGameRowHtml(g, barColor, hideRank = false) {
    const truePct = Math.max(0, Math.min(100, (g.shareRatio || 0) * 100));
    const barWidthStr = truePct > 0 ? `max(4px, ${truePct.toFixed(2)}%)` : '0%';
    const ratingNote = g.ratingValue
      ? ` · ★ ${Number(g.ratingValue).toFixed(g.ratingIsPersonal && Number.isInteger(g.ratingValue) ? 0 : 1)} ${g.ratingIsPersonal ? '个人' : '综合'}`
      : '';
    const gridStyle = hideRank ? 'style="grid-template-columns: 44px minmax(0, 1fr)"' : '';

    return `
      <div class="game-row is-compact-card clickable-game" ${gridStyle} data-game-id="${esc(g.id)}" title="点击查看《${esc(g.title)}》详情">
        ${hideRank ? '' : `<span class="game-row-rank">#${String(g.rank).padStart(2, '0')}</span>`}
        ${buildCoverInnerHtml(g.coverUrl, g.title, 'game-row-thumb')}
        <div class="compact-card-main">
          <div class="compact-card-top">
            <div class="compact-card-title-group">
              <span class="legend-swatch" style="background:${barColor};border-radius:99px;width:7px;height:7px"></span>
              <span class="game-row-title">${esc(g.title)}</span>
              ${renderStatusBadge(g.playStatus, g.playStatusLabel, g.completedInPeriod)}
            </div>
            <span class="game-row-hours tabular">${fmtDurationInline(g.minutes)}</span>
          </div>
          <div class="compact-card-meta">
            <span class="game-row-sub">${esc(g.developer)} · 活跃 ${g.activeDays} 天${esc(ratingNote)}</span>
            <span class="game-row-pct tabular">占 ${fmtPct(g.shareRatio)}</span>
          </div>
          <div class="progress-track" style="height:4px">
            <div class="progress-fill" style="width:${barWidthStr};background:${barColor}"></div>
          </div>
        </div>
      </div>
    `;
  }

  function buildGameRowsHtml(gamesSlice, limitCount, options = {}) {
    const useTwoCol = !!options.twoCol;
    const useEntityPalette = !!options.useEntityPalette;
    const shouldCollapse = !state.expandedRanking && gamesSlice.length > limitCount;
    const visible = shouldCollapse ? gamesSlice.slice(0, limitCount) : gamesSlice;

    const rows = visible.map(g => {
      const color = useEntityPalette
        ? ENTITY_PALETTE_VARS[(g.rank - 1) % ENTITY_PALETTE_VARS.length]
        : (PALETTE_VARS[g.colorIndex] || PALETTE_VARS[0]);
      return buildIntegratedGameRowHtml(g, color, false);
    }).join('');

    let toggleBtn = '';
    if (gamesSlice.length > limitCount) {
      const label = state.expandedRanking
        ? '收起完整列表'
        : `展开其余 ${gamesSlice.length - limitCount} 部作品（共 ${gamesSlice.length + (gamesSlice[0]?.rank > 1 ? gamesSlice[0].rank - 1 : 0)} 部）`;
      toggleBtn = `<button type="button" class="expand-toggle-btn" id="btnToggleExpand">${esc(label)}</button>`;
    }

    return `<div class="game-list ${useTwoCol ? 'is-two-col' : ''}">${rows}</div>${toggleBtn}`;
  }

  /**
   * Consistent Period Studio & Thematic Tag Imprint Card (shared by EVERY active week & EVERY active month).
   * Eliminates jarring appearance/disappearance when switching between periods with few vs many played games.
   */
  function buildPeriodPortraitCardHtml(view, periodWord) {
    const studios = (view.studios || []).slice(0, 3);
    const tags = (view.tags || []).slice(0, 10);
    if (studios.length === 0 && tags.length === 0) return '';

    const studiosInnerHtml = studios.length > 0
      ? `<div class="studio-list">` + studios.map((s, idx) => {
          const stColor = ENTITY_PALETTE_VARS[idx % ENTITY_PALETTE_VARS.length];
          return `
            <div class="studio-row">
              <div class="studio-row-top">
                <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:6px">
                  <span class="legend-swatch" style="background:${stColor};border-radius:99px;width:7px;height:7px"></span>
                  <span class="studio-name">${idx + 1}. ${esc(s.name)}</span>
                  <span class="studio-rep">《${esc(s.representativeGame)}》${s.gamesCount > 1 ? `等 ${s.gamesCount} 部` : ''}</span>
                </div>
                <span class="studio-meta">${fmtDurationInline(s.minutes)} · 占 ${fmtPct(s.shareRatio)}</span>
              </div>
              <div class="progress-track" style="height:4.5px">
                <div class="progress-fill" style="width:max(4px, ${((s.shareRatio || 0) * 100).toFixed(2)}%);background:${stColor}"></div>
              </div>
            </div>
          `;
        }).join('') + `</div>`
      : `<div style="font-size:12px;color:var(--text-muted)">${esc(periodWord)}涉猎作品暂未登记制作会社信息</div>`;

    const tagsInnerHtml = tags.length > 0
      ? `
        <div class="tag-cloud" style="margin-top:2px">
          ${tags.map((t, idx) => {
            const dotColor = ENTITY_PALETTE_VARS[(idx + 2) % ENTITY_PALETTE_VARS.length];
            return `
              <span class="tag-capsule ${idx < 3 ? 'is-top' : ''}" title="#${esc(t.name)}">
                ${idx < 4 ? `<span class="legend-swatch" style="background:${dotColor};border-radius:99px;width:6.5px;height:6.5px"></span>` : ''}
                <span class="tag-capsule-label">#${esc(t.name)}</span>
                <span class="tag-capsule-hrs">${fmtCompactAxis(t.minutes)}</span>
              </span>
            `;
          }).join('')}
        </div>
      `
      : `<div style="font-size:12px;color:var(--text-muted)">${esc(periodWord)}涉猎作品暂未包含题材标签</div>`;

    return `
      <section class="bento-card col-12">
        <div class="card-header">
          <div class="card-title-wrap">
            <h2 class="card-title">${esc(periodWord)}会社与题材印记</h2>
            <span class="card-subtitle">按${esc(periodWord)}实际投入时长汇总主创会社占比与高频题材偏好</span>
          </div>
          <span class="kpi-subtle-tag">会社 ${(view.studios || []).length} 家 · 题材 ${(view.tags || []).length} 项</span>
        </div>
        <div class="period-portrait-grid">
          <div style="min-width:0">
            <div class="mini-section-label">
              <span>主创会社投入</span>
              <span>按${esc(periodWord)}时长占比</span>
            </div>
            ${studiosInnerHtml}
          </div>
          <div class="period-portrait-tags-col">
            <div class="mini-section-label">
              <span>高频题材 Tag 画像</span>
              <span>按作品游玩时长加权</span>
            </div>
            ${tagsInnerHtml}
          </div>
        </div>
      </section>
    `;
  }

  /* ================= EMPTY STATE ================= */
  function renderEmptyState(view) {
    let jumpLatestAnchor = null;
    if (state.dataset && state.dataset.librarySummary && state.dataset.librarySummary.latestPlayDate) {
      const latest = state.dataset.librarySummary.latestPlayDate; // yyyy-MM-dd
      if (view.mode === 'year') jumpLatestAnchor = latest.slice(0, 4);
      else if (view.mode === 'month') jumpLatestAnchor = latest.slice(0, 7);
      else jumpLatestAnchor = latest;
    }

    els.bentoStage.innerHTML = `
      <section class="bento-card col-12 empty-state-card">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <path d="M8 2v4M16 2v4M3 10h18" />
          </svg>
        </div>
        <h2 class="empty-title">该周期尚未记录游玩时光</h2>
        <p class="empty-desc">${esc(view.headlineInsight || '你可以切换到过往周期回顾足迹，或在 PotatoVN 启动任意一部作品开启新的记录。')}</p>
        ${jumpLatestAnchor && jumpLatestAnchor !== view.anchor
          ? `<button type="button" class="ghost-btn" id="btnJumpLatest" style="margin-top:8px">跳至最近活跃周期 (${esc(jumpLatestAnchor)})</button>`
          : ''}
      </section>
    `;

    const jumpBtn = document.getElementById('btnJumpLatest');
    if (jumpBtn && jumpLatestAnchor) {
      jumpBtn.addEventListener('click', () => requestPeriod(view.mode, jumpLatestAnchor));
    }
  }

  /* ================= 1. WEEKLY VIEW ================= */
  function renderWeekView(view) {
    const hero = view.heroGame;
    const restGames = view.games.slice(1);
    const heroMins = Math.max(1, hero.minutes);

    // Compute weekday vs weekend split & peak day for the Weekly Pulse Strip
    const peakDay = [...(view.days || [])].sort((a, b) => (b.totalMinutes || 0) - (a.totalMinutes || 0))[0];
    const weekdayMins = (view.days || []).filter(d => d.weekdayIndex < 5).reduce((s, d) => s + (d.totalMinutes || 0), 0);
    const weekendMins = (view.days || []).filter(d => d.weekdayIndex >= 5).reduce((s, d) => s + (d.totalMinutes || 0), 0);
    const peakDayText = peakDay && peakDay.totalMinutes > 0
      ? `${peakDay.label} · ${fmtDurationInline(peakDay.totalMinutes)}`
      : '暂无峰值';
    const splitText = weekendMins > 0 && weekdayMins > 0
      ? `平日 ${fmtCompactAxis(weekdayMins)} · 周末 ${fmtCompactAxis(weekendMins)}`
      : (weekendMins > 0 ? `集中于周末 (${fmtCompactAxis(weekendMins)})` : `集中于工作日 (${fmtCompactAxis(weekdayMins)})`);

    const secondarySectionHtml = restGames.length > 0
      ? `
        <div style="border-top:1px solid var(--border-hairline);padding-top:14px;display:flex;flex-direction:column;gap:8px">
          <div class="mini-section-label" style="margin-bottom:2px">
            <span>本周同游作品</span>
            <span>其余 ${restGames.length} 部</span>
          </div>
          <div class="game-list">
            ${restGames.slice(0, 4).map(g => buildIntegratedGameRowHtml(g, PALETTE_VARS[g.colorIndex] || PALETTE_VARS[0], false)).join('')}
          </div>
        </div>
      `
      : `
        <div class="rhythm-strip" style="margin-top:2px">
          <span class="rhythm-dot"></span>
          <span>本周 100% 游玩时光均倾注于此部作品，单作活跃日均 ${fmtDurationInline(Math.round(hero.minutes / Math.max(1, hero.activeDays)))}。</span>
        </div>
      `;

    els.bentoStage.innerHTML = `
      <!-- Left 7 Cols: 7-Day Stacked Rounded Bar Chart + Pulse Metrics + Rhythm Brief -->
      <section class="bento-card col-7" style="display:flex;flex-direction:column;gap:14px">
        <div class="card-header" style="margin-bottom:0">
          <div class="card-title-wrap">
            <h2 class="card-title">本周每日节奏</h2>
            <span class="card-subtitle">周一至周日各作品投入分布，悬停柱体查看当日分钟明细</span>
          </div>
          <span class="kpi-subtle-tag">自然周 · 7 Days</span>
        </div>
        <div class="week-pulse-strip">
          <div class="week-pulse-item">
            <span class="week-pulse-lbl">单日最高投入</span>
            <span class="week-pulse-val">${esc(peakDayText)}</span>
          </div>
          <div class="week-pulse-item">
            <span class="week-pulse-lbl">时段重心分布</span>
            <span class="week-pulse-val">${esc(splitText)}</span>
          </div>
          <div class="week-pulse-item">
            <span class="week-pulse-lbl">活跃打卡节奏</span>
            <span class="week-pulse-val">${view.kpi.activeDays} / ${view.kpi.elapsedCalendarDays} 天已打卡</span>
          </div>
        </div>
        ${buildStackedBarsHtml(view.days, view.games, false)}
        <div class="rhythm-strip">
          <span class="rhythm-dot"></span>
          <span>${esc(view.rhythmComment)}</span>
        </div>
      </section>

      <!-- Right 5 Cols: Weekly Hero Showcase + Unified Companion Games (Zero Duplication!) -->
      <section class="bento-card col-5 week-hero-card has-ambient-glow" id="weekHeroCard">
        <div class="card-header" style="margin-bottom:2px">
          <div class="card-title-wrap">
            <h2 class="card-title">本周主打与作品单</h2>
            <span class="card-subtitle">点击任意作品卡片可直达详情页</span>
          </div>
          <span class="kpi-subtle-tag">共 ${view.games.length} 部</span>
        </div>

        <div class="hero-showcase clickable-game" data-game-id="${esc(hero.id)}" title="点击查看《${esc(hero.title)}》详情">
          ${buildCoverInnerHtml(hero.coverUrl, hero.title)}
          <div class="hero-meta">
            <div>
              <span class="rank-kicker">#01 本周主打</span>
              <h3 class="hero-game-title">${esc(hero.title)}</h3>
              <div class="hero-game-studio">${esc(hero.developer)} · 本周陪伴 ${hero.activeDays} 天</div>
            </div>
            <div class="badge-row">
              ${renderStatusBadge(hero.playStatus, hero.playStatusLabel, hero.completedInPeriod)}
              ${renderRatingBadge(hero.ratingValue, hero.ratingIsPersonal)}
            </div>
            <div class="hero-stats-bar">
              <div class="hero-stats-nums">
                <span class="hero-hours">${fmtDurationParts(hero.minutes).num}<small>${fmtDurationParts(hero.minutes).unit}</small></span>
                <span class="hero-share">占本周 ${fmtPct(hero.shareRatio)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${Math.max(5, Math.round(hero.shareRatio * 100))}%;background:${PALETTE_VARS[0]}"></div>
              </div>
            </div>
          </div>
        </div>

        ${secondarySectionHtml}
      </section>

      ${restGames.length > 4 ? `
        <section class="bento-card col-12">
          <div class="card-header">
            <div class="card-title-wrap">
              <h2 class="card-title">更多本周涉猎作品</h2>
              <span class="card-subtitle">排名 #06 及之后的作品记录</span>
            </div>
          </div>
          ${buildGameRowsHtml(restGames.slice(4), 8, { twoCol: restGames.slice(4).length >= 2 })}
        </section>
      ` : ''}

      ${buildPeriodPortraitCardHtml(view, '本周')}
    `;

    applyAmbientGlow(document.getElementById('weekHeroCard'), hero.coverUrl || hero.headerUrl);
    bindTooltipTargets(els.bentoStage, idx => buildDayTooltipHtml(view.days[idx]));
  }

  /* ================= 2. MONTHLY VIEW ================= */
  function groupDayBreakdownByLegend(day, top5Ids) {
    const list = [];
    let otherMins = 0;
    for (const s of (day.breakdown || [])) {
      if (!s || s.minutes <= 0) continue;
      if (top5Ids.has(s.id)) {
        list.push({ key: s.id, minutes: s.minutes, colorIndex: s.colorIndex });
      } else {
        otherMins += s.minutes;
      }
    }
    if (otherMins > 0) {
      list.push({ key: '__other__', minutes: otherMins, colorIndex: 5 });
    }
    return list;
  }

  function computeMonthHeatLevelMeta(days) {
    const pastDays = (days || []).filter(d => !d.isFuture);
    const nonZero = pastDays.map(d => d.totalMinutes || 0).filter(m => m > 0).sort((a, b) => a - b);

    let t1 = 30, t2 = 90, t3 = 180;
    if (nonZero.length > 0) {
      const q = p => {
        const idx = (nonZero.length - 1) * p;
        const lo = Math.floor(idx);
        const hi = Math.ceil(idx);
        return lo === hi ? nonZero[lo] : nonZero[lo] + (nonZero[hi] - nonZero[lo]) * (idx - lo);
      };
      t1 = Math.max(15, q(0.28));
      t2 = Math.max(t1 + 15, q(0.58));
      t3 = Math.max(t2 + 20, q(0.84));
    }

    const counts = [0, 0, 0, 0, 0];
    const minsByLv = [[], [], [], [], []];
    pastDays.forEach(d => {
      const lv = Math.max(0, Math.min(4, d.level || 0));
      counts[lv]++;
      if (d.totalMinutes > 0) minsByLv[lv].push(d.totalMinutes);
    });

    const fmtRange = (lv, fallbackText) => {
      const arr = minsByLv[lv];
      if (!arr || arr.length === 0) return fallbackText;
      const mn = Math.min(...arr);
      const mx = Math.max(...arr);
      return mn === mx ? fmtDurationInline(mn) : `${fmtCompactAxis(mn)} – ${fmtCompactAxis(mx)}`;
    };

    const r1 = Math.round(t1), r2 = Math.round(t2), r3 = Math.round(t3);
    return [
      { level: 0, title: '未游玩', range: '0 分钟', count: counts[0] },
      { level: 1, title: 'L1 · 轻度推作', range: fmtRange(1, `≤ ${fmtCompactAxis(r1)}`), count: counts[1] },
      { level: 2, title: 'L2 · 常规游玩', range: fmtRange(2, `${fmtCompactAxis(r1)} – ${fmtCompactAxis(r2)}`), count: counts[2] },
      { level: 3, title: 'L3 · 深度沉浸', range: fmtRange(3, `${fmtCompactAxis(r2)} – ${fmtCompactAxis(r3)}`), count: counts[3] },
      { level: 4, title: 'L4 · 峰值畅玩', range: fmtRange(4, `> ${fmtCompactAxis(r3)}`), count: counts[4] }
    ];
  }

  function buildMonthCalendarHtml(days, games) {
    const wHeads = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
      .map((w, i) => `<div class="month-cal-head${i >= 5 ? ' is-weekend' : ''}">${w}</div>`).join('');

    const leadPads = days.length > 0 ? days[0].weekdayIndex : 0;
    const totalRows = Math.max(4, Math.ceil((leadPads + days.length) / 7));
    const totalSlots = totalRows * 7;
    const trailPads = Math.max(0, totalSlots - leadPads - days.length);

    const padStartHtml = Array.from({ length: leadPads }, () => `<div class="month-cal-cell is-pad"></div>`).join('');
    const padEndHtml = Array.from({ length: trailPads }, () => `<div class="month-cal-cell is-pad"></div>`).join('');

    const top5Ids = new Set((games || []).slice(0, 5).map(g => g.id));

    const cellsHtml = days.map((d, idx) => {
      const isActive = !d.isFuture && d.totalMinutes > 0;
      const heatLvl = d.isFuture ? 0 : (d.level || 0);
      const grouped = isActive ? groupDayBreakdownByLegend(d, top5Ids) : [];
      const leadColor = grouped.length > 0
        ? (PALETTE_VARS[grouped[0].colorIndex] || PALETTE_VARS[5])
        : '';

      const cls = [
        'month-cal-cell',
        d.isFuture ? 'is-future' : `cal-heat-lvl-${heatLvl}`,
        isActive ? 'is-active-day' : '',
        d.isToday ? 'is-today' : ''
      ].filter(Boolean).join(' ');

      const hrsTag = isActive ? fmtCompactAxis(d.totalMinutes) : '';
      const pipsHtml = grouped.length > 0
        ? `<span class="cal-day-pips">` + grouped.slice(0, 3).map(seg =>
            `<span class="cal-pip" data-seg-key="${esc(seg.key)}" style="background:${PALETTE_VARS[seg.colorIndex] || PALETTE_VARS[5]}"></span>`
          ).join('') + `</span>`
        : '';
      const styleAttr = leadColor ? ` style="--cell-lead-color:${leadColor}"` : '';

      return `
        <div class="${cls}"${styleAttr} data-tt-idx="${idx}" data-cal-level="${d.isFuture ? -1 : heatLvl}" data-default-hrs="${esc(hrsTag)}">
          <span class="cal-day-left">
            <span class="cal-day-num">${d.dayOfMonth}</span>
            ${d.isToday ? '<span class="cal-today-dot" title="今日"></span>' : ''}
          </span>
          <span class="cal-day-right">
            ${pipsHtml}
            ${hrsTag ? `<span class="cal-day-hrs">${esc(hrsTag)}</span>` : ''}
          </span>
        </div>
      `;
    }).join('');

    return `
      <div class="month-cal-wrap">
        <div class="month-cal-weekdays">${wHeads}</div>
        <div class="month-cal-body${totalRows >= 6 ? ' is-6-rows' : ''}" id="monthCalBody" style="--cal-rows:${totalRows}">
          ${padStartHtml}
          ${cellsHtml}
          ${padEndHtml}
        </div>
      </div>
    `;
  }

  function resolveMonthWeekAnchor(viewAnchor, w) {
    if (w && w.anchor) return w.anchor;
    const ym = /^(\d{4})-(\d{2})$/.exec(String(viewAnchor || ''));
    const sub = /^(\d{1,2})\.(\d{1,2})/.exec(String((w && w.sublabel) || ''));
    if (!ym || !sub) return '';
    return getMondayIsoFromParts(Number(ym[1]), Number(sub[1]), Number(sub[2]));
  }

  function renderMonthView(view) {
    const hero = view.heroGame;
    const runnerUps = view.games.slice(1);
    const maxAllowedWeek = (state.activityIndex && state.activityIndex.currentWeekMonday) || getDefaultAnchor('week') || '9999-12-31';

    // Mini bars for W1..W5 & Mon..Sun (Baseline-aligned free-standing bars, no full-height gray tubes)
    const maxWeekMins = Math.max(1, ...(view.monthWeeks || []).map(w => w.minutes));
    const weeksMiniHtml = (view.monthWeeks || []).map(w => {
      const hPct = w.minutes > 0 ? Math.max(10, Math.round((w.minutes / maxWeekMins) * 100)) : 0;
      const barInner = w.minutes > 0
        ? `<div class="mini-bar-riser" style="height:${hPct}%"><span class="mini-bar-val">${esc(fmtCompactAxis(w.minutes))}</span><div class="mini-bar-fill"></div></div>`
        : `<div class="mini-bar-zero"></div>`;
      const weekAnchor = resolveMonthWeekAnchor(view.anchor, w);
      const canDrill = !!(weekAnchor && weekAnchor <= maxAllowedWeek);
      const ttText = `${w.label} (${w.sublabel}) · ${fmtDurationInline(w.minutes)} (${w.activeDays}天活跃)`;
      return `
        <div class="mini-bar-item ${w.isPeak ? 'is-peak' : ''} ${canDrill ? 'is-drillable' : ''}"
             data-mini-tt="${esc(ttText)}"
             ${canDrill ? `data-mini-hint="点击跳转对应自然周周报" data-drill-week="${esc(weekAnchor)}"` : ''}>
          ${barInner}
          <span class="mini-bar-lbl">${esc(w.label)}</span>
        </div>
      `;
    }).join('');

    const maxWdMins = Math.max(1, ...(view.weekdays || []).map(w => w.minutes));
    const weekdaysMiniHtml = (view.weekdays || []).map(w => {
      const hPct = w.minutes > 0 ? Math.max(10, Math.round((w.minutes / maxWdMins) * 100)) : 0;
      const barInner = w.minutes > 0
        ? `<div class="mini-bar-riser" style="height:${hPct}%"><span class="mini-bar-val">${esc(fmtCompactAxis(w.minutes))}</span><div class="mini-bar-fill"></div></div>`
        : `<div class="mini-bar-zero"></div>`;
      return `
        <div class="mini-bar-item ${w.isPeak ? 'is-peak' : ''}" data-mini-tt="${esc(`${w.label}累计 · ${fmtDurationInline(w.minutes)} (${w.sublabel})`)}">
          ${barInner}
          <span class="mini-bar-lbl">${esc(w.label.replace('周', ''))}</span>
        </div>
      `;
    }).join('');

    // Appreciation card data
    const app = view.appreciation || {};
    const statusBarHtml = (app.statusDistribution || []).map(s => `
      <div style="width:${Math.max(4, Math.round(s.shareRatio * 100))}%;background:${STATUS_COLORS[s.status] || STATUS_COLORS.none}" title="${esc(s.label)}: ${s.count} 部"></div>
    `).join('');

    const statusLegendHtml = (app.statusDistribution || []).map(s => `
      <span class="legend-item">
        <span class="legend-swatch" style="background:${STATUS_COLORS[s.status] || STATUS_COLORS.none}"></span>
        <span>${esc(s.label)} <strong class="tabular">${s.count}</strong></span>
      </span>
    `).join('');

    const avgRatingText = app.averageRating
      ? `★ ${Number(app.averageRating).toFixed(1)}`
      : '暂无评分';
    const avgRatingLabel = app.averageRating
      ? (app.ratingIsPersonal ? `个人均分 (${app.ratedCount}部)` : `综合均分 (${app.ratedCount}部)`)
      : '本月涉猎作品均分';

    const overflowAddedCount = Math.max(0, (view.kpi.newAddedCount || 0) - ((app.newAddedGames && app.newAddedGames.length) || 0));
    const newAddedHtml = (app.newAddedGames && app.newAddedGames.length > 0)
      ? `<div class="new-added-strip">` + app.newAddedGames.map(ng => `
          <div class="added-chip clickable-game" data-game-id="${esc(ng.id)}" title="${esc(ng.title)} (${esc(ng.dateText)})">
            ${ng.coverUrl ? `<img src="${esc(ng.coverUrl)}" alt="" crossorigin="anonymous" />` : ''}
            <span class="added-chip-title">${esc(ng.title)}</span>
          </div>
        `).join('') + (overflowAddedCount > 0 ? `<div class="added-chip" style="padding:4px 10px;color:var(--text-muted);font-size:11px">+${overflowAddedCount} 部更多</div>` : '') + `</div>`
      : `<div style="font-size:12px;color:var(--text-muted)">本月暂未购入或登记新作品</div>`;

    const isCalendar = state.monthChartStyle === 'calendar';
    const monthPeakMins = Math.max(0, ...(view.days || []).filter(d => !d.isFuture).map(d => d.totalMinutes || 0));
    const levelMeta = computeMonthHeatLevelMeta(view.days);
    const monthChartRightFooter = isCalendar
      ? ''
      : `<span class="chart-footer-hint">悬停柱体查看当日明细</span>`;

    els.bentoStage.innerHTML = `
      <!-- Row 1 (12 Cols): Daily Stacked Bar Chart / Calendar Heatmap Toggle (Strict Equal Height!) -->
      <section class="bento-card col-12" id="monthChartCard">
        <div class="card-header">
          <div class="card-title-wrap">
            <h2 class="card-title">当月每日足迹</h2>
            <span class="card-subtitle">全月 ${view.days.length} 天游玩密度与主力作品构成</span>
          </div>
          <div class="mini-segmented" role="tablist" aria-label="月度图表视图切换">
            <button type="button" class="mini-seg-btn ${!isCalendar ? 'is-active' : ''}" data-month-chart="bars">堆叠柱状图</button>
            <button type="button" class="mini-seg-btn ${isCalendar ? 'is-active' : ''}" data-month-chart="calendar">月历热力图</button>
          </div>
        </div>
        <div class="month-chart-shell">
          <div class="month-chart-stage">
            ${isCalendar
              ? buildMonthCalendarHtml(view.days, view.games)
              : buildStackedBarsHtml(view.days, view.games, true, true)}
          </div>
          <div class="month-chart-footer">
            ${buildGameLegendHtml(view.games, true, isCalendar)}
            ${monthChartRightFooter}
          </div>
        </div>
      </section>

      <!-- Row 2 (12 Cols): Monthly Hero + Unified Game Ranking (Tight natural height, zero empty void at any game count!) -->
      <section class="bento-card col-12 has-ambient-glow" id="monthHeroCard" style="display:flex;flex-direction:column;gap:14px">
        <div class="card-header" style="margin-bottom:0">
          <div class="card-title-wrap">
            <h2 class="card-title">本月主打与作品排行</h2>
            <span class="card-subtitle">按当月实际投入时长排序，点击任意作品可直达详情页</span>
          </div>
          <span class="kpi-subtle-tag">共 ${view.games.length} 部参演</span>
        </div>

        <div class="month-hero-banner clickable-game" data-game-id="${esc(hero.id)}" title="点击查看《${esc(hero.title)}》详情">
          <div class="hero-showcase">
            ${buildCoverInnerHtml(hero.coverUrl, hero.title)}
            <div class="hero-meta">
              <div>
                <span class="rank-kicker">#01 本月主打</span>
                <h3 class="hero-game-title">${esc(hero.title)}</h3>
                <div class="hero-game-studio">${esc(hero.developer)} · 本月活跃 ${hero.activeDays} 天</div>
              </div>
              <div class="badge-row">
                ${renderStatusBadge(hero.playStatus, hero.playStatusLabel, hero.completedInPeriod)}
                ${renderRatingBadge(hero.ratingValue, hero.ratingIsPersonal)}
              </div>
              <div class="hero-stats-bar">
                <div class="hero-stats-nums">
                  <span class="hero-hours">${fmtDurationParts(hero.minutes).num}<small>${fmtDurationParts(hero.minutes).unit}</small></span>
                  <span class="hero-share">占全月 ${fmtPct(hero.shareRatio)}</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width:${Math.max(4, Math.round(hero.shareRatio * 100))}%;background:${PALETTE_VARS[0]}"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="month-hero-focus-grid">
            <div class="month-hero-focus-tile">
              <span class="month-hero-focus-lbl">单作活跃日均</span>
              <span class="month-hero-focus-val">${fmtDurationInline(Math.round(hero.minutes / Math.max(1, hero.activeDays)))}</span>
              <span class="month-hero-focus-sub">主打作品日均强度</span>
            </div>
            <div class="month-hero-focus-tile">
              <span class="month-hero-focus-lbl">当月陪伴密度</span>
              <span class="month-hero-focus-val">${hero.activeDays} / ${Math.max(1, view.kpi.activeDays)} 天</span>
              <span class="month-hero-focus-sub">覆盖 ${Math.round((hero.activeDays / Math.max(1, view.kpi.activeDays)) * 100)}% 活跃日</span>
            </div>
            <div class="month-hero-focus-tile span-2">
              <span class="month-hero-focus-lbl">主创制作会社</span>
              <span class="month-hero-focus-val">${esc(hero.developer || '未知会社')}</span>
              <span class="month-hero-focus-sub">${view.games.length === 1 ? '独享本月全部推作时光' : `领衔本月 ${view.games.length} 部涉猎作品`}</span>
            </div>
          </div>
        </div>

        ${runnerUps.length > 0 ? `
          <div style="border-top:1px solid var(--border-hairline);padding-top:14px">
            ${buildGameRowsHtml(runnerUps, 6, { twoCol: runnerUps.length >= 2 })}
          </div>
        ` : ''}
      </section>

      <!-- Row 3 Left (7 Cols): Intra-Month W1..W5 & Weekday Habits Side-by-Side -->
      <section class="bento-card col-7" style="display:flex;flex-direction:column;justify-content:space-between">
        <div class="card-header">
          <div class="card-title-wrap">
            <h2 class="card-title">月内节奏与星期习惯</h2>
            <span class="card-subtitle">W1–W${(view.monthWeeks || []).length} 周推进走势（点击周柱跳转周报）与周一至周日分布对比</span>
          </div>
        </div>
        <div class="dual-rhythm-split is-horizontal">
          <div>
            <div class="mini-section-label">
              <span>月内按周推进</span>
              <span>点击周柱进周报</span>
            </div>
            <div class="mini-bars-row">${weeksMiniHtml}</div>
          </div>
          <div>
            <div class="mini-section-label">
              <span>周一至周日习惯分布</span>
              <span>按星期汇总</span>
            </div>
            <div class="mini-bars-row">${weekdaysMiniHtml}</div>
          </div>
          <div class="rhythm-strip">
            <span class="rhythm-dot"></span>
            <span>${esc(view.rhythmComment)}</span>
          </div>
        </div>
      </section>

      <!-- Row 3 Right (5 Cols): Monthly Appreciation Overview (Matched 1:1 height with Left 7 Cols!) -->
      <section class="bento-card col-5" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
        <div>
          <div class="card-header">
            <div class="card-title-wrap">
              <h2 class="card-title">本月鉴赏概览</h2>
              <span class="card-subtitle">游玩状态构成、评分与新入库记录</span>
            </div>
          </div>
          <div class="status-seg-bar">${statusBarHtml}</div>
          <div class="status-legend-row">${statusLegendHtml}</div>
          <div class="appreciation-metrics" style="margin-bottom:0">
            <div class="mini-stat-box">
              <div class="lbl">${esc(avgRatingLabel)}</div>
              <div class="val" style="color:var(--accent-gold)">${esc(avgRatingText)}</div>
            </div>
            <div class="mini-stat-box">
              <div class="lbl">完结 / 涉猎进度</div>
              <div class="val">${view.kpi.completedInPeriodCount} <small style="font-size:12px;font-weight:500;color:var(--text-muted)">/ ${view.games.length} 部</small></div>
            </div>
          </div>
        </div>
        <div>
          <div class="mini-section-label" style="margin-bottom:6px">
            <span>本月新入库作品</span>
            <span class="tabular">${view.kpi.newAddedCount} 部</span>
          </div>
          ${newAddedHtml}
        </div>
      </section>

      <!-- Row 4 (12 Cols): Consistent Monthly Studio & Thematic Tag Imprint (Always present across ALL months!) -->
      ${buildPeriodPortraitCardHtml(view, '本月')}
    `;

    applyAmbientGlow(document.getElementById('monthHeroCard'), hero.coverUrl || hero.headerUrl);
    bindTooltipTargets(els.bentoStage, idx => buildDayTooltipHtml(view.days[idx], monthPeakMins));

    els.bentoStage.querySelectorAll('[data-month-chart]').forEach(btn => {
      btn.addEventListener('click', () => {
        const style = btn.getAttribute('data-month-chart');
        if (style && style !== state.monthChartStyle) {
          state.monthChartStyle = style;
          state.lockedLegendKey = null;
          saveMonthChartStyle(style, true);
          renderCurrentView();
        }
      });
    });

    if (isCalendar) {
      bindMonthCalendarLinkage(view, levelMeta);
    }

    els.bentoStage.querySelectorAll('[data-drill-week]').forEach(el => {
      el.addEventListener('click', () => {
        const anchor = el.getAttribute('data-drill-week');
        if (anchor) {
          requestPeriod('week', anchor);
        }
      });
    });

    bindSimpleMiniTooltips(els.bentoStage);
  }

  function bindMonthCalendarLinkage(view, levelMeta) {
    const calBody = document.getElementById('monthCalBody');
    const chartCard = document.getElementById('monthChartCard');
    const legendEl = chartCard ? chartCard.querySelector('.chart-legend') : null;
    const scaleEl = document.getElementById('monthHeatScale');
    if (!calBody || !chartCard) return;

    const top5Ids = new Set((view.games || []).slice(0, 5).map(g => g.id));
    const dayKeyMins = (view.days || []).map(d => {
      const m = new Map();
      if (!d.isFuture && d.breakdown) {
        for (const s of d.breakdown) {
          const k = top5Ids.has(s.id) ? s.id : '__other__';
          m.set(k, (m.get(k) || 0) + (s.minutes || 0));
        }
      }
      return m;
    });

    const cells = Array.from(calBody.querySelectorAll('.month-cal-cell[data-tt-idx]'));
    const legendItems = legendEl ? Array.from(legendEl.querySelectorAll('.legend-item[data-legend-key]')) : [];
    const scaleBoxes = scaleEl ? Array.from(scaleEl.querySelectorAll('.cal-scale-box[data-heat-level]')) : [];

    // Validate locked key still exists in current month
    if (state.lockedLegendKey && !legendItems.some(el => el.getAttribute('data-legend-key') === state.lockedLegendKey)) {
      state.lockedLegendKey = null;
    }

    let hoverGameKey = null;
    let hoverLevel = null;

    function applyFilterState() {
      const activeGameKey = hoverGameKey || state.lockedLegendKey;

      // Update legend active/locked visual state
      if (legendEl) {
        legendEl.classList.toggle('has-active-filter', !!activeGameKey);
      }
      legendItems.forEach(item => {
        const k = item.getAttribute('data-legend-key');
        item.classList.toggle('is-active-filter', !!activeGameKey && k === activeGameKey);
        item.classList.toggle('is-locked', !!state.lockedLegendKey && k === state.lockedLegendKey);
      });

      scaleBoxes.forEach(box => {
        const lv = Number(box.getAttribute('data-heat-level'));
        box.classList.toggle('is-active', hoverLevel !== null && lv === hoverLevel);
      });

      // Reset cell states
      calBody.classList.remove('is-filtering-game', 'is-filtering-level');
      cells.forEach(cell => {
        cell.classList.remove('is-filter-match');
        const hrsEl = cell.querySelector('.cal-day-hrs');
        if (hrsEl) {
          hrsEl.textContent = cell.getAttribute('data-default-hrs') || '';
        }
        cell.querySelectorAll('.cal-pip').forEach(pip => pip.classList.remove('is-seg-match'));
      });

      // Game legend filter (hover or click-locked)
      if (activeGameKey) {
        calBody.classList.add('is-filtering-game');
        cells.forEach(cell => {
          const idx = Number(cell.getAttribute('data-tt-idx'));
          const gm = dayKeyMins[idx];
          const mins = gm ? (gm.get(activeGameKey) || 0) : 0;
          if (mins > 0) {
            cell.classList.add('is-filter-match');
            const hrsEl = cell.querySelector('.cal-day-hrs');
            if (hrsEl) {
              hrsEl.textContent = fmtCompactAxis(mins);
            }
            cell.querySelectorAll(`.cal-pip[data-seg-key="${CSS.escape(activeGameKey)}"]`).forEach(pip => {
              pip.classList.add('is-seg-match');
            });
          }
        });
      }
    }

    legendItems.forEach(item => {
      const key = item.getAttribute('data-legend-key');
      item.addEventListener('mouseenter', () => {
        hoverGameKey = key;
        applyFilterState();
      });
      item.addEventListener('mouseleave', () => {
        if (hoverGameKey === key) hoverGameKey = null;
        applyFilterState();
      });
      item.addEventListener('click', evt => {
        evt.stopPropagation();
        state.lockedLegendKey = state.lockedLegendKey === key ? null : key;
        applyFilterState();
      });
    });

    scaleBoxes.forEach(box => {
      const lv = Number(box.getAttribute('data-heat-level'));
      const meta = levelMeta[lv];
      box.addEventListener('mouseenter', () => {
        hoverLevel = lv;
        applyFilterState();
        if (meta) {
          showTooltipAboveAnchor(box, `
            <div class="tt-head" style="margin-bottom:4px;padding-bottom:4px">
              <span class="tt-date">${esc(meta.title)}</span>
              <span class="tt-total">${esc(meta.range)}</span>
            </div>
            <div style="font-size:11.5px;color:var(--text-secondary)">本月符合该档位：<strong style="color:var(--text-primary)">${meta.count} 天</strong></div>
          `);
        }
      });
      box.addEventListener('mouseleave', () => {
        if (hoverLevel === lv) hoverLevel = null;
        hideTooltip();
        applyFilterState();
      });
    });

    // Clicking empty area inside chart card unlocks legend selection
    chartCard.addEventListener('click', evt => {
      if (!state.lockedLegendKey) return;
      if (evt.target.closest('.legend-item[data-legend-key]')) return;
      state.lockedLegendKey = null;
      applyFilterState();
    });

    if (state.lockedLegendKey) {
      applyFilterState();
    }
  }

  /* ================= 3. YEAR IN REVIEW (ANNUAL ALMANAC) ================= */
  function buildAnnualGithubHeatmapSvg(days) {
    if (!days || days.length === 0) return '';
    const cell = 13;
    const gap = 3;
    const step = cell + gap;
    const leftPad = 34;
    const topPad = 22;

    const firstWeekday = days[0].weekdayIndex; // 0=Mon..6=Sun
    const totalSlots = firstWeekday + days.length;
    const numWeeks = Math.ceil(totalSlots / 7);
    const svgWidth = leftPad + numWeeks * step + 8;
    const svgHeight = topPad + 7 * step + 6;

    const levelFills = [
      'var(--heat-0)',
      'var(--heat-1)',
      'var(--heat-2)',
      'var(--heat-3)',
      'var(--heat-4)'
    ];

    const monthLabels = [];
    let lastMonth = -1;

    const rects = days.map((d, idx) => {
      const slot = firstWeekday + idx;
      const col = Math.floor(slot / 7);
      const row = slot % 7;
      const x = leftPad + col * step;
      const y = topPad + row * step;

      const m = Number(d.date.slice(5, 7));
      if (m !== lastMonth && d.dayOfMonth <= 7) {
        monthLabels.push(`<text x="${x}" y="13" fill="var(--text-muted)" font-size="10.5" font-family="inherit">${m}月</text>`);
        lastMonth = m;
      }

      const fill = d.isFuture ? 'transparent' : (levelFills[d.level] || levelFills[0]);
      const stroke = d.isToday
        ? 'stroke="var(--accent-primary)" stroke-width="1.4"'
        : (d.isFuture ? 'stroke="var(--border-hairline)" stroke-dasharray="2 2"' : '');

      return `<rect class="heatmap-cell" data-tt-idx="${idx}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.2" fill="${fill}" ${stroke} />`;
    }).join('');

    const weekdayAxis = [
      { row: 0, text: '周一' },
      { row: 2, text: '周三' },
      { row: 4, text: '周五' },
      { row: 6, text: '周日' }
    ].map(w => `<text x="0" y="${topPad + w.row * step + 10}" fill="var(--text-muted)" font-size="10" font-family="inherit">${w.text}</text>`).join('');

    return `
      <div class="year-heatmap-scroll">
        <svg class="year-heatmap-svg" viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="全年游玩日历热力图">
          ${monthLabels.join('')}
          ${weekdayAxis}
          ${rects}
        </svg>
      </div>
    `;
  }

  function renderYearView(view) {
    const hero = view.heroGame;
    const backdropUrl = hero ? (hero.headerUrl || hero.coverUrl) : null;
    const activeMonthsCount = (view.months || []).filter(m => m.minutes > 0).length;
    const topStudio = view.studios && view.studios.length > 0 ? view.studios[0] : null;
    const topTags = (view.tags || []).slice(0, 3).map(t => t.name).join(' · ');
    const mastheadNarrative = hero
      ? `这一年在 ${view.games.length} 部视觉小说间完成了 ${view.kpi.completedInPeriodCount || 0} 部终章谢幕，每个活跃日平均投入 ${fmtDurationInline(view.kpi.activeDailyAvgMinutes)}；《${hero.title}》以 ${fmtDurationInline(hero.minutes)} 成为年度记忆锚点。`
      : view.headlineInsight;

    // 12-Month Bars (Baseline-aligned free-standing bars + horizontal dashed guides)
    const maxMonthMins = Math.max(60, ...(view.months || []).map(m => m.minutes));
    const midMonthMins = Math.round(maxMonthMins / 2);
    const months12Html = (view.months || []).map((m, idx) => {
      const hPct = m.minutes > 0 ? Math.max(7, Math.round((m.minutes / maxMonthMins) * 100)) : 0;
      const valText = m.minutes > 0 ? fmtCompactAxis(m.minutes) : '';
      const barBody = m.minutes > 0
        ? `<div class="m12-riser" style="height:${hPct}%"><span class="m12-val">${esc(valText)}</span><div class="m12-fill"></div></div>`
        : `<div class="m12-zero"></div>`;
      const isDrillable = m.minutes > 0;
      return `
        <div class="m12-col ${m.isPeak ? 'is-peak' : ''} ${isDrillable ? 'is-drillable' : ''}" data-month-idx="${idx}">
          ${barBody}
          <span class="m12-lbl">${esc(m.label)}</span>
        </div>
      `;
    }).join('');

    // Milestones 2x2
    const ms = view.milestones || {};

    // Poster Wall (Top 1..4) + Remaining Rows (#5..N)
    const topPosters = view.games.slice(0, 4);
    const posterColsStyle = topPosters.length < 4
      ? `style="grid-template-columns: repeat(${Math.max(2, topPosters.length)}, minmax(0, 1fr))"`
      : '';

    const postersHtml = topPosters.map((g, idx) => {
      const isChamp = idx === 0;
      const rankLabel = isChamp ? '#01 年度桂冠' : `#0${g.rank}`;
      const truePct = Math.max(0, Math.min(100, (g.shareRatio || 0) * 100));
      const barWidthStr = truePct > 0 ? `max(4px, ${truePct.toFixed(2)}%)` : '0%';
      const barColor = isChamp ? 'var(--accent-gold)' : ENTITY_PALETTE_VARS[idx % ENTITY_PALETTE_VARS.length];
      return `
        <article class="poster-card clickable-game ${isChamp ? 'is-champion' : ''}" data-game-id="${esc(g.id)}" title="点击查看《${esc(g.title)}》详情">
          <div style="position:relative">
            ${buildCoverInnerHtml(g.coverUrl, g.title, 'poster-cover-wrap')}
            <span class="poster-rank-badge">${rankLabel}</span>
          </div>
          <div class="poster-body">
            <div>
              <h3 class="poster-title">${esc(g.title)}</h3>
              <div class="poster-studio">${esc(g.developer)} · 活跃 ${g.activeDays} 天</div>
              <div class="badge-row" style="margin-top:7px">
                ${renderStatusBadge(g.playStatus, g.playStatusLabel, g.completedInPeriod)}
                ${renderRatingBadge(g.ratingValue, g.ratingIsPersonal)}
              </div>
            </div>
            <div class="poster-metrics">
              <div class="poster-time-line">
                <span class="poster-hours">${fmtDurationInline(g.minutes)}</span>
                <span class="poster-share">占全年 ${fmtPct(g.shareRatio)}</span>
              </div>
              <div class="progress-track" style="height:5px">
                <div class="progress-fill" style="width:${barWidthStr};background:${barColor}"></div>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const restYearGames = view.games.slice(4);

    // Studios Top List (Honest 0..100% share + distinct harmonious palette per studio)
    const studiosHtml = (view.studios && view.studios.length > 0)
      ? `<div class="studio-list">` + view.studios.slice(0, 6).map((s, idx) => {
          const stColor = ENTITY_PALETTE_VARS[idx % ENTITY_PALETTE_VARS.length];
          return `
          <div class="studio-row">
            <div class="studio-row-top">
              <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:6px">
                <span class="legend-swatch" style="background:${stColor};border-radius:99px;width:7px;height:7px"></span>
                <span class="studio-name">${idx + 1}. ${esc(s.name)}</span>
                <span class="studio-rep">《${esc(s.representativeGame)}》${s.gamesCount > 1 ? `等 ${s.gamesCount} 部` : ''}</span>
              </div>
              <span class="studio-meta">${fmtDurationInline(s.minutes)} · 占 ${fmtPct(s.shareRatio)}</span>
            </div>
            <div class="progress-track" style="height:5px">
              <div class="progress-fill" style="width:max(4px, ${((s.shareRatio || 0) * 100).toFixed(2)}%);background:${stColor}"></div>
            </div>
          </div>
        `;
        }).join('') + `</div>`
      : `<div style="color:var(--text-muted);font-size:12.5px">本年度暂无制作会社统计数据</div>`;

    // Thematic Tags Portrait (Honest 0..100% coverage + distinct harmonious palette per top tag)
    const topBarTags = (view.tags || []).slice(0, 4);
    const capsuleTags = (view.tags || []).slice(0, 14);
    const tagsHtml = (capsuleTags.length > 0)
      ? `
        <div class="studio-list">
          ${topBarTags.map((t, idx) => {
            const tgColor = ENTITY_PALETTE_VARS[(idx + 2) % ENTITY_PALETTE_VARS.length];
            return `
            <div class="studio-row">
              <div class="studio-row-top">
                <span class="studio-name" style="display:inline-flex;align-items:center;gap:6px">
                  <span class="legend-swatch" style="background:${tgColor};border-radius:99px;width:7px;height:7px"></span>
                  <span># ${esc(t.name)} <small style="font-weight:500;color:var(--text-muted)">(${t.gamesCount} 部)</small></span>
                </span>
                <span class="studio-meta">${fmtDurationInline(t.minutes)} · 覆盖 ${fmtPct(t.weightRatio)}</span>
              </div>
              <div class="progress-track" style="height:5px">
                <div class="progress-fill" style="width:max(4px, ${((t.weightRatio || 0) * 100).toFixed(2)}%);background:${tgColor}"></div>
              </div>
            </div>
          `;
          }).join('')}
        </div>
        <div class="tag-cloud">
          ${capsuleTags.map((t, idx) => `
            <span class="tag-capsule ${idx < 3 ? 'is-top' : ''}" title="#${esc(t.name)}">
              <span class="tag-capsule-label">#${esc(t.name)}</span>
              <span class="tag-capsule-hrs">${fmtCompactAxis(t.minutes)}</span>
            </span>
          `).join('')}
        </div>
      `
      : `<div style="color:var(--text-muted);font-size:12.5px">本年度作品暂未包含题材标签</div>`;

    els.bentoStage.innerHTML = `
      <!-- 1. Annual Editorial Masthead (Narrates the Whole Year; visually distinct from Poster Gallery below!) -->
      <section class="bento-card col-12 year-masthead has-ambient-glow" id="yearMastheadCard">
        ${backdropUrl ? `<div class="year-masthead-backdrop" style="background-image:url('${esc(safeCssUrl(backdropUrl))}')"></div>` : ''}
        <div>
          <div class="year-watermark-row">
            <span class="year-big-num">${esc(view.anchor)}</span>
            <span class="year-edition-tag">POTATOVN YEAR IN REVIEW</span>
          </div>
          <p class="year-narrative">${esc(mastheadNarrative)}</p>
          <p class="year-sub-narrative">${esc(view.rhythmComment)}</p>
        </div>
        <div class="year-signature-grid">
          <div class="year-sig-tile">
            <div class="year-sig-lbl">活跃月份跨度</div>
            <div class="year-sig-val">${activeMonthsCount} / 12 个月</div>
          </div>
          <div class="year-sig-tile">
            <div class="year-sig-lbl">年度最常相伴会社</div>
            <div class="year-sig-val">${esc(topStudio ? topStudio.name : '—')}</div>
          </div>
          <div class="year-sig-tile span-2">
            <div class="year-sig-lbl">年度核心题材印记</div>
            <div class="year-sig-val">${esc(topTags || '视觉小说 · 故事叙事')}</div>
          </div>
        </div>
      </section>

      <!-- 2. Full-Year GitHub-Style 5-Step Monochrome Calendar Heatmap -->
      <section class="bento-card col-12">
        <div class="card-header">
          <div class="card-title-wrap">
            <h2 class="card-title">全年推作日历热力图</h2>
            <span class="card-subtitle">${esc(view.anchor)} 年累计 ${view.kpi.activeDays} 个活跃日，悬停任意方格检视当日作品记录</span>
          </div>
          <div class="heatmap-scale-legend">
            <span>少</span>
            <span class="heatmap-scale-box heat-lvl-0"></span>
            <span class="heatmap-scale-box heat-lvl-1"></span>
            <span class="heatmap-scale-box heat-lvl-2"></span>
            <span class="heatmap-scale-box heat-lvl-3"></span>
            <span class="heatmap-scale-box heat-lvl-4"></span>
            <span>多</span>
          </div>
        </div>
        ${buildAnnualGithubHeatmapSvg(view.days)}
      </section>

      <!-- 3. Left 7 Cols: 12-Month Trend Bar Chart | Right 5 Cols: 2x2 Annual Milestones -->
      <section class="bento-card col-7" style="display:flex;flex-direction:column;gap:12px">
        <div class="card-header" style="margin-bottom:0">
          <div class="card-title-wrap">
            <h2 class="card-title">12 个月游玩趋势</h2>
            <span class="card-subtitle">高亮全年峰值月份，点击有记录月份柱体可直达该月月报</span>
          </div>
          <span class="kpi-subtle-tag">峰值：${esc(ms.peakMonthLabel || '—')}</span>
        </div>
        <div class="month-12-plot">
          <div class="plot-guide-line" style="bottom:calc(100% - 32px)">
            <span class="plot-guide-label">${fmtCompactAxis(maxMonthMins)}</span>
          </div>
          <div class="plot-guide-line" style="bottom:calc((100% - 32px) / 2 + 13px)">
            <span class="plot-guide-label">${fmtCompactAxis(midMonthMins)}</span>
          </div>
          ${months12Html}
        </div>
      </section>

      <section class="bento-card col-5" style="display:flex;flex-direction:column">
        <div class="card-header">
          <div class="card-title-wrap">
            <h2 class="card-title">年度高光里程碑</h2>
            <span class="card-subtitle">这一年最值得铭记的四个时刻</span>
          </div>
        </div>
        <div class="milestones-grid">
          <div class="milestone-tile">
            <span class="milestone-kicker">单日最高肝度</span>
            <div class="milestone-big">${fmtDurationInline(ms.peakDayMinutes)}</div>
            <div class="milestone-sub" title="${esc(ms.peakDayDate)} · 《${esc(ms.peakDayTopGame)}》">${esc(ms.peakDayDate)} · 《${esc(ms.peakDayTopGame)}》</div>
          </div>
          <div class="milestone-tile">
            <span class="milestone-kicker">最活跃月份</span>
            <div class="milestone-big">${esc(ms.peakMonthLabel)}</div>
            <div class="milestone-sub">${fmtDurationInline(ms.peakMonthMinutes)} · 活跃 ${ms.peakMonthActiveDays || 0} 天</div>
          </div>
          <div class="milestone-tile">
            <span class="milestone-kicker">最长连续打卡</span>
            <div class="milestone-big">${ms.longestStreakDays || 0} 天</div>
            <div class="milestone-sub">${esc(ms.longestStreakRange || '—')}</div>
          </div>
          <div class="milestone-tile">
            <span class="milestone-kicker">全年通关成就</span>
            <div class="milestone-big">${ms.completedCount || 0} 部完结</div>
            <div class="milestone-sub">共涉猎 ${ms.playedCount || 0} 部 · 新入库 ${ms.newAddedCount || 0} 部</div>
          </div>
        </div>
      </section>

      <!-- 4. Annual Poster Gallery & Full Top Ranking (12 Cols) -->
      <section class="bento-card col-12" style="display:flex;flex-direction:column;gap:16px">
        <div class="card-header" style="margin-bottom:0">
          <div class="card-title-wrap">
            <h2 class="card-title">年度作品海报墙 & Top 排行</h2>
            <span class="card-subtitle">属于你 ${esc(view.anchor)} 年的个人荣誉殿堂，点击任意作品可跳转详情</span>
          </div>
          <span class="kpi-subtle-tag">年度共 ${view.games.length} 部</span>
        </div>
        <div class="poster-wall" ${posterColsStyle}>${postersHtml}</div>
        ${restYearGames.length > 0 ? `
          <div style="border-top:1px solid var(--border-hairline);padding-top:14px">
            ${buildGameRowsHtml(restYearGames, 8, { twoCol: restYearGames.length >= 2, useEntityPalette: true })}
          </div>
        ` : ''}
      </section>

      <!-- 5. Annual Preference Portrait: Studios (6 Cols) + Thematic Tags (6 Cols) -->
      <section class="bento-card col-6">
        <div class="card-header">
          <div class="card-title-wrap">
            <h2 class="card-title">偏爱制作会社 Top 榜</h2>
            <span class="card-subtitle">按本年度实际投入时长汇总</span>
          </div>
        </div>
        ${studiosHtml}
      </section>

      <section class="bento-card col-6">
        <div class="card-header">
          <div class="card-title-wrap">
            <h2 class="card-title">高频题材 Tag 画像</h2>
            <span class="card-subtitle">已自动剔除平台通用标签，按游玩时长加权</span>
          </div>
        </div>
        ${tagsHtml}
      </section>
    `;

    if (hero) {
      applyAmbientGlow(document.getElementById('yearMastheadCard'), hero.coverUrl || hero.headerUrl);
    }

    bindTooltipTargets(els.bentoStage, idx => buildDayTooltipHtml(view.days[idx]));

    // Bind 12-month bar tooltips & click drill-down to Month view
    els.bentoStage.querySelectorAll('[data-month-idx]').forEach(el => {
      const idx = Number(el.getAttribute('data-month-idx'));
      const m = view.months[idx];
      el.addEventListener('mouseenter', evt => {
        if (!m) return;
        const html = `
          <div class="tt-head">
            <span class="tt-date">${esc(view.anchor)} 年 ${esc(m.label)}</span>
            <span class="tt-total">${m.minutes > 0 ? fmtDurationInline(m.minutes) : '未游玩'}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:var(--text-secondary)">
            <div>活跃天数：<strong style="color:var(--text-primary)">${m.activeDays} 天</strong> · 涉猎 <strong style="color:var(--text-primary)">${m.gamesCount} 部</strong></div>
            ${m.topGameTitle ? `<div>当月主打：<strong style="color:var(--text-primary)">《${esc(m.topGameTitle)}》</strong></div>` : ''}
          </div>
          ${m.minutes > 0 ? `<div class="tt-hint">点击跳转 ${esc(view.anchor)} 年 ${m.month} 月月报</div>` : ''}
        `;
        showTooltip(evt, html);
      });
      el.addEventListener('mousemove', positionTooltip);
      el.addEventListener('mouseleave', hideTooltip);
      if (m && m.minutes > 0) {
        el.addEventListener('click', () => {
          const targetAnchor = `${view.anchor}-${String(m.month).padStart(2, '0')}`;
          requestPeriod('month', targetAnchor);
        });
      }
    });
  }

  function bindSimpleMiniTooltips(container) {
    container.querySelectorAll('[data-mini-tt]').forEach(el => {
      el.addEventListener('mouseenter', evt => {
        const txt = el.getAttribute('data-mini-tt');
        const hint = el.getAttribute('data-mini-hint');
        if (txt) {
          showTooltip(evt, `<div style="font-weight:600">${esc(txt)}</div>${hint ? `<div class="tt-hint">${esc(hint)}</div>` : ''}`);
        }
      });
      el.addEventListener('mousemove', positionTooltip);
      el.addEventListener('mouseleave', hideTooltip);
    });
  }

  /* ================= PERIOD QUICK-JUMP POPOVER ================= */
  function syncPickerCursorFromCurrentView() {
    const idx = state.activityIndex;
    const fallbackY = idx ? idx.todayParts.y : new Date().getFullYear();
    const fallbackM = idx ? idx.todayParts.m : (new Date().getMonth() + 1);
    const view = state.currentView;

    if (!view || !view.anchor) {
      state.pickerCursorYear = fallbackY;
      state.pickerCursorMonth = fallbackM;
      return;
    }

    if (view.mode === 'year') {
      const y = Number(view.anchor);
      state.pickerCursorYear = (y >= 2000 && y <= 2100) ? y : fallbackY;
      state.pickerCursorMonth = fallbackM;
    } else if (view.mode === 'month') {
      const m = /^(\d{4})-(\d{2})$/.exec(view.anchor);
      state.pickerCursorYear = m ? Number(m[1]) : fallbackY;
      state.pickerCursorMonth = m ? Number(m[2]) : fallbackM;
    } else {
      const p = parseIsoDate(view.anchor);
      if (p) {
        // Use Thursday of the week so cross-month weeks open on their majority month
        const mid = parseIsoDate(addDaysIso(view.anchor, 3)) || p;
        state.pickerCursorYear = mid.y;
        state.pickerCursorMonth = mid.m;
      } else {
        state.pickerCursorYear = fallbackY;
        state.pickerCursorMonth = fallbackM;
      }
    }
  }

  function positionPeriodPicker() {
    const pop = els.periodPicker;
    const anchorEl = els.periodNav || els.navAnchorLabel;
    if (!pop || !anchorEl || pop.hidden) return;

    const rect = anchorEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const popW = popRect.width || 308;
    let left = rect.left + (rect.width - popW) / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - popW - 12));
    const top = Math.min(rect.bottom + 8, window.innerHeight - (popRect.height || 260) - 12);

    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.max(12, Math.round(top))}px`;
  }

  function closePeriodPicker() {
    if (!state.pickerOpen) return;
    state.pickerOpen = false;
    if (els.periodPicker) els.periodPicker.hidden = true;
    if (els.navAnchorLabel) els.navAnchorLabel.setAttribute('aria-expanded', 'false');
  }

  function openPeriodPicker() {
    if (!els.periodPicker || !state.currentView) return;
    hideTooltip();
    if (!state.activityIndex) rebuildActivityIndex(state.dataset);
    syncPickerCursorFromCurrentView();
    state.pickerOpen = true;
    els.navAnchorLabel.setAttribute('aria-expanded', 'true');
    renderPeriodPicker();
    els.periodPicker.hidden = false;
    positionPeriodPicker();
  }

  function togglePeriodPicker() {
    if (state.pickerOpen) closePeriodPicker();
    else openPeriodPicker();
  }

  function renderPeriodPicker() {
    const pop = els.periodPicker;
    if (!pop) return;
    const idx = state.activityIndex;
    if (!idx) return;

    const mode = state.mode;
    const currentAnchor = (state.currentView && state.currentView.anchor) || '';
    const isCurrentPeriod = !!(state.currentView && state.currentView.isCurrentPeriod);

    let bodyHtml = '';

    if (mode === 'week') {
      const y = state.pickerCursorYear;
      const m = state.pickerCursorMonth;
      const canNextMonth = (y < idx.todayParts.y) || (y === idx.todayParts.y && m < idx.todayParts.m);

      const firstDayIso = toIsoDate(y, m, 1);
      const firstMonday = getMondayIsoFromParts(y, m, 1);
      const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
      const leadDays = firstDow === 0 ? 6 : firstDow - 1;
      const numWeeks = Math.ceil((leadDays + daysInMonth) / 7);

      const weekRowsHtml = [];
      for (let row = 0; row < numWeeks; row++) {
        const weekMon = addDaysIso(firstMonday, row * 7);
        const weekMins = idx.weeklyMinutes.get(weekMon) || 0;
        const isDisabled = weekMon > idx.currentWeekMonday;
        const isSelected = weekMon === currentAnchor;
        const rowCls = [
          'picker-week-row',
          weekMins > 0 ? 'is-has-data' : '',
          isSelected ? 'is-selected' : '',
          isDisabled ? 'is-disabled' : ''
        ].filter(Boolean).join(' ');

        const dayCells = [];
        for (let col = 0; col < 7; col++) {
          const dIso = addDaysIso(weekMon, col);
          const dp = parseIsoDate(dIso);
          const dMins = idx.dailyMinutes.get(dIso) || 0;
          const isOtherMonth = dp.m !== m;
          const isFutureDay = dIso > idx.todayStr;
          const isToday = dIso === idx.todayStr;
          const dayCls = [
            'picker-day',
            dMins > 0 ? 'is-active-day' : 'is-empty-day',
            isOtherMonth ? 'is-other-month' : '',
            isFutureDay ? 'is-future-day' : '',
            isToday ? 'is-today' : ''
          ].filter(Boolean).join(' ');

          dayCells.push(`
            <span class="${dayCls}">
              <span class="picker-day-num">${dp.d}</span>
              <span class="picker-day-dot ${dMins > 0 ? '' : 'is-placeholder'}"></span>
            </span>
          `);
        }

        const weekSun = addDaysIso(weekMon, 6);
        const rowTitle = isDisabled
          ? '未来周期'
          : `${weekMon.slice(5).replace('-', '.')} – ${weekSun.slice(5).replace('-', '.')} · ${weekMins > 0 ? fmtDurationInline(weekMins) : '无游玩记录'}`;

        weekRowsHtml.push(`
          <div class="${rowCls}" data-pick-anchor="${esc(weekMon)}" title="${esc(rowTitle)}" role="button" tabindex="${isDisabled ? '-1' : '0'}">
            ${dayCells.join('')}
          </div>
        `);
      }

      bodyHtml = `
        <div class="picker-head">
          <button type="button" class="picker-nav-btn" data-picker-nav="prev-month" title="上个月" aria-label="上个月">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5L5.5 8L10 12.5" /></svg>
          </button>
          <span class="picker-title">${y} 年 ${m} 月</span>
          <button type="button" class="picker-nav-btn" data-picker-nav="next-month" ${canNextMonth ? '' : 'disabled'} title="下个月" aria-label="下个月">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8L6 12.5" /></svg>
          </button>
        </div>
        <div class="picker-wd-row">
          <span class="picker-wd">一</span><span class="picker-wd">二</span><span class="picker-wd">三</span><span class="picker-wd">四</span><span class="picker-wd">五</span><span class="picker-wd">六</span><span class="picker-wd">日</span>
        </div>
        <div class="picker-week-list">${weekRowsHtml.join('')}</div>
      `;
    } else if (mode === 'month') {
      const y = state.pickerCursorYear;
      const canNextYear = y < idx.todayParts.y;
      const cells = [];
      for (let m = 1; m <= 12; m++) {
        const mKey = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}`;
        const mins = idx.monthlyMinutes.get(mKey) || 0;
        const isFuture = mKey > idx.currentMonthKey;
        const isSelected = mKey === currentAnchor;
        const cls = [
          'picker-cell-btn',
          mins > 0 ? 'is-active' : 'is-empty',
          isSelected ? 'is-selected' : ''
        ].filter(Boolean).join(' ');
        const subText = isFuture ? '未到来' : (mins > 0 ? fmtCompactAxis(mins) : '—');
        cells.push(`
          <button type="button" class="${cls}" data-pick-anchor="${esc(mKey)}" ${isFuture ? 'disabled' : ''}>
            <span class="picker-cell-main">
              ${mins > 0 && !isFuture ? '<span class="picker-day-dot"></span>' : ''}
              <span>${m}月</span>
            </span>
            <span class="picker-cell-sub">${esc(subText)}</span>
          </button>
        `);
      }

      bodyHtml = `
        <div class="picker-head">
          <button type="button" class="picker-nav-btn" data-picker-nav="prev-year" title="上一年" aria-label="上一年">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5L5.5 8L10 12.5" /></svg>
          </button>
          <span class="picker-title">${y} 年</span>
          <button type="button" class="picker-nav-btn" data-picker-nav="next-year" ${canNextYear ? '' : 'disabled'} title="下一年" aria-label="下一年">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5L10.5 8L6 12.5" /></svg>
          </button>
        </div>
        <div class="picker-month-grid">${cells.join('')}</div>
      `;
    } else {
      const years = idx.years && idx.years.length > 0 ? idx.years : [idx.todayParts.y];
      const cells = years.map(y => {
        const yKey = String(y);
        const mins = idx.yearlyMinutes.get(y) || 0;
        const isSelected = yKey === currentAnchor;
        const cls = [
          'picker-cell-btn',
          mins > 0 ? 'is-active' : 'is-empty',
          isSelected ? 'is-selected' : ''
        ].filter(Boolean).join(' ');
        const subText = mins > 0 ? fmtCompactAxis(mins) : '无记录';
        return `
          <button type="button" class="${cls}" data-pick-anchor="${esc(yKey)}">
            <span class="picker-cell-main">
              ${mins > 0 ? '<span class="picker-day-dot"></span>' : ''}
              <span>${y}</span>
            </span>
            <span class="picker-cell-sub">${esc(subText)}</span>
          </button>
        `;
      }).join('');

      bodyHtml = `
        <div class="picker-head">
          <span class="picker-title">选择年份</span>
          <span style="font-size:11px;color:var(--text-muted)">共 ${years.length} 个自然年</span>
        </div>
        <div class="picker-year-grid">${cells}</div>
      `;
    }

    pop.innerHTML = bodyHtml;

    pop.querySelectorAll('[data-picker-nav]').forEach(btn => {
      btn.addEventListener('click', evt => {
        evt.stopPropagation();
        const act = btn.getAttribute('data-picker-nav');
        if (act === 'prev-month') {
          state.pickerCursorMonth -= 1;
          if (state.pickerCursorMonth < 1) {
            state.pickerCursorMonth = 12;
            state.pickerCursorYear -= 1;
          }
          renderPeriodPicker();
          positionPeriodPicker();
        } else if (act === 'next-month') {
          state.pickerCursorMonth += 1;
          if (state.pickerCursorMonth > 12) {
            state.pickerCursorMonth = 1;
            state.pickerCursorYear += 1;
          }
          renderPeriodPicker();
          positionPeriodPicker();
        } else if (act === 'prev-year') {
          state.pickerCursorYear -= 1;
          renderPeriodPicker();
          positionPeriodPicker();
        } else if (act === 'next-year') {
          state.pickerCursorYear += 1;
          renderPeriodPicker();
          positionPeriodPicker();
        } else if (act === 'jump-current') {
          closePeriodPicker();
          requestPeriod(state.mode, getDefaultAnchor(state.mode));
        }
      });
    });

    pop.querySelectorAll('[data-pick-anchor]').forEach(item => {
      item.addEventListener('click', evt => {
        evt.stopPropagation();
        if (item.classList.contains('is-disabled') || item.disabled) return;
        const anchor = item.getAttribute('data-pick-anchor');
        if (anchor) {
          closePeriodPicker();
          requestPeriod(state.mode, anchor);
        }
      });
    });
  }

  /* ================= VIEW DISPATCHER & INTERACTIONS ================= */
  function renderCurrentView() {
    hideTooltip();
    const view = state.currentView;
    if (!view) return;

    state.mode = view.mode;
    state.anchors[view.mode] = view.anchor;

    renderTopbarAndKpis(view);

    if (!view.kpi || view.kpi.totalMinutes <= 0 || !view.games || view.games.length === 0) {
      renderEmptyState(view);
      return;
    }

    if (view.mode === 'week') renderWeekView(view);
    else if (view.mode === 'year') renderYearView(view);
    else renderMonthView(view);

    bindCoverFallbacks(els.bentoStage);

    // Game card click -> open game in PotatoVN host
    els.bentoStage.querySelectorAll('.clickable-game[data-game-id]').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-game-id');
        if (!id) return;
        if (!postHostMessage({ type: 'openGame', id })) {
          showToast('预览模式：在 PotatoVN 内点击将直接跳转至该游戏详情页', 2600);
        }
      });
    });

    const expandBtn = document.getElementById('btnToggleExpand');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        state.expandedRanking = !state.expandedRanking;
        renderCurrentView();
      });
    }
  }

  function requestPeriod(mode, anchor) {
    closePeriodPicker();
    state.expandedRanking = false;
    state.lockedLegendKey = null;
    const targetAnchor = anchor || state.anchors[mode] || getDefaultAnchor(mode);

    if (postHostMessage({ type: 'requestPeriod', mode, anchor: targetAnchor })) {
      return;
    }

    // Standalone preview fallback
    if (state.previewViews) {
      const key = `${mode}:${targetAnchor}`;
      if (state.previewViews[key]) {
        state.currentView = state.previewViews[key];
        renderCurrentView();
        return;
      }
      // Find closest matching mode view in preview bundle
      const fallbackKey = Object.keys(state.previewViews).find(k => k.startsWith(mode + ':'));
      if (fallbackKey) {
        state.currentView = state.previewViews[fallbackKey];
        renderCurrentView();
      }
    }
  }

  function getDefaultAnchor(mode) {
    const def = state.dataset && state.dataset.defaultAnchors;
    if (!def) return '';
    if (mode === 'week') return def.weekStart;
    if (mode === 'year') return String(def.year);
    return def.month;
  }

  /* ================= CONTROLS BINDING ================= */
  document.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetMode = btn.getAttribute('data-mode');
      if (targetMode && targetMode !== state.mode) {
        requestPeriod(targetMode, state.anchors[targetMode] || getDefaultAnchor(targetMode));
      }
    });
  });

  els.btnPrev.addEventListener('click', () => {
    if (state.currentView && state.currentView.prevAnchor) {
      requestPeriod(state.mode, state.currentView.prevAnchor);
    }
  });

  els.btnNext.addEventListener('click', () => {
    if (state.currentView && state.currentView.canGoNext && state.currentView.nextAnchor) {
      requestPeriod(state.mode, state.currentView.nextAnchor);
    }
  });

  if (els.btnCurrent) {
    els.btnCurrent.addEventListener('click', () => {
      requestPeriod(state.mode, getDefaultAnchor(state.mode));
    });
  }

  els.navAnchorLabel.addEventListener('click', evt => {
    evt.stopPropagation();
    togglePeriodPicker();
  });

  document.addEventListener('click', evt => {
    if (!state.pickerOpen) return;
    if (els.periodPicker && els.periodPicker.contains(evt.target)) return;
    if (els.navAnchorLabel && els.navAnchorLabel.contains(evt.target)) return;
    closePeriodPicker();
  });

  document.addEventListener('keydown', evt => {
    if (evt.key === 'Escape') {
      if (state.pickerOpen) {
        closePeriodPicker();
      } else if (state.lockedLegendKey) {
        state.lockedLegendKey = null;
        renderCurrentView();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (state.pickerOpen) positionPeriodPicker();
  });

  els.btnRefresh.addEventListener('click', () => {
    closePeriodPicker();
    const curAnchor = (state.currentView && state.currentView.anchor) || state.anchors[state.mode] || '';
    if (!postHostMessage({ type: 'refresh', mode: state.mode, anchor: curAnchor })) {
      showToast('已同步最新本地游玩记录', 2200);
    } else {
      showToast('正在刷新游戏库数据…', 1600);
    }
  });

  els.btnExport.addEventListener('click', async () => {
    closePeriodPicker();
    if (!state.currentView || !window.PlayReportPoster) return;
    if (!state.currentView.kpi || state.currentView.kpi.totalMinutes <= 0 || !state.currentView.games || state.currentView.games.length === 0) {
      showToast('当前周期暂无游玩记录，切换至有记录周期后再导出长图', 3200);
      return;
    }
    els.btnExport.classList.add('is-busy');
    els.btnExport.disabled = true;
    els.exportBtnText.textContent = '生成长图中…';

    try {
      const theme = getTheme();
      const dataUrl = await window.PlayReportPoster.renderLongPosterPng(
        state.currentView,
        state.dataset,
        theme,
        {
          monthChartStyle: state.monthChartStyle,
          calScheme: getCalScheme()
        }
      );
      const modeName = state.mode === 'week' ? '周报' : (state.mode === 'year' ? '年度年鉴' : '月报');
      const fileName = `PotatoVN-${modeName}-${state.currentView.anchor}.png`;

      if (!postHostMessage({ type: 'savePng', fileName, base64: dataUrl })) {
        // Standalone browser download fallback
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        els.btnExport.classList.remove('is-busy');
        els.btnExport.disabled = false;
        els.exportBtnText.textContent = '导出长图';
        showToast(`已生成高清总结长图：${fileName}`);
      }
    } catch (err) {
      els.btnExport.classList.remove('is-busy');
      els.btnExport.disabled = false;
      els.exportBtnText.textContent = '导出长图';
      showToast(`生成长图失败：${err && err.message ? err.message : err}`, 5000);
    }
  });

  /* ================= HOST / STANDALONE BOOTSTRAP ================= */
  function handleHostPayload(msg) {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'bootstrap') {
      state.dataset = msg.dataset;
      rebuildActivityIndex(msg.dataset);
      if (msg.dataset && msg.dataset.theme) {
        setTheme(msg.dataset.theme);
      }
      if (!msg.isRefresh && msg.prefs && typeof msg.prefs === 'object') {
        const hostStyle = msg.prefs.monthChartStyle;
        const urlOverride = getUrlParam('monthChart');
        if (!urlOverride && (hostStyle === 'bars' || hostStyle === 'calendar')) {
          state.monthChartStyle = hostStyle;
          saveMonthChartStyle(hostStyle, false);
        }
      }
      if (msg.dataset && msg.dataset.defaultAnchors) {
        if (!msg.isRefresh) {
          state.anchors.week = msg.dataset.defaultAnchors.weekStart;
          state.anchors.month = msg.dataset.defaultAnchors.month;
          state.anchors.year = String(msg.dataset.defaultAnchors.year);
        } else {
          if (!state.anchors.week) state.anchors.week = msg.dataset.defaultAnchors.weekStart;
          if (!state.anchors.month) state.anchors.month = msg.dataset.defaultAnchors.month;
          if (!state.anchors.year) state.anchors.year = String(msg.dataset.defaultAnchors.year);
        }
      }
      state.currentView = msg.initialView;
      renderCurrentView();
    } else if (msg.type === 'periodData') {
      state.currentView = msg.view;
      renderCurrentView();
    } else if (msg.type === 'themeChanged') {
      setTheme(msg.theme);
    } else if (msg.type === 'exportResult') {
      els.btnExport.classList.remove('is-busy');
      const hasData = !!(state.currentView && state.currentView.kpi && state.currentView.kpi.totalMinutes > 0);
      els.btnExport.disabled = !hasData;
      els.exportBtnText.textContent = '导出长图';
      if (msg.status === 'saved') {
        showToast(`总结长图已保存至：${msg.path}`, 5200);
      } else if (msg.status === 'fallback') {
        showToast(`已自动兜底保存长图至：${msg.path}`, 6000);
      } else if (msg.status === 'error') {
        showToast(`保存失败：${msg.message || '未知错误'}`, 5200);
      }
    }
  }

  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener('message', event => {
      let data = event.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch (_) {}
      }
      handleHostPayload(data);
    });
    window.chrome.webview.postMessage('ready');
  } else {
    // Standalone browser preview mode (reads real-data preview-bundle.json)
    fetch('./preview-bundle.json', { cache: 'no-store' })
      .then(r => r.ok ? r.json() : Promise.reject(new Error('未找到预览数据包')))
      .then(bundle => {
        state.dataset = bundle.dataset;
        rebuildActivityIndex(bundle.dataset);
        state.previewViews = bundle.views || {};
        const params = new URLSearchParams(window.location.search);
        const qTheme = params.get('theme');
        if (qTheme === 'light' || qTheme === 'dark') {
          setTheme(qTheme);
        } else if (bundle.dataset && bundle.dataset.theme) {
          setTheme(bundle.dataset.theme);
        }
        if (bundle.dataset && bundle.dataset.defaultAnchors) {
          state.anchors.week = bundle.dataset.defaultAnchors.weekStart;
          state.anchors.month = bundle.dataset.defaultAnchors.month;
          state.anchors.year = String(bundle.dataset.defaultAnchors.year);
        }
        const qMode = params.get('mode') || 'week';
        const qAnchor = params.get('anchor') || getDefaultAnchor(qMode);
        state.currentView = state.previewViews[`${qMode}:${qAnchor}`] || bundle.initialView;
        renderCurrentView();
      })
      .catch(err => {
        els.periodSubtitle.textContent = '等待宿主连接或本地预览数据包…';
        els.headlineInsight.textContent = String(err.message || err);
      });
  }
})();
