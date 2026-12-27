# bay-carousel-ng

A carousel component for Angular 21. It is standalone, built on signals, and needs nothing beyond Angular itself.

[Live demo](https://yldzberkay.github.io/bay-carousel-ng/) · [npm](https://www.npmjs.com/package/bay-carousel-ng) · [Full documentation](projects/bay-carousel/README.md)

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/YldzBerkay/bay-carousel-ng/main/.github/assets/carousel-dark.gif">
    <img alt="Three slides in view. The arrow moves the carousel one slide at a time, then it returns to the start." src="https://raw.githubusercontent.com/YldzBerkay/bay-carousel-ng/main/.github/assets/carousel-light.gif" width="800">
  </picture>
</p>

- Slides per view and spacing that change at your breakpoints
- Arrows, dots or a slide counter, with your own icons if you want them
- Touch swipe, and optional mouse drag
- Arrow keys, Home and End, with slide changes announced to screen readers
- Right-to-left layouts
- Autoplay that can pause on hover, and looping
- Two carousels kept in sync, such as a gallery and its thumbnails
- Rendering only the slides near the viewport, for long lists

## Install

```bash
npm install bay-carousel-ng
```

Requires Angular 21.2 or a later 21.x release. Use version 0.1.2 or later: before that, the arrows did not respond to taps on touch screens.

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

## License

MIT
