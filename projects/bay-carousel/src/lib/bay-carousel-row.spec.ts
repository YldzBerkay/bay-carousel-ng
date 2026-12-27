import { type RowLayout, positionAfterDrag, rowSlideSize, rowStyle } from './bay-carousel-row';

const layout = (align: 'start' | 'center'): RowLayout => ({ align, peek: 0.5, perView: 3, gap: 10 });
/** Left and right edge of a slide, in slide widths, without the gaps. */
const left = (offset: number, position: number, align: 'start' | 'center') =>
  Number(rowStyle(offset, position, layout(align), 1).transform.match(/calc\((-?[\d.]+)%/)![1]) / 100;

describe('carousel row with peeking slides', () => {
  it('shares the width between the full slides, the peeking parts and the gaps', () => {
    expect(rowSlideSize(layout('center'))).toBe('calc((100% - 40px) / 4)');
    expect(rowSlideSize(layout('start'))).toBe('calc((100% - 30px) / 3.5)');
    expect(rowSlideSize({ ...layout('start'), peek: 0 })).toBe('calc((100% - 20px) / 3)');
  });

  it('centers the full slides between two halves', () => {
    expect([-1, 0, 2, 3].map((offset) => left(offset, 0, 'center'))).toEqual([-0.5, 0.5, 2.5, 3.5]);
    expect([-2, -1, 3, 4].map((offset) => rowStyle(offset, 0, layout('center'), 1).visible)).toEqual([false, true, true, false]);
  });

  it('starts at the edge and then leaves half of the previous slide in view', () => {
    expect([0, 3].map((offset) => left(offset, 0, 'start'))).toEqual([0, 3]);
    expect(rowStyle(3, 0, layout('start'), 1).visible).toBe(true);
    expect([-1, 0].map((offset) => left(offset, 1, 'start'))).toEqual([-0.5, 0.5]);
    expect(rowStyle(3, 1, layout('start'), 1).visible).toBe(false);
  });

  it('mirrors the row from right to left', () => {
    expect(rowStyle(1, 0, layout('center'), -1).transform).toBe('translateX(calc(-150% + -20px))');
  });

  it('keeps the slide under the finger, also while the first half slides away', () => {
    const slideWidth = 100;

    expect(positionAfterDrag(4, 110, slideWidth, layout('center'))).toBeCloseTo(5);
    expect(positionAfterDrag(0, 50, slideWidth, layout('start'))).toBeCloseTo(1);
    expect(positionAfterDrag(1, -50, slideWidth, layout('start'))).toBeCloseTo(0);
    expect(positionAfterDrag(1, 110, slideWidth, layout('start'))).toBeCloseTo(2);
  });
});
