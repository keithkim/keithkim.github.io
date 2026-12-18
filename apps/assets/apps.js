/* Theme switch for keithkim.com/apps/ pages: System (default), Light, Dark.
   The choice is stored in this browser only. */
(function () {
    var KEY = 'apps-theme';
    var root = document.documentElement;

    function current() {
        try {
            var v = localStorage.getItem(KEY);
            return v === 'light' || v === 'dark' ? v : 'system';
        } catch (e) { return 'system'; }
    }

    function apply(mode) {
        if (mode === 'light' || mode === 'dark') {
            root.setAttribute('data-theme', mode);
        } else {
            root.removeAttribute('data-theme');
            mode = 'system';
        }
        var buttons = document.querySelectorAll('.theme-switch button');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-mode') === mode ? 'true' : 'false');
        }
    }

    function save(mode) {
        try {
            if (mode === 'system') localStorage.removeItem(KEY);
            else localStorage.setItem(KEY, mode);
        } catch (e) { /* storage blocked: keep the choice for this page only */ }
    }

    document.addEventListener('DOMContentLoaded', function () {
        apply(current());
        var buttons = document.querySelectorAll('.theme-switch button');
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener('click', function () {
                var mode = this.getAttribute('data-mode');
                save(mode);
                apply(mode);
            });
        }
    });
})();

/* Screenshots open at their real (pixel) size in a panel on the same page.
   Close with the × button, Escape, or a click outside the image. */
(function () {
    var overlay, scroller, shown, closeBtn, lastFocus;

    function t(s) { return window.t ? window.t(s) : s; }

    function close() {
        if (!overlay) return;
        overlay.classList.remove('open');
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
    }

    function build() {
        overlay = document.createElement('div');
        overlay.className = 'lightbox';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', t('Screenshot at full size'));
        overlay.innerHTML = '<button type="button" class="lightbox-close" aria-label="' + t('Close') + '">&times;</button>' +
            '<div class="lightbox-scroll"><img alt=""></div>';
        document.body.appendChild(overlay);
        scroller = overlay.querySelector('.lightbox-scroll');
        shown = overlay.querySelector('img');
        closeBtn = overlay.querySelector('.lightbox-close');
        closeBtn.addEventListener('click', close);
        shown.addEventListener('click', close);
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay || e.target === scroller) close();
        });
        document.addEventListener('keydown', function (e) {
            if (overlay.classList.contains('open') && e.key === 'Escape') close();
        });
    }

    function open(source) {
        if (!overlay) build();
        lastFocus = source;
        shown.src = source.currentSrc || source.src;
        shown.alt = source.alt || '';
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        scroller.scrollTop = 0;
        scroller.scrollLeft = 0;
        closeBtn.focus();
    }

    document.addEventListener('DOMContentLoaded', function () {
        var imgs = document.querySelectorAll('figure img');
        for (var i = 0; i < imgs.length; i++) {
            var el = imgs[i];
            el.setAttribute('tabindex', '0');
            el.setAttribute('title', t('Click to view at full size'));
            el.addEventListener('click', function () { open(this); });
            el.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(this); }
            });
        }
    });
})();

