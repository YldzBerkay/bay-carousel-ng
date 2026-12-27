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
  type BayCarouselConfig,
  type BayCarouselSwipeEvent,
} from 'bay-carousel-ng';

import { CopyButton } from './copy-button';
import { Example } from './example';
import { EXAMPLES, type ExampleId } from './examples';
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
  protected readonly links = (Object.keys(EXAMPLES) as ExampleId[]).map((id) => ({ id, heading: EXAMPLES[id].heading }));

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

  protected readonly longList: BayCarouselConfig = {
    slidesPerView: 2,
    spaceBetween: 12,
    breakpoints: { 640: { slidesPerView: 4 } },
  };

  protected readonly playing = signal(!matchMedia('(prefers-reduced-motion: reduce)').matches);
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
