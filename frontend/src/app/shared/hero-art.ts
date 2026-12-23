import { Component } from '@angular/core';

/** The poster's hexagon: a connected workstation over a globe grid. */
@Component({
  selector: 'app-hero-art',
  template: `
    <svg viewBox="0 0 480 540" class="h-auto w-full drop-shadow-xl" aria-hidden="true">
      <defs>
        <clipPath id="hex-clip"><path d="M240 22 452 138v264L240 518 28 402V138z" /></clipPath>
      </defs>
      <path d="M240 0 470 126v288L240 540 10 414V126z" fill="#fff" />
      <path d="M240 22 452 138v264L240 518 28 402V138z" fill="var(--color-deep)" />
      <g clip-path="url(#hex-clip)" fill="none" stroke="var(--color-brand)" stroke-width="1.5" opacity=".8">
        <circle cx="240" cy="290" r="240" />
        <ellipse cx="240" cy="290" rx="240" ry="90" />
        <ellipse cx="240" cy="290" rx="95" ry="240" />
        <ellipse cx="240" cy="290" rx="180" ry="170" />
        <path d="M0 290h480" />
      </g>
      <g fill="#3a8fcb">
        <rect x="128" y="150" width="20" height="56" />
        <rect x="156" y="122" width="20" height="84" />
        <rect x="184" y="94" width="20" height="112" />
        <rect x="358" y="130" width="56" height="6" rx="3" />
        <rect x="358" y="146" width="40" height="6" rx="3" />
        <rect x="358" y="162" width="50" height="6" rx="3" />
      </g>
      <rect x="98" y="246" width="284" height="176" rx="10" fill="#e8f1fa" />
      <rect x="110" y="258" width="260" height="152" rx="4" fill="#133a5e" />
      <g fill="#e8f1fa">
        <rect x="126" y="272" width="40" height="5" rx="2.5" /><rect x="126" y="284" width="26" height="5" rx="2.5" />
        <rect x="314" y="272" width="40" height="5" rx="2.5" /><rect x="328" y="284" width="26" height="5" rx="2.5" />
      </g>
      <g stroke="var(--color-sky)" stroke-width="2" fill="none">
        <path d="M240 284v28M150 312l60 22M330 312l-60 22M240 360v28l-75 14M240 388l-38 22M240 388l38 22M240 388l75 14" />
      </g>
      <g fill="var(--color-sky)">
        <circle cx="240" cy="282" r="8" /><circle cx="148" cy="312" r="8" /><circle cx="332" cy="312" r="8" />
        <circle cx="162" cy="402" r="9" /><circle cx="200" cy="410" r="9" /><circle cx="280" cy="410" r="9" /><circle cx="318" cy="402" r="9" />
      </g>
      <path d="M204 364a22 22 0 0 1 2-40 28 28 0 0 1 52-6 22 22 0 0 1 26 22 14 14 0 0 1-6 24z" fill="#fff" />
      <path d="M222 422h36l8 30h-52z" fill="#cfe1f2" />
      <rect x="170" y="452" width="140" height="10" rx="5" fill="#e8f1fa" />
      <path d="M130 480h220l-6 0 24 34H112z" fill="#cfe1f2" clip-path="url(#hex-clip)" />
      <g stroke="#7fb0d8" stroke-width="3" stroke-dasharray="10 6" clip-path="url(#hex-clip)">
        <path d="M140 492h200M128 504h224" />
      </g>
    </svg>
  `,
})
export class HeroArt {}
