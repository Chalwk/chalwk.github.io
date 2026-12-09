---
layout: home
created: 2026-12-08 21:00
updated: 2026-12-08 21:00
word_wrap: false
permalink: /
---

<!-- markdownlint-disable-file MD033 MD041 -->
<style>
  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin: 1.25rem 0 0;
  }

  .btn-media {
    --btn-bg: #24292f;
    --btn-bg-2: #57606a;
    --btn-glow: rgba(36, 41, 47, 0.5);

    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.55rem;
    padding: 0.7rem 1.3rem;
    border-radius: 999px;
    font-size: 0.95rem;
    font-weight: 600;
    letter-spacing: 0.01em;
    color: #fff;
    text-decoration: none;
    background-image: linear-gradient(135deg, var(--btn-bg), var(--btn-bg-2));
    box-shadow:
      0 4px 14px -4px var(--btn-glow),
      inset 0 1px 0 rgba(255, 255, 255, 0.18);
    overflow: hidden;
    isolation: isolate;
    -webkit-tap-highlight-color: transparent;
    transition:
      transform 0.18s ease,
      box-shadow 0.18s ease,
      filter 0.18s ease;
  }

  .btn-media::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(
      115deg,
      transparent 30%,
      rgba(255, 255, 255, 0.35) 50%,
      transparent 70%
    );
    transform: translateX(-120%);
    transition: transform 0.6s ease;
    pointer-events: none;
  }

  .btn-media:hover,
  .btn-media:focus-visible {
    transform: translateY(-2px);
    filter: saturate(1.15);
    box-shadow:
      0 10px 22px -6px var(--btn-glow),
      inset 0 1px 0 rgba(255, 255, 255, 0.28);
  }

  .btn-media:hover::after,
  .btn-media:focus-visible::after {
    transform: translateX(120%);
  }

  .btn-media:active {
    transform: translateY(0) scale(0.98);
  }

  .btn-media:focus-visible {
    outline: 2px solid var(--link-color, currentColor);
    outline-offset: 3px;
  }

  .btn-github {
    --btn-bg: #24292f;
    --btn-bg-2: #4b5563;
    --btn-glow: rgba(36, 41, 47, 0.55);
  }

  .btn-discord {
    --btn-bg: #5865f2;
    --btn-bg-2: #8b5cf6;
    --btn-glow: rgba(88, 101, 242, 0.55);
  }

  .hero-quote {
    margin: 0;
    padding: 0.75rem 1rem;
    border-left: 3px solid var(--link-color, currentColor);
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 1.1rem;
    font-style: italic;
    line-height: 1.7;
  }

  .hero-quote p {
    margin: 0;
  }

  .hero-quote p::before,
  .hero-quote p::after {
    color: var(--link-color, currentColor);
    font-family: Georgia, serif;
    font-size: 2.2em;
    font-style: normal;
    line-height: 0;
    opacity: 0.7;
    vertical-align: -0.3em;
  }

  .hero-quote p::before {
    content: open-quote;
    margin-right: 0.08em;
  }

  .hero-quote p::after {
    content: close-quote;
    margin-left: 0.08em;
  }

  .hero-quote cite {
    display: block;
    margin-top: 0.65rem;
    font-family: inherit;
    font-size: 0.85rem;
    font-style: normal;
    font-weight: 600;
    opacity: 0.75;
  }

  @media (max-width: 420px) {
    .btn-media {
      flex: 1 1 100%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .btn-media,
    .btn-media::after {
      transition: none;
    }

    .btn-media:hover {
      transform: none;
    }
  }
</style>

<div style="display:flex; align-items:center; gap:1.25rem; flex-wrap:wrap;">
  <img
    class="profile-avatar"
    src="{{ '/assets/img/avatar.png' | relative_url }}"
    alt="Chalwk's avatar"
    width="200"
    height="200"
    style="margin:0;"
  >

  <div style="flex:1 1 16rem;">
    <h2 style="
      margin:0 0 0.75rem;
      font-size:1.6rem;
      font-weight:700;
    ">
      I build, break, and fix code.
    </h2>

    <blockquote class="hero-quote">
      <p>
        Nothing worth knowing is worth forgetting. But never underestimate<br>
        the usefulness of useless knowledge.
      </p>
      <cite>- Jericho (2026)</cite>
    </blockquote>

    <div class="hero-actions">
      <a
        class="btn-media btn-github"
        href="{{ site.links.GITHUB }}"
        target="_blank"
        rel="noopener noreferrer"
      >
        <i class="fa-brands fa-github" aria-hidden="true"></i>
        GitHub
      </a>

      <a
        class="btn-media btn-discord"
        href="{{ site.links.COMMUNITY_DISCORD}} "
        target="_blank"
        rel="noopener noreferrer"
      >
        <i class="fa-brands fa-discord" aria-hidden="true"></i>
        Discord
      </a>
    </div>
  </div>
</div>
