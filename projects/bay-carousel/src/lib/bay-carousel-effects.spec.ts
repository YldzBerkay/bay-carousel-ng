import { type BayCarouselEffect, EFFECTS } from './bay-carousel-effects';

const names = Object.keys(EFFECTS) as Exclude<BayCarouselEffect, 'slide'>[];
const numbers = (text: string): number[] => (text.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('carousel effects', () => {
  it('offers coverflow, cards, parallax and depth', () => {
    expect(names).toEqual(['coverflow', 'cards', 'parallax', 'depth']);
  });

  describe.each(names)('%s', (name) => {
    const style = EFFECTS[name].style;
    /** Function names only. CSS animates smoothly when the list is the same at every offset. */
    const shape = (offset: number): string => style(offset, 1).transform.replace(/\(.*?\)/g, '');

    it('leaves the current slide untransformed and fully visible', () => {
      const current = style(0, 1);

      expect(numbers(current.transform.replace(/scale\(1\)/, ''))).toSatisfy((values: number[]) => values.every((value) => value === 0));
      expect(current.opacity).toBe(1);
      expect(current.visible).toBe(true);
    });

    it('hides slides that are far away', () => {
      expect(style(-3, 1).visible).toBe(false);
      expect(style(3, 1).visible).toBe(false);
    });

    it('keeps the same transform functions at every offset', () => {
      expect([-2, -0.5, 0.5, 2].map(shape)).toEqual(Array(4).fill(shape(0)));
    });

    it('mirrors sideways movement from right to left', () => {
      const [x] = numbers(style(-0.5, 1).transform);
      const [mirroredX] = numbers(style(-0.5, -1).transform);

      expect(x).toBeLessThan(0);
      expect(mirroredX).toBe(-x);
    });
  });

  it('stacks the next cards behind the current one', () => {
    const [current, next, afterNext] = [0, 1, 2].map((offset) => EFFECTS.cards.style(offset, 1));

    expect(current.zIndex).toBeGreaterThan(next.zIndex);
    expect(next.zIndex).toBeGreaterThan(afterNext.zIndex);
    expect(afterNext.visible).toBe(true);
  });

  it('keeps cards solid while they are thrown', () => {
    expect(EFFECTS.cards.style(-0.5, 1).opacity).toBe(1);
    expect(EFFECTS.cards.style(-0.9, 1).opacity).toBe(1);
  });

  it('moves the content slower than its frame in parallax', () => {
    const { transform, contentTransform } = EFFECTS.parallax.style(0.5, 1);

    expect(numbers(transform)[0]).toBe(50);
    expect(numbers(contentTransform!)[0]).toBeLessThan(0);
  });
});
