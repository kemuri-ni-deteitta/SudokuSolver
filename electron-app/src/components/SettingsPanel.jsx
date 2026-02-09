import React from 'react';

function SettingsPanel({ boxRows, boxCols, speed, onBoxRowsChange, onBoxColsChange, onSpeedChange, onApply, onClear, onCheck }) {
  const n = boxRows * boxCols;

  return (
    <div className="settings-panel">
      <h3>Настройки сетки</h3>
      
      <div className="settings-row">
        <label>Блоки (строк × столбцов):</label>
        <input
          type="number"
          min="1"
          max="16"
          value={boxRows}
          onChange={(e) => onBoxRowsChange(parseInt(e.target.value) || 1)}
          className="number-input"
        />
        <span>×</span>
        <input
          type="number"
          min="1"
          max="16"
          value={boxCols}
          onChange={(e) => onBoxColsChange(parseInt(e.target.value) || 1)}
          className="number-input"
        />
        <span className="n-display">→ Поле {n}×{n}</span>
        <button onClick={onApply} className="btn btn-primary">Применить</button>
      </div>

      <div className="settings-row">
        <label>Скорость (мс/шаг):</label>
        <input
          type="number"
          min="20"
          max="2000"
          step="20"
          value={speed}
          onChange={(e) => onSpeedChange(parseInt(e.target.value) || 120)}
          className="number-input"
        />
        <div className="spacer" />
        <button onClick={onCheck} className="btn btn-secondary">Проверить</button>
        <button onClick={onClear} className="btn btn-secondary">Очистить</button>
      </div>
    </div>
  );
}

export default SettingsPanel;

