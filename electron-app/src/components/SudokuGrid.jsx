import React, { useState, useEffect, useRef } from 'react';

function SudokuGrid({ grid, fixed, boxRows, boxCols, n, onCellChange }) {
  const containerRef = useRef(null);
  const [cellSize, setCellSize] = useState(() => {
    const baseSize = n <= 9 ? 70 : 55;
    return baseSize;
  });
  
  // Calculate font size based on cell size
  const fontSize = Math.max(Math.floor(cellSize * 0.3), n <= 9 ? 16 : 12);
  
  // Calculate cell size based on container width
  useEffect(() => {
    const updateCellSize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const containerHeight = containerRef.current.offsetHeight;
        const padding = 32; // padding from container
        const border = 8; // border width
        
        // Calculate available space
        const availableWidth = Math.max(containerWidth - padding - border, 200);
        const availableHeight = Math.max(containerHeight - padding - border, 200);
        
        // Calculate max cell size based on available space
        const maxWidth = Math.floor(availableWidth / n);
        const maxHeight = Math.floor(availableHeight / n);
        
        // Use the smaller dimension to ensure grid fits
        const maxCellSize = Math.min(maxWidth, maxHeight);
        
        // Set base size and apply constraints
        const minSize = n <= 9 ? 35 : 25;
        const maxSize = n <= 9 ? 80 : 60;
        
        // Calculate optimal size
        let optimalSize = Math.min(maxCellSize - 4, maxSize);
        optimalSize = Math.max(optimalSize, minSize);
        
        setCellSize(optimalSize);
      }
    };
    
    // Initial calculation
    updateCellSize();
    
    // Update on window resize with debounce
    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateCellSize, 100);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Also check periodically in case container size changes without window resize
    const intervalId = setInterval(updateCellSize, 500);
    
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      clearInterval(intervalId);
    };
  }, [n]);

  const handleKeyDown = (e, r, c) => {
    if (e.key === 'ArrowUp' && r > 0) {
      e.preventDefault();
      document.querySelector(`input[data-row="${r - 1}"][data-col="${c}"]`)?.focus();
    } else if (e.key === 'ArrowDown' && r < n - 1) {
      e.preventDefault();
      document.querySelector(`input[data-row="${r + 1}"][data-col="${c}"]`)?.focus();
    } else if (e.key === 'ArrowLeft' && c > 0) {
      e.preventDefault();
      document.querySelector(`input[data-row="${r}"][data-col="${c - 1}"]`)?.focus();
    } else if (e.key === 'ArrowRight' && c < n - 1) {
      e.preventDefault();
      document.querySelector(`input[data-row="${r}"][data-col="${c + 1}"]`)?.focus();
    }
  };

  const handleChange = (e, r, c) => {
    const value = e.target.value;
    if (value === '') {
      onCellChange(r, c, 0);
      return;
    }
    const num = parseInt(value, 10);
    if (!isNaN(num) && num >= 1 && num <= n) {
      onCellChange(r, c, num);
    }
  };

  const handleBlur = (e, r, c) => {
    const value = e.target.value.trim();
    if (value === '') {
      onCellChange(r, c, 0);
      return;
    }
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 1 || num > n) {
      e.target.value = '';
      onCellChange(r, c, 0);
    }
  };

  const getCellStyle = (r, c) => {
    const isFixed = fixed.has(`${r},${c}`);
    const isBlockLeft = c % boxCols === 0;
    const isBlockTop = r % boxRows === 0;
    const isBlockRight = (c + 1) % boxCols === 0;
    const isBlockBottom = (r + 1) % boxRows === 0;
    
    const borderLeft = isBlockLeft ? '3px solid #4a90e2' : '1px solid #6b7280';
    const borderTop = isBlockTop ? '3px solid #4a90e2' : '1px solid #6b7280';
    const borderRight = isBlockRight ? '3px solid #4a90e2' : '1px solid #6b7280';
    const borderBottom = isBlockBottom ? '3px solid #4a90e2' : '1px solid #6b7280';

    return {
      borderLeft,
      borderTop,
      borderRight,
      borderBottom,
      backgroundColor: '#2a2f3a',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '2px'
    };
  };

  return (
    <div className="grid-container" ref={containerRef}>
      <div 
        className="sudoku-grid" 
        style={{ 
          gridTemplateColumns: `repeat(${n}, ${cellSize + 4}px)`,
          gridTemplateRows: `repeat(${n}, ${cellSize + 4}px)`,
          gap: '0'
        }}
      >
        {grid.map((row, r) =>
          row.map((cell, c) => {
            const isFixed = fixed.has(`${r},${c}`);
            return (
              <div key={`${r}-${c}`} style={getCellStyle(r, c)}>
                <input
                  type="text"
                  className="cell-input"
                  value={cell === 0 ? '' : cell}
                  onChange={(e) => handleChange(e, r, c)}
                  onBlur={(e) => handleBlur(e, r, c)}
                  onKeyDown={(e) => handleKeyDown(e, r, c)}
                  data-row={r}
                  data-col={c}
                  style={{
                    fontSize: `${fontSize}px`,
                    width: `${cellSize}px`,
                    height: `${cellSize}px`,
                    backgroundColor: isFixed ? '#e9eef7' : '#ffffff',
                    color: '#111318',
                    minWidth: '0',
                    minHeight: '0'
                  }}
                  maxLength={2}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default SudokuGrid;

