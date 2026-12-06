const SIZE = 9;
const CELL = 20;

const ICONS = {
  Boards: [
    '..#.#.#..',
    '.#######.',
    '##.....##',
    '.#.###.#.',
    '##.###.##',
    '.#.###.#.',
    '##.....##',
    '.#######.',
    '..#.#.#..',
  ],
  Sensors: [
    '.........',
    '.#######.',
    '#.......#',
    '..#####..',
    '.#.....#.',
    '...###...',
    '..#...#..',
    '.........',
    '....#....',
  ],
  Desk: [
    '..#####..',
    '.#.....#.',
    '#.......#',
    '#...#...#',
    '#...###.#',
    '#.......#',
    '.#.....#.',
    '..#####..',
    '.........',
  ],
  Audio: [
    '..#####..',
    '.#.....#.',
    '#.......#',
    '#.......#',
    '#.......#',
    '###...###',
    '###...###',
    '###...###',
    '.........',
  ],
  Carry: [
    '...###...',
    '..#...#..',
    '..#...#..',
    '.#######.',
    '##.....##',
    '##.###.##',
    '##.....##',
    '##.....##',
    '.#######.',
  ],
};

const PixelArt = ({ category, accent }) => {
  const rows = ICONS[category] || ICONS.Boards;

  return (
    <svg
      className="pixel-art"
      viewBox={`0 0 ${SIZE * CELL} ${SIZE * CELL}`}
      style={{ '--c': accent }}
      role="img"
      aria-label={`${category} icon`}
    >
      {rows.map((row, y) =>
        [...row].map((ch, x) => {
          const lit = ch === '#';
          return (
            <circle
              key={`${x}-${y}`}
              cx={x * CELL + CELL / 2}
              cy={y * CELL + CELL / 2}
              r={lit ? 6.5 : 2.2}
              className={lit ? 'px-lit' : 'px-off'}
              style={lit ? { animationDelay: `${((x * 7 + y * 13) % 20) * 120}ms` } : undefined}
            />
          );
        })
      )}
    </svg>
  );
};

export default PixelArt;