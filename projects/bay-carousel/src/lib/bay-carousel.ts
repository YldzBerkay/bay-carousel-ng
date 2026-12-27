import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  Directive,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  QueryList,
  TemplateRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

import { type BayCarouselEffect, EFFECTS, type SlideStyle } from './bay-carousel-effects';
import { type BayCarouselAlign, type RowLayout, positionAfterDrag, rowSlideSize, rowStyle } from './bay-carousel-row';

@Directive({
  selector: '[bayCarouselSlide]',
})
export class BayCarouselSlideDirective {
  constructor(public template: TemplateRef<unknown>) {}
}

@Directive({
  selector: 'ng-template[bayCarouselPrevIcon]',
})
export class BayCarouselPrevIconDirective {
  constructor(public template: TemplateRef<unknown>) {}
}

@Directive({
  selector: 'ng-template[bayCarouselNextIcon]',
})
export class BayCarouselNextIconDirective {
  constructor(public template: TemplateRef<unknown>) {}
}

export type BayCarouselMode = 'navigation' | 'pagination' | 'fraction' | 'breakpoint' | 'default';

export interface BayCarouselConfig {
  slidesPerView?: number;
  spaceBetween?: number;
  simulateTouch?: boolean;
  autoplay?: boolean;
  autoplayDelay?: number;
  loop?: boolean;
  breakpoints?: {
    [width: number]: {
      slidesPerView?: number;
      spaceBetween?: number;
    };
  };
}

export interface BayCarouselSwiperRef {
  slideNext: (speed?: number) => void;
  slidePrev: (speed?: number) => void;
  slideTo: (index: number, speed?: number) => void;
  update: () => void;
  activeIndex: number;
}

/**
 * How a slide gets to its new place. With loop, a slide that goes around to the other end must not
 * cross the carousel: it `appears` there, or `jumps` while hidden. The others move, leave or return.
 */
type SlideMotion = 'moves' | 'appears' | 'jumps' | 'leaves' | 'returns';

export interface BayCarouselSwipeEvent {
  distance: number;
  velocity: number;
  direction: 'next' | 'prev';
}

