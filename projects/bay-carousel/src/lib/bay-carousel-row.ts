import type { SlideStyle } from './bay-carousel-effects';

export type BayCarouselAlign = 'start' | 'center';

export interface RowLayout {
  align: BayCarouselAlign;
  /** Share of a slide that stays visible at the edge, from 0 to 0.9. */
  peek: number;
  perView: number;
  gap: number;
}

const round = (value: number): number => Math.round(value * 1000) / 1000 || 0;

/**
 * How much of the previous slide is in view, from 0 to 1 times `peek`. Always all of it when centered.
 * From the start, it grows while the first slide moves out.
 */
const lead = (position: number, align: BayCarouselAlign): number =>
  align === 'center' ? 1 : Math.max(0, Math.min(1, position));

export const rowSlideSize = ({ align, peek, perView, gap }: RowLayout): string => {
  const peeks = align === 'center' ? 2 : 1;
  const gaps = perView - 1 + (peek > 0 ? peeks : 0);
  return `calc((100% - ${round(gaps * gap)}px) / ${round(perView + peeks * peek)})`;
};

/** Look of a slide in a row where the slides at the edges stay partly visible. */
export const rowStyle = (offset: number, position: number, layout: RowLayout, direction: 1 | -1): SlideStyle => {
  const { align, peek, perView, gap } = layout;
  const shown = lead(position, align);
  const left = offset + shown * peek;
  const width = perView + (align === 'center' ? 2 : 1) * peek;
  return {
    transform: `translateX(calc(${round(left * 100 * direction)}% + ${round((offset + (peek > 0 ? shown : 0)) * gap * direction)}px))`,
    contentTransform: null,
    opacity: 1,
    zIndex: 1,
    visible: round(left) > -1 && round(left) < round(width),
  };
};

/** Position after dragging `distance` pixels towards the next slide, so that slides stay under the finger. */
export const positionAfterDrag = (position: number, distance: number, slideWidth: number, layout: RowLayout): number => {
  const step = slideWidth + layout.gap;
  if (layout.align === 'center') return position + distance / step;

  // The first step is shorter, because part of the first slide stays in view.
  const firstStep = slideWidth * (1 - layout.peek);
  const pixels = (position <= 1 ? position * firstStep : firstStep + (position - 1) * step) + distance;
  if (pixels <= 0) return pixels / step;
  return pixels <= firstStep ? pixels / firstStep : 1 + (pixels - firstStep) / step;
};
