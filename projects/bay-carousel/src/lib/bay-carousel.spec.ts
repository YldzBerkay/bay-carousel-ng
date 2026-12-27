import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, TemplateRef, signal, viewChild } from '@angular/core';
import { vi } from 'vitest';

import { BayCarouselComponent, BayCarouselSlideDirective, type BayCarouselMode } from './bay-carousel';

describe('BayCarouselComponent', () => {
  let component: BayCarouselComponent;
  let fixture: ComponentFixture<BayCarouselComponent>;

  const createMockSlides = (count: number): TemplateRef<unknown>[] =>
    Array.from({ length: count }, () => ({}) as TemplateRef<unknown>);

  const setContainerWidth = (targetFixture: ComponentFixture<BayCarouselComponent>, width: number): void => {
    const containerEl = targetFixture.nativeElement.querySelector('.bay-carousel-container') as HTMLElement;
    Object.defineProperty(containerEl, 'offsetWidth', {
      configurable: true,
      value: width,
    });
  };

  beforeEach(() => {
    if (!(globalThis as { ResizeObserver?: unknown }).ResizeObserver) {
      (globalThis as { ResizeObserver?: unknown }).ResizeObserver = class {
        observe(): void {}
        disconnect(): void {}
      };
    }
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BayCarouselComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BayCarouselComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps mouse drag disabled by default', () => {
    fixture.detectChanges();
    const container: HTMLElement = fixture.nativeElement.querySelector('.bay-carousel-container');

    component.onDragStart(new MouseEvent('mousedown', { clientX: 100 }));

    expect(component.isDragging()).toBe(false);
    expect(component.isMouseDragEnabled()).toBe(false);
    expect(container.classList.contains('bay-carousel-container--mouse-drag-enabled')).toBe(false);
  });

  it('enables mouse drag when simulateTouch is true', () => {
    fixture.componentRef.setInput('simulateTouch', true);
    fixture.detectChanges();
    const container: HTMLElement = fixture.nativeElement.querySelector('.bay-carousel-container');

    component.onDragStart(new MouseEvent('mousedown', { clientX: 120 }));

    expect(component.isMouseDragEnabled()).toBe(true);
    expect(component.isDragging()).toBe(true);
    expect(container.classList.contains('bay-carousel-container--mouse-drag-enabled')).toBe(true);
  });

  it('respects loop boundaries when loop is disabled', () => {
    fixture.detectChanges();
    component.slidesArray.set(createMockSlides(3));
    component.slideTo(2);

    component.slideNext();
    expect(component.currentIndex()).toBe(2);

    component.slideTo(0);
    component.slidePrev();
    expect(component.currentIndex()).toBe(0);
  });

  it('wraps around edges when loop is enabled', () => {
    fixture.componentRef.setInput('loop', true);
    fixture.detectChanges();
    component.slidesArray.set(createMockSlides(3));
    component.slideTo(2);

    component.slideNext();
    expect(component.currentIndex()).toBe(0);

    component.slidePrev();
    expect(component.currentIndex()).toBe(2);
  });

  it('resolves breakpoints for slidesPerView and spaceBetween', () => {
    fixture.componentRef.setInput('config', {
      slidesPerView: 1,
      spaceBetween: 8,
      breakpoints: {
        600: { slidesPerView: 2, spaceBetween: 12 },
        900: { slidesPerView: 3, spaceBetween: 24 },
      },
    });
    fixture.detectChanges();

    component.screenWidth.set(750);
    expect(component.currentSlidesPerView()).toBe(2);
    expect(component.currentSpaceBetween()).toBe(12);

    component.screenWidth.set(950);
    expect(component.currentSlidesPerView()).toBe(3);
    expect(component.currentSpaceBetween()).toBe(24);
  });

  it('syncs slide index between components in same syncGroup', () => {
    const fixtureA = TestBed.createComponent(BayCarouselComponent);
    const fixtureB = TestBed.createComponent(BayCarouselComponent);
    const componentA = fixtureA.componentInstance;
    const componentB = fixtureB.componentInstance;

    fixtureA.componentRef.setInput('syncGroup', 'gallery-sync');
    fixtureB.componentRef.setInput('syncGroup', 'gallery-sync');
    componentA.slidesArray.set(createMockSlides(3));
    componentB.slidesArray.set(createMockSlides(3));
    componentA.slideTo(0);
    componentB.slideTo(0);

    (componentA as unknown as { registerToSyncGroup: () => void }).registerToSyncGroup();
    (componentB as unknown as { registerToSyncGroup: () => void }).registerToSyncGroup();

    (componentA as unknown as { broadcastSync: (index: number) => void }).broadcastSync(1);

    expect(componentB.currentIndex()).toBe(1);

    fixtureA.destroy();
    fixtureB.destroy();
  });

  it('applies swipe threshold ratio and pixel modes correctly', () => {
    fixture.componentRef.setInput('simulateTouch', true);
    fixture.detectChanges();
    component.slidesArray.set(createMockSlides(3));
    setContainerWidth(fixture, 200);

    fixture.componentRef.setInput('swipeThreshold', 0.5);
    component.onDragStart(new MouseEvent('mousedown', { clientX: 200 }));
    component.onDragMove(new MouseEvent('mousemove', { clientX: 120 }));
    component.onDragEnd();
    expect(component.currentIndex()).toBe(0);

    component.onDragStart(new MouseEvent('mousedown', { clientX: 200 }));
    component.onDragMove(new MouseEvent('mousemove', { clientX: 80 }));
    component.onDragEnd();
    expect(component.currentIndex()).toBe(1);

    component.slideTo(0);
    fixture.componentRef.setInput('swipeThreshold', 80);
    component.onDragStart(new MouseEvent('mousedown', { clientX: 200 }));
    component.onDragMove(new MouseEvent('mousemove', { clientX: 130 }));
    component.onDragEnd();
    expect(component.currentIndex()).toBe(0);

    component.onDragStart(new MouseEvent('mousedown', { clientX: 200 }));
    component.onDragMove(new MouseEvent('mousemove', { clientX: 110 }));
    component.onDragEnd();
    expect(component.currentIndex()).toBe(1);
  });

  it('handles keyboard navigation keys when enabled', () => {
    fixture.detectChanges();
    component.slidesArray.set(createMockSlides(4));

    const right = new KeyboardEvent('keydown', { key: 'ArrowRight' });
    const rightPrevent = vi.spyOn(right, 'preventDefault');
    component.onKeydown(right);
    expect(component.currentIndex()).toBe(1);
    expect(rightPrevent).toHaveBeenCalled();

    const end = new KeyboardEvent('keydown', { key: 'End' });
    const endPrevent = vi.spyOn(end, 'preventDefault');
    component.onKeydown(end);
    expect(component.currentIndex()).toBe(3);
    expect(endPrevent).toHaveBeenCalled();

    const home = new KeyboardEvent('keydown', { key: 'Home' });
    const homePrevent = vi.spyOn(home, 'preventDefault');
    component.onKeydown(home);
    expect(component.currentIndex()).toBe(0);
    expect(homePrevent).toHaveBeenCalled();
  });

  it('ignores keyboard events when keyboardNavigation is disabled', () => {
    fixture.componentRef.setInput('keyboardNavigation', false);
    fixture.detectChanges();
    component.slidesArray.set(createMockSlides(4));
    component.slideTo(1);

    const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
    const preventSpy = vi.spyOn(event, 'preventDefault');
    component.onKeydown(event);

    expect(component.currentIndex()).toBe(1);
    expect(preventSpy).not.toHaveBeenCalled();
  });
});

