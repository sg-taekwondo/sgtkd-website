(() => {
  const FEED_URL = 'data/facebook-posts.json';
  const PAGE_URL = 'https://www.facebook.com/profile.php?id=61573521854286';

  function escapeHTML(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[char]));
  }

  function formatDate(value) {
    if (!value) return 'SG TAEKWON-DO';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'SG TAEKWON-DO';
    return new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'long',year:'numeric'}).format(date);
  }

  function renderPost(post) {
    const text = escapeHTML(post.message || 'A new update from SG Taekwon-Do.');
    const image = post.image ? '<a class="facebook-news-image" href="' + escapeHTML(post.permalink_url || PAGE_URL) + '" target="_blank" rel="noopener noreferrer"><img src="' + escapeHTML(post.image) + '" alt="Image from SG Taekwon-Do Facebook post" loading="lazy"></a>' : '';
    const link = escapeHTML(post.permalink_url || PAGE_URL);
    return '<article class="facebook-news-card">' + image +
      '<div class="facebook-news-card-body"><span class="facebook-news-date">' + escapeHTML(formatDate(post.created_time)) + '</span>' +
      '<p class="facebook-news-message">' + text.replace(/\n/g, '<br>') + '</p>' +
      '<a class="facebook-news-link" href="' + link + '" target="_blank" rel="noopener noreferrer">VIEW ON FACEBOOK <span aria-hidden="true">↗</span></a></div></article>';
  }

  async function loadFeeds() {
    const containers = document.querySelectorAll('[data-facebook-feed]');
    if (!containers.length) return;
    try {
      const response = await fetch(FEED_URL + '?v=' + Date.now(), {cache:'no-store'});
      if (!response.ok) throw new Error('Feed unavailable');
      const payload = await response.json();
      const posts = Array.isArray(payload.posts) ? payload.posts : [];
      containers.forEach(container => {
        const limit = Number(container.dataset.limit) || 3;
        const selected = posts.slice(0, limit);
        container.innerHTML = selected.length
          ? selected.map(renderPost).join('')
          : '<div class="facebook-news-empty"><h3>KEEP UP WITH THE CLUB</h3><p>Our latest announcements, achievements and training updates are shared on Facebook.</p><a class="btn" href="' + PAGE_URL + '" target="_blank" rel="noopener noreferrer">VISIT OUR FACEBOOK PAGE</a></div>';
      });
    } catch (error) {
      containers.forEach(container => {
        container.innerHTML = '<div class="facebook-news-empty"><p>Club updates are temporarily unavailable. Please visit our Facebook Page for the latest news.</p><a class="btn" href="' + PAGE_URL + '" target="_blank" rel="noopener noreferrer">VIEW FACEBOOK UPDATES</a></div>';
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadFeeds);
  else loadFeeds();
})();