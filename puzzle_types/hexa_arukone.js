if (typeof util=="undefined") {
  var util = require('./util');
}

const Checker = {
// Position of the second cell of the connector relative to the cell which owns it:
// 'v' - the cell below, 'u' - the upper right cell, 'd' - the lower right cell.
SIDES: {
  'v': {x: 0, y: 1},
  'u': {x: 1, y: 0},
  'd': {x: 1, y: 1}
},
check:function(dimension, clueData, data){
  // Create array
  var dim = util.parseDimension(dimension);
  var cells = [];
  for (var y = 0; y < dim.rows + dim.cols - 1; y++) {
    cells[y] = new Array(2*dim.cols - 1);
    for (var x = 0; x < 2*dim.cols - 1; x++) {
      if (y - x < dim.rows && x - y < dim.cols) {
        cells[y][x] = {x: x, y: y, clue: "", links: [], used: false};
      }
    }
  }
  var cellAt = function(x, y) {
    return cells[y] && cells[y][x] ? cells[y][x] : null;
  }

  // Parse data.
  if (data && data.connectors) {
    for (var [key, value] of Object.entries(data.connectors)) {
      var part = key.split("-");
      var shift = Checker.SIDES[part[1]];
      if (value != '1' || !shift) {
        continue;
      }
      var pos = Checker.parseCoord(part[0]);
      var first = cellAt(pos.x, pos.y);
      var second = cellAt(pos.x + shift.x, pos.y + shift.y);
      if (first && second) {
        first.links.push(second);
        second.links.push(first);
      }
    }
  }
  // Parse clues.
  for (var [key, value] of Object.entries(clueData)) {
    var pos = Checker.parseCoord(key);
    var cell = cellAt(pos.x, pos.y);
    if (cell && typeof value == "string") {
      cell.clue = value;
    }
  }
  var allCells = [];
  cells.forEach(row => row.forEach(cell => allCells.push(cell)));

  var res = Checker.checkCells(allCells);
  if (res.status != "OK") {
    return res;
  }
  var res = Checker.checkLines(allCells);
  if (res.status != "OK") {
    return res;
  }
  return {status: "OK"};
},
parseCoord: function(key) {
  return {x: key.charCodeAt(0) - 'a'.charCodeAt(0), y: parseInt(key.substring(1)) - 1};
},
coord: function(cell) {
  return String.fromCharCode('a'.charCodeAt(0) + cell.x) + (cell.y + 1).toString();
},
// A letter is the end of exactly one line, other cells are either empty or passed through by one line.
checkCells: function(allCells) {
  for (var cell of allCells) {
    var count = cell.links.length;
    if (cell.clue != "") {
      if (count == 0) {
        return {status: "Each letter should be connected to the same letter", errors: [Checker.coord(cell)]};
      }
      if (count > 1) {
        return {status: "Only one line should go from each letter", errors: [Checker.coord(cell)]};
      }
    } else {
      if (count == 1) {
        return {status: "Each line should connect two letters", errors: [Checker.coord(cell)]};
      }
      if (count > 2) {
        return {status: "The lines can't cross", errors: [Checker.coord(cell)]};
      }
    }
  }
  return {status: "OK"};
},
checkLines: function(allCells) {
  for (var cell of allCells) {
    if (cell.clue != "" && !cell.used) {
      var end = Checker.followLine(cell);
      if (end.clue != cell.clue) {
        return {status: "Line should connect identical letters", errors: [Checker.coord(cell), Checker.coord(end)]};
      }
    }
  }
  // All lines starting at letters are marked, so the rest are closed loops.
  for (var cell of allCells) {
    if (!cell.used && cell.links.length > 0) {
      return {status: "Each line should connect two letters", errors: [Checker.coord(cell)]};
    }
  }
  return {status: "OK"};
},
// Goes along the line starting at the letter till the letter at the other end.
followLine: function(start) {
  var prev = start;
  var current = start.links[0];
  start.used = true;
  while (current.clue == "") {
    current.used = true;
    var next = current.links.filter(cell => cell != prev)[0];
    prev = current;
    current = next;
  }
  current.used = true;
  return current;
},
};

module.exports = Checker;
