import { describe, expect, it } from 'vite-plus/test';

import { gridFocusTarget } from './grid-focus';

describe('gridFocusTarget', () => {
  it('moves along the row and between rows in two columns', () => {
    expect(gridFocusTarget(0, 'ArrowRight', 5, 2)).toBe(1);
    expect(gridFocusTarget(1, 'ArrowLeft', 5, 2)).toBe(0);
    expect(gridFocusTarget(1, 'ArrowDown', 5, 2)).toBe(3);
    expect(gridFocusTarget(3, 'ArrowUp', 5, 2)).toBe(1);
  });

  it('wraps left and right to the neighbouring row', () => {
    expect(gridFocusTarget(1, 'ArrowRight', 5, 2)).toBe(2);
    expect(gridFocusTarget(2, 'ArrowLeft', 5, 2)).toBe(1);
  });

  it('stops left and right at the ends of the grid', () => {
    expect(gridFocusTarget(0, 'ArrowLeft', 5, 2)).toBeUndefined();
    expect(gridFocusTarget(4, 'ArrowRight', 5, 2)).toBeUndefined();
  });

  it('stays put where the next row has no cell below', () => {
    expect(gridFocusTarget(3, 'ArrowDown', 5, 2)).toBeUndefined();
    expect(gridFocusTarget(0, 'ArrowUp', 5, 2)).toBeUndefined();
  });

  it('jumps to the first and the last cell', () => {
    expect(gridFocusTarget(3, 'Home', 5, 2)).toBe(0);
    expect(gridFocusTarget(0, 'End', 5, 2)).toBe(4);
    expect(gridFocusTarget(4, 'End', 5, 2)).toBeUndefined();
  });

  it('moves through a single column with every arrow', () => {
    expect(gridFocusTarget(1, 'ArrowLeft', 3, 1)).toBe(0);
    expect(gridFocusTarget(1, 'ArrowRight', 3, 1)).toBe(2);
    expect(gridFocusTarget(1, 'ArrowDown', 3, 1)).toBe(2);
  });

  it('ignores other keys', () => {
    expect(gridFocusTarget(0, 'Enter', 5, 2)).toBeUndefined();
  });
});