@Component({
  imports: [BayCarouselComponent, BayCarouselSlideDirective],
  template: `
    <app-bay-carousel
      [mode]="mode()"
      [simulateTouch]="simulateTouch()"
      [loop]="loop()"
      [dir]="dir()"
      [slidesPerView]="slidesPerView()"
      [touchStartPreventDefault]="touchStartPreventDefault()"
    >
      @for (slide of slides; track slide) {
        <ng-template bayCarouselSlide><p class="content">{{ slide }}</p></ng-template>
      }
    </app-bay-carousel>
  `,
})
class CarouselHost {
  readonly slides = [1, 2, 3];
  readonly mode = signal<BayCarouselMode>('navigation');
  readonly simulateTouch = signal(false);
  readonly loop = signal(false);
  readonly dir = signal<string | undefined>(undefined);
  readonly slidesPerView = signal(1);
  readonly touchStartPreventDefault = signal<boolean | undefined>(undefined);
  readonly carousel = viewChild.required(BayCarouselComponent);
}

@Component({
  imports: [BayCarouselComponent, BayCarouselSlideDirective],
  template: `
    <app-bay-carousel #main syncGroup="spec-gallery">
      @for (slide of slides; track slide) {
        <ng-template bayCarouselSlide>{{ slide }}</ng-template>
      }
    </app-bay-carousel>
    <app-bay-carousel #thumbs syncGroup="spec-gallery" syncRole="thumbs" [slidesPerView]="thumbsPerView()">
      @for (slide of slides; track slide) {
        <ng-template bayCarouselSlide>{{ slide }}</ng-template>
      }
    </app-bay-carousel>
  `,
})
class SyncHost {
  readonly slides = [1, 2, 3, 4, 5];
  readonly thumbsPerView = signal(3);
  readonly main = viewChild.required<BayCarouselComponent>('main');
  readonly thumbs = viewChild.required<BayCarouselComponent>('thumbs');
}

