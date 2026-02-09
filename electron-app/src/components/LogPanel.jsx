import React, { useEffect, useRef } from 'react';

function LogPanel({ log }) {
  const logEndRef = useRef(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log]);

  return (
    <div className="log-panel">
      <h3>Комментарии (лог шагов)</h3>
      <div className="log-content">
        {log.length === 0 ? (
          <div className="log-empty">Лог пуст. Начните решение судоку.</div>
        ) : (
          log.map((entry, index) => (
            <div key={index} className="log-entry">
              {entry}
            </div>
          ))
        )}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}

export default LogPanel;

