hexaArukoneTestSuite = uiTestSuite("Hexa Arukone", "hexapuzzle", "hexaPuzzleType",

// Cells of the hexagonal grid 3x3 (puzzle.cells[row][column]):
//       c1                    A at a1 and e3, line a1-b1-c1-d2-e3
//    b1    d2                 B at a3 and c3, line a3-b3-c3
// a1    c2    e3              C at c5 and e5, line c5-d5-e5
//    b2    d3
// a2    c3    e4
//    b3    d4
// a3    c4    e5
//    b4    d5
//       c5
// Connectors belong to the cell which is higher or to the left (puzzle.connectors[row][column][side]):
// 'v' joins the cell with the cell below, 'u' - with the upper right cell, 'd' - with the lower right cell.

beforeSuite((suite, cb)=> {
  suite.clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  suite.cell = function(puzzle, name) {
    return puzzle.cells[parseInt(name.substring(1)) - 1][name.charCodeAt(0) - 'a'.charCodeAt(0)];
  };
  // Emulates one mouse drag passing through the centers of the given cells, e.g. drawLine(puzzle, "a1", "b1", "c1").
  suite.drawLine = function(puzzle, ...cells) {
    let points = cells.map(name => suite.cell(puzzle, name).center());
    puzzle.controller.onMouseDown(suite.mouseEvent(points[0]));
    for (let i = 1; i < points.length; i++) {
      puzzle.controller.onMouseMove(suite.mouseEvent(points[i]));
    }
    puzzle.controller.onMouseUp(suite.mouseEvent(points[points.length - 1]));
  };
  cb();
}),

// Controller definition tests
test('Solver controllers',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  assert("Clue cell data").that(puzzle.cells[0][0].data).isEqualTo({text: 'A'});
  assert("Clue cell chooser").that(puzzle.cells[0][0].chooserValues).isNull();
  assert("Clue cell click").that(puzzle.cells[0][0].clickSwitch).isNull();
  assert("Clue cell drag processor").that(puzzle.cells[0][0].dragProcessor).isNotNull();
  assert("Empty cell chooser").that(puzzle.cells[0][1].chooserValues).isNull();
  assert("Empty cell click").that(puzzle.cells[0][1].clickSwitch).containsExactly([{}, {image: 'cross'}]);
  assert("Empty cell drag processor").that(puzzle.cells[0][1].dragProcessor).isNotNull();
  assert("Edge click").that(puzzle.edges[0][0][3].clickSwitch).isNull();
  assert("Connector chooser").that(puzzle.connectors[0][0]['v'].chooserValues).isNull();
  assert("Connector click").that(puzzle.connectors[0][0]['v'].clickSwitch).isNull();
  for (let side of ['v', 'u', 'd']) {
    assert("Connector " + side + " drag").that(puzzle.connectors[0][0][side].dragSwitch).containsExactly([{}, {color: puzzle.colorSchema.lineColor, returnValue: '1'}]);
  }
}),

test('Author controllers',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3");
  puzzle.edit();

  assert("Cell chooser").that(puzzle.cells[0][0].chooserValues).containsAtLeast([{}, {text: 'A', returnValue: 'A'}, {text: 'B', returnValue: 'B'}, {text: 'Z', returnValue: 'Z'}]);
  assert("Number of items in the cell chooser").that(puzzle.cells[0][0].chooserValues.length).isEqualTo(27);
  assert("Cell click").that(puzzle.cells[0][0].clickSwitch).isNull();
  assert("Cell drag processor").that(puzzle.cells[0][0].dragProcessor).isNull();
  assert("Connector drag").that(puzzle.connectors[0][0]['v'].dragSwitch).isNull();
}),

test('Author controllers with letters in dimension',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3-ABC");
  puzzle.edit();

  assert("Cell chooser").that(puzzle.cells[0][0].chooserValues).containsExactly(
    [{}, {text: 'A', returnValue: 'A'}, {text: 'B', returnValue: 'B'}, {text: 'C', returnValue: 'C'}]);
}),

