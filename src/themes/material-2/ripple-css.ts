/** How the circles of `ripple.ts` look and move. */

/** For every component with a ripple. */
export const rippleCss = `
  .ripple { position: absolute; opacity: 0.3; animation: enter 550ms var(--cuttle-easing); }
  .ripple > span {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background-color: currentColor;
  }
  .ripple.leaving > span { opacity: 0; animation: exit 550ms var(--cuttle-easing); }
  .ripple.pulsing { animation-duration: 200ms; }
  .ripple.pulsing:not(.leaving) > span { animation: pulse 2500ms var(--cuttle-easing) 200ms infinite; }
  @keyframes enter { from { transform: scale(0); opacity: 0.1; } to { transform: scale(1); opacity: 0.3; } }
  @keyframes exit { from { opacity: 1; } to { opacity: 0; } }
  @keyframes pulse { 50% { transform: scale(0.92); } }
  @media (prefers-reduced-motion: reduce) { .ripple { display: none; } }
`;
