import React, { useState, useEffect, useRef, useCallback } from 'react';
import SudokuGrid from './components/SudokuGrid';
import ControlPanel from './components/ControlPanel';
import LogPanel from './components/LogPanel';
import SettingsPanel from './components/SettingsPanel';
import { SudokuSolver } from './sudokuSolver';
import './styles.css';

function App() {
  const [boxRows, setBoxRows] = useState(3);
  const [boxCols, setBoxCols] = useState(3);
  const n = boxRows * boxCols;
  
  const [grid, setGrid] = useState(() => {
    const n = 3 * 3;
    return Array(n).fill(null).map(() => Array(n).fill(0));
  });
  
  const [fixed, setFixed] = useState(new Set());
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(120);
  const [log, setLog] = useState([]);
  
  const solverRef = useRef(new SudokuSolver(boxRows, boxCols));
  const playingRef = useRef(false);

  // Update solver when box dimensions change
  useEffect(() => {
    solverRef.current = new SudokuSolver(boxRows, boxCols);
    const newN = boxRows * boxCols;
    setGrid(Array(newN).fill(null).map(() => Array(newN).fill(0)));
    setFixed(new Set());
    setSteps([]);
    setStepIndex(0);
    setLog([]);
  }, [boxRows, boxCols]);

  // Auto-play steps
  useEffect(() => {
    if (playing && steps.length > 0 && stepIndex < steps.length) {
      const timer = setTimeout(() => {
        if (playingRef.current) {
          doOneStep();
        }
      }, speed);
      return () => clearTimeout(timer);
    } else if (playing && steps.length > 0 && stepIndex >= steps.length) {
      setPlaying(false);
      playingRef.current = false;
      appendLog('Шаги закончились.');
    }
  }, [playing, stepIndex, steps.length, speed, doOneStep, appendLog]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  const appendLog = (text) => {
    setLog(prev => [...prev, text]);
  };

  const clearLog = () => {
    setLog([]);
  };

  const updateGrid = (newGrid) => {
    setGrid(newGrid);
  };

  const updateCell = (r, c, value) => {
    const newGrid = grid.map(row => [...row]);
    newGrid[r][c] = value;
    setGrid(newGrid);
    
    if (value !== 0) {
      setFixed(prev => new Set(prev).add(`${r},${c}`));
    } else {
      setFixed(prev => {
        const newSet = new Set(prev);
        newSet.delete(`${r},${c}`);
        return newSet;
      });
    }
  };

  const clear = () => {
    setPlaying(false);
    playingRef.current = false;
    clearLog();
    setSteps([]);
    setStepIndex(0);
    setFixed(new Set());
    const newGrid = Array(n).fill(null).map(() => Array(n).fill(0));
    setGrid(newGrid);
    appendLog('Поле очищено.');
  };

  const check = () => {
    const validation = solverRef.current.isValidGrid(grid);
    if (validation.valid) {
      alert('Поле корректно (противоречий не найдено).');
    } else {
      alert(validation.msg);
    }
  };

  const prepareSteps = () => {
    setPlaying(false);
    playingRef.current = false;
    clearLog();
    
    const validation = solverRef.current.isValidGrid(grid);
    if (!validation.valid) {
      appendLog(validation.msg);
      alert(validation.msg);
      return;
    }

    // Check if grid has at least one number
    const hasNumbers = grid.some(row => row.some(cell => cell !== 0));
    if (!hasNumbers) {
      appendLog('Введите хотя бы одно число в поле перед решением.');
      alert('Введите хотя бы одно число в поле перед решением.');
      return;
    }

    const result = solverRef.current.solveWithSteps(grid);
    setSteps(result.steps);
    setStepIndex(0);
    appendLog(`Шаги подготовлены: ${result.steps.length}. Нажми «Шаг» или «Играть ▶».`);
    if (!result.solved) {
      appendLog('Внимание: решатель не нашёл решения.');
    }
  };

  const doOneStep = useCallback(() => {
    if (steps.length === 0) {
      return;
    }
    
    if (stepIndex >= steps.length) {
      appendLog('Шаги закончились.');
      setPlaying(false);
      playingRef.current = false;
      return;
    }

    const step = steps[stepIndex];
    setStepIndex(prev => prev + 1);

    if (step.kind === 'set' || step.kind === 'guess' || step.kind === 'backtrack') {
      if (step.r !== undefined && step.c !== undefined) {
        setGrid(prevGrid => {
          const newGrid = prevGrid.map(row => [...row]);
          newGrid[step.r][step.c] = step.val || 0;
          return newGrid;
        });
      }
      appendLog(step.msg);
    } else {
      appendLog(step.msg);
    }
  }, [steps, stepIndex, appendLog]);

  const play = () => {
    if (steps.length === 0) {
      // Prepare steps first, then start playing
      const validation = solverRef.current.isValidGrid(grid);
      if (!validation.valid) {
        appendLog(validation.msg);
        alert(validation.msg);
        return;
      }
      
      const hasNumbers = grid.some(row => row.some(cell => cell !== 0));
      if (!hasNumbers) {
        appendLog('Введите хотя бы одно число в поле перед решением.');
        alert('Введите хотя бы одно число в поле перед решением.');
        return;
      }

      const result = solverRef.current.solveWithSteps(grid);
      setSteps(result.steps);
      setStepIndex(0);
      appendLog(`Шаги подготовлены: ${result.steps.length}. Начинаю воспроизведение.`);
      if (!result.solved) {
        appendLog('Внимание: решатель не нашёл решения.');
      }
      
      // Start playing after steps are set
      setTimeout(() => {
        setPlaying(true);
        playingRef.current = true;
      }, 50);
    } else {
      setPlaying(true);
      playingRef.current = true;
    }
  };

  const pause = () => {
    setPlaying(false);
    playingRef.current = false;
  };

  const applyGridSettings = () => {
    if (boxRows < 1 || boxCols < 1) {
      alert('Размер блока должен быть > 0.');
      return;
    }
    const newN = boxRows * boxCols;
    if (newN < 4 || newN > 16) {
      alert('Поддерживаются размеры N от 4 до 16.');
      return;
    }
    
    pause();
    clearLog();
    appendLog(`Применено: поле ${newN}×${newN}, блоки ${boxRows}×${boxCols}.`);
    const newGrid = Array(newN).fill(null).map(() => Array(newN).fill(0));
    setGrid(newGrid);
    setFixed(new Set());
    setSteps([]);
    setStepIndex(0);
  };

  return (
    <div className="app">
      <div className="header">
        <h1>Universal Sudoku Solver</h1>
        <p className="subtitle">
          Меняй размер поля и блоков (например 6×6 с блоками 2×3). Вводи числа, затем нажми «Играть ▶».
        </p>
      </div>

      <div className="body">
        <div className="left-panel">
          <SettingsPanel
            boxRows={boxRows}
            boxCols={boxCols}
            speed={speed}
            onBoxRowsChange={setBoxRows}
            onBoxColsChange={setBoxCols}
            onSpeedChange={setSpeed}
            onApply={applyGridSettings}
            onClear={clear}
            onCheck={check}
          />

          <SudokuGrid
            grid={grid}
            fixed={fixed}
            boxRows={boxRows}
            boxCols={boxCols}
            n={n}
            onCellChange={updateCell}
          />

          <ControlPanel
            onPrepare={prepareSteps}
            onStep={() => {
              if (steps.length === 0) {
                prepareSteps();
              } else {
                doOneStep();
              }
            }}
            onPlay={play}
            onPause={pause}
            playing={playing}
          />
        </div>

        <div className="right-panel">
          <LogPanel log={log} />
        </div>
      </div>
    </div>
  );
}

export default App;