@Component({
  selector: 'app-bay-carousel',
  imports: [CommonModule],
  templateUrl: './bay-carousel.component.html',
  styleUrl: './bay-carousel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BayCarouselComponent implements AfterContentInit, OnDestroy {
  private static syncGroups = new Map<string, Set<BayCarouselComponent>>();

  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  @ContentChildren(BayCarouselSlideDirective) slides!: QueryList<BayCarouselSlideDirective>;
  @ContentChildren(BayCarouselPrevIconDirective) prevIcons!: QueryList<BayCarouselPrevIconDirective>;
  @ContentChildren(BayCarouselNextIconDirective) nextIcons!: QueryList<BayCarouselNextIconDirective>;

  readonly track = viewChild.required<ElementRef<HTMLDivElement>>('track');
  readonly container = viewChild.required<ElementRef<HTMLDivElement>>('container');

  /** Slides per view, spacing, breakpoints, autoplay and loop in one object. */
  readonly config = input<BayCarouselConfig>({});
  /** Which controls to show: arrows, dots, a counter, or none. */
  readonly mode = input<BayCarouselMode>('default');
  /** Transition between slides. Effects show one slide at a time. */
  readonly effect = input<BayCarouselEffect>('slide');
  /** Part of a slide that stays in view at the edge, from 0 to 0.9. */
  readonly peek = input<number>(0);
  /** Where the full slides sit when `peek` is set. */
  readonly align = input<BayCarouselAlign>('start');

  /** Number of full slides in view. Overrides `config`. */
  readonly slidesPerView = input<number>();
  /** Space between slides in pixels. Overrides `config`. */
  readonly spaceBetween = input<number>();
  /** Largest height of the carousel, in pixels or as a CSS length. */
  readonly maxHeight = input<number | string>();
  /** Height of the slides, in pixels or as a CSS length. */
  readonly contentHeight = input<number | string>();
  /** Pauses autoplay while the pointer is over the carousel. */
  readonly pauseOnHover = input<boolean>(false);
  /** Pauses autoplay while a slide is dragged. */
  readonly pauseOnInteraction = input<boolean>(true);
  /** Resumes autoplay when the pointer leaves, after `pauseOnHover` paused it. */
  readonly resumeAutoplayOnLeave = input<boolean>(true);
  /** Moves the slides with the arrow keys, Home and End. */
  readonly keyboardNavigation = input<boolean>(true);
  /** Name of the carousel for screen readers. */
  readonly ariaLabel = input<string>('Carousel');
  /** Announces each slide change to screen readers. */
  readonly announceSlideChanges = input<boolean>(true);
  /** Distance that counts as a swipe: a share of the width up to 1, pixels above it. */
  readonly swipeThreshold = input<number>(0.15);
  /** Speed in pixels per millisecond that counts as a swipe at any distance. 0 turns it off. */
  readonly swipeVelocityThreshold = input<number>(0);
  /** Carousels with the same group name move together. */
  readonly syncGroup = input<string>();
  /** Describes the part of this carousel in its group. Both roles behave the same. */
  readonly syncRole = input<'main' | 'thumbs'>('main');
  /** Renders only the slides in view and the ones close to them, for long lists. */
  readonly visibleOnly = input<boolean>(false);
  /** Number of extra slides to render on each side with `visibleOnly`. */
  readonly renderBuffer = input<number>(1);
  /** Lets a mouse drag the slides. Overrides `config`. */
  readonly simulateTouch = input<boolean>();
  /** Continues with the first slide after the last one, and the other way around. Overrides `config`. */
  readonly loop = input<boolean>();
  /** Not used. Kept for compatibility. */
  readonly pagination = input<unknown>();
  /** Set to false to turn off swiping. */
  readonly allowTouchMove = input<boolean>();
  /** Cancels touch events on the carousel. Taps and page scrolling stop working on it. */
  readonly touchStartPreventDefault = input<boolean>();
  /** Text direction, `ltr` or `rtl`. Follows the page when it is not set. */
  readonly dir = input<string>();

  /** Index of the current slide, whenever it changes. */
  readonly slideChange = output<number>();
  /** Object to control the carousel from code, once it is ready. */
  readonly swiper = output<BayCarouselSwiperRef>();
  /** Index of the current slide, for use with `syncGroup`. */
  readonly syncSlideChange = output<number>();
  /** Distance, speed and direction of each swipe that changed the slide. */
  readonly swipeGesture = output<BayCarouselSwipeEvent>();

  readonly currentIndex = signal(0);
  readonly isDragging = signal(false);
  readonly startX = signal(0);
  readonly currentTranslate = signal(0);
  readonly previousTranslate = signal(0);
  readonly slidesArray = signal<TemplateRef<unknown>[]>([]);
  readonly screenWidth = signal(this.isBrowser ? window.innerWidth : 1024);
  readonly liveAnnouncement = signal('');
  private readonly pageDirection = signal('ltr');
  private readonly prefersLessMotion = signal(false);
  /** How far the current slide is dragged with an effect, in slides. Positive is towards the next one. */
  private readonly dragOffset = signal(0);

  /** The effect in use, or null for the plain slide. */
  readonly activeEffect = computed(() => {
    const effect = this.effect();
    return effect === 'slide' || this.prefersLessMotion() ? null : effect;
  });

  /** The row in which slides peek in from the edges, or null when it is not used. */
  readonly rowLayout = computed<RowLayout | null>(() => {
    const peek = Math.max(0, Math.min(0.9, this.peek()));
    if (this.activeEffect() || peek === 0) return null;
    return { align: this.align(), peek, perView: this.currentSlidesPerView(), gap: this.currentSpaceBetween() };
  });

  /** Effects and peeking rows place each slide on its own. The ordinary row moves the whole track. */
  readonly isStacked = computed(() => !!this.activeEffect() || !!this.rowLayout());

  /** Whether loop can go around without an empty spot. A row needs a few slides outside the view for that. */
  readonly goesAround = computed(() => {
    const row = this.rowLayout();
    return this.isLoopEnabled() && this.isStacked() && (!row || this.totalSlides() >= Math.ceil(row.perView) + 3);
  });

  readonly currentSlidesPerView = computed(() => {
    if (this.activeEffect()) return 1;

    const directSlidesPerView = this.slidesPerView();
    if (directSlidesPerView !== undefined) return directSlidesPerView;

    const cfg = this.config();
    const activeScreenWidth = this.screenWidth();
    let calculatedSlidesPerView = cfg.slidesPerView || 1;

    if (cfg.breakpoints) {
      const sortedBreakpoints = Object.entries(cfg.breakpoints)
        .map(([width, breakpointConfig]) => ({ width: parseInt(width, 10), breakpointConfig }))
        .sort((a, b) => a.width - b.width);

      for (const breakpoint of sortedBreakpoints) {
        if (activeScreenWidth >= breakpoint.width && breakpoint.breakpointConfig.slidesPerView) {
          calculatedSlidesPerView = breakpoint.breakpointConfig.slidesPerView;
        }
      }
    }

    return calculatedSlidesPerView;
  });

  readonly currentSpaceBetween = computed(() => {
    if (this.activeEffect()) return 0;

    const directSpaceBetween = this.spaceBetween();
    if (directSpaceBetween !== undefined) return directSpaceBetween;

    const cfg = this.config();
    const activeScreenWidth = this.screenWidth();
    let calculatedSpaceBetween = cfg.spaceBetween || 0;

    if (cfg.breakpoints) {
      const sortedBreakpoints = Object.entries(cfg.breakpoints)
        .map(([width, breakpointConfig]) => ({ width: parseInt(width, 10), breakpointConfig }))
        .sort((a, b) => a.width - b.width);

      for (const breakpoint of sortedBreakpoints) {
        if (activeScreenWidth >= breakpoint.width && breakpoint.breakpointConfig.spaceBetween !== undefined) {
          calculatedSpaceBetween = breakpoint.breakpointConfig.spaceBetween;
        }
      }
    }

    return calculatedSpaceBetween;
  });

  readonly maxIndex = computed(() => {
    const totalSlides = this.slidesArray().length;
    const slidesPerViewCount = this.goesAround() ? 1 : this.currentSlidesPerView();
    return Math.max(0, totalSlides - slidesPerViewCount);
  });

  readonly canGoNext = computed(() => this.currentIndex() < this.maxIndex());
  readonly canGoPrev = computed(() => this.currentIndex() > 0);
  readonly isLoopEnabled = computed(() => this.loop() ?? this.config().loop ?? false);
  readonly isNextDisabled = computed(() => !this.canGoNext() && !(this.isLoopEnabled() && this.maxIndex() > 0));
  readonly isPrevDisabled = computed(() => !this.canGoPrev() && !(this.isLoopEnabled() && this.maxIndex() > 0));
  readonly totalSlides = computed(() => this.slidesArray().length);
  readonly totalPages = computed(() => this.maxIndex() + 1);
  readonly paginationDots = computed(() => Array(this.totalPages()).fill(0));
  readonly maxHeightValue = computed(() => {
    const maxH = this.maxHeight();
    if (!maxH) return null;
    return typeof maxH === 'number' ? `${maxH}px` : maxH;
  });
  readonly contentHeightValue = computed(() => {
    const contentH = this.contentHeight();
    if (!contentH) return null;
    return typeof contentH === 'number' ? `${contentH}px` : contentH;
  });
  readonly isRtl = computed(() => (this.dir() || this.pageDirection()).toLowerCase() === 'rtl');
  readonly prevIconTemplate = computed(() => this.prevIcons?.first?.template ?? null);
  readonly nextIconTemplate = computed(() => this.nextIcons?.first?.template ?? null);
  readonly isMouseDragEnabled = computed(() => this.resolvedSimulateTouch());
  readonly slideSize = computed(() => {
    const row = this.rowLayout();
    if (row) return rowSlideSize(row);
    return this.activeEffect()
      ? null
      : `calc((100% - ${this.currentSpaceBetween() * (this.currentSlidesPerView() - 1)}px) / ${this.currentSlidesPerView()})`;
  });

  /** The position on screen and the one before it, to notice slides that wrap around. */
  private readonly positions = linkedSignal<number, { from: number; to: number }>({
    source: () => this.currentIndex() + this.dragOffset(),
    computation: (to, previous) => ({ from: previous?.value.to ?? to, to }),
  });

  readonly slideStyles = computed<(SlideStyle & { motion: SlideMotion })[] | null>(() => {
    const effect = this.activeEffect();
    const row = this.rowLayout();
    if (!effect && !row) return null;

    const { from, to } = this.positions();
    const direction = this.isRtl() ? -1 : 1;
    return this.slidesArray().map((_, index) => {
      const offset = this.offsetFrom(to, index);
      const previousOffset = this.offsetFrom(from, index);
      const style = effect ? EFFECTS[effect].style(offset, direction) : rowStyle(offset, to, row!, direction);
      return { ...style, motion: this.motionOf(offset, previousOffset, style.visible) };
    });
  });

  private autoplayInterval?: ReturnType<typeof setInterval>;
  private resizeObserver?: ResizeObserver;
  private windowResizeListener?: () => void;
  private stopWatchingMotion?: () => void;
  private dragStartTime = 0;
  private unsharedIndex?: number;
  private registeredSyncGroup?: string;

  constructor() {
    effect(() => {
      const index = this.currentIndex();
      this.updatePosition();
      this.slideChange.emit(index);
      this.syncSlideChange.emit(index);
      if (this.announceSlideChanges()) {
        this.liveAnnouncement.set(`Slide ${index + 1} of ${this.totalSlides()}`);
      }
    });

    // Broadcast only when the index changes, not when a peer or the layout does.
    effect(() => {
      const index = this.currentIndex();
      untracked(() => this.broadcastSync(index));
    });

    // When more slides fit or some are removed, the last positions disappear.
    effect(() => {
      const maxIndex = this.maxIndex();
      untracked(() => {
        if (this.currentIndex() > maxIndex) this.setIndexWithoutSharing(maxIndex);
      });
    });

    effect(() => {
      this.currentSlidesPerView();
      this.currentSpaceBetween();
      this.updatePosition();
    });

    effect(() => {
      const cfg = this.config();
      if (cfg.autoplay) {
        this.startAutoplay();
      } else {
        this.stopAutoplay();
      }
    });

    effect(() => {
      if (this.track()) {
        this.swiper.emit(this.swiperRef);
      }
    });
  }

  ngAfterContentInit(): void {
    this.updateSlidesArray();
    this.slides.changes.subscribe(() => this.updateSlidesArray());
    this.registerToSyncGroup();

    if (this.isBrowser) {
      this.updateScreenWidth();
      this.resizeObserver = new ResizeObserver(() => {
        this.updateScreenWidth();
        this.updatePosition();
      });

      const containerEl = this.container().nativeElement;
      if (containerEl) {
        this.resizeObserver.observe(containerEl);
        this.pageDirection.set(getComputedStyle(containerEl).direction || 'ltr');
      }

      this.watchMotionPreference();
      this.windowResizeListener = () => this.updateScreenWidth();
      window.addEventListener('resize', this.windowResizeListener);
    }
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
    this.unregisterFromSyncGroup();
    this.resizeObserver?.disconnect();
    this.stopWatchingMotion?.();
    if (this.isBrowser && this.windowResizeListener) {
      window.removeEventListener('resize', this.windowResizeListener);
    }
  }

  private watchMotionPreference(): void {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    const update = () => this.prefersLessMotion.set(query.matches);
    update();
    query.addEventListener('change', update);
    this.stopWatchingMotion = () => query.removeEventListener('change', update);
  }

  /** Distance of a slide from a position. When going around, the side closest to the middle of the view counts. */
  private offsetFrom(position: number, index: number): number {
    const offset = index - position;
    if (!this.goesAround()) return offset;
    const total = this.totalSlides();
    const middle = (this.currentSlidesPerView() - 1) / 2;
    return offset - total * Math.round((offset - middle) / total);
  }

  private motionOf(offset: number, previousOffset: number, visible: boolean): SlideMotion {
    if (this.goesAround() && Math.abs(offset - previousOffset) > this.totalSlides() / 2) return visible ? 'appears' : 'jumps';
    if (offset <= -1) return 'leaves';
    return previousOffset <= -1 ? 'returns' : 'moves';
  }

  private updateSlidesArray(): void {
    this.slidesArray.set(this.slides.map((slide) => slide.template));
  }

  private registerToSyncGroup(): void {
    const group = this.syncGroup();
    if (!group) return;
    if (!BayCarouselComponent.syncGroups.has(group)) {
      BayCarouselComponent.syncGroups.set(group, new Set());
    }
    BayCarouselComponent.syncGroups.get(group)?.add(this);
    this.registeredSyncGroup = group;
  }

  private unregisterFromSyncGroup(): void {
    if (!this.registeredSyncGroup) return;
    const set = BayCarouselComponent.syncGroups.get(this.registeredSyncGroup);
    set?.delete(this);
    if (set && set.size === 0) {
      BayCarouselComponent.syncGroups.delete(this.registeredSyncGroup);
    }
    this.registeredSyncGroup = undefined;
  }

  private broadcastSync(index: number): void {
    const isUnshared = index === this.unsharedIndex;
    this.unsharedIndex = undefined;
    if (isUnshared) return;
    const group = this.syncGroup();
    if (!group) return;
    const peers = BayCarouselComponent.syncGroups.get(group);
    if (!peers) return;
    for (const peer of peers) {
      if (peer === this) continue;
      peer.receiveSync(index);
    }
  }

  private receiveSync(index: number): void {
    this.setIndexWithoutSharing(index);
  }

  /** Moves this carousel only. Sharing a clamped index would pull its peers back. */
  private setIndexWithoutSharing(index: number): void {
    const previousIndex = this.currentIndex();
    this.slideTo(index);
    if (this.currentIndex() !== previousIndex) this.unsharedIndex = this.currentIndex();
  }

  private updatePosition(): void {
    const trackEl = this.track()?.nativeElement;
    if (!trackEl) return;

    const containerEl = this.container()?.nativeElement;
    if (!containerEl) return;

    if (this.isStacked()) {
      trackEl.style.transform = '';
      this.dragOffset.set(0);
      this.previousTranslate.set(0);
      this.currentTranslate.set(0);
      return;
    }

    const containerWidth = containerEl.offsetWidth || 0;
    if (containerWidth === 0) return;

    const slidesPerViewCount = this.currentSlidesPerView();
    const gap = this.currentSpaceBetween();

    // Calculated, not measured: the slides still have their old width when the number per view just changed.
    const slideWidth = (containerWidth - gap * (slidesPerViewCount - 1)) / slidesPerViewCount;
    const distance = this.currentIndex() * (slideWidth + gap);
    const offset = this.isRtl() ? distance : -distance;
    trackEl.style.transform = `translateX(${offset}px)`;
    this.previousTranslate.set(offset);
    this.currentTranslate.set(offset);
  }

  slideNext(speed?: number): void {
    void speed;
    if (this.canGoNext()) {
      this.currentIndex.update((value) => value + 1);
    } else if (this.isLoopEnabled()) {
      this.currentIndex.set(0);
    }
  }

  slidePrev(speed?: number): void {
    void speed;
    if (this.canGoPrev()) {
      this.currentIndex.update((value) => value - 1);
    } else if (this.isLoopEnabled()) {
      this.currentIndex.set(this.maxIndex());
    }
  }

  slideTo(index: number, speed?: number): void {
    void speed;
    const maxIdx = this.maxIndex();
    this.currentIndex.set(Math.max(0, Math.min(index, maxIdx)));
  }

  goToSlide(index: number): void {
    this.slideTo(index);
  }

  update(): void {
    this.updatePosition();
  }

  onDragStart(event: MouseEvent | TouchEvent): void {
    if (!this.isBrowser) return;

    const isTouch = this.isTouchEvent(event);

    if (isTouch && this.allowTouchMove() === false) return;
    if (!isTouch && !this.resolvedSimulateTouch()) return;

    this.isDragging.set(true);
    this.startX.set(this.getPositionX(event));
    this.dragStartTime = Date.now();
    if (this.pauseOnInteraction()) {
      this.stopAutoplay();
    }

    const trackEl = this.track()?.nativeElement;
    if (trackEl) trackEl.style.transition = 'none';

    if (isTouch && this.touchStartPreventDefault()) event.preventDefault();
  }

  onDragMove(event: MouseEvent | TouchEvent): void {
    if (!this.isBrowser || !this.isDragging()) return;
    const isTouch = this.isTouchEvent(event);
    if (isTouch && this.allowTouchMove() === false) return;
    if (isTouch && this.touchStartPreventDefault()) event.preventDefault();

    const currentX = this.getPositionX(event);
    const diff = currentX - this.startX();
    this.currentTranslate.set(this.previousTranslate() + diff);

    const trackEl = this.track()?.nativeElement;
    if (this.isStacked()) {
      this.dragOffset.set(this.dragOffsetFor(this.isRtl() ? diff : -diff, trackEl));
    } else if (trackEl) {
      trackEl.style.transform = `translateX(${this.currentTranslate()}px)`;
    }
  }

  private dragOffsetFor(distance: number, trackEl?: HTMLElement): number {
    const slideWidth = trackEl?.querySelector<HTMLElement>('.bay-carousel-slide')?.offsetWidth || 1;
    const effect = this.activeEffect();
    if (effect) return distance / (slideWidth * EFFECTS[effect].dragDistance);
    const index = this.currentIndex();
    return positionAfterDrag(index, distance, slideWidth, this.rowLayout()!) - index;
  }

  onDragEnd(): void {
    if (!this.isBrowser || !this.isDragging()) return;

    this.isDragging.set(false);

    const trackEl = this.track()?.nativeElement;
    if (trackEl) trackEl.style.transition = 'transform 0.3s ease-out';

    const movedBy = this.currentTranslate() - this.previousTranslate();
    const containerWidth = this.container()?.nativeElement.offsetWidth || 0;
    const threshold = this.resolveSwipeThreshold(containerWidth);
    const elapsedMs = Math.max(1, Date.now() - this.dragStartTime);
    const velocity = Math.abs(movedBy) / elapsedMs;
    const loopEnabled = this.isLoopEnabled();
    const velocityPassed = this.swipeVelocityThreshold() > 0 && velocity >= this.swipeVelocityThreshold();
    const distancePassed = Math.abs(movedBy) >= threshold;
    const shouldSwipe = distancePassed || velocityPassed;
    const swipeNextTriggered = shouldSwipe && (this.isRtl() ? movedBy > 0 : movedBy < 0);
    const swipePrevTriggered = shouldSwipe && (this.isRtl() ? movedBy < 0 : movedBy > 0);

    if (swipeNextTriggered && (this.canGoNext() || loopEnabled)) {
      this.swipeGesture.emit({ distance: movedBy, velocity, direction: 'next' });
      this.slideNext();
    } else if (swipePrevTriggered && (this.canGoPrev() || loopEnabled)) {
      this.swipeGesture.emit({ distance: movedBy, velocity, direction: 'prev' });
      this.slidePrev();
    } else {
      this.updatePosition();
    }

    this.dragOffset.set(0);
    if (this.config().autoplay) this.startAutoplay();
  }

  /** The browser took the touch over, usually to scroll the page: go back to the current slide. */
  onDragCancel(): void {
    if (!this.isDragging()) return;
    this.currentTranslate.set(this.previousTranslate());
    this.onDragEnd();
  }

  onContainerMouseEnter(): void {
    if (this.pauseOnHover() && this.config().autoplay) {
      this.stopAutoplay();
    }
  }

  /** Images and links have their own drag, which would interrupt the swipe. */
  onNativeDragStart(event: DragEvent): void {
    if (this.resolvedSimulateTouch()) event.preventDefault();
  }

  onContainerMouseLeave(): void {
    this.onDragEnd();
    if (this.pauseOnHover() && this.resumeAutoplayOnLeave() && this.config().autoplay) {
      this.startAutoplay();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (!this.keyboardNavigation()) return;
    if (event.key === 'ArrowRight') {
      this.isRtl() ? this.slidePrev() : this.slideNext();
      event.preventDefault();
    } else if (event.key === 'ArrowLeft') {
      this.isRtl() ? this.slideNext() : this.slidePrev();
      event.preventDefault();
    } else if (event.key === 'Home') {
      this.slideTo(0);
      event.preventDefault();
    } else if (event.key === 'End') {
      this.slideTo(this.maxIndex());
      event.preventDefault();
    }
  }

  shouldRenderSlide(index: number): boolean {
    if (!this.visibleOnly()) return true;
    if (this.isStacked()) {
      const offset = this.offsetFrom(this.currentIndex(), index);
      return offset >= -1 - this.renderBuffer() && offset <= this.currentSlidesPerView() + this.renderBuffer();
    }
    const start = Math.max(0, this.currentIndex() - this.renderBuffer());
    const end = Math.min(this.totalSlides() - 1, this.currentIndex() + this.currentSlidesPerView() + this.renderBuffer() - 1);
    return index >= start && index <= end;
  }

  get swiperRef(): BayCarouselSwiperRef {
    return {
      slideNext: (speed?: number) => this.slideNext(speed),
      slidePrev: (speed?: number) => this.slidePrev(speed),
      slideTo: (index: number, speed?: number) => this.slideTo(index, speed),
      update: () => this.update(),
      activeIndex: this.currentIndex(),
    };
  }

  get activeIndex(): number {
    return this.currentIndex();
  }

  private resolvedSimulateTouch(): boolean {
    const direct = this.simulateTouch();
    if (direct !== undefined) return direct;
    return this.config().simulateTouch ?? false;
  }

  private updateScreenWidth(): void {
    if (this.isBrowser) this.screenWidth.set(window.innerWidth);
  }

  private getPositionX(event: MouseEvent | TouchEvent): number {
    return this.isTouchEvent(event) ? event.touches[0].clientX : event.clientX;
  }

  // Desktop Safari and Firefox have no TouchEvent global, so `instanceof TouchEvent` throws there.
  private isTouchEvent(event: MouseEvent | TouchEvent): event is TouchEvent {
    return 'touches' in event;
  }

  private resolveSwipeThreshold(containerWidth: number): number {
    const thresholdInput = this.swipeThreshold();
    if (thresholdInput <= 1) {
      return containerWidth * Math.max(0, thresholdInput);
    }
    return thresholdInput;
  }

  private startAutoplay(): void {
    this.stopAutoplay();
    if (!this.isBrowser) return;
    const delay = this.config().autoplayDelay || 3000;
    this.autoplayInterval = setInterval(() => this.slideNext(), delay);
  }

  private stopAutoplay(): void {
    if (this.autoplayInterval) {
      clearInterval(this.autoplayInterval);
      this.autoplayInterval = undefined;
    }
  }
}
