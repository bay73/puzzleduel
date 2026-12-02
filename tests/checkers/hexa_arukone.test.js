// Cells of the hexagonal grid 3x3:
//       c1                    A at a1 and e3, line a1-b1-c1-d2-e3
//    b1    d2                 B at a3 and c3, line a3-b3-c3
// a1    c2    e3              C at c5 and e5, line c5-d5-e5
//    b2    d3
// a2    c3    e4
//    b3    d4
// a3    c4    e5
//    b4    d5
//       c5
// Connectors belong to the cell which is higher or to the left: "a1-v" joins a1 with the cell below (a2),
// "a1-u" joins a1 with the upper right cell (b1), "a1-d" joins a1 with the lower right cell (b2).
checkerTestSuite("hexa_arukone", "Hexa Arukone",

test('Correct solution',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  let data = {"connectors": {"a1-u": "1", "b1-u": "1", "c1-d": "1", "d2-d": "1", "a3-u": "1", "b3-u": "1", "c5-u": "1", "d5-u": "1"}};

  assert("Correct solution response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "OK"});
}),

test('Empty solution',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};

  assert("Empty solution response").that(Checker.check("3x3", clues, {})).isEqualTo({status: "Each letter should be connected to the same letter", errors: ["a1"]});
}),

test('Letter is not connected',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  // Line between C's is missing.
  let data = {"connectors": {"a1-u": "1", "b1-u": "1", "c1-d": "1", "d2-d": "1", "a3-u": "1", "b3-u": "1"}};

  assert("Not connected letter response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "Each letter should be connected to the same letter", errors: ["c5"]});
}),

test('Unfinished line',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  // Line from a1 stops in c1.
  let data = {"connectors": {"a1-u": "1", "b1-u": "1", "a3-u": "1", "b3-u": "1", "c5-u": "1", "d5-u": "1"}};

  assert("Unfinished line response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "Each line should connect two letters", errors: ["c1"]});
}),

test('Two lines from a letter',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  // Extra connector a1-v goes from a1 down to a2.
  let data = {"connectors": {"a1-v": "1", "a1-u": "1", "b1-u": "1", "c1-d": "1", "d2-d": "1", "a3-u": "1", "b3-u": "1", "c5-u": "1", "d5-u": "1"}};

  assert("Two lines from a letter response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "Only one line should go from each letter", errors: ["a1"]});
}),

test('Lines cross',(suite) => {
  // A's and B's stand at the opposite sides of c3: lines a2-b3-c3-d4-e5 and c2-c3-c4.
  let clues = {"a2": "A", "e5": "A", "c2": "B", "c4": "B"};
  let data = {"connectors": {"a2-d": "1", "b3-u": "1", "c3-d": "1", "d4-d": "1", "c2-v": "1", "c3-v": "1"}};

  assert("Lines cross response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "The lines can't cross", errors: ["c3"]});
}),

test('Different letters are connected',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  // Lines a1-a2-a3 and c3-d3-e3 connect A with B, line between C's is correct.
  let data = {"connectors": {"a1-v": "1", "a2-v": "1", "c3-u": "1", "d3-u": "1", "c5-u": "1", "d5-u": "1"}};

  assert("Different letters response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "Line should connect identical letters", errors: ["a1", "a3"]});
}),

test('Closed loop',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  // Extra loop d3-e4-d4.
  let data = {"connectors": {"a1-u": "1", "b1-u": "1", "c1-d": "1", "d2-d": "1", "a3-u": "1", "b3-u": "1", "c5-u": "1", "d5-u": "1", "d3-d": "1", "d3-v": "1", "d4-u": "1"}};

  assert("Closed loop response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "Each line should connect two letters", errors: ["d3"]});
}),

test('Connectors outside of the grid are ignored',(suite) => {
  let clues = {"a1": "A", "e3": "A", "a3": "B", "c3": "B", "c5": "C", "e5": "C"};
  // There are no cells to the right of e3 and below a3, the side "x" doesn't exist.
  let data = {"connectors": {"e3-u": "1", "a3-v": "1", "c2-x": "1", "a1-u": "1", "b1-u": "1", "c1-d": "1", "d2-d": "1", "a3-u": "1", "b3-u": "1", "c5-u": "1", "d5-u": "1"}};

  assert("Response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "OK"});
}),

);
