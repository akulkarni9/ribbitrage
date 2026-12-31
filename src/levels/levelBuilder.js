/**
 * Readable, precision ASCII level grid builder for 17-row (auto-padded to 20-row)
 * Ribbit Rage levels. Eliminates column off-by-one bugs while outputting standard
 * string[] ASCII grids consumed by LevelLoader.
 */
export function buildGrid(cols, paint, rows = 17) {
  const buf = Array.from({ length: rows }, () => Array(cols).fill('.'));

  const set = (c, r, ch) => {
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      buf[r][c] = ch;
    }
  };

  const fill = (c1, r1, c2, r2, ch) => {
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
        set(c, r, ch);
      }
    }
  };

  const api = {
    cols,
    rows,
    set,
    fill,
    // Standard 2-tile-thick ground at bottom rows (15..16)
    ground(c1, c2, ch = '#') {
      fill(c1, rows - 2, c2, rows - 1, ch);
    },
    // Carve pit through the bottom ground
    gap(c1, c2) {
      fill(c1, rows - 2, c2, rows - 1, '.');
    },
    // Lava pit across bottom rows
    lava(c1, c2) {
      fill(c1, rows - 2, c2, rows - 1, '~');
    },
    // Horizontal platform row
    plat(c1, c2, r, ch = 'B') {
      fill(c1, r, c2, r, ch);
    },
    // Underground/castle ceiling
    ceiling(c1 = 0, c2 = cols - 1, ch = 'B', r = 0) {
      fill(c1, r, c2, r, ch);
    },
    // Classic 2-wide green Mario warp pipe rising `height` tiles from floor (row 15)
    pipe(col, height = 2, baseRow = rows - 3) {
      const topRow = baseRow - height + 1;
      set(col, topRow, 'T');
      set(col + 1, topRow, 'T');
      for (let r = topRow + 1; r <= baseRow; r++) {
        set(col, r, '|');
        set(col + 1, r, '|');
      }
    },
    // Classic ascending or descending Mario staircase
    stairs(startCol, steps, dir = 1, ch = 'B', baseRow = rows - 3) {
      for (let i = 0; i < steps; i++) {
        const c = startCol + i;
        const h = dir > 0 ? i + 1 : steps - i;
        fill(c, baseRow - h + 1, c, baseRow, ch);
      }
    },
    // Upward or downward spikes along a span
    spikes(c1, c2, r = rows - 3, ch = '^') {
      fill(c1, r, c2, r, ch);
    },
    // Row of coins ('o' real, '$' lethal fool's gold trap, '%' score-tax trap)
    coins(c1, c2, r = rows - 5, ch = 'o') {
      fill(c1, r, c2, r, ch);
    },
    spawn(c = 2, r = rows - 3) {
      set(c, r, 'P');
    },
    goal(c = cols - 5, r = rows - 3) {
      set(c, r, 'G');
    },
  };

  paint(api);
  return buf.map((row) => row.join(''));
}
