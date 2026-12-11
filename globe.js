'use strict';

/* Country-level annual merchandise trade. Data is reported, not real-time. */
(() => {
  const root = document.documentElement;
  if (root.classList.contains('mobile-classic')) return;
  const mount = document.getElementById('financial-globe');
  const column = mount?.closest('.mk-home-right');
  if (!column) return;

  const placeholder = document.createComment('Home globe');
  column.before(placeholder);
  const tuningSessionKey = 'michael-tv-globe-tuned-v1';
  const tuningDuration = 12_000;
  let tuningEndsAt;
  try {
    if (sessionStorage.getItem(tuningSessionKey) === '1') tuningEndsAt = 0;
  } catch {}
  let teardown;
  let library;
  let geography;
  const loadLibrary = () => {
    if (window.Globe) return Promise.resolve();
    library ??= new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/globe.gl/dist/globe.gl.min.js';
      script.onload = () => { script.remove(); resolve(); };
      script.onerror = () => { script.remove(); reject(new Error('3D visualization library unavailable')); };
      document.head.appendChild(script);
    }).catch(error => { library = null; throw error; });
    return library;
  };
  const sync = () => {
    if (root.classList.contains('mk-no-globe')) {
      teardown?.();
      teardown = undefined;
      column.remove();
      return;
    }
    if (!column.isConnected) placeholder.after(column);
    if (teardown || root.matches('.sony-booting, .mk-return-pending') ||
        document.querySelector('#mtv-choice[open], #mtv-intro[open]')) return;
    if (window.__portfolioChannelIsActive && !window.__portfolioChannelIsActive('home')) return;
    teardown = mountGlobe(mount);
  };
  document.addEventListener('portfolio:globe-layout', sync);
  document.addEventListener('portfolio:channel-change', sync);
  document.addEventListener('sony:startup-complete', sync, {once: true});
  document.addEventListener('portfolio:return-revealed', sync, {once: true});
  window.addEventListener('michael-tv:home-enter', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('pagehide', event => {
    if (!event.persisted) teardown?.();
  });
  sync();

  function mountGlobe(mount) {
    tuningEndsAt ??= performance.now() + tuningDuration;
    const controller = new AbortController();
    const { signal } = controller;
    const cleanup = [];
    const on = (target, event, listener, options) =>
      target.addEventListener(event, listener, { ...options, signal });

    const wrap = mount.parentElement;
    const standby = wrap.querySelector('.mk-globe-signal-state');
    const countdown = wrap.querySelector('.mk-globe-signal-countdown');
    let countdownTimer;
    const stopCountdown = () => {
      clearInterval(countdownTimer);
      if (countdown) countdown.hidden = true;
    };
    cleanup.push(stopCountdown);
    wrap.classList.remove('is-globe-ready');
    if (standby) standby.textContent = 'TUNING SIGNAL';
    if (countdown) {
      const updateCountdown = () => {
        const seconds = Math.ceil((tuningEndsAt - performance.now()) / 1000);
        if (seconds <= 0) {
          stopCountdown();
          return;
        }
        countdown.hidden = false;
        const label = String(seconds);
        if (countdown.textContent !== label) countdown.textContent = label;
      };
      updateCountdown();
      if (!countdown.hidden) countdownTimer = setInterval(updateCountdown, 100);
    }
    const shell = document.createElement('div');
    shell.className = 'gf-shell';
    const stage = document.createElement('div');
    stage.className = 'gf-stage';
    const year = 2024;
    const isCompact = () => innerWidth < 1280;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = {
      globe: null, features: [], countryByCode: new Map(), selected: null,
      flows: [], gdp: null, gdpYear: null, tradeSeq: 0, gdpSeq: 0,
      tradeCache: new Map(), message: ''
    };
    const html = value => String(value).replace(/[&<>"']/g, ch => (
      {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;',"'":'&#39;'}[ch]
    ));
    const money = value => {
      if (!Number.isFinite(value)) return 'Not Available';
      if (value >= 1e12) return '$' + (value / 1e12).toFixed(2) + 'T';
      if (value >= 1e9) return '$' + (value / 1e9).toFixed(2) + 'B';
      if (value >= 1e6) return '$' + (value / 1e6).toFixed(1) + 'M';
      return '$' + Math.round(value).toLocaleString('en-US');
    };
    const countryCode = f => Number(f.properties.UN_A3);
    const countryName = f => f.properties.ADMIN || f.properties.NAME || 'Unknown country';
    const reportingCode = f => countryCode(f) === 840 ? 842 : countryCode(f);

    const hud = document.createElement('div');
    hud.className = 'gf-hud';
    hud.innerHTML = '<div class="gf-hud-title"><strong>INTERNATIONAL TRADE</strong><small>2024 - REPORTED DATA</small></div><p class="gf-hud-description">Explore global goods trade by country. Green lines show exports and red lines show imports. Select a country to view reported trade totals, trade balance, and GDP. Figures are annual, not live, and may be incomplete.</p>';
    const panel = document.createElement('aside');
    panel.className = 'gf-panel';
    panel.setAttribute('aria-label', 'Selected country trade statistics');
    panel.setAttribute('aria-live', 'polite');
    panel.innerHTML = '<h3>United States of America</h3><p>Loading reported trade figures…</p>';
    const status = document.createElement('div');
    status.className = 'gf-status';
    status.setAttribute('role', 'status');
    status.textContent = 'Loading country borders…';

    const fullscreen = document.createElement('button');
    fullscreen.className = 'gf-expand';
    fullscreen.type = 'button';
    fullscreen.setAttribute('aria-label', 'Expand interactive globe');
    fullscreen.title = 'Expand interactive globe';
    fullscreen.textContent = '⤢';
    // Visible zoom controls also work for keyboard users and trackpad-free devices.
    const zoomControls = document.createElement('div');
    zoomControls.className = 'gf-zoom-controls';
    zoomControls.setAttribute('role', 'group');
    zoomControls.setAttribute('aria-label', 'Globe zoom');
    const zoomIn = document.createElement('button');
    zoomIn.type = 'button';
    zoomIn.className = 'gf-zoom-button';
    zoomIn.textContent = '+';
    zoomIn.setAttribute('aria-label', 'Zoom in on globe');
    zoomIn.title = 'Zoom in';
    const zoomOut = document.createElement('button');
    zoomOut.type = 'button';
    zoomOut.className = 'gf-zoom-button';
    zoomOut.textContent = '−';
    zoomOut.setAttribute('aria-label', 'Zoom out from globe');
    zoomOut.title = 'Zoom out';
    const zoomReset = document.createElement('button');
    zoomReset.type = 'button';
    zoomReset.className = 'gf-zoom-button gf-zoom-reset';
    zoomReset.textContent = '↺';
    zoomReset.setAttribute('aria-label', 'Reset globe zoom and rotation');
    zoomReset.title = 'Reset globe view';
    zoomControls.append(zoomIn, zoomOut, zoomReset);
    // One compact caption/legend is authored below the globe in the Home markup.
    stage.append(mount, hud, status, fullscreen, zoomControls);
    shell.append(stage);
    wrap.append(shell);
    const hero = wrap.closest('.hero');
    if (hero) {
      hero.classList.add('gf-hero-safe-layout');
      (hero.querySelector('.mk-home-right') || hero).append(panel);
      // Keep the country card docked to the globe visual, not a separate hero layer.
    } else {
      // Defensive fallback for a standalone globe embedded outside the homepage hero.
      wrap.insertAdjacentElement('afterend', panel);
    }

    function centroid(feature) {
      let rings = feature.geometry.coordinates;
      while (Array.isArray(rings[0]) && Array.isArray(rings[0][0])) rings = rings[0];
      if (!Array.isArray(rings) || !rings.length) return {lat: 0, lng: 0};
      let x = 0, y = 0, z = 0;
      const step = Math.max(1, Math.floor(rings.length / 120));
      for (let i = 0; i < rings.length; i += step) {
        const longitude = rings[i][0] * Math.PI / 180;
        const latitude = rings[i][1] * Math.PI / 180;
        x += Math.cos(latitude) * Math.cos(longitude);
        y += Math.cos(latitude) * Math.sin(longitude);
        z += Math.sin(latitude);
      }
      return {
        lat: Math.atan2(z, Math.sqrt(x * x + y * y)) * 180 / Math.PI,
        lng: Math.atan2(y, x) * 180 / Math.PI
      };
    }


    /* Compact 2024 annual goods-trade teaser. Values can be partial API records. */
    function showPanel() {
      const selected = state.selected;
      const globe = state.globe;
      if (!selected) {
        panel.innerHTML = '<h3>Trade snapshot</h3><p class="gf-meta">Select a country on the globe.</p>';
        return;
      }
      const imports = state.flows.filter(row => row.flow === 'M' && row.year === year);
      const exports = state.flows.filter(row => row.flow === 'X' && row.year === year);
      const sum = rows => rows.reduce((amount, row) => amount + row.usd, 0);
      const totalImports = sum(imports);
      const totalExports = sum(exports);
      const balance = totalExports - totalImports;
      const validTrade = state.flows.length > 0 && !state.message;
      const isSurplus = balance >= 0;
      const gdpText = state.gdp === null ? 'Not Available' : money(state.gdp);
      const balanceText = !validTrade ? 'Not Available' :
        money(Math.abs(balance)) + (balance === 0 ? ' balanced' : (isSurplus ? ' surplus' : ' deficit'));
      const tone = isSurplus ? 'gf-positive' : 'gf-negative';

      let content = '<div class="gf-teaser-head"><div><h3>' +
        html(countryName(selected)) + '</h3><p class="gf-meta">Goods trade · ' + year +
        ' · USD</p></div><span class="gf-teaser-year" title="Annual reported data">ANNUAL</span></div>';
      content += '<div class="gf-teaser-gdp"><span>GDP · current US$</span><strong>' +
        gdpText + '</strong></div>';
      if (validTrade) {
        content += '<div class="gf-teaser-pair"><div><span>Exports</span><b class="gf-positive">' +
          money(totalExports) + '</b></div><div><span>Imports</span><b class="gf-negative">' +
          money(totalImports) + '</b></div></div>';
        content += '<div class="gf-teaser-balance"><span>Reported balance</span><b class="' +
          tone + '">' + balanceText + '</b></div>';
      } else {
        content += '<p class="gf-teaser-state" role="status">' +
          html(state.message || 'Loading trade records…') + '</p>';
      }
      content += '<p class="gf-teaser-source" title="UN Comtrade · World Bank">Annual data, not live. May be incomplete.</p>';
      panel.innerHTML = content;
      if (globe) {
        const highlight = validTrade
          ? (isSurplus ? 'rgba(41,210,123,.34)' : 'rgba(255,91,104,.34)')
          : 'rgba(181,151,255,.34)';
        globe.polygonCapColor(feature => feature === selected
          ? highlight : 'rgba(46,36,88,.04)');
      }
    }

    function drawArcs() {
      if (!state.globe) return;
      const routes = state.flows
        .filter(flow => flow.year === year && flow.usd > 0 &&
          state.countryByCode.has(flow.from) && state.countryByCode.has(flow.to))
        .sort((a, b) => b.usd - a.usd).slice(0, isCompact() ? 12 : 25);
      const max = Math.max(1, ...routes.map(route => route.usd));
      const arcs = routes.map(route => {
        const source = state.countryByCode.get(route.from);
        const dest = state.countryByCode.get(route.to);
        return {
          startLat: source.pos.lat, startLng: source.pos.lng,
          endLat: dest.pos.lat, endLng: dest.pos.lng,
          source: source.name, destination: dest.name,
          usd: route.usd, flow: route.flow
        };
      });
      // At most two arc objects per connection: a semi-transparent wider core
      // and one short traveling pulse. No separate glow geometry.
      const routeLayers = [
        ...arcs.map(route => ({...route, layer:'core'})),
        ...(!reducedMotion ? arcs.map(route => ({...route, layer:'pulse'})) : [])
      ];
      const endpoints = arcs.flatMap(route => [
        {lat:route.startLat,lng:route.startLng,flow:route.flow},
        {lat:route.endLat,lng:route.endLng,flow:route.flow}
      ]);
      state.globe.pointsData(endpoints)
        .pointLat('lat').pointLng('lng').pointAltitude(.016)
        .pointRadius(.17).pointResolution(10)
        .pointColor(dot => dot.flow === 'X' ? '#34f5a1' : '#ff4d6d');
      const stroke = route => {
        const core = 1.4 + 1.75 * Math.sqrt(route.usd / max);
        return core * strokeTierScale *
          (route.layer === 'pulse' ? 1.12 : 1);
      };
      state.arcStrokeForZoom = stroke;
      state.globe.arcsData(routeLayers)
        .arcColor(route => {
          const rgb = route.flow === 'X' ? '52,245,161' : '255,77,109';
          return route.layer === 'pulse'
            ? 'rgba(' + rgb + ',1)'
            : ['rgba(' + rgb + ',.65)','rgba(' + rgb + ',.9)','rgba(' + rgb + ',.68)'];
        })
        .arcStroke(stroke)
        .arcAltitude(.205)
        .arcDashLength(route => route.layer === 'pulse' ? .07 : 1)
        .arcDashGap(route => route.layer === 'pulse' ? 1 : 0)
        .arcDashInitialGap(route => route.layer === 'pulse' ? Math.random() : 0)
        .arcDashAnimateTime(route => route.layer === 'pulse' ? 2700 : 0)
        .arcLabel(route => html(route.source) + ' → ' + html(route.destination) +
          '<br><b>' + money(route.usd) + '</b> · reported ' +
          (route.flow === 'X' ? 'exports' : 'imports') + ' · ' + year +
          '<br>UN Comtrade · USD (merchandise trade)');
      status.textContent = state.message || (
        'Drag to explore · hover to pause');
    }

    async function getGDP(feature) {
      const sequence = ++state.gdpSeq;
      const iso = feature.properties.ISO_A3;
      if (!/^[A-Z]{3}$/.test(iso)) { state.gdp = null; showPanel(); return; }
      try {
        const response = await fetch('/api/financial?dataset=gdp&country=' +
          encodeURIComponent(iso) + '&year=' + year, { signal });
        if (!response.ok) throw new Error('GDP not available');
        const data = await response.json();
        if (signal.aborted || sequence !== state.gdpSeq) return;
        state.gdp = Number(data.value) > 0 ? Number(data.value) : null;
        state.gdpYear = Number(data.year) || null;
      } catch {
        if (signal.aborted || sequence !== state.gdpSeq) return;
        state.gdp = null;
        state.gdpYear = null;
      }
      if (sequence === state.gdpSeq) showPanel();
    }

    async function getTrade(feature) {
      const sequence = ++state.tradeSeq;
      const code = reportingCode(feature);
      const cacheKey = code + ':' + year;
      state.message = '';
      state.flows = [];
      drawArcs();
      showPanel();
      try {
        let data = state.tradeCache.get(cacheKey);
        if (!data) {
          const request = new AbortController();
          const abort = () => request.abort();
          signal.addEventListener('abort', abort, {once:true});
          const timeout = setTimeout(abort, 18000);
          try {
            const response = await fetch('/api/financial?dataset=trade&reporter=' +
              encodeURIComponent(code) + '&year=' + year, {signal: request.signal});
            if (!response.ok) throw new Error('Trade source currently unavailable');
            data = await response.json();
            if (!Array.isArray(data.flows)) throw new Error('Unexpected trade response');
            if (!signal.aborted) state.tradeCache.set(cacheKey, data);
          } finally {
            clearTimeout(timeout);
            signal.removeEventListener('abort', abort);
          }
        }
        if (signal.aborted || sequence !== state.tradeSeq) return;
        state.flows = data.flows.filter(flow => Number.isFinite(flow.usd) && flow.usd > 0);
        if (!state.flows.length) state.message = 'No reported bilateral records for this country.';
      } catch (error) {
        if (signal.aborted || sequence !== state.tradeSeq) return;
        state.flows = [];
        state.message = error.name === 'AbortError'
          ? 'Trade request timed out. Select another country.'
          : 'Trade data temporarily unavailable. Select another country.';
      }
      if (sequence === state.tradeSeq) {
        drawArcs();
        showPanel();
      }
    }

    function selectCountry(feature) {
      state.selected = feature;
      state.message = '';
      state.gdp = null;
      state.gdpYear = null;
      // Keep the whole sphere and its elevated routes inside the visible stage.
      const currentZoom = getZoomScale();
      state.globe.pointOfView(Object.assign(centroid(feature), {
        altitude: Math.max(.2, (1 + defaultView.altitude) / currentZoom - 1)
      }), 950);
      showPanel();
      if (!Number.isInteger(countryCode(feature)) || countryCode(feature) < 1) {
        ++state.tradeSeq;
        state.flows = [];
        state.message = 'No reporting code available for this country.';
        drawArcs();
        showPanel();
        return;
      }
      getGDP(feature);
      getTrade(feature);
    }

    async function init() {
      try {
        await loadLibrary();
        if (signal.aborted) return;
        if (!geography) {
          const response = await fetch('assets/countries.geojson', {signal});
          if (!response.ok) throw new Error('Country geography unavailable');
          geography = await response.json();
        }
        if (signal.aborted) return;
        state.features = geography.features.filter(feature => feature.geometry && feature.properties);
        state.features.forEach(feature => {
          const code = countryCode(feature);
          if (code > 0) state.countryByCode.set(code, {
            name: countryName(feature), pos: centroid(feature)
          });
        });
        if (state.countryByCode.has(840))
          state.countryByCode.set(842, state.countryByCode.get(840));
        state.globe = Globe({rendererConfig:{alpha:true,antialias:!isCompact()}})(mount)
          .backgroundColor('rgba(0,0,0,0)')
          .showAtmosphere(true).atmosphereColor('#8ec5f5').atmosphereAltitude(.055)
          .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
          .polygonsData(state.features).polygonAltitude(0)
          .polygonCapColor('rgba(46,36,88,.04)')
          .polygonStrokeColor('rgba(45,65,85,.48)')
          .polygonLabel(feature => '<b>' + html(countryName(feature)) +
            '</b><br>Click to inspect ' + year + ' reported trade')
          .onPolygonClick(selectCountry);
        // Globe.gl exposes its Three.js renderer; preserve alpha and cap GPU pixel density.
        const renderer = state.globe.renderer();
        renderer.setClearColor(0x000000,0);
        const setPixelRatio = () => renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact() ? 1 : 1.5));
        setPixelRatio();
        const material = state.globe.globeMaterial();
        if (material && material.color) material.color.set('#ffffff');
        const controls = state.globe.controls();
        // Wheel is managed in our non-passive capture handler: OrbitControls' default
        // wheel listener must not leak page scrolling or TV channel switching.
        controls.enableZoom = false;
        controls.minDistance = 115;
        controls.maxDistance = 950;
        controls.enableDamping = true;
        controls.dampingFactor = .07;
        controls.autoRotate = !reducedMotion;
        controls.autoRotateSpeed = .19;
        state.globe.pointOfView(defaultView, 0);
        // Suspend WebGL animation whenever the Home channel is off-screen.
        let hovered = false;
        let heroInView = true;
        let poweredOff = Boolean(hero?.closest('.tv-hardware.is-powered-off'));
        const isHomeActive = () => !window.__portfolioChannelIsActive ||
          window.__portfolioChannelIsActive('home');
        const syncChannelPlayback = () => {
          const active = isHomeActive() && heroInView && !poweredOff && !document.hidden;
          controls.autoRotate = active && !hovered && !reducedMotion;
          if (active) state.globe.resumeAnimation?.();
          else state.globe.pauseAnimation?.();
        };
        on(mount, 'pointerenter', () => { hovered=true; syncChannelPlayback(); });
        on(mount, 'pointerleave', () => { hovered=false; syncChannelPlayback(); });
        on(mount, 'pointerdown', () => { controls.autoRotate=false; });
        // Plain wheel/trackpad gestures are native Home scrolling, even on canvas.
        // Only Ctrl/Cmd + wheel (including trackpad pinch, which sends ctrlKey)
        // zooms the globe. OrbitControls.enableZoom stays disabled.
        let wheelDelta = 0;
        let wheelFrame = 0;
        const wheelHandler = event => {
          if (!mount.contains(event.target) || !(event.ctrlKey || event.metaKey)) return;
          if (!event.cancelable) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          hovered = true;
          controls.autoRotate = false;
          wheelDelta += event.deltaY *
            (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
          if (wheelFrame) return;
          wheelFrame = requestAnimationFrame(() => {
            wheelFrame = 0;
            const delta = Math.max(-360, Math.min(360, wheelDelta));
            wheelDelta = 0;
            setZoomScale(getZoomScale() * Math.exp(-delta * .0012), 0);
          });
        };
        on(window, 'wheel', wheelHandler, {capture:true, passive:false});
        cleanup.push(() => cancelAnimationFrame(wheelFrame));
        // Touch pinch changes only zoom, while single-pointer drags still rotate.
        let pinchDistance = null;
        const activeTouches = new Map();
        const distance = () => {
          const points = [...activeTouches.values()];
          return Math.hypot(points[0].x-points[1].x, points[0].y-points[1].y);
        };
        on(mount, 'pointerdown', e => {
          if (e.pointerType !== 'touch') return;
          activeTouches.set(e.pointerId, {x:e.clientX,y:e.clientY});
          if (activeTouches.size === 2) pinchDistance = distance();
        });
        on(mount, 'pointermove', e => {
          if (!activeTouches.has(e.pointerId)) return;
          activeTouches.set(e.pointerId, {x:e.clientX,y:e.clientY});
          if (activeTouches.size !== 2) return;
          const next = distance();
          if (pinchDistance && next > 0) setZoomScale(getZoomScale() * next / pinchDistance, 0);
          pinchDistance = next;
          e.preventDefault();
        }, {passive:false});
        const endPinch = e => {
          activeTouches.delete(e.pointerId);
          if (activeTouches.size !== 2) pinchDistance = null;
        };
        on(mount, 'pointerup', endPinch);
        on(mount, 'pointercancel', endPinch);
        on(document, 'visibilitychange', syncChannelPlayback);
        if ('IntersectionObserver' in window) {
          const observer = new IntersectionObserver(entries => {
            heroInView = entries.some(entry => entry.isIntersecting);
            syncChannelPlayback();
          }, {threshold:.02});
          observer.observe(wrap);
          cleanup.push(() => observer.disconnect());
        }
        // Globe.gl sizes its renderer from the actual mount; don't CSS-scale the canvas.
        let lastWidth = 0, lastHeight = 0;
        let wasCompact = isCompact();
        const resize = () => {
          if (wasCompact !== isCompact()) {
            wasCompact = isCompact();
            setPixelRatio();
            drawArcs();
          }
          const width = Math.round(mount.getBoundingClientRect().width);
          const height = Math.round(mount.getBoundingClientRect().height);
          if (width < 1 || height < 1 || (width === lastWidth && height === lastHeight)) return;
          lastWidth = width; lastHeight = height;
          state.globe.width(width).height(height);
        };
        let resizeTimer;
        const scheduleResize = () => {
          clearTimeout(resizeTimer);
          resizeTimer = setTimeout(resize, 80);
        };
        cleanup.push(() => clearTimeout(resizeTimer));
        if ('ResizeObserver' in window) {
          const observer = new ResizeObserver(scheduleResize);
          observer.observe(mount);
          cleanup.push(() => observer.disconnect());
        } else {
          on(window, 'resize', scheduleResize, {passive:true});
        }
        const refreshVisibleGlobe = () => {
          if (isHomeActive()) resize();
          syncChannelPlayback();
        };
        on(document, 'portfolio:channel-change', event => {
          if (typeof event.detail?.poweredOff === 'boolean') poweredOff = event.detail.poweredOff;
          refreshVisibleGlobe();
        });
        on(window, 'pageshow',refreshVisibleGlobe);
        resize();
        syncChannelPlayback();
        const usa = state.features.find(feature => countryCode(feature) === 840);
        if (usa) selectCountry(usa);
        else {
          state.message = 'Select a country to inspect reported trade.';
          drawArcs();
        }
        const remaining = tuningEndsAt - performance.now();
        if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
        if (signal.aborted) return;
        stopCountdown();
        wrap.classList.add('is-globe-ready');
        tuningEndsAt = 0;
        try { sessionStorage.setItem(tuningSessionKey, '1'); } catch {}
      } catch (error) {
        if (signal.aborted) return;
        status.textContent = 'Interactive globe unavailable · WebGL or network connection required.';
        wrap.classList.remove('is-globe-ready');
        stopCountdown();
        if (standby) standby.textContent = 'NO SIGNAL';
        else mount.innerHTML = '<div class="gf-fallback">Globe unavailable. Your portfolio remains accessible.</div>';
      }
    }

    const defaultView = {lat:30, lng:-45, altitude:2.65};
    const clampZoom = scale => Math.max(.6, Math.min(3, scale));
    // Track the requested target, not the in-flight animated camera position,
    // so successive wheel / pinch gestures accumulate smoothly.
    let targetZoomScale = 1;
    let strokeTier = 1;
    let strokeTierScale = 1;
    const getZoomScale = () => targetZoomScale;
    function updateStrokeTier() {
      // Mesh rebuilds only on three coarse zoom bands, not on every scroll tick.
      const nextTier = targetZoomScale < .85 ? 0 : targetZoomScale > 1.45 ? 2 : 1;
      if (nextTier === strokeTier) return;
      strokeTier = nextTier;
      strokeTierScale = [1.45,1,1][strokeTier];
      if (state.arcStrokeForZoom) state.globe.arcStroke(state.arcStrokeForZoom);
    }
    function setZoomScale(scale, duration=280) {
      if (!state.globe) return;
      targetZoomScale = clampZoom(scale);
      updateStrokeTier();
      const pov = state.globe.pointOfView();
      const altitude = (1 + defaultView.altitude) / targetZoomScale - 1;
      state.globe.pointOfView({lat:pov.lat,lng:pov.lng,altitude}, reducedMotion ? 0 : duration);
    }
    on(zoomIn, 'click', () => setZoomScale(getZoomScale() * 1.3));
    on(zoomOut, 'click', () => setZoomScale(getZoomScale() / 1.3));
    on(zoomReset, 'click', () => {
      if (!state.globe) return;
      targetZoomScale = 1;
      updateStrokeTier();
      state.globe.pointOfView(defaultView, reducedMotion ? 0 : 550);
    });

    on(fullscreen, 'click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await wrap.requestFullscreen();
      } catch {
        status.textContent = 'Fullscreen unavailable in this browser.';
      }
    });
    on(document, 'fullscreenchange', () => {
      const active = Boolean(document.fullscreenElement);
      fullscreen.textContent = active ? '×' : '⤢';
      fullscreen.title = active ? 'Exit fullscreen' : 'Expand interactive globe';
      fullscreen.setAttribute('aria-label', fullscreen.title);
    });
    init();
    return () => {
      controller.abort();
      cleanup.forEach(dispose => dispose());
      const globe = state.globe;
      if (globe) {
        const renderer = globe.renderer();
        globe.pauseAnimation?.();
        globe.controls()?.dispose?.();
        globe._destructor?.();
        renderer?.dispose?.();
        renderer?.forceContextLoss?.();
        state.globe = null;
      }
      if (document.fullscreenElement === wrap) document.exitFullscreen().catch(() => {});
      wrap.classList.remove('is-globe-ready');
      if (standby) standby.textContent = 'TUNING SIGNAL';
      mount.replaceChildren();
      wrap.append(mount);
      shell.remove();
      panel.remove();
      hero?.classList.remove('gf-hero-safe-layout');
    };
  }
})();
