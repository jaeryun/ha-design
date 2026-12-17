import { deviceCompactStyles } from "./ha-design-device-compact.js?v=adaptive-compact-20260827-1";

export const tvCardStyles = `
  ${deviceCompactStyles}
  :host {
    --ink: #1A1A18;
    --muted: #716D64;
    --canvas: #F0EDE7;
    --surface: #FFFFFF;
    --surface-soft: #F7F5F0;
    --surface-pressed: #ECE8E0;
    --border: rgba(26, 26, 24, .08);
    --accent: #3D6FE0;
    --accent-deep: #284EA8;
    --accent-soft: #EAF0FF;
    --device-card-surface: var(--surface);
    --device-card-border: var(--border);
    --device-focus-ring: #3D6FE0;
    display: block;
    inline-size: 100%;
    color: var(--ink);
    font-family: Pretendard, "Noto Sans KR", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  *, *::before, *::after { box-sizing: border-box; }
  button { font: inherit; -webkit-tap-highlight-color: transparent; }
  svg {
    inline-size: 21px;
    block-size: 21px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .compact-hero, .modal-hero { background: #2A2825; }
  .compact-hero::after,
  .modal-hero::after {
    content: "";
    position: absolute;
    z-index: 1;
    inset: 0;
    background:
      linear-gradient(90deg, rgba(24, 22, 20, .86) 0%, rgba(24, 22, 20, .58) 44%, rgba(24, 22, 20, .06) 80%),
      linear-gradient(to top, rgba(24, 22, 20, .42), transparent 62%);
    pointer-events: none;
  }
  .tv-scene { position: absolute; inset: 0; overflow: hidden; }
  .tv-scene img {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    object-position: 74% 42%;
    transition: filter 220ms cubic-bezier(.2,.8,.2,1);
  }
  .tv-scene.is-off img { filter: grayscale(.45) brightness(.62); }
  .config-error { padding: 18px; color: #9B2C2C; }
  .details-dialog {
    inline-size: min(460px, calc(100vw - 24px));
    max-block-size: calc(100dvh - 24px);
    padding: 0;
    border: 0;
    border-radius: 28px;
    background: transparent;
    box-shadow: 0 28px 90px rgba(20, 20, 18, .30);
    color: var(--ink);
  }
  .details-dialog::backdrop {
    background: rgba(26, 26, 24, .48);
    backdrop-filter: blur(8px);
  }
  .details-panel {
    max-block-size: calc(100dvh - 24px);
    overflow: auto;
    border-radius: inherit;
    background: var(--surface);
    overscroll-behavior: contain;
  }
  .modal-hero {
    position: relative;
    block-size: 230px;
    overflow: hidden;
    color: white;
  }
  .modal-hero-copy {
    position: absolute;
    z-index: 2;
    inset-inline: 24px;
    inset-block-end: 22px;
    display: grid;
    gap: 6px;
  }
  .modal-hero-copy small { font-size: 11px; font-weight: 800; letter-spacing: .14em; }
  .modal-hero-copy strong { font-size: 28px; line-height: 1.1; letter-spacing: -.04em; }
  .modal-hero-copy span { font-size: 14px; font-weight: 600; opacity: .9; }
  .dialog-close {
    position: absolute;
    z-index: 3;
    inset-block-start: 14px;
    inset-inline-end: 14px;
    display: grid;
    place-items: center;
    inline-size: 44px;
    block-size: 44px;
    padding: 0;
    border: 1px solid rgba(255,255,255,.35);
    border-radius: 50%;
    background: rgba(20,20,18,.54);
    color: white;
    cursor: pointer;
    font-size: 30px;
    font-weight: 300;
    line-height: 1;
    backdrop-filter: blur(12px);
  }
  .details-content {
    display: grid;
    gap: 12px;
    padding: 20px;
    background: var(--canvas);
  }
  .control-group {
    display: grid;
    gap: 1px;
    overflow: hidden;
    border-radius: 20px;
    background: var(--border);
    box-shadow: inset 0 0 0 1px var(--border);
  }
  .control-row {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    align-items: center;
    gap: 12px;
    min-block-size: 72px;
    padding: 14px;
    border-radius: 20px;
    background: var(--surface);
    box-shadow: inset 0 0 0 1px var(--border);
  }
  .control-group .control-row { border-radius: 0; box-shadow: none; }
  .control-copy { display: grid; gap: 3px; min-inline-size: 0; }
  .control-copy strong { font-size: 14px; }
  .control-copy small {
    color: color-mix(in srgb, var(--muted) 82%, var(--ink));
    font-size: 12px;
    line-height: 1.4;
  }
  .section-icon {
    display: grid;
    place-items: center;
    inline-size: 44px;
    block-size: 44px;
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent-deep);
  }
  .action-button {
    min-inline-size: 72px;
    min-block-size: 44px;
    padding: 0 16px;
    border: 0;
    border-radius: 14px;
    background: var(--ink);
    color: white;
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
  }
  .stepper { display: inline-flex; gap: 6px; }
  .stepper button {
    inline-size: 44px;
    min-block-size: 44px;
    padding: 0;
    border: 0;
    border-radius: 12px;
    background: var(--surface-soft);
    color: var(--accent-deep);
    cursor: pointer;
    font-size: 20px;
    box-shadow: inset 0 0 0 1px var(--border);
  }
  .source-options {
    display: inline-flex;
    gap: 4px;
    padding: 4px;
    border-radius: 13px;
    background: var(--surface-pressed);
  }
  .source-options button {
    min-inline-size: 60px;
    min-block-size: 44px;
    padding: 0 12px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: var(--muted);
    cursor: pointer;
    font-size: 14px;
    font-weight: 650;
  }
  .source-options button[aria-pressed="true"] {
    background: white;
    color: var(--accent-deep);
    box-shadow: 0 3px 10px rgba(26,26,24,.08);
  }
  .switch {
    position: relative;
    inline-size: 54px;
    min-block-size: 44px;
    padding: 10px 4px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    cursor: pointer;
  }
  .switch::before {
    content: "";
    position: absolute;
    inset: 6px 0;
    border-radius: 999px;
    background: #B9B7B0;
    transition: background 220ms cubic-bezier(.2,.8,.2,1);
  }
  .switch span {
    position: relative;
    z-index: 1;
    display: block;
    inline-size: 24px;
    block-size: 24px;
    border-radius: 50%;
    background: white;
    box-shadow: 0 2px 7px rgba(26, 26, 24, .22);
    transition: transform 220ms cubic-bezier(.2,.8,.2,1);
  }
  .switch[aria-checked="true"]::before { background: var(--accent); }
  .switch[aria-checked="true"] span { transform: translateX(22px); }
  button:disabled { cursor: not-allowed; opacity: .45; }
  button:focus-visible { outline: 3px solid #3D6FE0; outline-offset: 3px; }
  .capability-note {
    margin: 0;
    color: color-mix(in srgb, var(--muted) 82%, var(--ink));
    font-size: 12px;
    line-height: 1.55;
    text-align: center;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  @media (max-width: 480px) {
    .details-dialog {
      inline-size: calc(100vw - 16px);
      max-block-size: calc(100dvh - 16px);
      border-radius: 24px;
    }
    .details-panel { max-block-size: calc(100dvh - 16px); }
    .details-content { padding: 12px; }
    .source-row { grid-template-columns: 44px minmax(0, 1fr); }
    .source-row .source-options { grid-column: 1 / -1; }
    .source-options button { flex: 1 1 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      scroll-behavior: auto !important;
      transition: none !important;
      animation: none !important;
    }
  }
`;
