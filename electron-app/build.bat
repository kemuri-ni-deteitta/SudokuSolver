@echo off
echo ========================================
echo   Сборка Sudoku Solver .exe файла
echo ========================================
echo.

echo [1/3] Проверка зависимостей...
if not exist "node_modules" (
    echo Установка зависимостей...
    call npm install
) else (
    echo Зависимости уже установлены.
)

echo.
echo [2/3] Сборка React приложения...
call npm run build:webpack

echo.
echo [3/3] Создание .exe файла...
call npm run build:win

echo.
echo ========================================
echo   Сборка завершена!
echo ========================================
echo.
echo Готовые файлы:
echo   - Установщик: dist\Sudoku Solver Setup *.exe
echo   - Портативная версия: dist\win-unpacked\Sudoku Solver.exe
echo.
pause

