# bay-carousel-ng

bay-carousel-ng is a free carousel (slider) component for Angular 21. It is standalone, built on signals, and needs nothing beyond Angular itself.

[Live demo](https://yldzberkay.github.io/bay-carousel-ng/) · [npm](https://www.npmjs.com/package/bay-carousel-ng) · [Full documentation](projects/bay-carousel/README.md)

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YldzBerkay/bay-carousel-ng/main/.github/assets/carousel-dark.gif">
    <img alt="Three slides in view. The arrow moves the carousel one slide at a time, then it returns to the start." src="https://raw.githubusercontent.com/YldzBerkay/bay-carousel-ng/main/.github/assets/carousel-light.gif" width="800">
  </picture>
</p>

- Four transitions: coverflow, cards, parallax and depth
- Slides that stay partly in view at the edges
- Slides per view and spacing that change at your breakpoints
- Arrows, dots or a slide counter, with your own icons if you want them
- Touch swipe, and optional mouse drag
- Arrow keys, Home and End, with slide changes announced to screen readers
- Right-to-left layouts
- Autoplay that can pause on hover, and looping
- Server-side rendering
- Two carousels kept in sync, such as a gallery and its thumbnails
- Rendering only the slides near the viewport, for long lists

## Install

```bash
npm install bay-carousel-ng
```

Requires Angular 21.2 or a later 21.x release.

## Quick start

```ts
import { Component } from '@angular/core';
import {
  BayCarouselComponent,
  BayCarouselSlideDirective,
  type BayCarouselConfig,
} from 'bay-carousel-ng';

@Component({
  selector: 'app-gallery',
  imports: [BayCarouselComponent, BayCarouselSlideDirective],
  template: `
    <app-bay-carousel
      mode="navigation"
      ariaLabel="Featured projects"
      [config]="config"
    >
      @for (project of projects; track project) {
        <ng-template bayCarouselSlide>
          <article>{{ project }}</article>
        </ng-template>
      }
    </app-bay-carousel>
  `,
  styles: `
    article { width: 100%; }
  `,
})
export class GalleryComponent {
  readonly projects = ['One', 'Two', 'Three', 'Four', 'Five'];

  readonly config: BayCarouselConfig = {
    slidesPerView: 1,
    spaceBetween: 16,
    breakpoints: {
      768: { slidesPerView: 2 },
      1200: { slidesPerView: 3, spaceBetween: 24 },
    },
  };
}
```

Slides center their content, so give your slide element a width.

Breakpoints are minimum window widths in pixels. The widest one that matches wins.

## Transitions

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YldzBerkay/bay-carousel-ng/main/.github/assets/effects-dark.gif">
    <img alt="Four carousels side by side, each moving with a different transition: coverflow, cards, parallax and depth." src="https://raw.githubusercontent.com/YldzBerkay/bay-carousel-ng/main/.github/assets/effects-light.gif" width="800">
  </picture>
</p>

```html
<app-bay-carousel effect="coverflow" [loop]="true" [simulateTouch]="true">
  <ng-template bayCarouselSlide>First</ng-template>
  <ng-template bayCarouselSlide>Second</ng-template>
  <ng-template bayCarouselSlide>Third</ng-template>
</app-bay-carousel>
```

Choose `coverflow`, `cards`, `parallax` or `depth`. Slides follow the finger, and with `loop` they keep going in the same direction. An effect shows one slide at a time, so it ignores `slidesPerView` and `spaceBetween`.

With `loop`, `coverflow` and `cards` look best with five or more slides. People who ask their device for less motion get the plain slide.

## Slides that peek in

```html
<app-bay-carousel [slidesPerView]="4" [spaceBetween]="12" [peek]="0.5" align="center" [loop]="true">
  @for (number of [1, 2, 3, 4, 5, 6, 7, 8]; track number) {
    <ng-template bayCarouselSlide>{{ number }}</ng-template>
  }
</app-bay-carousel>
```

`peek` is the part of a slide that stays in view at the edge, from `0` to `0.9`. `slidesPerView` counts the full slides between the edges.

- `align="center"` shows half a slide on both sides. With `loop`, the last slide fills the space before the first one.
- `align="start"` begins with the first slide at the edge and half a slide after the last full one. When you move on, half of the previous slide stays in view instead.

With `loop`, the row goes around without rewinding when there are at least three more slides than `slidesPerView`.

## Options

`mode` picks the controls:

| Mode | Shows |
| --- | --- |
| `default` | Slides only |
| `navigation` | Previous and next arrows |
| `pagination` | Clickable dots |
| `fraction` | A counter such as `2 / 5` |
| `breakpoint` | Current slides per view and window width, for debugging |

The inputs you are most likely to need:

| Input | Default | What it does |
| --- | --- | --- |
| `config` | `{}` | Slides per view, spacing, breakpoints, autoplay and loop in one object |
| `effect` | `slide` | Transition: `slide`, `coverflow`, `cards`, `parallax` or `depth` |
| `peek` | `0` | Part of a slide that stays in view at the edge, such as `0.5` |
| `align` | `start` | Where the full slides sit when `peek` is set: `start` or `center` |
| `simulateTouch` | `false` | Lets a mouse drag the slides |
| `swipeThreshold` | `0.15` | Distance that counts as a swipe: a share of the width up to `1`, pixels above it |
| `pauseOnHover` | `false` | Pauses autoplay while the pointer is over the carousel |
| `keyboardNavigation` | `true` | Arrow keys, Home and End |
| `visibleOnly` | `false` | Renders only the visible slides plus `renderBuffer` on each side |

The [full documentation](projects/bay-carousel/README.md#api-reference) lists every input, output and type.

## Control it from code

```html
<app-bay-carousel #carousel (slideChange)="current = $event">
  <ng-template bayCarouselSlide>First</ng-template>
  <ng-template bayCarouselSlide>Second</ng-template>
  <ng-template bayCarouselSlide>Third</ng-template>
</app-bay-carousel>

<button (click)="carousel.slidePrev()">Back</button>
<button (click)="carousel.slideNext()">Next</button>
<button (click)="carousel.slideTo(2)">Go to third</button>
```

## Style it

Set the CSS variables in the styles of the component that uses the carousel:

```css
app-bay-carousel {
  --bay-carousel-primary-color: #0f766e;
  --bay-carousel-primary-color-hover: #115e59;
  --bay-carousel-medium-radius: 999px;
}
```

For transitions, `--bay-carousel-slide-width` sets how wide the front slide is in `coverflow` and `cards`, and `--bay-carousel-effect-duration` sets the speed.

In a global stylesheet, add a class to the selector, such as `.gallery app-bay-carousel`. Without one, the defaults win.

Replace the arrows with your own templates by importing `BayCarouselPrevIconDirective` and `BayCarouselNextIconDirective`:

```html
<app-bay-carousel mode="navigation">
  <ng-template bayCarouselPrevIcon>←</ng-template>
  <ng-template bayCarouselNextIcon>→</ng-template>

  <ng-template bayCarouselSlide>First</ng-template>
  <ng-template bayCarouselSlide>Second</ng-template>
</app-bay-carousel>
```

## Work on the library

```bash
npm install
npm start
```

This opens the demo at `http://localhost:4200` and reloads when you change the library or the demo. Before you send a change, run the tests and the build:

```bash
npm test
npm run build
```

The library is in [`projects/bay-carousel`](projects/bay-carousel) and the demo in [`projects/demo`](projects/demo). Every push to `main` publishes the demo. The [release guide](projects/bay-carousel/RELEASING.md) covers publishing.

## Support

The library is free, with every feature included. If it saves you time, you can [buy me a coffee](https://buymeacoffee.com/yberkayarda).

## License

[MIT](LICENSE)
