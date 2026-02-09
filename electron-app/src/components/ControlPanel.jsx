import React from 'react';

function ControlPanel({ onPrepare, onStep, onPlay, onPause, playing }) {
  return (
    <div className="control-panel">
      <h3>Управление решением</h3>
      <div className="control-buttons">
        <button onClick={onStep} className="btn btn-primary">Шаг</button>
        {!playing ? (
          <button onClick={onPlay} className="btn btn-success">Играть ▶</button>
        ) : (
          <button onClick={onPause} className="btn btn-warning">Пауза ❚❚</button>
        )}
      </div>
    </div>
  );
}

export default ControlPanel;

