export type BayCarouselEffect = 'slide' | 'coverflow' | 'cards' | 'parallax' | 'depth';

export interface SlideStyle {
  transform: string;
  contentTransform: string | null;
  opacity: number;
  zIndex: number;
  visible: boolean;
}

interface EffectDefinition {
  /** How far to drag for one slide, as a share of the slide width. */
  dragDistance: number;
  /**
   * Look of a slide by its distance from the current position: 0 is current, 1 is next, -1 is previous,
   * and fractions occur while dragging. `direction` is 1 from left to right and -1 from right to left.
   * Every offset must use the same transform functions, so that CSS can animate between them.
   */
  style: (offset: number, direction: 1 | -1) => SlideStyle;
}

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));
/** Rounds away floating point noise, and turns -0 into 0. */
const round = (value: number): number => Math.round(value * 1000) / 1000 || 0;

export const EFFECTS: Record<Exclude<BayCarouselEffect, 'slide'>, EffectDefinition> = {
  coverflow: {
    dragDistance: 0.58,
    style: (offset, direction) => ({
      transform:
        `translateX(${round(offset * 58 * direction)}%) ` +
        `translateZ(${round(-Math.abs(offset) * 170)}px) ` +
        `rotateY(${round(clamp(-offset * 38, -60, 60) * direction)}deg)`,
      contentTransform: null,
      opacity: round(clamp(2 - Math.abs(offset), 0, 1)),
      zIndex: Math.round(100 - Math.abs(offset) * 10),
      visible: Math.abs(offset) < 2,
    }),
  },

  cards: {
    dragDistance: 1.7,
    style: (offset, direction) => {
      const thrown = clamp(-offset, 0, 1);
      const waiting = Math.max(0, offset);
      return {
        transform:
          `translateX(${round(-thrown * 170 * direction)}%) ` +
          `translateY(${round(-waiting * 12)}px) ` +
          `rotate(${round(-thrown * 14 * direction)}deg) ` +
          `scale(${round(1 - waiting * 0.06)})`,
        contentTransform: null,
        // Solid until it is gone. A see-through card would mix with the one below it.
        opacity: round(offset <= -1 ? 0 : clamp(3 - offset, 0, 1)),
        zIndex: offset < 0 ? 200 : Math.round(100 - offset * 10),
        visible: offset > -1 && offset < 3,
      };
    },
  },

  parallax: {
    dragDistance: 1,
    style: (offset, direction) => {
      const shift = clamp(offset, -1, 1) * direction;
      return {
        transform: `translateX(${round(shift * 100)}%)`,
        contentTransform: `translateX(${round(-shift * 42)}%)`,
        opacity: 1,
        zIndex: 1,
        visible: Math.abs(offset) < 1,
      };
    },
  },

  depth: {
    dragDistance: 1,
    style: (offset, direction) => {
      const receding = clamp(-offset, 0, 1);
      const arriving = clamp(offset, 0, 1);
      return {
        transform: `translateX(${round((arriving * 100 - receding * 22) * direction)}%) scale(${round(1 - receding * 0.14)})`,
        contentTransform: null,
        opacity: round(1 - receding * 0.75),
        zIndex: offset > 0 ? 3 : offset < 0 ? 1 : 2,
        visible: Math.abs(offset) < 1,
      };
    },
  },
};