describe('BayCarouselComponent in a template', () => {
  let fixture: ComponentFixture<CarouselHost>;
  let host: CarouselHost;

  const query = <T extends HTMLElement>(selector: string): T => fixture.nativeElement.querySelector(selector) as T;
  const container = () => query<HTMLElement>('.bay-carousel-container');
  const track = () => query<HTMLElement>('.bay-carousel-track');
  const prevButton = () => query<HTMLButtonElement>('.bay-carousel-nav-btn--prev');
  const nextButton = () => query<HTMLButtonElement>('.bay-carousel-nav-btn--next');

  const setWidth = (width: number): void => {
    for (const element of [container(), ...fixture.nativeElement.querySelectorAll('.bay-carousel-slide')]) {
      Object.defineProperty(element, 'offsetWidth', { configurable: true, value: width });
    }
  };

  const touch = (type: string, clientX: number): TouchEvent => {
    const event = new TouchEvent(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'touches', { value: [{ clientX }] });
    container().dispatchEvent(event);
    return event;
  };

  beforeEach(async () => {
    fixture = TestBed.createComponent(CarouselHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
    setWidth(200);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    fixture.destroy();
  });

  describe('touch', () => {
    it('leaves touch events alone by default so taps and page scrolling work', () => {
      expect(touch('touchstart', 200).defaultPrevented).toBe(false);
      expect(touch('touchmove', 150).defaultPrevented).toBe(false);
    });

    it('cancels touch events when touchStartPreventDefault is true', async () => {
      host.touchStartPreventDefault.set(true);
      await fixture.whenStable();

      expect(touch('touchstart', 200).defaultPrevented).toBe(true);
      expect(touch('touchmove', 150).defaultPrevented).toBe(true);
    });

    it('moves to the next slide after a swipe', () => {
      touch('touchstart', 200);
      touch('touchmove', 50);
      touch('touchend', 50);

      expect(host.carousel().currentIndex()).toBe(1);
    });

    it('returns to the current slide when the browser takes over the touch', () => {
      touch('touchstart', 200);
      touch('touchmove', 50);
      touch('touchcancel', 50);

      expect(host.carousel().isDragging()).toBe(false);
      expect(host.carousel().currentIndex()).toBe(0);
      expect(track().style.transform).toBe('translateX(0px)');
    });
  });

  it('accepts mouse presses in browsers without a TouchEvent global', () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'TouchEvent')!;
    Reflect.deleteProperty(globalThis, 'TouchEvent');

    try {
      expect(() => host.carousel().onDragStart(new MouseEvent('mousedown', { clientX: 100 }))).not.toThrow();
    } finally {
      Object.defineProperty(globalThis, 'TouchEvent', descriptor);
    }
  });

  describe('mouse drag', () => {
    const press = (type: string, clientX: number, target: HTMLElement = container()): MouseEvent => {
      const event = new MouseEvent(type, { bubbles: type !== 'mouseleave', cancelable: true, clientX });
      target.dispatchEvent(event);
      return event;
    };

    beforeEach(async () => {
      host.simulateTouch.set(true);
      await fixture.whenStable();
    });

    it('continues while the pointer crosses elements inside a slide', () => {
      press('mousedown', 200);
      press('mouseout', 190, query('.content'));
      press('mousemove', 50);
      press('mouseup', 50);

      expect(host.carousel().currentIndex()).toBe(1);
    });

    it('ends when the pointer leaves the carousel', () => {
      press('mousedown', 200);
      press('mousemove', 50);
      press('mouseleave', 50);

      expect(host.carousel().isDragging()).toBe(false);
      expect(host.carousel().currentIndex()).toBe(1);
    });

    it('stops the browser from dragging images and links instead', () => {
      expect(press('dragstart', 200, query('.content')).defaultPrevented).toBe(true);
    });

    it('leaves native dragging alone when mouse drag is off', async () => {
      host.simulateTouch.set(false);
      await fixture.whenStable();

      expect(press('dragstart', 200, query('.content')).defaultPrevented).toBe(false);
    });
  });

  it('moves back when more slides fit and the current position no longer exists', async () => {
    host.carousel().slideTo(2);
    await fixture.whenStable();
    host.slidesPerView.set(2);
    await fixture.whenStable();

    expect(host.carousel().currentIndex()).toBe(1);
  });

  describe('accessibility', () => {
    it('gives the container a role that can carry its label', () => {
      expect(container().getAttribute('role')).toBe('group');
    });

    it('renders dots as buttons and marks the current one', async () => {
      host.mode.set('pagination');
      await fixture.whenStable();
      const dots = [...fixture.nativeElement.querySelectorAll('.bay-carousel-dot')] as HTMLElement[];

      expect(dots.map((dot) => dot.tagName)).toEqual(['BUTTON', 'BUTTON', 'BUTTON']);
      expect(dots.map((dot) => dot.getAttribute('aria-current'))).toEqual(['true', null, null]);
    });
  });

  describe('arrows with loop', () => {
    it('keeps both arrows usable at the edges', async () => {
      host.loop.set(true);
      await fixture.whenStable();
      expect(prevButton().disabled).toBe(false);

      prevButton().click();
      await fixture.whenStable();
      expect(host.carousel().currentIndex()).toBe(2);
      expect(nextButton().disabled).toBe(false);

      nextButton().click();
      expect(host.carousel().currentIndex()).toBe(0);
    });

    it('disables both arrows when every slide is already visible', async () => {
      host.loop.set(true);
      host.slidesPerView.set(3);
      await fixture.whenStable();

      expect(prevButton().disabled).toBe(true);
      expect(nextButton().disabled).toBe(true);
    });
  });

  describe('right-to-left', () => {
    it('moves the track to the right when dir is rtl', async () => {
      host.dir.set('rtl');
      host.carousel().slideNext();
      await fixture.whenStable();

      expect(track().style.transform).toBe('translateX(200px)');
    });

    it('follows the page direction when dir is not set', async () => {
      const original = window.getComputedStyle.bind(window);
      vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
        const style = original(element, pseudo);
        Object.defineProperty(style, 'direction', { configurable: true, value: 'rtl' });
        return style;
      });
      const rtlFixture = TestBed.createComponent(CarouselHost);
      await rtlFixture.whenStable();

      expect(rtlFixture.componentInstance.carousel().isRtl()).toBe(true);
      rtlFixture.destroy();
    });

    it('lets dir override the page direction', async () => {
      host.dir.set('ltr');
      host.carousel().slideNext();
      await fixture.whenStable();

      expect(track().style.transform).toBe('translateX(-200px)');
    });
  });
});

describe('BayCarouselComponent sync group with fewer thumbnail positions', () => {
  let fixture: ComponentFixture<SyncHost>;
  let host: SyncHost;

  beforeEach(async () => {
    fixture = TestBed.createComponent(SyncHost);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('lets the main carousel reach its last slide', async () => {
    host.main().slideTo(4);
    await fixture.whenStable();

    expect(host.main().currentIndex()).toBe(4);
    expect(host.thumbs().currentIndex()).toBe(2);
  });

  it('keeps the main slide when the thumbnails change layout', async () => {
    host.main().slideTo(4);
    await fixture.whenStable();
    host.thumbsPerView.set(4);
    await fixture.whenStable();

    expect(host.main().currentIndex()).toBe(4);
  });

  it('still moves the main carousel when the thumbnails move', async () => {
    host.thumbs().slideNext();
    await fixture.whenStable();

    expect(host.main().currentIndex()).toBe(1);
  });
});
