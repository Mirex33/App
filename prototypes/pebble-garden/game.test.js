const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

class ClassList {
  add() {}
  toggle() {}
}

class ElementStub {
  constructor(selector = "") {
    this.selector = selector;
    this.classList = new ClassList();
    this.style = { setProperty() {}, width: "" };
    this.children = [];
    this.disabled = false;
    this.hidden = false;
    this.innerHTML = "";
    this.textContent = "";
  }

  addEventListener() {}
  appendChild(child) { this.children.push(child); }
  focus() {}
  setAttribute() {}
  querySelectorAll() {
    return [new ElementStub(), new ElementStub(), new ElementStub()];
  }
}

function createContext(storage = new Map()) {
  const elements = new Map();
  const document = {
    createElement: () => new ElementStub(),
    querySelector: (selector) => {
      if (!elements.has(selector)) elements.set(selector, new ElementStub(selector));
      return elements.get(selector);
    },
  };
  const localStorage = {
    getItem: (key) => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, value),
  };
  const window = { localStorage };

  return vm.createContext({
    console,
    document,
    navigator: { vibrate() {} },
    window,
  });
}

const source = fs.readFileSync(__dirname + "/game.js", "utf8");
const testBridge = `
  globalThis.testApi = {
    getResult: () => ({
      flowers: countFlowers(),
      gameOver,
      levelId: currentLevel.id,
      movesUsed,
      movesLeft,
      roundWon,
      board: board.map(row => [...row]),
      growth: growth.map(row => [...row]),
      tray: [...tray],
      best: readBestMoves(bestMovesStorageKey + "-" + currentLevel.id),
    }),
    levels,
    colors,
    place: placePebble,
    preview: (row, col) => previewMove(row, col, tray[selectedIndex]),
    select: (color) => {
      const index = tray.indexOf(color);
      if (index < 0) throw new Error("Color missing from tray: " + color);
      selectedIndex = index;
    },
    advance: continueAfterRound,
    restart: newGame,
    initialGroupSizes: () => {
      const visited = new Set();
      return board.flatMap((cells, row) => cells.map((color, col) =>
        color && !visited.has(keyFor(row, col)) ? collectGroup(row, col, color, visited).length : 0));
    },
    startLevel: (index) => {
      levelIndex = index;
      newGame();
    },
  };
`;
const storage = new Map();
const context = createContext(storage);
vm.runInContext(source + testBridge, context);
const api = context.testApi;
const snapshot = () => JSON.parse(JSON.stringify(api.getResult()));

const expectedLevels = [
  { id: "first-bloom", flowers: 2, moves: 6 },
  { id: "twin-banks-v1", flowers: 2, moves: 8 },
  { id: "four-together-v1", flowers: 4, moves: 4 },
  { id: "shared-root-v1", flowers: 4, moves: 9 },
  { id: "long-way-home-v1", flowers: 5, moves: 8 },
];

function solve() {
  const level = api.levels.find(level => level.id === snapshot().levelId);
  for (const [row, col, color] of level.solution) {
    if (snapshot().gameOver) break;
    if (color) api.select(color);
    const before = snapshot();
    assert.equal(before.board[row][col], null, "Solution must use an empty cell");
    const preview = api.preview(row, col);
    api.place(row, col);
    const after = snapshot();
    assert.equal(after.movesUsed, before.movesUsed + 1, "Every solution move must be accepted");
    assert.equal(after.flowers - before.flowers, preview?.flowersGrown || 0, "Preview must match actual growth");
  }
}

expectedLevels.forEach((expected, index) => {
  api.startLevel(index);
  const level = api.levels[index];
  const positions = [...level.beds, ...level.growth, ...level.pebbles, ...level.solution];
  positions.forEach(([row, col]) => assert.ok(Number.isInteger(row) && Number.isInteger(col) && row >= 0 && row < 6 && col >= 0 && col < 6));
  assert.equal(new Set(level.pebbles.map(([r, c]) => `${r},${c}`)).size, level.pebbles.length);
  assert.equal(new Set(level.beds.map(([r, c]) => `${r},${c}`)).size, level.beds.length);
  assert.ok(level.growth.every(([r, c, stage]) => stage >= 0 && stage <= 2 && level.beds.some(([br, bc]) => r === br && c === bc)));
  assert.ok(level.trays.flat().every(color => api.colors.includes(color)));
  assert.ok(level.trays.flat().length >= level.moveLimit, "Every legal move must have a scheduled pebble");
  assert.ok(api.initialGroupSizes().every(size => size < 3), "No automatic starting matches");
  const initial = snapshot();
  const [occupiedRow, occupiedCol] = level.pebbles[0];
  api.place(occupiedRow, occupiedCol);
  assert.deepEqual(snapshot(), initial, "Occupied cells must not consume a move");

  // Legal but unproductive choices must exhaust the move budget and allow retry.
  while (!snapshot().gameOver) {
    const state = snapshot();
    const cells = state.board.flatMap((row, r) => row.map((color, c) => ({ color, r, c })));
    const move = cells.find(({ color, r, c }) => !color && !api.preview(r, c));
    assert.ok(move, "A losing route must remain playable");
    api.place(move.r, move.c);
  }
  assert.equal(snapshot().roundWon, false);
  assert.equal(snapshot().movesUsed, level.moveLimit);
  assert.equal(snapshot().best, null, "A loss must not set a winning record");
  api.advance();
  assert.equal(snapshot().levelId, expected.id, "Losing must retry the same level");
  assert.equal(snapshot().movesUsed, 0);

  solve();
  const result = snapshot();

  assert.equal(result.levelId, expected.id);
  assert.equal(result.flowers, expected.flowers);
  assert.equal(result.movesUsed, expected.moves);
  assert.equal(result.gameOver, true);
  assert.equal(result.roundWon, true);
  assert.equal(result.best, expected.moves);
  api.place(0, 0);
  assert.deepEqual(snapshot(), result, "Moves must stop after completion");
  api.advance();
  assert.equal(snapshot().levelId, expectedLevels[Math.min(index + 1, expectedLevels.length - 1)].id);
  assert.equal(snapshot().movesUsed, 0);
});

const restored = createContext(storage);
vm.runInContext(source + testBridge, restored);
expectedLevels.forEach((expected, index) => {
  restored.testApi.startLevel(index);
  assert.equal(restored.testApi.getResult().best, expected.moves, "Best results must survive reload per level");
});

// On the last board, joining the two lower reds too soon strands the upper bed.
api.startLevel(4);
for (const [r, c, color] of [[2, 4, "blue"], [2, 2, "red"], [4, 4, "yellow"], [3, 2, "red"], [3, 3, "red"], [2, 2, "red"], [1, 1, "red"], [1, 2, "red"]]) {
  api.select(color);
  api.place(r, c);
}
assert.equal(snapshot().roundWon, false, "A premature small match must not equal the planned five-stone clear");
assert.equal(snapshot().flowers, 4);

console.log("Verified 5 authored levels: valid layouts, winning and losing routes, previews, retry, advancement, persisted records, and early-clear consequence.");
