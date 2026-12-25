// „3 najnowsze + pokaż więcej” dla siatek z js/app.js i skróty długich opisów na telefonie.
// Karty i teksty zostają w DOM; ukrywa je css/compact.css.
(() => {
    const ui = (pl, en) => (typeof getCurrentLanguage === 'function' && getCurrentLanguage() === 'en') ? en : pl;
    const wide = matchMedia('(min-width: 768px)');
    const refreshers = [];

    function button(after) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'more-btn';
        after.insertAdjacentElement('afterend', el);
        return el;
    }

    [['articles-grid'], ['research-grid', 'research-search-input', 4], ['projects-grid', 'search-input']].forEach(([id, searchId, wideLimit]) => {
        const grid = document.getElementById(id);
        if (!grid) return;
        const more = button(grid);
        more.setAttribute('aria-controls', id);
        let open = false;

        const refresh = () => {
            const search = searchId && document.getElementById(searchId);
            const tagged = id === 'projects-grid' && typeof currentFilter !== 'undefined' && currentFilter !== 'ALL';
            // Wyszukiwanie i filtr muszą pokazywać wszystkie trafienia, także te spoza pierwszych trzech.
            const filtering = Boolean(search?.value.trim()) || tagged;
            const limit = wide.matches && wideLimit ? wideLimit : 3;
            const total = grid.children.length;
            grid.classList.toggle('is-open', open || filtering);
            more.hidden = filtering || total <= limit;
            more.textContent = open ? ui('Pokaż mniej ↑', 'Show less ↑') : ui(`Pokaż wszystkie (${total}) ↓`, `Show all (${total}) ↓`);
            more.setAttribute('aria-expanded', String(open));
        };

        more.addEventListener('click', () => {
            open = !open;
            refresh();
            if (!open) grid.scrollIntoView({ block: 'start' });
        });
        new MutationObserver(refresh).observe(grid, { childList: true });
        refreshers.push(refresh);
        refresh();
    });

    document.querySelectorAll('.clamp-phone, .fold-phone').forEach(text => {
        const more = button(text);
        more.classList.add('phone-only');
        const refresh = () => {
            const open = text.classList.contains('is-open');
            more.textContent = open ? ui('Zwiń ↑', 'Show less ↑') : ui('Pokaż więcej ↓', 'Show more ↓');
            more.setAttribute('aria-expanded', String(open));
        };
        more.addEventListener('click', () => {
            text.classList.toggle('is-open');
            refresh();
        });
        refreshers.push(refresh);
        refresh();
    });

    const refreshAll = () => refreshers.forEach(fn => fn());
    wide.addEventListener('change', refreshAll);
    window.addEventListener('techm8:languagechange', refreshAll);
})();
