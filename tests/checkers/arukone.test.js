// Puzzle 4x4 and its solution. Identical letters are connected by lines:
//   A . . B      A  +-----B      a1 b1 c1 d1
//   . . . .      |  |            a2 b2 c2 d2
//   . B . .      |  B            a3 b3 c3 d3
//   A . . .      A               a4 b4 c4 d4
// Connector "a1-h" joins a1 with b1, connector "a1-v" joins a1 with a2.
checkerTestSuite("arukone", "Arukone",

test('Correct solution',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  let data = {"connectors": {"a1-v": "1", "a2-v": "1", "a3-v": "1", "c1-h": "1", "b1-h": "1", "b1-v": "1", "b2-v": "1"}};

  assert("Correct solution response").that(Checker.check("4x4", clues, data)).isEqualTo({status: "OK"});
}),

test('Empty solution',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};

  assert("Empty solution response").that(Checker.check("4x4", clues, {})).isEqualTo({status: "Each letter should be connected to the same letter", errors: ["a1"]});
}),

test('Letter is not connected',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  // Line between B's is missing.
  let data = {"connectors": {"a1-v": "1", "a2-v": "1", "a3-v": "1"}};

  assert("Not connected letter response").that(Checker.check("4x4", clues, data)).isEqualTo({status: "Each letter should be connected to the same letter", errors: ["d1"]});
}),

test('Unfinished line',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  // Line from a1 stops in a3.
  let data = {"connectors": {"a1-v": "1", "a2-v": "1", "c1-h": "1", "b1-h": "1", "b1-v": "1", "b2-v": "1"}};

  assert("Unfinished line response").that(Checker.check("4x4", clues, data)).isEqualTo({status: "Each line should connect two letters", errors: ["a3"]});
}),

test('Two lines from a letter',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  // Extra connector a1-h joins a1 with the line between B's.
  let data = {"connectors": {"a1-h": "1", "a1-v": "1", "a2-v": "1", "a3-v": "1", "c1-h": "1", "b1-h": "1", "b1-v": "1", "b2-v": "1"}};

  assert("Two lines from a letter response").that(Checker.check("4x4", clues, data)).isEqualTo({status: "Only one line should go from each letter", errors: ["a1"]});
}),

test('Line passes through a letter',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  // Line goes on from b3 to b4.
  let data = {"connectors": {"a1-v": "1", "a2-v": "1", "a3-v": "1", "c1-h": "1", "b1-h": "1", "b1-v": "1", "b2-v": "1", "b3-v": "1"}};

  assert("Line through a letter response").that(Checker.check("4x4", clues, data)).isEqualTo({status: "Only one line should go from each letter", errors: ["b3"]});
}),

test('Lines cross',(suite) => {
  // A's and B's stand at the opposite sides of the cross.
  let clues = {"b1": "A", "b3": "A", "a2": "B", "c2": "B"};
  let data = {"connectors": {"b1-v": "1", "b2-v": "1", "a2-h": "1", "b2-h": "1"}};

  assert("Lines cross response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "The lines can't cross", errors: ["b2"]});
}),

test('Line branches',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  // Extra connector a2-h joins two lines.
  let data = {"connectors": {"a1-v": "1", "a2-v": "1", "a3-v": "1", "a2-h": "1", "c1-h": "1", "b1-h": "1", "b1-v": "1", "b2-v": "1"}};

  assert("Line branches response").that(Checker.check("4x4", clues, data)).isEqualTo({status: "The lines can't cross", errors: ["a2"]});
}),

test('Different letters are connected',(suite) => {
  //   A B      a1 b1
  //   B A      a2 b2
  let clues = {"a1": "A", "b1": "B", "a2": "B", "b2": "A"};
  let data = {"connectors": {"a1-h": "1", "a2-h": "1"}};

  assert("Different letters response").that(Checker.check("2x2", clues, data)).isEqualTo({status: "Line should connect identical letters", errors: ["a1", "b1"]});
}),

test('Closed loop',(suite) => {
  let clues = {"a1": "A", "d1": "B", "b3": "B", "a4": "A"};
  // Extra loop c3-d3-d4-c4.
  let data = {"connectors": {"a1-v": "1", "a2-v": "1", "a3-v": "1", "c1-h": "1", "b1-h": "1", "b1-v": "1", "b2-v": "1", "c3-h": "1", "c4-h": "1", "c3-v": "1", "d3-v": "1"}};

  assert("Closed loop response").that(Checker.check("4x4", clues, data)).isEqualTo({status: "Each line should connect two letters", errors: ["c3"]});
}),

test('Not all cells are used',(suite) => {
  // Lines are not required to visit all cells.
  let clues = {"a1": "A", "b1": "A"};
  let data = {"connectors": {"a1-h": "1"}};

  assert("Unused cells response").that(Checker.check("3x3", clues, data)).isEqualTo({status: "OK"});
}),

);
