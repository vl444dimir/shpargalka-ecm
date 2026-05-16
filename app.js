(function () {
    let currentTicket = null;
    let deferredPrompt = null;

    const menuPage = document.getElementById('menuPage');
    const ticketPage = document.getElementById('ticketPage');
    const ticketTitle = document.getElementById('ticketTitle');
    const ticketContent = document.getElementById('ticketContent');
    const backBtn = document.getElementById('backBtn');
    const installBanner = document.getElementById('installBanner');
    const installBtn = document.getElementById('installBtn');
    const dismissBtn = document.getElementById('dismissBtn');

    function renderTable(key) {
        const tbl = TABLES[key];
        if (!tbl) return '';

        let html = '<div class="table-wrapper">';
        html += `<div class="table-title">${escHtml(tbl.title)}</div>`;
        html += '<table><thead><tr>';
        tbl.headers.forEach(h => {
            html += `<th>${escHtml(h)}</th>`;
        });
        html += '</tr></thead><tbody>';
        tbl.rows.forEach(row => {
            html += '<tr>';
            row.forEach(cell => {
                html += `<td>${escHtml(cell)}</td>`;
            });
            html += '</tr>';
        });
        html += '</tbody></table></div>';
        return html;
    }

    function escHtml(str) {
        const d = document.createElement('div');
        d.textContent = str;
        return d.innerHTML;
    }

    function renderTicket(essay) {
        ticketTitle.textContent = essay.title;

        let html = '<div class="ticket-content">';

        essay.pars.forEach(par => {
            const tableMatch = par.match(/\[Таблица (\d+\.\d+):/);
            if (tableMatch) {
                const parts = par.split(/\[Таблица \d+\.\d+: [^\]]+\]/);
                if (parts[0].trim()) {
                    html += `<p>${escHtmlWithBreaks(parts[0].trim())}</p>`;
                }
                html += renderTable(tableMatch[1]);
                if (parts[1] && parts[1].trim()) {
                    html += `<p>${escHtmlWithBreaks(parts[1].trim())}</p>`;
                }
            } else {
                html += `<p>${escHtmlWithBreaks(par)}</p>`;
            }
        });

        html += '</div>';
        ticketContent.innerHTML = html;
    }

    function escHtmlWithBreaks(text) {
        return escHtml(text);
    }

    function showMenu() {
        currentTicket = null;
        menuPage.classList.remove('hidden');
        ticketPage.classList.remove('active');
        backBtn.classList.remove('visible');
        document.querySelector('.header-title').textContent = 'Шпаргалка';
        window.scrollTo(0, 0);
        history.replaceState(null, '', 'index.html');
    }

    function showTicket(id) {
        const essay = ESSAYS.find(e => e.id === id);
        if (!essay) return;

        currentTicket = id;
        menuPage.classList.add('hidden');
        ticketPage.classList.add('active');
        backBtn.classList.add('visible');
        document.querySelector('.header-title').textContent = `Билет ${id}`;
        renderTicket(essay);
        ticketPage.scrollIntoView({ block: 'start' });
        ticketContent.scrollTop = 0;
        window.scrollTo(0, 0);
        history.replaceState(null, '', `?ticket=${id}`);
    }

    function initMenu() {
        const grid = document.getElementById('menuGrid');
        grid.innerHTML = '';

        ESSAYS.forEach(essay => {
            const btn = document.createElement('button');
            btn.className = 'menu-btn';
            btn.innerHTML = `
                <div class="num">${essay.id}</div>
                <div class="label">${escHtml(essay.short)}</div>
            `;
            btn.addEventListener('click', () => showTicket(essay.id));
            grid.appendChild(btn);
        });
    }

    backBtn.addEventListener('click', showMenu);

    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const result = await deferredPrompt.userChoice;
            if (result.outcome === 'accepted') {
                installBanner.classList.remove('show');
            }
            deferredPrompt = null;
        }
    });

    dismissBtn.addEventListener('click', () => {
        installBanner.classList.remove('show');
    });

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installBanner.classList.add('show');
    });

    window.addEventListener('appinstalled', () => {
        installBanner.classList.remove('show');
        deferredPrompt = null;
    });

    window.addEventListener('load', () => {
        initMenu();

        const params = new URLSearchParams(window.location.search);
        const ticketId = params.get('ticket');
        if (ticketId) {
            const id = parseInt(ticketId, 10);
            if (!isNaN(id) && id >= 1 && id <= 12) {
                showTicket(id);
            }
        }
    });
})();
