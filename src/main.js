import './styles.css';

const app = document.querySelector('#app');
const statePanels = [...document.querySelectorAll('[data-state]')];

/** @param {'loading'|'empty'|'error'|'data'} state */
function showState(state) {
    for (const panel of statePanels) {
        const isActive = panel.dataset.state === state;
        panel.classList.toggle('is-visible', isActive);
        panel.setAttribute('aria-hidden', String(!isActive));
    }
}

function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;

    // This display has no instrument-specific UI. Keep the standard context
    // listener safely registered without allowing external context to alter it.
    try {
        const registration = window.fdc3.addContextListener('fdc3.instrument', (_context) => {
            try {
                // Intentionally ignore context: the widget displays synthetic text only.
            } catch {
                // Keep the widget usable if a future callback body changes.
            }
        });
        if (registration && typeof registration.catch === 'function') {
            registration.catch(() => {});
        }
    } catch {
        // Interop is optional in preview and standalone contexts.
    }
}

function applyThemeColors() {
    if (!app) return;
    const root = document.documentElement;
    const styles = getComputedStyle(root);
    const explicitTheme = root.getAttribute('data-theme');
    const isDark = explicitTheme === 'dark' || (explicitTheme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const foregroundToken = isDark ? '--color-primary' : '--color-primary-foreground';
    app.style.backgroundColor = styles.getPropertyValue('--deep-blue').trim();
    app.style.color = styles.getPropertyValue(foregroundToken).trim();
}

showState('loading');
initFdc3();

const showButton = document.querySelector('[data-action="show"]');
const retryButton = document.querySelector('[data-action="retry"]');
showButton?.addEventListener('click', () => showState('data'));
retryButton?.addEventListener('click', () => showState('data'));

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener?.('change', applyThemeColors);
const themeObserver = new MutationObserver(applyThemeColors);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
applyThemeColors();
showState('data');
