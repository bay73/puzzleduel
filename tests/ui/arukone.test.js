arukoneTestSuite = uiTestSuite("Arukone", "squarepuzzle", "squarePuzzleType",

// Puzzle 4x4 and its solution. Identical letters are connected by lines:
//   A . . B      A  +-----B      a1 b1 c1 d1
//   . . . .      |  |            a2 b2 c2 d2
//   . B . .      |  B            a3 b3 c3 d3
//   A . . .      A               a4 b4 c4 d4

beforeSuite((suite, cb)=> {
  suite.clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  // Emulates one mouse drag passing through the centers of the given cells, e.g. drawLine(puzzle, "a1", "b1", "b2").
  suite.drawLine = function(puzzle, ...cells) {
    puzzle.controller.onMouseDown(suite.mouseEvent(suite.cellPoint(puzzle, cells[0])));
    for (let i = 1; i < cells.length; i++) {
      puzzle.controller.onMouseMove(suite.mouseEvent(suite.cellPoint(puzzle, cells[i])));
    }
    puzzle.controller.onMouseUp(suite.mouseEvent(suite.cellPoint(puzzle, cells[cells.length - 1])));
  };
  cb();
}),

// Controller definition tests
test('Solver controllers',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4", suite.clues);
  puzzle.start();

  assert("Clue cell data").that(puzzle.cells[0][0].data).isEqualTo({text: 'A'});
  assert("Clue cell chooser").that(puzzle.cells[0][0].chooserValues).isNull();
  assert("Clue cell click").that(puzzle.cells[0][0].clickSwitch).isNull();
  assert("Clue cell drag processor").that(puzzle.cells[0][0].dragProcessor).isNotNull();
  assert("Empty cell chooser").that(puzzle.cells[0][1].chooserValues).isNull();
  assert("Empty cell click").that(puzzle.cells[0][1].clickSwitch).containsExactly([{}, {image: 'cross'}]);
  assert("Empty cell drag processor").that(puzzle.cells[0][1].dragProcessor).isNotNull();
  assert("Edge chooser").that(puzzle.edges[0][0][1].chooserValues).isNull();
  assert("Edge click").that(puzzle.edges[0][0][1].clickSwitch).isNull();
  assert("Edge drag").that(puzzle.edges[0][0][1].dragSwitch).isNull();
  assert("Connector chooser").that(puzzle.connectors[0][0]['h'].chooserValues).isNull();
  assert("Connector click").that(puzzle.connectors[0][0]['h'].clickSwitch).isNull();
  assert("Connector drag").that(puzzle.connectors[0][0]['h'].dragSwitch).containsExactly([{}, {color: puzzle.colorSchema.lineColor, returnValue: '1'}]);
  assert("Vertical connector drag").that(puzzle.connectors[0][0]['v'].dragSwitch).containsExactly([{}, {color: puzzle.colorSchema.lineColor, returnValue: '1'}]);
}),

test('Author controllers',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4");
  puzzle.edit();

  assert("Cell chooser").that(puzzle.cells[0][0].chooserValues).containsAtLeast([{}, {text: 'A', returnValue: 'A'}, {text: 'B', returnValue: 'B'}, {text: 'Z', returnValue: 'Z'}]);
  assert("Number of items in the cell chooser").that(puzzle.cells[0][0].chooserValues.length).isEqualTo(27);
  assert("Cell click").that(puzzle.cells[0][0].clickSwitch).isNull();
  assert("Cell drag processor").that(puzzle.cells[0][0].dragProcessor).isNull();
  assert("Edge click").that(puzzle.edges[0][0][1].clickSwitch).isNull();
  assert("Edge drag").that(puzzle.edges[0][0][1].dragSwitch).isNull();
  assert("Connector drag").that(puzzle.connectors[0][0]['h'].dragSwitch).isNull();
}),

test('Author controllers with letters in dimension',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4-ABC");
  puzzle.edit();

  assert("Cell chooser").that(puzzle.cells[0][0].chooserValues).containsExactly(
    [{}, {text: 'A', returnValue: 'A'}, {text: 'B', returnValue: 'B'}, {text: 'C', returnValue: 'C'}]);
}),

