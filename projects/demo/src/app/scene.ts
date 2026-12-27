import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type SceneName = 'forest' | 'ocean' | 'sunset' | 'mountain' | 'city';

const pines = (count: number, y: number, height: number, offset: number): string =>
  Array.from({ length: count }, (_, i) => {
    const x = offset + i * (1240 / count);
    const h = height * (1 + ((i * 37) % 23) / 60);
    return `M${x} ${y}l${h * 0.34} ${-h}l${h * 0.34} ${h}z`;
  }).join('');

const towers = [
  [40, 210], [150, 130], [240, 250], [360, 170], [470, 290], [580, 200], [690, 260], [800, 150], [900, 230], [1010, 180], [1110, 270],
] as const;

/** A small flat landscape that fills its slide. The bottom edge is always visible. */
@Component({
  selector: 'demo-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      @switch (name()) {
        @case ('forest') {
          <rect width="1200" height="500" fill="#d5e6d8" />
          <circle cx="700" cy="242" r="42" fill="#f6f0cf" />
          <path d="M0 330q180-90 380-30t420-40 400 40v200H0z" fill="#a5c7ae" />
          <path [attr.d]="farPines" fill="#5f9a80" />
          <rect y="395" width="1200" height="105" fill="#5f9a80" />
          <path [attr.d]="nearPines" fill="#1f5746" />
          <rect y="455" width="1200" height="45" fill="#1f5746" />
        }
        @case ('ocean') {
          <rect width="1200" height="500" fill="#d3e6ec" />
          <circle cx="360" cy="235" r="42" fill="#fbf3d6" />
          <rect y="300" width="1200" height="200" fill="#6ba5bb" />
          <path d="M742 330l0-118l74 104zM732 330l0-90l-46 78zM676 334h152l-24 26h-104z" fill="#f7fafb" />
          <path d="M0 372q50-26 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v130H0z" fill="#3a7d99" />
          <path d="M-50 430q50-26 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0v80H-50z" fill="#1c4f68" />
        }
        @case ('sunset') {
          <rect width="1200" height="500" fill="#f8d3ad" />
          <rect y="215" width="1200" height="70" fill="#f3b38c" />
          <rect y="270" width="1200" height="80" fill="#e78d74" />
          <circle cx="600" cy="345" r="92" fill="#fdeec6" />
          <rect y="345" width="1200" height="155" fill="#8a4152" />
          <path d="M520 366h160v9H520zM545 388h110v8H545zM566 409h68v7h-68z" fill="#f3b38c" />
          <path d="M0 452q220-46 470-8t730-14v80H0z" fill="#4c2233" />
        }
        @case ('mountain') {
          <rect width="1200" height="500" fill="#dfe5ee" />
          <path d="M-40 460L250 235l170 130 90-70 250 180z" fill="#a6b2c8" />
          <path d="M330 470L640 190l300 280z" fill="#66748f" />
          <path d="M640 190l-92 83 40 14 30-20 32 30 38-26 42 3z" fill="#fbfcfe" />
          <path d="M760 480l220-200 260 200z" fill="#7f8ca7" />
          <path d="M980 280l-58 53 34 6 26-16 30 20 30-15z" fill="#fbfcfe" />
          <path d="M0 440q300-50 620-12t580-20v95H0z" fill="#2f3a54" />
        }
        @case ('city') {
          <rect width="1200" height="500" fill="#2b3754" />
          <circle cx="855" cy="226" r="34" fill="#f5e7bd" />
          <path d="M0 330h90v-60h80v90h90V250h110v110h100v-70h90v60h110V240h80v120h110v-80h120v70h120v150H0z" fill="#42517a" />
          @for (tower of towers; track $index) {
            <rect [attr.x]="tower[0] - 40" [attr.y]="500 - tower[1]" width="92" height="300" fill="#151d31" />
            @for (row of [0, 1, 2]; track row) {
              <path
                [attr.d]="'M' + (tower[0] - 22) + ' ' + (520 - tower[1] + row * 26) + 'h12v12h-12zm22 0h12v12h-12zm22 0h12v12h-12z'"
                fill="#f0c76c"
                [attr.opacity]="($index + row) % 3 === 0 ? 0.25 : 1"
              />
            }
          }
          <rect y="455" width="1200" height="45" fill="#151d31" />
        }
      }
    </svg>
    @if (label()) {
      <span class="label">{{ label() }}</span>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      border-radius: 12px;
      overflow: hidden;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
    }

    .label {
      position: absolute;
      inset-inline-start: 1rem;
      bottom: 0.75rem;
      padding: 0.125rem 0.5rem;
      border-radius: 6px;
      background: rgb(14 20 19 / 72%);
      color: #fff;
      font-weight: 500;
      line-height: 1.5;
    }
  `,
})
export class Scene {
  readonly name = input.required<SceneName>();
  readonly label = input<string>();

  protected readonly farPines = pines(22, 400, 92, -10);
  protected readonly nearPines = pines(15, 462, 138, -30);
  protected readonly towers = towers;
}
