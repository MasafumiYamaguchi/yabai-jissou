(() => {
  const videoUrl = './variable-resolution.mp4';
  const iframeMode = new URLSearchParams(location.search).get('mode');
  const logs = new Map();

  function formatTime(value) {
    return Number.isFinite(value) ? `${value.toFixed(2)}s` : '—';
  }

  function setMetrics(video, metricsEl) {
    if (!metricsEl || !video) return;
    metricsEl.innerHTML = `
      <div><dt>videoWidth</dt><dd>${video.videoWidth || '—'}</dd></div>
      <div><dt>videoHeight</dt><dd>${video.videoHeight || '—'}</dd></div>
      <div><dt>client</dt><dd>${video.clientWidth}×${video.clientHeight}</dd></div>
      <div><dt>currentTime</dt><dd>${formatTime(video.currentTime)}</dd></div>
      <div><dt>readyState</dt><dd>${video.readyState}</dd></div>
      <div><dt>networkState</dt><dd>${video.networkState}</dd></div>`;
  }

  function bindVideo(video, key, metricsEl, logEl) {
    if (!video) return;
    const entries = [];
    logs.set(key, entries);
    const write = (message) => {
      const time = new Date().toLocaleTimeString('ja-JP', { hour12: false });
      entries.push(`${time} ${message}`);
      while (entries.length > 8) entries.shift();
      if (logEl) logEl.textContent = entries.join('\n');
      setMetrics(video, metricsEl);
    };
    ['loadstart', 'loadedmetadata', 'canplay', 'play', 'pause', 'ended', 'error'].forEach((eventName) => {
      video.addEventListener(eventName, () => {
        const error = video.error ? ` code=${video.error.code} ${video.error.message || ''}` : '';
        write(`${eventName}${error}`);
      });
    });
    video.addEventListener('resize', () => {
      write(`resize: ${video.videoWidth}×${video.videoHeight}`);
    });
    video.addEventListener('timeupdate', () => setMetrics(video, metricsEl));
    video.addEventListener('loadedmetadata', () => setMetrics(video, metricsEl));
    write('bind');
  }

  const directVideos = [
    ['native-auto', 'native-auto'],
    ['native-fixed', 'native-fixed'],
    ['canvas-source', 'canvas-source']
  ];

  if (iframeMode) {
    const video = document.querySelector(iframeMode === 'fixed' ? '#iframe-video-fixed' : '#iframe-video');
    const root = document.querySelector('.iframe-player');
    if (root) root.dataset.mode = iframeMode;
    bindVideo(video, 'iframe', document.querySelector('#metrics-iframe'), document.querySelector('#log-iframe'));
  } else {
    directVideos.forEach(([id, key]) => {
      const video = document.getElementById(id);
      bindVideo(video, key, document.getElementById(`metrics-${key}`), document.getElementById(`log-${key}`));
    });

    const canvas = document.getElementById('video-canvas');
    const source = document.getElementById('canvas-source');
    const placeholder = document.getElementById('canvas-placeholder');
    const context = canvas?.getContext('2d');
    const draw = () => {
      if (context && source && source.readyState >= 2) {
        context.fillStyle = '#050709';
        context.fillRect(0, 0, canvas.width, canvas.height);
        const scale = Math.min(canvas.width / source.videoWidth, canvas.height / source.videoHeight);
        const width = source.videoWidth * scale;
        const height = source.videoHeight * scale;
        context.drawImage(source, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
        if (placeholder) placeholder.hidden = true;
      }
      if (source && !source.paused && !source.ended) requestAnimationFrame(draw);
    };
    source?.addEventListener('play', draw);
    source?.addEventListener('loadeddata', draw);

    const allVideos = [
      document.getElementById('native-auto'),
      document.getElementById('native-fixed'),
      source
    ].filter(Boolean);
    document.getElementById('play-all')?.addEventListener('click', () => {
      allVideos.forEach((video) => video.play().catch(() => {}));
      if (placeholder) placeholder.hidden = true;
    });
    document.getElementById('pause-all')?.addEventListener('click', () => allVideos.forEach((video) => video.pause()));
    document.getElementById('reload-all')?.addEventListener('click', () => {
      allVideos.forEach((video) => { video.pause(); video.currentTime = 0; video.load(); });
      if (placeholder) placeholder.hidden = false;
    });
    document.getElementById('loop-all')?.addEventListener('change', (event) => {
      allVideos.forEach((video) => { video.loop = event.target.checked; });
    });
  }
})();
