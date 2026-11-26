const form = document.getElementById('replenishmentForm');
const alertButton = document.getElementById('alertButton');
const statusMessage = document.getElementById('statusMessage');
const recentList = document.getElementById('recentList');
const orderCount = document.getElementById('orderCount');

function showMessage(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${isError ? 'error' : 'success'}`;
}

async function activateAlerts() {
    if (!('Notification' in window)) {
        showMessage('Este navegador não suporta notificações.', true);
        return;
    }

    try {
        const permission = await Notification.requestPermission();

        if (permission === 'granted') {
            showMessage('Alertas de reposição ativados com sucesso!');

            if ('serviceWorker' in navigator) {
                const registration = await navigator.serviceWorker.ready;
                await registration.showNotification('GelatoArt — Alertas ativos', {
                    body: 'Você receberá confirmações de reposição.',
                    icon: 'icon-192.png'
                });
            }
        } else {
            showMessage('Permissão para notificações não concedida.', true);
        }
    } catch (error) {
        showMessage('Não foi possível ativar os alertas.', true);
    }
}

alertButton.addEventListener('click', activateAlerts);

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const item = {
        flavor: data.get('flavor'),
        quantity: data.get('quantity'),
        size: data.get('size'),
        store: data.get('store')
    };

    const emptyState = recentList.querySelector('.empty-state');
    if (emptyState) emptyState.remove();

    const entry = document.createElement('article');
    entry.className = 'recent-item';

    const dot = document.createElement('span');
    dot.className = 'recent-dot';
    dot.setAttribute('aria-hidden', 'true');

    const details = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${item.flavor} — ${item.quantity} ${item.size}`;
    const store = document.createElement('small');
    store.textContent = item.store;
    details.append(title, store);

    const time = document.createElement('time');
    time.textContent = 'Agora';

    entry.append(dot, details, time);
    recentList.prepend(entry);

    orderCount.textContent = String(Number(orderCount.textContent) + 1);
    showMessage(`Reposição de ${item.flavor} confirmada!`);

    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Reposição confirmada', {
            body: `${item.quantity} ${item.size} de ${item.flavor} para ${item.store}`,
            icon: 'icon-192.png'
        });
    }

    form.reset();
    document.getElementById('quantity').value = '1';
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
            showMessage('Não foi possível preparar o modo offline.', true);
        });
    });
}
