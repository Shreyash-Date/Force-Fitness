/**
 * Force Fitness — Workout Planner UI Coordinator (Phase 2)
 * Manages responsive view switching, accessible navigation, 7-day schedule, and exercise library.
 */

import { initSchedule } from './schedule.js';
import { initLibrary } from './library.js';
import { initGenerator } from './generator.js';
import { initTracker, onTrackerTabActivated } from './tracker.js';
import { initAnalytics, onAnalyticsTabActivated } from './analytics.js';

function initApp() {
    if (window.__FORCE_FITNESS_APP_INITIALIZED__) return;
    window.__FORCE_FITNESS_APP_INITIALIZED__ = true;

    // 1. Initialize Functional Schedule Engine & Editor (Phase 3)
    initSchedule();

    // 2. Initialize Exercise Library Catalog & Filters
    initLibrary();

    // 3. Initialize Smart Workout Plan Generator (Phase 3)
    initGenerator();

    // 4. Initialize Active Workout Tracker (Phase 4)
    initTracker();

    // 5. Initialize Progress & Analytics Engine (Phase 5)
    initAnalytics();

    // 6. Tab Navigation Setup
    const tabButtons = document.querySelectorAll('[role="tab"]');
    const tabPanels = document.querySelectorAll('[role="tabpanel"]');

    function switchTab(targetTabId) {
        tabButtons.forEach(btn => {
            const isTarget = btn.getAttribute('aria-controls') === targetTabId;
            btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
            btn.tabIndex = isTarget ? 0 : -1;

            if (isTarget) {
                btn.classList.add('bg-black', 'text-white', 'shadow');
                btn.classList.remove('text-gray-700', 'hover:bg-gray-200');
            } else {
                btn.classList.remove('bg-black', 'text-white', 'shadow');
                btn.classList.add('text-gray-700', 'hover:bg-gray-200');
            }
        });

        tabPanels.forEach(panel => {
            const isTarget = panel.id === targetTabId;
            if (isTarget) {
                panel.classList.remove('hidden');
                panel.setAttribute('aria-hidden', 'false');
            } else {
                panel.classList.add('hidden');
                panel.setAttribute('aria-hidden', 'true');
            }
        });

        // Notify tracker when its tab becomes visible (Phase 4)
        if (targetTabId === 'view-tracker') {
            onTrackerTabActivated();
        }

        // Notify analytics when its tab becomes visible (Phase 5)
        if (targetTabId === 'view-analytics') {
            onAnalyticsTabActivated();
        }
    }

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('aria-controls');
            if (targetId) {
                switchTab(targetId);
            }
        });

        // Accessible Keyboard navigation for tabs
        btn.addEventListener('keydown', (e) => {
            const tabsArray = Array.from(tabButtons);
            const currentIndex = tabsArray.indexOf(btn);
            let nextIndex = null;

            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                nextIndex = (currentIndex + 1) % tabsArray.length;
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                nextIndex = (currentIndex - 1 + tabsArray.length) % tabsArray.length;
            } else if (e.key === 'Home') {
                nextIndex = 0;
            } else if (e.key === 'End') {
                nextIndex = tabsArray.length - 1;
            }

            if (nextIndex !== null) {
                e.preventDefault();
                const nextTab = tabsArray[nextIndex];
                nextTab.focus();
                nextTab.click();
            }
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