// Mouse processing tests
test('Draw line by drag between cells',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4", suite.clues);
  puzzle.start();

  assert("Connector value before drag").that(puzzle.connectors[0][0]['v'].getValue()).isNull();

  // From the letter in a1 to a2.
  suite.drag(puzzle, suite.cellPoint(puzzle, "a1"), suite.cellPoint(puzzle, "a2"));

  assert("Vertical connector value after drag").that(puzzle.connectors[0][0]['v'].getValue()).isEqualTo("1");
  assert("Vertical connector data after drag").that(puzzle.connectors[0][0]['v'].data).isEqualTo({color: puzzle.colorSchema.lineColor, returnValue: '1'});
  assert("Horizontal connector value after drag").that(puzzle.connectors[0][0]['h'].getValue()).isNull();
  assert("Submission data").that(puzzle.collectData()).isEqualTo({"connectors": {"a1-v": "1"}});
}),

test('Repeated drag removes the line',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4", suite.clues);
  puzzle.start();

  suite.drag(puzzle, suite.cellPoint(puzzle, "a1"), suite.cellPoint(puzzle, "a2"));
  assert("Connector value after drag").that(puzzle.connectors[0][0]['v'].getValue()).isEqualTo("1");

  // The same segment in the opposite direction.
  suite.drag(puzzle, suite.cellPoint(puzzle, "a2"), suite.cellPoint(puzzle, "a1"));

  assert("Connector value after second drag").that(puzzle.connectors[0][0]['v'].getValue()).isNull();
  assert("Submission data").that(puzzle.collectData()).isEqualTo({});
}),

test('Diagonal drag does not draw lines',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4", suite.clues);
  puzzle.start();

  // From a1 to b2.
  suite.drag(puzzle, suite.cellPoint(puzzle, "a1"), suite.cellPoint(puzzle, "b2"));

  assert("Submission data").that(puzzle.collectData()).isEqualTo({});
}),

test('Process clicks to cells',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4", suite.clues);
  puzzle.start();

  suite.cellClick(puzzle, "b1");

  assert("Empty cell data after one click").that(puzzle.cells[0][1].data).isEqualTo({image: 'cross'});
  // Crosses are solver's notes, they are not submitted.
  assert("Submission data after one click").that(puzzle.collectData()).isEqualTo({});

  suite.cellClick(puzzle, "b1");

  assert("Empty cell data after two clicks").that(puzzle.cells[0][1].data).isEqualTo({});

  suite.cellClick(puzzle, "a1");

  assert("Clue cell data after click").that(puzzle.cells[0][0].data).isEqualTo({text: 'A'});
}),

test('Choose letter in edit mode',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4");
  puzzle.edit();

  assert("Cell value before choice").that(puzzle.cells[1][1].getValue()).isNull();

  // Item 2 of the chooser is the letter B.
  puzzle.cells[1][1].switchOnChooser(2);

  assert("Cell value after choice").that(puzzle.cells[1][1].getValue()).isEqualTo("B");
  assert("Cell data after choice").that(puzzle.cells[1][1].data).isEqualTo({text: 'B', returnValue: 'B'});

  // The first item of the chooser clears the cell.
  puzzle.cells[1][1].switchOnChooser(0);

  assert("Cell value after clearing").that(puzzle.cells[1][1].getValue()).isNull();
}),

test('Lines can not be drawn in edit mode',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4");
  puzzle.edit();

  suite.drawLine(puzzle, "a4", "b4", "c4");

  assert("Connector a4-b4").that(puzzle.connectors[3][0]['h'].getValue()).isNull();
  assert("Connector b4-c4").that(puzzle.connectors[3][1]['h'].getValue()).isNull();
}),

// Data collector tests
test('Data collector',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4", suite.clues);
  puzzle.start();

  // Each pair of letters is connected by one drag.
  suite.drawLine(puzzle, "a1", "a2", "a3", "a4");
  suite.drawLine(puzzle, "d1", "c1", "b1", "b2", "b3");

  assert("Submission data").that(puzzle.collectData()).isEqualTo(
    {"connectors": {"a1-v": "1", "a2-v": "1", "a3-v": "1", "c1-h": "1", "b1-h": "1", "b1-v": "1", "b2-v": "1"}});
}),

test('Author data collector',(suite) => {
  let puzzle = suite.showPuzzle("arukone", "4x4");
  puzzle.edit();

  // Letters are chosen by the index of the chooser item: A in a1 and a4, B in d1 and b3.
  puzzle.cells[0][0].switchOnChooser(1);
  puzzle.cells[0][3].switchOnChooser(2);
  puzzle.cells[2][1].switchOnChooser(2);
  puzzle.cells[3][0].switchOnChooser(1);

  assert("Puzzle data").that(puzzle.collectData()).isEqualTo({"a1": "A", "d1": "B", "b3": "B", "a4": "A"});
}),

);
