import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  BayCarouselComponent,
  BayCarouselNextIconDirective,
  BayCarouselPrevIconDirective,
  BayCarouselSlideDirective,
  type BayCarouselAlign,
  type BayCarouselConfig,
  type BayCarouselEffect,
  type BayCarouselSwipeEvent,
} from 'bay-carousel-ng';

import library from '../../../bay-carousel/package.json';
import { CopyButton } from './copy-button';
import { Example } from './example';
import { EXAMPLES, type ExampleId } from './examples';
import { QUESTIONS } from './questions';
import { Scene, type SceneName } from './scene';

interface Place {
  scene: SceneName;
  name: string;
  arabic: string;
}

const PLACES: readonly Place[] = [
  { scene: 'forest', name: 'Forest', arabic: 'غابة' },
  { scene: 'ocean', name: 'Ocean', arabic: 'محيط' },
  { scene: 'sunset', name: 'Sunset', arabic: 'غروب' },
  { scene: 'mountain', name: 'Mountain', arabic: 'جبل' },
  { scene: 'city', name: 'City', arabic: 'مدينة' },
];

/** False while the page is rendered at build time. */
const matchesMedia = (query: string): boolean => typeof matchMedia === 'function' && matchMedia(query).matches;

/** Every example shows the same places, each starting from a different one. */
const placesFrom = (index: number): readonly Place[] => {
  const start = index % PLACES.length;
  return [...PLACES.slice(start), ...PLACES.slice(0, start)];
};

@Component({
  selector: 'demo-root',
  imports: [
    BayCarouselComponent,
    BayCarouselNextIconDirective,
    BayCarouselPrevIconDirective,
    BayCarouselSlideDirective,
    CopyButton,
    Example,
    Scene,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly install = 'npm install bay-carousel-ng';
  protected readonly examples = EXAMPLES;
  protected readonly questions = QUESTIONS;
  protected readonly version = library.version;
  protected readonly links = [
    ...(Object.keys(EXAMPLES) as ExampleId[]).map((id) => ({ id, heading: EXAMPLES[id].heading })),
    { id: 'questions', heading: 'Questions' },
  ];

  protected readonly places = Object.fromEntries(
    Object.keys(EXAMPLES).map((id, index) => [id, placesFrom(index)]),
  ) as Record<ExampleId, readonly Place[]>;
  protected readonly numbers = Array.from({ length: 80 }, (_, index) => index + 1);

  protected readonly responsive: BayCarouselConfig = {
    slidesPerView: 1,
    spaceBetween: 12,
    breakpoints: {
      640: { slidesPerView: 2, spaceBetween: 16 },
      1024: { slidesPerView: 3, spaceBetween: 20 },
    },
  };

  protected readonly effects: readonly { value: BayCarouselEffect; name: string }[] = [
    { value: 'coverflow', name: 'Coverflow' },
    { value: 'cards', name: 'Cards' },
    { value: 'parallax', name: 'Parallax' },
    { value: 'depth', name: 'Depth' },
  ];
  protected readonly effect = signal<BayCarouselEffect>('coverflow');
  protected readonly effectCode = computed(() => EXAMPLES.effects.code.replace('coverflow', this.effect()));

  protected readonly edges: readonly { name: string; peek: number; align: BayCarouselAlign }[] = [
    { name: 'Half on both sides', peek: 0.5, align: 'center' },
    { name: 'Half after the last', peek: 0.5, align: 'start' },
    { name: 'Full slides', peek: 0, align: 'start' },
  ];
  protected readonly edge = signal(this.edges[0]);
  protected readonly perView = signal(matchesMedia('(max-width: 39.99rem)') ? 3 : 4);
  protected readonly longCode = computed(() => {
    const { peek, align } = this.edge();
    const edge = peek ? ` [peek]="${peek}" align="${align}"` : '';
    return EXAMPLES.long.code.replace('[slidesPerView]="4"', `[slidesPerView]="${this.perView()}"${edge}`);
  });

  protected readonly playing = signal(!matchesMedia('(prefers-reduced-motion: reduce)'));
  protected readonly autoplay = computed<BayCarouselConfig>(() => ({
    autoplay: this.playing(),
    autoplayDelay: 2200,
    loop: true,
    spaceBetween: 16,
  }));

  protected readonly swipe = signal<BayCarouselSwipeEvent | undefined>(undefined);
  protected readonly renderedNumbers = signal(0);
  protected readonly current = signal<string>('start');

  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) if (entry.isIntersecting) this.current.set(entry.target.id);
        },
        { rootMargin: '-20% 0px -75% 0px' },
      );
      this.host.querySelectorAll('section[id]').forEach((section) => observer.observe(section));
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected countRenderedNumbers(): void {
    afterNextRender(() => this.renderedNumbers.set(this.host.querySelectorAll('.number').length), { injector: this.injector });
  }
}
