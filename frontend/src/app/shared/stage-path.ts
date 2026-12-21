import { Component } from '@angular/core';

/** The brand motif: a product climbing from first idea to scale. */
@Component({
  selector: 'app-stage-path',
  template: `
    <svg viewBox="0 0 520 400" class="h-auto w-full" role="img" aria-label="Three rising steps: seed, expansion and scale">
      <g fill="var(--color-marigold)">
        <rect x="0" y="270" width="164" height="130" opacity=".28" />
        <rect x="178" y="180" width="164" height="220" opacity=".55" />
        <rect x="356" y="80" width="164" height="320" />
      </g>
      <path class="route" pathLength="1" d="M20 238 H150 V148 H328 V48 H500" fill="none" stroke="#fff" stroke-width="3" />
      <circle cx="500" cy="48" r="9" fill="#fff" />
      <g font-family="var(--font-display)" font-size="24" font-weight="600">
        <g fill="#fff"><text x="16" y="308">Seed</text></g>
        <g fill="var(--color-ink)"><text x="194" y="218">Expansion</text><text x="372" y="118">Scale</text></g>
      </g>
      <g font-family="var(--font-sans)" font-size="15">
        <g fill="#fff"><text x="16" y="334">Test the idea</text></g>
        <g fill="var(--color-ink)"><text x="194" y="244">Reach more users</text><text x="372" y="144">Stay dependable</text></g>
      </g>
    </svg>
  `,
  styles: `
    @media (prefers-reduced-motion: no-preference) {
      .route { stroke-dasharray: 1; animation: climb 1.4s ease-out both; }
      @keyframes climb { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    }
  `,
})
export class StagePath {}
