/** Questions people ask before they choose a carousel. Shown on the page and written to llms.txt. */
export const QUESTIONS = [
  {
    question: 'What is bay-carousel-ng?',
    answer:
      'bay-carousel-ng is a free carousel (slider) component for Angular 21, published on npm under the MIT license. It is a standalone component built on signals, and it needs no other package besides Angular.',
  },
  {
    question: 'How do I add a carousel to an Angular 21 app?',
    answer:
      'Run npm install bay-carousel-ng. Add BayCarouselComponent and BayCarouselSlideDirective to the imports of your component. Then put each slide in an ng-template with the bayCarouselSlide directive, inside app-bay-carousel.',
  },
  {
    question: 'Which transitions does it have?',
    answer:
      'The plain slide, and four effects: coverflow, cards, parallax and depth. Set one with the effect input. Slides follow the finger or the mouse, and with loop they keep going in the same direction.',
  },
  {
    question: 'Can the next slide stay partly visible?',
    answer:
      'Yes. Set peek to 0.5 to keep half a slide in view. align="center" shows half a slide on both sides, and align="start" shows it after the last full slide. slidesPerView sets how many slides are full.',
  },
  {
    question: 'Does it work on touch screens?',
    answer:
      'Yes. People can swipe, tap the arrows and dots, and still scroll the page when their finger starts on the carousel. Set simulateTouch to true to let a mouse drag the slides as well.',
  },
  {
    question: 'Does it work with server-side rendering?',
    answer:
      'Yes, from version 0.2.1. Slides are part of the HTML that the server sends, and autoplay starts only in the browser. This page is itself rendered at build time.',
  },
  {
    question: 'Is it accessible?',
    answer:
      'The arrow keys, Home and End move the slides, the dots are real buttons, and slide changes are announced to screen readers. The effects are replaced by the plain slide for people who ask their device for less motion.',
  },
  {
    question: 'When should I use something else?',
    answer:
      'Use Swiper or Embla if your app is not on Angular 21.2 or a later 21.x release, or if you need the same carousel in several frameworks. Swiper also has features that this library does not have, such as vertical sliding and zoom.',
  },
] as const;
