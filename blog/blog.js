// blog.js — Blog search and category filtering
(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const filterButtons = document.querySelectorAll('.blog-filter-btn');
    const searchInput = document.getElementById('blogSearchInput');
    const cards = document.querySelectorAll('.blog-posts .post-card');
    const groups = document.querySelectorAll('.blog-group');
    const emptyState = document.getElementById('blogEmptyState');

    if (!cards.length) return;

    let activeCategory = 'all';

    const applyFilters = () => {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let totalVisible = 0;

      cards.forEach(card => {
        const cat = card.dataset.category || '';
        const text = card.textContent.toLowerCase();
        const catMatch = activeCategory === 'all' || cat === activeCategory;
        const queryMatch = !query || text.includes(query);
        const show = catMatch && queryMatch;

        card.style.display = show ? 'flex' : 'none';
        if (show) totalVisible++;
      });

      groups.forEach(group => {
        const visibleInGroup = Array.from(group.querySelectorAll('.post-card')).some(
          card => card.style.display !== 'none'
        );
        group.style.display = visibleInGroup ? 'block' : 'none';
      });

      if (emptyState) {
        emptyState.style.display = totalVisible === 0 ? 'block' : 'none';
      }
    };

    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeCategory = btn.dataset.filter || 'all';
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
  });
})();
