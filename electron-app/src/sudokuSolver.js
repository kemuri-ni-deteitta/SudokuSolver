// Sudoku Solver Logic

export class SudokuSolver {
  constructor(boxRows, boxCols) {
    this.boxRows = boxRows;
    this.boxCols = boxCols;
    this.n = boxRows * boxCols;
  }

  // Get candidates for a cell
  candidates(grid, r, c) {
    if (grid[r][c] !== 0) {
      return new Set();
    }

    const used = new Set();
    
    // Row
    for (let i = 0; i < this.n; i++) {
      if (grid[r][i] !== 0) used.add(grid[r][i]);
    }
    
    // Column
    for (let i = 0; i < this.n; i++) {
      if (grid[i][c] !== 0) used.add(grid[i][c]);
    }
    
    // Box
    const boxStartR = Math.floor(r / this.boxRows) * this.boxRows;
    const boxStartC = Math.floor(c / this.boxCols) * this.boxCols;
    for (let i = boxStartR; i < boxStartR + this.boxRows; i++) {
      for (let j = boxStartC; j < boxStartC + this.boxCols; j++) {
        if (grid[i][j] !== 0) used.add(grid[i][j]);
      }
    }

    const candidates = new Set();
    for (let v = 1; v <= this.n; v++) {
      if (!used.has(v)) candidates.add(v);
    }
    return candidates;
  }

  // Pick next cell with minimum remaining values (MRV)
  pickNextCell(grid) {
    let best = null;
    
    for (let r = 0; r < this.n; r++) {
      for (let c = 0; c < this.n; c++) {
        if (grid[r][c] === 0) {
          const cands = this.candidates(grid, r, c);
          if (cands.size === 0) {
            return { r, c, cands: new Set(), contradiction: true };
          }
          if (best === null || cands.size < best.cands.size) {
            best = { r, c, cands };
            if (cands.size === 1) {
              return best;
            }
          }
        }
      }
    }
    
    return best; // null if solved
  }

  // Validate grid
  isValidGrid(grid) {
    const hasDuplicate = (arr) => {
      const seen = new Set();
      for (const x of arr) {
        if (x === 0) continue;
        if (seen.has(x)) return true;
        seen.add(x);
      }
      return false;
    };

    // Rows
    for (let r = 0; r < this.n; r++) {
      if (hasDuplicate(grid[r])) {
        return { valid: false, msg: `Ошибка: повтор в строке ${r + 1}` };
      }
    }

    // Columns
    for (let c = 0; c < this.n; c++) {
      const col = [];
      for (let r = 0; r < this.n; r++) {
        col.push(grid[r][c]);
      }
      if (hasDuplicate(col)) {
        return { valid: false, msg: `Ошибка: повтор в столбце ${c + 1}` };
      }
    }

    // Boxes
    for (let rr = 0; rr < this.n; rr += this.boxRows) {
      for (let cc = 0; cc < this.n; cc += this.boxCols) {
        const box = [];
        for (let r = rr; r < rr + this.boxRows; r++) {
          for (let c = cc; c < cc + this.boxCols; c++) {
            box.push(grid[r][c]);
          }
        }
        if (hasDuplicate(box)) {
          return { valid: false, msg: `Ошибка: повтор в блоке (начало ${rr + 1},${cc + 1})` };
        }
      }
    }

    return { valid: true, msg: 'OK' };
  }

  // Describe candidates for a cell
  describeCandidates(grid, r, c, cands) {
    const rowUsed = [];
    for (let i = 0; i < this.n; i++) {
      if (grid[r][i] !== 0) rowUsed.push(grid[r][i]);
    }
    rowUsed.sort((a, b) => a - b);

    const colUsed = [];
    for (let i = 0; i < this.n; i++) {
      if (grid[i][c] !== 0) colUsed.push(grid[i][c]);
    }
    colUsed.sort((a, b) => a - b);

    const boxStartR = Math.floor(r / this.boxRows) * this.boxRows;
    const boxStartC = Math.floor(c / this.boxCols) * this.boxCols;
    const boxUsed = [];
    for (let i = boxStartR; i < boxStartR + this.boxRows; i++) {
      for (let j = boxStartC; j < boxStartC + this.boxCols; j++) {
        if (grid[i][j] !== 0) boxUsed.push(grid[i][j]);
      }
    }
    boxUsed.sort((a, b) => a - b);

    const candList = Array.from(cands).sort((a, b) => a - b);
    return `Кандидаты для (${r + 1},${c + 1}): [${candList.join(', ')}]. В строке уже [${rowUsed.join(', ')}], в столбце [${colUsed.join(', ')}], в блоке [${boxUsed.join(', ')}].`;
  }

  // Solve with step-by-step explanation
  solveWithSteps(startGrid) {
    const grid = startGrid.map(row => [...row]);
    const steps = [];

    const validation = this.isValidGrid(grid);
    if (!validation.valid) {
      steps.push({ kind: 'note', msg: validation.msg });
      return { solved: false, steps, grid };
    }

    steps.push({
      kind: 'note',
      msg: 'Старт: сначала ставлю очевидные клетки (1 кандидат). Если их нет — перебор с откатом (backtracking).'
    });

    const place = (r, c, v, kind, msg) => {
      grid[r][c] = v;
      steps.push({ kind, r, c, val: v, msg });
    };

    const clearCell = (r, c, msg) => {
      grid[r][c] = 0;
      steps.push({ kind: 'backtrack', r, c, val: 0, msg });
    };

    const backtrack = () => {
      const pick = this.pickNextCell(grid);

      // Solved
      if (pick === null) {
        return true;
      }

      const { r, c, cands, contradiction } = pick;

      // Contradiction
      if (contradiction || cands.size === 0) {
        steps.push({
          kind: 'note',
          msg: `Противоречие: клетка (${r + 1},${c + 1}) без кандидатов.`
        });
        return false;
      }

      steps.push({
        kind: 'note',
        msg: `Выбор клетки: (${r + 1},${c + 1}) с ${cands.size} кандидатами (минимум по полю).`
      });
      steps.push({
        kind: 'note',
        msg: this.describeCandidates(grid, r, c, cands)
      });

      // Naked single => logical
      if (cands.size === 1) {
        const v = Array.from(cands)[0];
        place(r, c, v, 'set', `Логика: (${r + 1},${c + 1}) единственный кандидат = ${v}.`);
        return backtrack();
      }

      // Guess
      const candList = Array.from(cands).sort((a, b) => a - b);
      steps.push({
        kind: 'note',
        msg: `Выбор: клетка (${r + 1},${c + 1}) кандидаты [${candList.join(', ')}]. Начинаю предположения.`
      });

      for (const v of candList) {
        place(r, c, v, 'guess', `Предположение: ставлю ${v} в (${r + 1},${c + 1}).`);
        if (backtrack()) {
          return true;
        }
        clearCell(r, c, `Откат: ${v} в (${r + 1},${c + 1}) не подошло, очищаю клетку.`);
      }

      return false;
    };

    const solved = backtrack();
    if (solved) {
      steps.push({ kind: 'note', msg: 'Готово: судоку решено.' });
    } else {
      steps.push({ kind: 'note', msg: 'Не получилось: судоку не имеет решения или поле противоречиво.' });
    }

    return { solved, steps, grid };
  }
}

