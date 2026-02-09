@echo off
REM Скрипт для сборки .exe файла на Windows
REM Использование: запустите этот файл в командной строке Windows

echo Установка PyInstaller...
pip install pyinstaller

echo.
echo Сборка .exe файла...
pyinstaller --onefile --windowed --name "SudokuSolver" --icon=NONE main.py

echo.
echo Готово! .exe файл находится в папке dist\SudokuSolver.exe
pause

