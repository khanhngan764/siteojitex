import { $, $$ } from '../lib/dom.js';
import { motionBehavior } from '../lib/motion.js';

/**
 * Member network: region tabs, map dot/cluster dimming and the
 * "jump to region" clusters on the illustrated Vietnam map.
 */
export function initMembers() {
  const memberTabs = $$('.member-tab');
  const memberCards = $$('#memberGrid .member-card');
  const mapStage = $('#mapStage');
  const mapDots = $$('.map-dot');
  /* Teaser clusters are plain links to /thanh-vien (no data-region-jump). */
  const mapClusters = $$('.map-cluster[data-region-jump]');
  const memberGrid = $('#memberGrid');
  const controller = new AbortController();
  const { signal } = controller;

  function applyRegion(region, animate) {
    memberTabs.forEach((tab) => {
      const isActive = tab.getAttribute('data-region-filter') === region;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-pressed', String(isActive));
    });

    memberCards.forEach((card) => {
      const show = region === 'all' || card.getAttribute('data-region') === region;
      const wasHidden = card.hidden;
      card.classList.remove('is-entering');
      card.hidden = !show;
      if (show && wasHidden && animate !== false) {
        void card.offsetWidth;
        card.classList.add('is-entering');
      }
    });

    if (mapStage) mapStage.setAttribute('data-active', region);
    mapDots.forEach((dot) => {
      dot.classList.toggle('is-dim', region !== 'all' && dot.getAttribute('data-region') !== region);
    });
    mapClusters.forEach((cluster) => {
      cluster.classList.toggle('is-dim', region !== 'all' && cluster.getAttribute('data-region-jump') !== region);
    });
  }

  memberTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      applyRegion(tab.getAttribute('data-region-filter'), true);
    }, { signal });
  });

  mapClusters.forEach((cluster) => {
    cluster.addEventListener('click', () => {
      applyRegion(cluster.getAttribute('data-region-jump'), true);
      if (memberGrid) memberGrid.scrollIntoView({ behavior: motionBehavior(), block: 'start' });
    }, { signal });
  });

  if (memberGrid) {
    memberGrid.addEventListener('animationend', (event) => {
      if (event.target.classList) event.target.classList.remove('is-entering');
    }, { signal });
  }

  /* Before the visitor picks a region, all eight members are visible. */
  applyRegion('all', false);

  return {
    applyRegion,
    dispose() {
      controller.abort();
    }
  };
}
