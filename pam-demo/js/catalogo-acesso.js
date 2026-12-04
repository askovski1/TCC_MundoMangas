// Mantém o filtro e a ação escolhida mesmo quando a busca redesenha a grade.
(() => {
    const main = document.querySelector('#main');
    if (!main) return;
    const labels = {all: 'Todas', read: 'Ler online', pickup: 'Retirar presencialmente'};
    const preferPickup = new Set();
    let mode = 'all';

    function refresh() {
        const grid = main.querySelector('.book-grid');
        const result = main.querySelector('.catalog-result');
        if (!grid || !result) return;
        let group = main.querySelector('.catalog-access');
        if (!group) {
            group = document.createElement('div');
            group.className = 'catalog-access';
            group.setAttribute('role', 'group');
            group.setAttribute('aria-label', 'Forma de acesso');
            const label = document.createElement('strong');
            label.textContent = 'Forma de acesso';
            group.append(label);
            for (const [value, text] of Object.entries(labels)) {
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'chip';
                button.dataset.mode = value;
                button.textContent = text;
                button.addEventListener('click', () => { mode = value; refresh(); });
                group.append(button);
            }
            result.before(group);
        }
        for (const button of group.querySelectorAll('button')) {
            button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
        }
        let count = 0;
        for (const card of grid.querySelectorAll('.book-card')) {
            const actions = card.querySelector('.book-card-actions');
            if (!actions) continue;
            const read = actions.querySelector('[data-action="read-online"]');
            const pickup = actions.querySelector('[data-action="request"], [data-action="new-loan"]');
            const id = read?.dataset.id;
            const both = Boolean(read && pickup);
            const selectedPickup = both && preferPickup.has(id);
            card.hidden = (mode === 'read' && !read) || (mode === 'pickup' && !pickup);
            if (!card.hidden) count++;
            if (read) read.hidden = mode === 'pickup' || (mode === 'all' && selectedPickup);
            if (pickup) pickup.hidden = mode === 'read' || (both && mode === 'all' && !selectedPickup);
            if (!both) continue;
            let toggle = actions.querySelector('.catalog-action-toggle');
            if (!toggle) {
                toggle = document.createElement('button');
                toggle.type = 'button';
                toggle.className = 'btn small secondary catalog-action-toggle';
                toggle.dataset.action = 'switch-catalog-access';
                toggle.textContent = '⇄';
                toggle.addEventListener('click', event => {
                    event.stopPropagation();
                    if (preferPickup.has(id)) preferPickup.delete(id);
                    else preferPickup.add(id);
                    refresh();
                });
                actions.append(toggle);
            }
            toggle.hidden = mode !== 'all';
            const next = selectedPickup ? 'Alternar para ler online' : 'Alternar para retirar presencialmente';
            toggle.setAttribute('aria-label', next);
            toggle.title = next;
        }
        const counter = result.querySelector('b');
        if (counter) counter.textContent = String(count);
        let empty = grid.querySelector('.catalog-mode-empty');
        if (!empty && !grid.querySelector('.empty')) {
            empty = document.createElement('p');
            empty.className = 'empty catalog-mode-empty';
            empty.textContent = 'Nenhum título encontrado para essa forma de acesso.';
            grid.append(empty);
        }
        if (empty) empty.hidden = count > 0;
    }
    new MutationObserver(refresh).observe(main, {childList: true});
    refresh();
})();

