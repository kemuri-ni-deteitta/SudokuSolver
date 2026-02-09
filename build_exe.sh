#!/bin/bash
# Скрипт для сборки исполняемого файла на Linux
# ВНИМАНИЕ: На Linux создается Linux-исполняемый файл, а не .exe для Windows
# Для создания .exe нужна Windows или Wine

echo "Активация виртуального окружения..."
source .venv/bin/activate

echo "Установка PyInstaller (если не установлен)..."
pip install pyinstaller

echo ""
echo "Сборка исполняемого файла..."
pyinstaller --onefile --windowed --name "SudokuSolver" main.py

echo ""
echo "Готово! Исполняемый файл находится в папке dist/SudokuSolver"
echo ""
echo "ВАЖНО: Это Linux-исполняемый файл, а не .exe для Windows!"
echo "Для создания .exe файла для Windows:"
echo "  1. Перенесите проект на Windows"
echo "  2. Установите Python и PyInstaller на Windows"
echo "  3. Запустите build_exe.bat"