// Grid structure tests
test('Connectors exist only between cells of the grid',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  // Central cell c3 has all three connectors.
  assert("Connectors of c3").that(Object.keys(puzzle.connectors[2][2]).sort()).isEqualTo(['d', 'u', 'v']);
  // a3 is the bottom left corner: no cell below.
  assert("Connectors of a3").that(Object.keys(puzzle.connectors[2][0]).sort()).isEqualTo(['d', 'u']);
  // c1 is the top corner: no upper right cell.
  assert("Connectors of c1").that(Object.keys(puzzle.connectors[0][2]).sort()).isEqualTo(['d', 'v']);
  // e3 is the top right corner: only the cell below.
  assert("Connectors of e3").that(Object.keys(puzzle.connectors[2][4])).isEqualTo(['v']);
  // c5 is the bottom corner: only the upper right cell.
  assert("Connectors of c5").that(Object.keys(puzzle.connectors[4][2])).isEqualTo(['u']);
  // e5 is the bottom right corner.
  assert("Connectors of e5").that(Object.keys(puzzle.connectors[4][4])).isEqualTo([]);
  // 19 cells of the grid have 42 pairs of neighbours.
  assert("Number of connectors").that(puzzle.elements.filter(element => element.constructor.name == "hexaPuzzleConnector").length).isEqualTo(42);
}),

test('Connector is drawn between centers of the cells',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  let c3 = suite.cell(puzzle, "c3").center();
  let ends = {'v': "c4", 'u': "d3", 'd': "d4"};
  for (let side of ['v', 'u', 'd']) {
    let other = suite.cell(puzzle, ends[side]).center();
    let center = puzzle.connectors[2][2][side].center();
    assert("Connector " + side + " center x").that(Math.abs(center.x - (c3.x + other.x)/2) < 0.001).isEqualTo(true);
    assert("Connector " + side + " center y").that(Math.abs(center.y - (c3.y + other.y)/2) < 0.001).isEqualTo(true);
  }
  // Neighbour cells are at the same distance in all directions.
  let below = suite.cell(puzzle, "c4").center();
  let upperRight = suite.cell(puzzle, "d3").center();
  let lowerRight = suite.cell(puzzle, "d4").center();
  assert("Cell below").that(below.x == c3.x && below.y > c3.y).isEqualTo(true);
  assert("Upper right cell").that(upperRight.x > c3.x && upperRight.y < c3.y).isEqualTo(true);
  assert("Lower right cell").that(lowerRight.x > c3.x && lowerRight.y > c3.y).isEqualTo(true);
}),

// Mouse processing tests
test('Draw line by drag in all directions',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  assert("Connector value before drag").that(puzzle.connectors[2][2]['v'].getValue()).isNull();

  suite.drawLine(puzzle, "c3", "c4");
  assert("Connector down").that(puzzle.connectors[2][2]['v'].getValue()).isEqualTo("1");
  assert("Connector data").that(puzzle.connectors[2][2]['v'].data).isEqualTo({color: puzzle.colorSchema.lineColor, returnValue: '1'});

  suite.drawLine(puzzle, "c3", "d3");
  assert("Connector to upper right").that(puzzle.connectors[2][2]['u'].getValue()).isEqualTo("1");

  suite.drawLine(puzzle, "c3", "d4");
  assert("Connector to lower right").that(puzzle.connectors[2][2]['d'].getValue()).isEqualTo("1");

  // Opposite directions use connectors of the neighbour cells.
  suite.drawLine(puzzle, "c3", "c2");
  assert("Connector up").that(puzzle.connectors[1][2]['v'].getValue()).isEqualTo("1");

  suite.drawLine(puzzle, "c3", "b3");
  assert("Connector to lower left").that(puzzle.connectors[2][1]['u'].getValue()).isEqualTo("1");

  suite.drawLine(puzzle, "c3", "b2");
  assert("Connector to upper left").that(puzzle.connectors[1][1]['d'].getValue()).isEqualTo("1");

  assert("Submission data").that(puzzle.collectData()).isEqualTo(
    {"connectors": {"c3-v": "1", "c3-u": "1", "c3-d": "1", "c2-v": "1", "b3-u": "1", "b2-d": "1"}});
}),

test('Repeated drag removes the line',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  suite.drawLine(puzzle, "a1", "b1");
  assert("Connector value after drag").that(puzzle.connectors[0][0]['u'].getValue()).isEqualTo("1");

  // The same segment in the opposite direction.
  suite.drawLine(puzzle, "b1", "a1");

  assert("Connector value after second drag").that(puzzle.connectors[0][0]['u'].getValue()).isNull();
  assert("Submission data").that(puzzle.collectData()).isEqualTo({});
}),

