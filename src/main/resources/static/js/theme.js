/*
 * Light / dark theme controller.
 *
 * Load this in <head> WITHOUT defer/async: the first block runs before the
 * page is painted, so a dark-mode visitor never sees a white flash.
 *
 * Order of precedence:  saved choice  >  operating-system setting.
 * Any element with the attribute  data-theme-toggle  switches the theme.
 * A "themechange" event is fired on document (used by the Chart.js pages).
 */
(function () {
    'use strict';

    var KEY = 'exam-theme';
    var root = document.documentElement;
    var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function stored() {
        try {
            var v = localStorage.getItem(KEY);
            return (v === 'light' || v === 'dark') ? v : null;
        } catch (e) { return null; }          // storage blocked (private mode)
    }
    function system()  { return mq && mq.matches ? 'dark' : 'light'; }
    function current() { return root.getAttribute('data-bs-theme') === 'dark' ? 'dark' : 'light'; }

    /* 1. Apply immediately, before first paint */
    root.setAttribute('data-bs-theme', stored() || system());

    function syncButtons(theme) {
        var next = theme === 'dark' ? 'light' : 'dark';
        var text = 'Switch to ' + next + ' theme';
        var buttons = document.querySelectorAll('[data-theme-toggle]');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].setAttribute('aria-label', text);
            buttons[i].setAttribute('title', text);
            var label = buttons[i].querySelector('.theme-toggle-label');
            if (label) { label.textContent = next === 'dark' ? 'Dark theme' : 'Light theme'; }
        }
    }

    function apply(theme, persist) {
        root.setAttribute('data-bs-theme', theme);
        if (persist) {
            try { localStorage.setItem(KEY, theme); } catch (e) { /* ignore */ }
        }
        syncButtons(theme);
        document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme } }));
    }

    function toggle() { apply(current() === 'dark' ? 'light' : 'dark', true); }

    /* 2. Toggle buttons (event delegation: works for the navbar fragment too) */
    document.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('[data-theme-toggle]') : null;
        if (btn) { e.preventDefault(); toggle(); }
    });
    document.addEventListener('DOMContentLoaded', function () { syncButtons(current()); });

    /* 3. Follow the OS setting until the user makes an explicit choice */
    function onSystemChange(e) { if (!stored()) { apply(e.matches ? 'dark' : 'light', false); } }
    if (mq) {
        if (mq.addEventListener) { mq.addEventListener('change', onSystemChange); }
        else if (mq.addListener) { mq.addListener(onSystemChange); }
    }

    /* 4. Keep several open tabs in sync */
    window.addEventListener('storage', function (e) {
        if (e.key === KEY) { apply(stored() || system(), false); }
    });

    window.ExamTheme = {
        get: current,
        set: function (t) { if (t === 'light' || t === 'dark') { apply(t, true); } },
        toggle: toggle,
        cssVar: function (name) { return getComputedStyle(root).getPropertyValue(name).trim(); }
    };
})();
