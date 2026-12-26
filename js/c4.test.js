/* Connect Four core logic tests. run: node js/c4.test.js */
const assert = require("assert");
const C4 = require("./c4.js");

let pass = 0;
function test(name, fn) {
  fn();
  pass++;
}

test("emptyBoard has 6 rows and 7 cols of zeros", () => {
  const b = C4.emptyBoard();
  assert.strictEqual(b.length, 6);
  assert.strictEqual(b[0].length, 7);
  assert.strictEqual(b.flat().every(v => v === 0), true);
  assert.strictEqual(C4.validCols(b).length, 7);
});

test("dropRow stacks from bottom to top and returns -1 when full", () => {
  const b = C4.emptyBoard();
  for (let i = 0; i < 6; i++) {
    const r = C4.dropRow(b, 3);
    assert.strictEqual(r, 5 - i);
    b[r][3] = 1;
  }
  assert.strictEqual(C4.dropRow(b, 3), -1);
  assert.strictEqual(C4.validCols(b).includes(3), false);
});

test("detects horizontal win", () => {
  const b = C4.emptyBoard();
  for (let c = 1; c <= 4; c++) b[5][c] = 1;
  const w = C4.winnerOf(b);
  assert.ok(w && w.w === 1 && w.line.length === 4);
});

test("detects vertical win", () => {
  const b = C4.emptyBoard();
  for (let r = 2; r <= 5; r++) b[r][0] = 2;
  const w = C4.winnerOf(b);
  assert.ok(w && w.w === 2 && w.line.length === 4);
});

test("detects diagonal wins (both directions)", () => {
  const b1 = C4.emptyBoard();
  for (let k = 0; k < 4; k++) b1[2 + k][1 + k] = 1;
  assert.strictEqual(C4.winnerOf(b1).w, 1);

  const b2 = C4.emptyBoard();
  for (let k = 0; k < 4; k++) b2[5 - k][2 + k] = 2;
  assert.strictEqual(C4.winnerOf(b2).w, 2);
});

test("CPU takes immediate winning move", () => {
  const b = C4.emptyBoard();
  b[5][0] = 2; b[5][1] = 2; b[5][2] = 2;
  assert.strictEqual(C4.pickCpuCol(b, "mid", 2), 3);
  assert.strictEqual(C4.pickCpuCol(b, "hard", 2), 3);
});

test("CPU blocks opponent immediate win", () => {
  const b = C4.emptyBoard();
  b[5][2] = 1; b[5][3] = 1; b[5][4] = 1;
  const col = C4.pickCpuCol(b, "hard", 2);
  assert.ok(col === 1 || col === 5, "expected block at 1 or 5, got " + col);
});

test("isFull detects full board", () => {
  const b = C4.emptyBoard();
  assert.strictEqual(C4.isFull(b), false);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) b[r][c] = 1;
  assert.strictEqual(C4.isFull(b), true);
});

console.log(`Connect Four tests: ${pass} passed, 0 failed`);
