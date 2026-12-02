if (typeof util=="undefined") {
  var util = require('./util');
}

const Checker = {
check:function(dimension, clueData, data){
  // Create array
  var dim = util.parseDimension(dimension);
  var v = util.create2DArray(dim.rows, dim.cols, false)
  var h = util.create2DArray(dim.rows, dim.cols, false)
  var clues = util.create2DArray(dim.rows, dim.cols, "")

  // Parse data.
  for (var [key, value] of Object.entries(data)) {
    if (key=='connectors') {
      for (var [cKey, cValue] of Object.entries(value)) {
        if (cValue=='1') {
          var part = cKey.split("-");
          var pos = util.parseCoord(part[0]);
          if (!v[pos.y] || pos.x < 0 || pos.x >= dim.cols) {
            continue;
          }
          if (part[1]=="v" && pos.y < dim.rows - 1) {
            v[pos.y][pos.x] = true;
          }
          if (part[1]=="h" && pos.x < dim.cols - 1) {
            h[pos.y][pos.x] = true;
          }
        }
      }
    }
  }
  // Parse clues.
  for (var [key, value] of Object.entries(clueData)) {
    var pos = util.parseCoord(key);
    if (clues[pos.y] && typeof value == "string"){
      clues[pos.y][pos.x] = value;
    }
  }
  var res = Checker.checkCells(clues, v, h);
  if (res.status != "OK") {
    return res;
  }
  var res = Checker.checkLines(clues, v, h);
  if (res.status != "OK") {
    return res;
  }
  return {status: "OK"};
},
// Cells joined with the given one by line segments.
neighbours: function(v, h, pos) {
  var result = [];
  if (pos.x > 0 && h[pos.y][pos.x-1]) {
    result.push({x: pos.x-1, y: pos.y});
  }
  if (pos.x < h.cols-1 && h[pos.y][pos.x]) {
    result.push({x: pos.x+1, y: pos.y});
  }
  if (pos.y > 0 && v[pos.y-1][pos.x]) {
    result.push({x: pos.x, y: pos.y-1});
  }
  if (pos.y < v.rows-1 && v[pos.y][pos.x]) {
    result.push({x: pos.x, y: pos.y+1});
  }
  return result;
},
// A letter is the end of exactly one line, other cells are either empty or passed through by one line.
checkCells: function(clues, v, h) {
  for (var y = 0; y < clues.rows; y++) {
    for (var x = 0; x < clues.cols; x++) {
      var count = Checker.neighbours(v, h, {x: x, y: y}).length;
      if (clues[y][x] != "") {
        if (count == 0) {
          return {status: "Each letter should be connected to the same letter", errors: [util.coord(x,y)]};
        }
        if (count > 1) {
          return {status: "Only one line should go from each letter", errors: [util.coord(x,y)]};
        }
      } else {
        if (count == 1) {
          return {status: "Each line should connect two letters", errors: [util.coord(x,y)]};
        }
        if (count > 2) {
          return {status: "The lines can't cross", errors: [util.coord(x,y)]};
        }
      }
    }
  }
  return {status: "OK"};
},
checkLines: function(clues, v, h) {
  var used = util.create2DArray(clues.rows, clues.cols, false);
  for (var y = 0; y < clues.rows; y++) {
    for (var x = 0; x < clues.cols; x++) {
      if (clues[y][x] != "" && !used[y][x]) {
        var end = Checker.followLine(clues, v, h, {x: x, y: y}, used);
        if (clues[end.y][end.x] != clues[y][x]) {
          return {status: "Line should connect identical letters", errors: [util.coord(x,y), util.coord(end.x,end.y)]};
        }
      }
    }
  }
  // All lines starting at letters are marked, so the rest are closed loops.
  for (var y = 0; y < clues.rows; y++) {
    for (var x = 0; x < clues.cols; x++) {
      if (!used[y][x] && Checker.neighbours(v, h, {x: x, y: y}).length > 0) {
        return {status: "Each line should connect two letters", errors: [util.coord(x,y)]};
      }
    }
  }
  return {status: "OK"};
},
// Goes along the line starting at the letter till the letter at the other end.
followLine: function(clues, v, h, start, used) {
  var prev = start;
  var current = Checker.neighbours(v, h, start)[0];
  used[start.y][start.x] = true;
  while (clues[current.y][current.x] == "") {
    used[current.y][current.x] = true;
    var next = Checker.neighbours(v, h, current).filter(pos => pos.x != prev.x || pos.y != prev.y)[0];
    prev = current;
    current = next;
  }
  used[current.y][current.x] = true;
  return current;
},
};

module.exports = Checker;
