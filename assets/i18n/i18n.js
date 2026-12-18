/* Language support for keithkim.com. English is what the HTML says; other languages are looked up in
   translations.js by the English text, so a changed sentence shows in English until it is translated again.
   Load translations.js before this file. Add ?lang=ko (or zh-Hans, ja, es, en) to a URL to choose a language. */
(function () {
    var LANGS = [
        { code: 'en', name: 'English', flag: 'us' },
        { code: 'ko', name: '한국어', flag: 'kr', col: 0 },
        { code: 'zh-Hans', name: '简体中文', flag: 'cn', col: 1 },
        { code: 'ja', name: '日本語', flag: 'jp', col: 2 },
        { code: 'es', name: 'Español', flag: 'es', col: 3 }
    ];
    var KEY = 'site-lang';
    var data = window.I18N || {};
    var root = document.documentElement;
    var params = new URLSearchParams(location.search);
    var report = params.has('i18nreport');   // lists text that has no translation, for maintenance
    var missing = [];

    function find(code) {
        for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
        return null;
    }
    function stored() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function store(code) {
        try { localStorage.setItem(KEY, code); return true; } catch (e) { return false; }
    }

    var asked = find(params.get('lang'));
    if (asked) store(asked.code);
    var lang = asked || find(stored()) || LANGS[0];

    function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

    function lookup(key) {
        var known = Object.prototype.hasOwnProperty.call(data, key);
        if (!known && /\p{L}/u.test(key) && missing.indexOf(key) < 0) missing.push(key);
        if (!known || lang.col === undefined) return null;
        return data[key][lang.col] || null;
    }

    window.t = function (s) { return lookup(norm(s)) || s; };

    var UNITS = 'p, li, h1, h2, h3, figcaption, th, td, a.store-button, .chips > span, .video-slot';
    var SKIP = 'script, style, svg, pre, code, noscript, .lang-switch, .site-nav .brand, .main-content ul';

    function hasOwnText(el) {
        for (var n = el.firstChild; n; n = n.nextSibling) {
            if (n.nodeType === 3 && n.nodeValue.trim()) return true;
        }
        return false;
    }

    function walk(el) {
        if (el.matches(SKIP)) return;
        // A sentence with inline markup is translated as a whole, so word order can change.
        // {0}, {1}... in a translation stand for the element's own child elements (links, code).
        if (el.matches(UNITS) && hasOwnText(el) && !el.querySelector('img, svg, video, .platform-icon')) {
            var key = norm(el.textContent);
            var value = key && lookup(key);
            if (value) {
                var kids = Array.prototype.slice.call(el.children);
                el.innerHTML = value.replace(/\{(\d+)\}/g, function (m, i) { return kids[i] ? kids[i].outerHTML : m; });
            }
            return;
        }
        Array.prototype.slice.call(el.childNodes).forEach(function (node) {
            if (node.nodeType === 1) walk(node);
            else if (node.nodeType === 3 && node.nodeValue.trim()) {
                var value = lookup(norm(node.nodeValue));
                if (value) {
                    var raw = node.nodeValue;
                    node.nodeValue = raw.match(/^\s*/)[0] + value + raw.match(/\s*$/)[0];
                }
            }
        });
    }

    function translatePage() {
        if (lang.col === undefined && !report) return;
        walk(document.body);
        document.querySelectorAll('[alt], [title], [aria-label]').forEach(function (el) {
            ['alt', 'title', 'aria-label'].forEach(function (name) {
                var v = el.getAttribute(name);
                if (!v) return;
                var value = lookup(norm(v));
                if (value) el.setAttribute(name, value);
            });
        });
        document.title = window.t(document.title);
        var meta = document.querySelector('meta[name="description"]');
        if (meta && meta.content) meta.content = window.t(meta.content);
    }

    function choose(code) {
        var url = new URL(location.href);
        url.searchParams.delete('lang');
        if (!store(code)) url.searchParams.set('lang', code);   // storage blocked: keep it in the address
        if (url.href === location.href) location.reload(); else location.replace(url.href);
    }

    function flag(l) {
        return '<img src="/assets/flags/' + l.flag + '.png" alt="" width="22" height="15">';
    }

    function buildSwitcher() {
        var host = document.querySelector('.nav-links');
        var box = document.createElement('div');
        box.className = 'lang-switch' + (host ? '' : ' lang-floating');
        var html = '<button type="button" class="lang-toggle" aria-haspopup="true" aria-expanded="false" ' +
            'aria-label="Language: ' + lang.name + '" title="Language: ' + lang.name + '">' + flag(lang) +
            '<span class="lang-caret" aria-hidden="true"></span></button><div class="lang-menu" role="menu" hidden>';
        LANGS.forEach(function (l) {
            html += '<button type="button" role="menuitemradio" lang="' + l.code + '" data-lang="' + l.code +
                '" aria-checked="' + (l === lang) + '">' + flag(l) + '<span>' + l.name + '</span></button>';
        });
        box.innerHTML = html + '</div>';
        (host || document.body).appendChild(box);

        var toggle = box.querySelector('.lang-toggle');
        var menu = box.querySelector('.lang-menu');
        function show(open) {
            menu.hidden = !open;
            toggle.setAttribute('aria-expanded', String(open));
        }
        toggle.addEventListener('click', function () { show(menu.hidden); });
        menu.addEventListener('click', function (e) {
            var item = e.target.closest('button[data-lang]');
            if (item) choose(item.getAttribute('data-lang'));
        });
        document.addEventListener('click', function (e) { if (!box.contains(e.target)) show(false); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !menu.hidden) { show(false); toggle.focus(); }
        });
    }

    root.lang = lang.code;
    if (lang.col !== undefined) root.classList.add('i18n-pending');   // hides the English flash

    document.addEventListener('DOMContentLoaded', function () {
        try {
            translatePage();
            buildSwitcher();
        } finally {
            root.classList.remove('i18n-pending');
        }
        if (report) {
            var pre = document.createElement('pre');
            pre.id = 'i18n-report';
            pre.textContent = JSON.stringify(missing);
            document.body.appendChild(pre);
        }
    });

    // A page restored by the Back button may still be in the previous language.
    window.addEventListener('pageshow', function (e) {
        if (e.persisted && (stored() || 'en') !== lang.code) location.reload();
    });
})();
