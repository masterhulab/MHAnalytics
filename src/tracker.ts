export const trackerScript = `
(function() {
  'use strict';

  const WIN = window;
  const DOC = document;
  const LOC = WIN.location;
  const NAV = WIN.navigator;
  const STORAGE_KEY = '_mh_uid';
  const SESSION_DURATION = 30 * 60 * 1000;
  let pageStartTime = Date.now();
  let durationReported = false;
  let lastUrl = LOC.href;

  if (NAV.doNotTrack === '1' || WIN.doNotTrack === '1') {
    return;
  }

  const SafeStorage = {
    get: function(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set: function(key, val) {
      try {
        localStorage.setItem(key, val);
      } catch (e) {}
    }
  };

  let AUTO_API_DOMAIN = '{{AUTO_API_DOMAIN}}';
  if (AUTO_API_DOMAIN.indexOf('{{') === 0) {
    AUTO_API_DOMAIN = '';
  }

  let endpoint = AUTO_API_DOMAIN + '/api/event';
  const currentScript = DOC.currentScript;

  if (currentScript) {
    const attr = currentScript.getAttribute('data-endpoint');
    if (attr) {
      endpoint = attr;
    }
  } else {
    const configScript = DOC.querySelector('script[data-endpoint]');
    if (configScript) {
      endpoint = configScript.getAttribute('data-endpoint');
    }
  }

  function getSessionId() {
    const stored = SafeStorage.get(STORAGE_KEY);
    const now = Date.now();
    let id = '';

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (now - parsed.lastActive < SESSION_DURATION) {
          id = parsed.id;
        }
      } catch (e) {}
    }

    if (!id) {
      id = Math.random().toString(36).substring(2) + now.toString(36);
    }
    SafeStorage.set(STORAGE_KEY, JSON.stringify({
      id: id,
      lastActive: now
    }));
    return id;
  }

  let inflightCollect = false;
  const pendingQueue = [];
  function collect(extra) {
    if (inflightCollect) {
      pendingQueue.push(extra || null);
      return;
    }
    inflightCollect = true;

    const payload = Object.assign({
      url: LOC.href,
      referrer: DOC.referrer,
      sessionId: getSessionId()
    }, extra || {});

    const body = JSON.stringify(payload);

    function done() {
      inflightCollect = false;
      if (pendingQueue.length > 0) {
        const next = pendingQueue.shift();
        setTimeout(function() { collect(next); }, 50);
      }
    }

    if (WIN.fetch) {
      fetch(endpoint, {
        method: 'POST',
        body: body,
        keepalive: true
      }).then(done, done);
    } else if (NAV.sendBeacon) {
      NAV.sendBeacon(endpoint, new Blob([body], { type: 'text/plain' }));
      done();
    } else {
      done();
    }
  }

  WIN.mh = WIN.mh || {};
  WIN.mh.track = function(eventName, eventData) {
    if (!eventName) return;
    try {
      collect({
        eventName: String(eventName),
        eventData: eventData !== null && typeof eventData === 'object'
          ? JSON.stringify(eventData)
          : (eventData != null ? String(eventData) : '')
      });
    } catch (e) {}
  };

  function reportDuration(targetUrl) {
    const duration = Math.round((Date.now() - pageStartTime) / 1000);
    if (duration < 1 || durationReported) {
      return;
    }
    durationReported = true;
    const body = JSON.stringify({
      url: targetUrl,
      referrer: DOC.referrer,
      sessionId: getSessionId(),
      duration: duration
    });
    if (NAV.sendBeacon) {
      NAV.sendBeacon(endpoint, new Blob([body], { type: 'text/plain' }));
    } else if (WIN.fetch) {
      fetch(endpoint, { method: 'POST', body: body, keepalive: true }).catch(function() {});
    }
  }

  DOC.addEventListener('visibilitychange', function() {
    if (DOC.visibilityState === 'visible') {
      pageStartTime = Date.now();
      durationReported = false;
      return;
    }
    if (DOC.visibilityState === 'hidden') {
      reportDuration(LOC.href);
    }
  });

  const ID_MAP = {
    'mh_page_pv': 'page-pv',
    'mh_page_uv': 'page-uv',
    'mh_page_today_pv': 'page-today-pv',
    'mh_page_today_uv': 'page-today-uv',
    'mh_site_pv': 'site-pv',
    'mh_site_uv': 'site-uv',
    'mh_site_today_pv': 'site-today-pv',
    'mh_site_today_uv': 'site-today-uv',
    'mh_today_pv': 'site-today-pv',
    'mh_today_uv': 'site-today-uv'
  };

  function fetchStats(callback) {
    const targets = [];
    const elements = DOC.querySelectorAll('[data-mh-stat]');

    for (let i = 0; i < elements.length; i++) {
      targets.push({
        el: elements[i],
        type: elements[i].getAttribute('data-mh-stat')
      });
    }

    for (const k in ID_MAP) {
      const el = DOC.getElementById(k);
      if (el) {
        targets.push({
          el: el,
          type: ID_MAP[k]
        });
      }
    }

    if (!targets.length) {
      return;
    }

    let statsUrl = endpoint;
    try {
      const u = new URL(endpoint, LOC.href);
      u.pathname = u.pathname.replace(/\\/[^\\/]*$/, '/info');
      u.search = '';
      statsUrl = u.toString();
    } catch (e) {
      statsUrl = endpoint.replace(/\\/api\\/event(\\?.*)?$/, '/api/info');
    }
    const query = '?url=' + encodeURIComponent(LOC.href);

    function updateUI(data) {
      if (!data || data.error) {
        return;
      }
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        let type = (t.type || '').trim().toLowerCase().replace(/_/g, '-');
        let val = null;

        if (type === 'pv') {
          type = 'page-pv';
        } else if (type === 'uv') {
          type = 'page-uv';
        }

        const group = type.indexOf('page-') === 0 ? 'page' : 'site';
        let key = type.replace(group + '-', '');

        if (key.indexOf('today-') === 0) {
          key = 'today' + key.charAt(6).toUpperCase() + key.slice(7);
        }

        if (data[group]) {
          val = data[group][key];
        }
        if (val != null) {
          t.el.innerText = val;
        }
      }
      if (callback) {
        callback(true);
      }
    }

    if (WIN.fetch) {
      fetch(statsUrl + query)
        .then(function(r) {
          return r.json();
        })
        .then(updateUI)
        .catch(function() {
          if (callback) {
            callback(false);
          }
        });
    }
  }

  try {
    collect();

    let retry = 0;
    let retryTimer = null;

    function tryStats() {
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      fetchStats(function(success) {
        if (!success && retry++ < 2) {
          retryTimer = setTimeout(tryStats, 1000 * (retry + 1));
        }
      });
    }

    if (DOC.readyState === 'loading') {
      DOC.addEventListener('DOMContentLoaded', tryStats);
    } else {
      tryStats();
    }

    const history = WIN.history;
    if (history && history.pushState) {
      const push = history.pushState;
      const onNavigate = function(force) {
        if (!force && LOC.href === lastUrl) {
          return;
        }
        reportDuration(lastUrl);
        lastUrl = LOC.href;
        pageStartTime = Date.now();
        durationReported = false;
        retry = 0;
        setTimeout(function() {
          collect();
          tryStats();
        }, 0);
      };
      history.pushState = function() {
        const ret = push.apply(this, arguments);
        onNavigate(false);
        return ret;
      };
      const replaceState = history.replaceState;
      if (replaceState) {
        history.replaceState = function() {
          const ret = replaceState.apply(this, arguments);
          onNavigate(false);
          return ret;
        };
      }
      WIN.addEventListener('popstate', function() {
        onNavigate(false);
      });
    }
  } catch (e) {}
})();
`;
