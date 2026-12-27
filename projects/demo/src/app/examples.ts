/** Heading, explanation and markup for every example on the page, in page order. */
export const EXAMPLES = {
  start: {
    heading: 'Quick start',
    about: 'Put each slide in a template. Swipe on a touch screen, or focus the carousel and use the arrow keys.',
    code: `<app-bay-carousel>
  @for (place of places; track place.name) {
    <ng-template bayCarouselSlide>
      <img [src]="place.image" [alt]="place.name" />
    </ng-template>
  }
</app-bay-carousel>`,
  },
  effects: {
    heading: 'Transitions',
    about: 'Pick one, then drag a slide or use the arrows. People who ask their device for less motion get the plain slide.',
    code: `<app-bay-carousel effect="coverflow" [loop]="true" [simulateTouch]="true">
  ...
</app-bay-carousel>`,
  },
  control: {
    heading: 'Arrows and control from code',
    about: 'The arrows come with mode="navigation". The buttons below call the same component through a template reference.',
    code: `<app-bay-carousel #carousel mode="navigation" [spaceBetween]="16">
  ...
</app-bay-carousel>

<button (click)="carousel.slidePrev()">Back</button>
<button (click)="carousel.slideNext()">Next</button>
<button (click)="carousel.slideTo(2)">Go to third</button>
<p>Slide {{ carousel.currentIndex() + 1 }}</p>`,
  },
  dots: {
    heading: 'Dots',
    about: 'One dot for each position. Click or tap a dot to jump to it.',
    code: `<app-bay-carousel mode="pagination">
  ...
</app-bay-carousel>`,
  },
  counter: {
    heading: 'Counter',
    about: 'Shows the current slide and the total as text.',
    code: `<app-bay-carousel mode="fraction">
  ...
</app-bay-carousel>`,
  },
  breakpoints: {
    heading: 'Breakpoints',
    about: 'One slide on a phone, two from 640 pixels, three from 1024. Resize the window to see it change.',
    code: `// In the component class
readonly config: BayCarouselConfig = {
  slidesPerView: 1,
  spaceBetween: 12,
  breakpoints: {
    640: { slidesPerView: 2, spaceBetween: 16 },
    1024: { slidesPerView: 3, spaceBetween: 20 },
  },
};

<!-- In the template -->
<app-bay-carousel mode="breakpoint" [config]="config">
  ...
</app-bay-carousel>`,
  },
  autoplay: {
    heading: 'Autoplay and loop',
    about: 'Moves on every 2.2 seconds and starts again after the last slide. It waits while the pointer is over it.',
    code: `<app-bay-carousel
  mode="navigation"
  [config]="{ autoplay: true, autoplayDelay: 2200, loop: true }"
  [pauseOnHover]="true"
>
  ...
</app-bay-carousel>`,
  },
  drag: {
    heading: 'Mouse drag',
    about: 'Touch swiping always works. Turn on simulateTouch to let a mouse drag the slides as well.',
    code: `<app-bay-carousel mode="navigation" [simulateTouch]="true">
  ...
</app-bay-carousel>`,
  },
  locked: {
    heading: 'Swiping turned off',
    about: 'With allowTouchMove off, only the arrows and the keyboard move the slides.',
    code: `<app-bay-carousel mode="navigation" [allowTouchMove]="false">
  ...
</app-bay-carousel>`,
  },
  icons: {
    heading: 'Your own arrows',
    about: 'Replace the arrow icons with any template. The buttons keep their labels for screen readers.',
    code: `<app-bay-carousel mode="navigation">
  <ng-template bayCarouselPrevIcon>←</ng-template>
  <ng-template bayCarouselNextIcon>→</ng-template>
  ...
</app-bay-carousel>`,
  },
  rtl: {
    heading: 'Right to left',
    about: 'Slides, arrows, swipes and keys all follow the direction. Without dir, the carousel uses the direction of the page.',
    code: `<app-bay-carousel mode="navigation" dir="rtl">
  ...
</app-bay-carousel>`,
  },
  keyboard: {
    heading: 'Keyboard and screen readers',
    about: 'Focus the carousel, then use Left, Right, Home and End. Each change is announced, for example "Slide 2 of 5".',
    code: `<app-bay-carousel
  mode="pagination"
  ariaLabel="Places to visit"
  [keyboardNavigation]="true"
  [announceSlideChanges]="true"
>
  ...
</app-bay-carousel>`,
  },
  swipe: {
    heading: 'Swipe sensitivity',
    about: 'A swipe counts after 15% of the width, or sooner if it is fast enough. Drag or swipe to read the values.',
    code: `<app-bay-carousel
  [simulateTouch]="true"
  [swipeThreshold]="0.15"
  [swipeVelocityThreshold]="0.35"
  (swipeGesture)="onSwipe($event)"
>
  ...
</app-bay-carousel>`,
  },
  sync: {
    heading: 'Gallery with thumbnails',
    about: 'Two carousels with the same syncGroup move together. Here the thumbnails are also buttons.',
    code: `<app-bay-carousel #gallery mode="navigation" syncGroup="places">
  ...
</app-bay-carousel>

<app-bay-carousel syncGroup="places" syncRole="thumbs" [slidesPerView]="3" [spaceBetween]="8">
  @for (place of places; track place.name) {
    <ng-template bayCarouselSlide>
      <button (click)="gallery.slideTo($index)">{{ place.name }}</button>
    </ng-template>
  }
</app-bay-carousel>`,
  },
  long: {
    heading: 'Long lists',
    about: 'Let the slides at the edges stay half in view, and choose how many are full. With visibleOnly, slides outside the view stay empty until they come close.',
    code: `<app-bay-carousel mode="navigation" [slidesPerView]="4" [spaceBetween]="12" [loop]="true" [visibleOnly]="true">
  ...
</app-bay-carousel>`,
  },
} as const;

export type ExampleId = keyof typeof EXAMPLES;
