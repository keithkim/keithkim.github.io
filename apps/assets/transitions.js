/* Slide direction between keithkim.com pages, based on tree level:
     /            level 0  (Home)
     /apps/       level 1  (Apps)
     /apps/x/     level 2  (an app)
   Moving to a higher level (toward Home)  -> new page slides in from the left.
   Moving to a lower level (toward an app) -> new page slides in from the right.
   Browser Back and Forward follow the same rule, because they change the level too.
   Load in <head> (not deferred) on every page that uses transitions.css. */
(function () {
    var DEPTH_KEY = 'site-level';

    function level(path) {
        var p = path.replace(/index\.html$/, '').replace(/\/+$/, '');
        return p === '' ? 0 : p.split('/').filter(Boolean).length;
    }

    window.addEventListener('pagereveal', function (e) {
        var here = level(location.pathname);
        var previous = null;
        try {
            var stored = sessionStorage.getItem(DEPTH_KEY);
            previous = stored === null ? null : Number(stored);
            sessionStorage.setItem(DEPTH_KEY, String(here));
        } catch (err) { /* storage blocked: default direction */ }

        if (e.viewTransition && previous !== null && previous > here) {
            e.viewTransition.types.add('back');
        }
    });
})();