test('One mouse move along a line draws several connectors',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  // From a1 straight to c1 through b1.
  suite.drawLine(puzzle, "a1", "c1");
  // From c1 straight down to c3 through c2.
  suite.drawLine(puzzle, "c3", "c1");
  // From a1 to c3 through b2.
  suite.drawLine(puzzle, "a1", "c3");

  assert("Submission data").that(puzzle.collectData()).isEqualTo(
    {"connectors": {"a1-u": "1", "b1-u": "1", "c1-v": "1", "c2-v": "1", "a1-d": "1", "b2-d": "1"}});
}),

test('Drag between cells which are not at one line does not draw lines',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  // b1 and b2 are neighbours of a1, but c2 is not at one line with a1. The same for a1 and b3.
  suite.drawLine(puzzle, "a1", "c2");
  suite.drawLine(puzzle, "a1", "b3");

  assert("Submission data").that(puzzle.collectData()).isEqualTo({});
}),

test('Process clicks to cells',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  let empty = suite.cell(puzzle, "b1");
  suite.click(puzzle, empty.center());

  assert("Empty cell data after one click").that(empty.data).isEqualTo({image: 'cross'});
  // Crosses are solver's notes, they are not submitted.
  assert("Submission data after one click").that(puzzle.collectData()).isEqualTo({});

  suite.click(puzzle, empty.center());

  assert("Empty cell data after two clicks").that(empty.data).isEqualTo({});

  let clue = suite.cell(puzzle, "a1");
  suite.click(puzzle, clue.center());

  assert("Clue cell data after click").that(clue.data).isEqualTo({text: 'A'});
}),

test('Lines can not be drawn in edit mode',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3");
  puzzle.edit();

  suite.drawLine(puzzle, "a1", "b1", "c1");

  assert("Connector a1-b1").that(puzzle.connectors[0][0]['u'].getValue()).isNull();
  assert("Connector b1-c1").that(puzzle.connectors[0][1]['u'].getValue()).isNull();
}),

test('Element by coordinate',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  // Coordinates from the solving log are resolved to the same elements.
  for (let side of ['v', 'u', 'd']) {
    let connector = puzzle.connectors[2][2][side];
    assert("Connector " + side + " coordinate").that(connector.getLogCoordinates()).isEqualTo("c3-" + side);
    assert("Connector " + side + " by coordinate").that(puzzle.getElementByCoordinate("c3-" + side) === connector).isEqualTo(true);
  }
  assert("Cell by coordinate").that(puzzle.getElementByCoordinate("c3") === puzzle.cells[2][2]).isEqualTo(true);
  assert("Edge by coordinate").that(puzzle.getElementByCoordinate("c3-e1") === puzzle.edges[2][2][1]).isEqualTo(true);
}),

// Data collector tests
test('Data collector',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3", suite.clues);
  puzzle.start();

  // Each pair of letters is connected by one drag.
  suite.drawLine(puzzle, "a1", "b1", "c1", "d2", "e3");
  suite.drawLine(puzzle, "a3", "b3", "c3");
  suite.drawLine(puzzle, "e5", "d5", "c5");

  assert("Submission data").that(puzzle.collectData()).isEqualTo(
    {"connectors": {"a1-u": "1", "b1-u": "1", "c1-d": "1", "d2-d": "1", "a3-u": "1", "b3-u": "1", "c5-u": "1", "d5-u": "1"}});
}),

test('Author data collector',(suite) => {
  let puzzle = suite.showPuzzle("hexa_arukone", "3x3");
  puzzle.edit();

  // Letters are chosen by the index of the chooser item.
  suite.cell(puzzle, "a1").switchOnChooser(1);
  suite.cell(puzzle, "e3").switchOnChooser(1);
  suite.cell(puzzle, "a3").switchOnChooser(2);
  suite.cell(puzzle, "c3").switchOnChooser(2);

  assert("Puzzle data").that(puzzle.collectData()).isEqualTo({"a1": "A", "e3": "A", "a3": "B", "c3": "B"});
}),

);
