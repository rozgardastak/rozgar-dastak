// Shared reliable public jobs loader for Rozgar Dastak
(function () {
  const API = 'https://veyshvtjyeioobkchjju.supabase.co/rest/v1/jobs';
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZleXNodnRqeWVpb29ia2Noamp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3MDIwMjEsImV4cCI6MjExMTI3ODAyMX0.ZvcN3QUp35fFPnH8tirImgaoGCeujb1kLo2czxJ9jrs';
  const CACHE = 'rd_jobs_cache_v2';
  const COLUMNS = 'id,title,organization,department,job_type,location,province,education,last_date,apply_link,description,is_active,created_at';

  function readCache() {
    try {
      const value = JSON.parse(localStorage.getItem(CACHE) || 'null');
      return value && Array.isArray(value.jobs) ? value.jobs : null;
    } catch (_) {
      return null;
    }
  }

  async function load() {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const url = API + '?select=' + encodeURIComponent(COLUMNS) +
          '&is_active=eq.true&order=created_at.desc&limit=1000';
        const response = await fetch(url, {
          headers: { apikey: KEY, Authorization: 'Bearer ' + KEY },
          signal: controller.signal
        });
        if (!response.ok) throw new Error('Jobs API ' + response.status);
        const rows = await response.json();
        if (!Array.isArray(rows)) throw new Error('Invalid jobs response');
        try { localStorage.setItem(CACHE, JSON.stringify({ savedAt: Date.now(), jobs: rows })); } catch (_) {}
        window.RDJobs.usedCache = false;
        return rows;
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
      } finally {
        clearTimeout(timeout);
      }
    }
    const saved = readCache();
    if (saved) {
      window.RDJobs.usedCache = true;
      return saved;
    }
    throw lastError || new Error('Jobs are temporarily unavailable');
  }

  window.RDJobs = { load: load, usedCache: false };
})();
