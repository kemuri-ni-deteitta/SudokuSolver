import tkinter as tk
from tkinter import ttk, messagebox
from dataclasses import dataclass
from typing import List, Optional, Set, Tuple

Grid = List[List[int]]


@dataclass
class Step:
    kind: str  # "set" | "guess" | "backtrack" | "note"
    r: Optional[int] = None
    c: Optional[int] = None
    val: Optional[int] = None
    msg: str = ""


class SudokuDynamicApp:
    """
    Универсальный Sudoku solver:
    - Размер поля: N x N
    - Размер блока: box_r x box_c (обязательно N = box_r * box_c)
    Пример для 6x6: box_r=2, box_c=3
    """

    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("Universal Sudoku Solver (Step-by-step)")
        self.root.minsize(1320, 820)
        self.root.geometry("1400x860")

        # параметры сетки
        self.box_r_var = tk.IntVar(value=3)   # rows in box
        self.box_c_var = tk.IntVar(value=3)   # cols in box
        self.n_var = tk.IntVar(value=self.box_r_var.get() * self.box_c_var.get())  # N = box_r * box_c

        # скорость
        self.speed_var = tk.IntVar(value=120)

        # состояния
        self.entries: List[List[tk.Entry]] = []
        self.fixed: Set[Tuple[int, int]] = set()
        self.steps: List[Step] = []
        self.step_index = 0
        self.playing = False

        self._style()
        self._build_ui()
        self._bind_auto_grid_update()
        self._rebuild_grid()

    # ---------------- Styles ----------------
    def _style(self):
        style = ttk.Style()
        style.theme_use("clam")

        style.configure("TFrame", background="#0f1115")
        style.configure("TLabel", background="#0f1115", foreground="#e7e9ee")
        style.configure("Header.TLabel", font=("Segoe UI", 18, "bold"))
        style.configure("Sub.TLabel", font=("Segoe UI", 12), foreground="#aab0bf")

        style.configure("TButton", font=("Segoe UI", 12), padding=(16, 10))
        style.map(
            "TButton",
            foreground=[("pressed", "#ffffff"), ("active", "#ffffff")],
        )

        style.configure("Card.TFrame", background="#151824")
        style.configure("Card2.TFrame", background="#121521")
        style.configure("TLabelframe", background="#151824", foreground="#e7e9ee")
        style.configure("TLabelframe.Label", background="#151824", foreground="#e7e9ee", font=("Segoe UI", 12, "bold"))

        style.configure("TSpinbox", padding=(8, 6), font=("Segoe UI", 12))
        style.configure("TCombobox", padding=(8, 6), font=("Segoe UI", 12))

    # ---------------- UI ----------------
    def _build_ui(self):
        root = self.root

        # top title
        top = ttk.Frame(root)
        top.pack(fill="x", padx=24, pady=(20, 14))

        ttk.Label(top, text="Universal Sudoku Solver", style="Header.TLabel").pack(anchor="w")
        ttk.Label(
            top,
            text="Меняй размер поля и блоков (например 6×6 с блоками 2×3). Вводи числа, затем «Подготовить шаги».",
            style="Sub.TLabel"
        ).pack(anchor="w", pady=(6, 0))

        body = ttk.Frame(root)
        body.pack(fill="both", expand=True, padx=24, pady=(0, 24))

        # left: grid + controls
        left = ttk.Frame(body, style="Card.TFrame")
        left.pack(side="left", fill="both", expand=True, padx=(0, 16))

        # right: log
        right = ttk.Frame(body, style="Card2.TFrame", width=520)
        right.pack(side="right", fill="y")

        # settings panel
        settings = ttk.Labelframe(left, text="Настройки сетки")
        settings.pack(fill="x", padx=18, pady=(18, 12))

        row1 = ttk.Frame(settings)
        row1.pack(fill="x", padx=12, pady=12)

        ttk.Label(row1, text="Блоки (строк × столбцов):").pack(side="left")
        self.box_r_spin = ttk.Spinbox(row1, from_=1, to=16, textvariable=self.box_r_var, width=6)
        self.box_r_spin.pack(side="left", padx=(10, 8))
        ttk.Label(row1, text="×").pack(side="left")
        self.box_c_spin = ttk.Spinbox(row1, from_=1, to=16, textvariable=self.box_c_var, width=6)
        self.box_c_spin.pack(side="left", padx=(8, 20))

        ttk.Button(row1, text="Применить", command=self.apply_grid_settings).pack(side="left")
        self.n_label = ttk.Label(row1, text=f"Размер N×N: {self.n_var.get()}×{self.n_var.get()}")
        self.n_label.pack(side="left", padx=(20, 0))

        row2 = ttk.Frame(settings)
        row2.pack(fill="x", padx=12, pady=(0, 12))

        ttk.Label(row2, text="Скорость (мс/шаг):").pack(side="left")
        ttk.Spinbox(row2, from_=20, to=2000, increment=20, textvariable=self.speed_var, width=7).pack(side="left", padx=10)

        ttk.Button(row2, text="Очистить", command=self.clear).pack(side="right")
        ttk.Button(row2, text="Проверить", command=self.check).pack(side="right", padx=(0, 8))

        # grid container
        grid_card = ttk.Frame(left, style="Card.TFrame")
        grid_card.pack(fill="both", expand=True, padx=18, pady=(0, 16))

        self.grid_frame = tk.Frame(grid_card, bg="#0f1115", bd=0, highlightthickness=0)
        self.grid_frame.pack(padx=12, pady=12, fill="both", expand=True)

        # controls
        controls = ttk.Labelframe(left, text="Управление решением")
        controls.pack(fill="x", padx=18, pady=(0, 18))

        ctrl = ttk.Frame(controls)
        ctrl.pack(fill="x", padx=12, pady=12)

        ttk.Button(ctrl, text="Шаг", command=self.do_one_step).pack(side="left")
        ttk.Button(ctrl, text="Играть ▶", command=self.play).pack(side="left", padx=(8, 0))
        ttk.Button(ctrl, text="Пауза ❚❚", command=self.pause).pack(side="left", padx=(8, 0))

        # right log widgets
        ttk.Label(right, text="Комментарии (лог шагов):", style="Header.TLabel").pack(anchor="w", padx=18, pady=(18, 10))

        self.log = tk.Text(
            right,
            width=60,
            height=32,
            font=("Consolas", 11),
            wrap="word",
            bg="#0d0f14",
            fg="#d8dbe6",
            insertbackground="#d8dbe6",
            relief="flat",
            bd=0
        )
        self.log.pack(fill="both", expand=True, padx=18, pady=(0, 18))
        self.log.configure(state="disabled")

    # ---------------- Grid build ----------------
    def apply_grid_settings(self):
        br = int(self.box_r_var.get())
        bc = int(self.box_c_var.get())
        n = br * bc

        if n < 4 or n > 16:
            messagebox.showerror("Ошибка", "Поддерживаются размеры N от 4 до 16.")
            return
        if br <= 0 or bc <= 0:
            messagebox.showerror("Ошибка", "Размер блока должен быть > 0.")
            return

        self.n_var.set(n)
        self._update_n_label()

        self.pause()
        self._clear_log()
        self._append_log(f"Применено: поле {n}×{n}, блоки {br}×{bc}.")
        self._rebuild_grid()

    def _update_n_label(self):
        if hasattr(self, "n_label"):
            n = int(self.n_var.get())
            self.n_label.configure(text=f"Размер N×N: {n}×{n}")

    def _bind_auto_grid_update(self):
        def schedule(*_):
            if hasattr(self, "_grid_update_job") and self._grid_update_job:
                self.root.after_cancel(self._grid_update_job)
            self._grid_update_job = self.root.after(250, self.apply_grid_settings)

        self._grid_update_job = None
        self.box_r_var.trace_add("write", schedule)
        self.box_c_var.trace_add("write", schedule)

    def _rebuild_grid(self):
        # очистить старые
        for w in self.grid_frame.winfo_children():
            w.destroy()

        self.entries.clear()
        self.fixed.clear()
        self.steps.clear()
        self.step_index = 0

        n = int(self.n_var.get())
        br = int(self.box_r_var.get())
        bc = int(self.box_c_var.get())
        self._update_n_label()

        # визуальные параметры
        cell_px = 64 if n <= 9 else 50  # чтобы 16x16 тоже помещалось
        font_sz = 20 if n <= 9 else 15

        # Validation: allow empty or number 1..N
        vcmd = (self.root.register(self._validate_cell), "%P")

        # Create entries with thick borders for blocks
        for r in range(n):
            row_entries = []
            for c in range(n):

                # padding to simulate thick block lines
                pad_left = 3
                pad_top = 3
                pad_right = 3
                pad_bottom = 3

                if c % bc == 0:
                    pad_left = 8
                if r % br == 0:
                    pad_top = 8
                if c == n - 1:
                    pad_right = 8
                if r == n - 1:
                    pad_bottom = 8

                cell = tk.Frame(self.grid_frame, bg="#2a2f3a")
                cell.grid(row=r, column=c, padx=(pad_left, pad_right), pady=(pad_top, pad_bottom))

                e = tk.Entry(
                    cell,
                    width=2,
                    justify="center",
                    font=("Segoe UI", font_sz, "bold"),
                    validate="focusout",
                    validatecommand=vcmd,
                    bg="#ffffff",
                    fg="#111318",
                    relief="flat",
                    bd=0
                )
                e.pack(ipadx=cell_px // 6, ipady=cell_px // 6)
                
                # Bind arrow keys for navigation
                e.bind("<KeyPress>", lambda event, row=r, col=c: self._on_key_press(event, row, col))
                # Clear invalid values on focusout
                e.bind("<FocusOut>", lambda event, row=r, col=c: self._on_focusout(event, row, col))
                
                row_entries.append(e)
            self.entries.append(row_entries)

    def _validate_cell(self, s: str) -> bool:
        # allow empty
        if s == "":
            return True
        # only digits
        if not s.isdigit():
            return False
        # allow typing multi-digit values while editing
        if len(s) > 2:
            return False
        try:
            v = int(s)
        except ValueError:
            return False
        if v == 0:
            return False
        n = int(self.n_var.get())
        # If value is too large, it will be cleared on focusout
        return v <= n
    
    def _on_key_press(self, event, row: int, col: int):
        """Handle arrow key navigation between cells"""
        n = int(self.n_var.get())
        
        if event.keysym == "Up":
            if row > 0:
                self.entries[row - 1][col].focus_set()
                self.entries[row - 1][col].icursor(0)
            event.widget.break_()
        elif event.keysym == "Down":
            if row < n - 1:
                self.entries[row + 1][col].focus_set()
                self.entries[row + 1][col].icursor(0)
            event.widget.break_()
        elif event.keysym == "Left":
            if col > 0:
                self.entries[row][col - 1].focus_set()
                self.entries[row][col - 1].icursor(0)
            event.widget.break_()
        elif event.keysym == "Right":
            if col < n - 1:
                self.entries[row][col + 1].focus_set()
                self.entries[row][col + 1].icursor(0)
            event.widget.break_()
    
    def _on_focusout(self, event, row: int, col: int):
        """Clear invalid values when cell loses focus"""
        s = event.widget.get().strip()
        if s == "":
            return
        
        n = int(self.n_var.get())
        try:
            v = int(s)
            if v < 1 or v > n:
                # Value is out of range, clear it
                event.widget.delete(0, "end")
        except ValueError:
            # Not a valid number, clear it
            event.widget.delete(0, "end")

    # ---------------- Log helpers ----------------
    def _append_log(self, text: str):
        self.log.configure(state="normal")
        self.log.insert("end", text + "\n")
        self.log.see("end")
        self.log.configure(state="disabled")

    def _clear_log(self):
        self.log.configure(state="normal")
        self.log.delete("1.0", "end")
        self.log.configure(state="disabled")

    # ---------------- IO ----------------
    def read_grid_from_ui(self) -> Grid:
        n = int(self.n_var.get())
        g = [[0] * n for _ in range(n)]
        self.fixed.clear()

        for r in range(n):
            for c in range(n):
                s = self.entries[r][c].get().strip()
                if s == "":
                    g[r][c] = 0
                    self._style_cell(r, c, mode="empty")
                else:
                    v = int(s)
                    g[r][c] = v
                    self.fixed.add((r, c))
                    self._style_cell(r, c, mode="fixed")
        return g

    def _style_cell(self, r: int, c: int, mode: str):
        e = self.entries[r][c]
        if mode == "fixed":
            e.configure(bg="#e9eef7", fg="#111318")
        elif mode == "set":
            e.configure(bg="#ffffff", fg="#1a73e8")   # логика
        elif mode == "guess":
            e.configure(bg="#ffffff", fg="#d93025")   # предположение
        elif mode == "backtrack":
            e.configure(bg="#ffffff", fg="#6b7280")   # откат/очистка
        else:
            e.configure(bg="#ffffff", fg="#111318")

    def _set_cell_ui(self, r: int, c: int, val: int, kind: str):
        e = self.entries[r][c]
        e.delete(0, "end")
        if val != 0:
            e.insert(0, str(val))

        if (r, c) in self.fixed:
            self._style_cell(r, c, "fixed")
        else:
            self._style_cell(r, c, kind)

    # ---------------- Validation ----------------
    def check(self):
        g = self.read_grid_from_ui()
        ok, msg = self._is_valid_grid(g)
        if ok:
            messagebox.showinfo("Проверка", "Поле корректно (противоречий не найдено).")
        else:
            messagebox.showerror("Проверка", msg)

    def _is_valid_grid(self, g: Grid) -> Tuple[bool, str]:
        n = len(g)
        br = int(self.box_r_var.get())
        bc = int(self.box_c_var.get())

        def dup(nums: List[int]) -> bool:
            seen = set()
            for x in nums:
                if x == 0:
                    continue
                if x in seen:
                    return True
                seen.add(x)
            return False

        # rows
        for r in range(n):
            if dup(g[r]):
                return False, f"Ошибка: повтор в строке {r+1}"
        # cols
        for c in range(n):
            col = [g[r][c] for r in range(n)]
            if dup(col):
                return False, f"Ошибка: повтор в столбце {c+1}"
        # boxes
        for rr in range(0, n, br):
            for cc in range(0, n, bc):
                box = [g[r][c] for r in range(rr, rr + br) for c in range(cc, cc + bc)]
                if dup(box):
                    return False, f"Ошибка: повтор в блоке (начало {rr+1},{cc+1})"
        return True, "OK"

    # ---------------- Solver ----------------
    def candidates(self, g: Grid, r: int, c: int) -> Set[int]:
        n = len(g)
        br = int(self.box_r_var.get())
        bc = int(self.box_c_var.get())

        if g[r][c] != 0:
            return set()

        used = set(g[r])
        used |= {g[i][c] for i in range(n)}

        rr = (r // br) * br
        cc = (c // bc) * bc
        used |= {g[i][j] for i in range(rr, rr + br) for j in range(cc, cc + bc)}

        return {v for v in range(1, n + 1) if v not in used}

    def _pick_next_cell(self, g: Grid) -> Optional[Tuple[int, int, Set[int]]]:
        """
        Возвращает:
        - None если решено (нет нулей)
        - (r,c, set()) если противоречие (клетка без кандидатов)
        - (r,c,cands) для клетки с минимальным числом кандидатов (MRV)
        """
        n = len(g)
        best = None
        for r in range(n):
            for c in range(n):
                if g[r][c] == 0:
                    cands = self.candidates(g, r, c)
                    if len(cands) == 0:
                        return (r, c, set())
                    if best is None or len(cands) < len(best[2]):
                        best = (r, c, cands)
                        if len(cands) == 1:
                            return best
        return best

    def _solve_with_steps(self, start: Grid) -> Tuple[bool, List[Step], Grid]:
        g = [row[:] for row in start]
        steps: List[Step] = []

        ok, msg = self._is_valid_grid(g)
        if not ok:
            steps.append(Step(kind="note", msg=msg))
            return False, steps, g

        steps.append(Step(
            kind="note",
            msg="Старт: сначала ставлю очевидные клетки (1 кандидат). Если их нет — перебор с откатом (backtracking)."
        ))

        def place(r: int, c: int, v: int, kind: str, msg: str):
            g[r][c] = v
            steps.append(Step(kind=kind, r=r, c=c, val=v, msg=msg))

        def clear_cell(r: int, c: int, msg: str):
            g[r][c] = 0
            steps.append(Step(kind="backtrack", r=r, c=c, val=0, msg=msg))

        def describe_candidates(r: int, c: int, cands: Set[int]) -> str:
            n = len(g)
            br = int(self.box_r_var.get())
            bc = int(self.box_c_var.get())

            row_used = sorted({v for v in g[r] if v != 0})
            col_used = sorted({g[i][c] for i in range(n) if g[i][c] != 0})

            rr = (r // br) * br
            cc = (c // bc) * bc
            box_used = sorted({
                g[i][j]
                for i in range(rr, rr + br)
                for j in range(cc, cc + bc)
                if g[i][j] != 0
            })

            cand_list = sorted(cands)
            return (
                f"Кандидаты для ({r+1},{c+1}): {cand_list}. "
                f"В строке уже {row_used}, в столбце {col_used}, в блоке {box_used}."
            )

        def backtrack() -> bool:
            pick = self._pick_next_cell(g)

            # solved
            if pick is None:
                return True

            r, c, cands = pick

            # contradiction
            if len(cands) == 0:
                steps.append(Step(
                    kind="note",
                    msg=f"Противоречие: клетка ({r+1},{c+1}) без кандидатов."
                ))
                return False

            steps.append(Step(
                kind="note",
                msg=f"Выбор клетки: ({r+1},{c+1}) с {len(cands)} кандидатами (минимум по полю)."
            ))
            steps.append(Step(kind="note", msg=describe_candidates(r, c, cands)))

            # naked single => logical
            if len(cands) == 1:
                v = next(iter(cands))
                place(r, c, v, "set", f"Логика: ({r+1},{c+1}) единственный кандидат = {v}.")
                return backtrack()

            # guess
            cand_list = sorted(cands)
            steps.append(Step(kind="note", msg=f"Выбор: клетка ({r+1},{c+1}) кандидаты {cand_list}. Начинаю предположения."))

            for v in cand_list:
                place(r, c, v, "guess", f"Предположение: ставлю {v} в ({r+1},{c+1}).")
                if backtrack():
                    return True
                clear_cell(r, c, f"Откат: {v} в ({r+1},{c+1}) не подошло, очищаю клетку.")

            return False

        solved = backtrack()
        if solved:
            steps.append(Step(kind="note", msg="Готово: судоку решено."))
        else:
            steps.append(Step(kind="note", msg="Не получилось: судоку не имеет решения или поле противоречиво."))
        return solved, steps, g

    # ---------------- Actions ----------------
    def clear(self):
        self.pause()
        self._clear_log()
        self.steps.clear()
        self.step_index = 0
        self.fixed.clear()

        n = int(self.n_var.get())
        for r in range(n):
            for c in range(n):
                e = self.entries[r][c]
                e.delete(0, "end")
                self._style_cell(r, c, "empty")

        self._append_log("Поле очищено.")

    def prepare_steps(self):
        self.pause()
        self._clear_log()

        g = self.read_grid_from_ui()
        if all(v == 0 for row in g for v in row):
            msg = "Сначала задай исходные числа в поле."
            self._append_log(msg)
            messagebox.showinfo("Подсказка", msg)
            return
        ok, msg = self._is_valid_grid(g)
        if not ok:
            self._append_log(msg)
            messagebox.showerror("Ошибка", msg)
            return

        solved, steps, _ = self._solve_with_steps(g)

        self.steps = steps
        self.step_index = 0
        self._append_log(f"Шаги подготовлены: {len(self.steps)}. Нажми «Шаг» или «Играть ▶».")
        if not solved:
            self._append_log("Внимание: решатель не нашёл решения.")

    def do_one_step(self):
        if not self.steps:
            self.prepare_steps()
            if not self.steps:
                return
        if self.step_index >= len(self.steps):
            self._append_log("Шаги закончились.")
            return

        st = self.steps[self.step_index]
        self.step_index += 1

        if st.kind in ("set", "guess", "backtrack") and st.r is not None and st.c is not None:
            self._set_cell_ui(st.r, st.c, st.val or 0, st.kind)
            self._append_log(st.msg)
        else:
            self._append_log(st.msg)

    def play(self):
        if not self.steps:
            self.prepare_steps()
            if not self.steps:
                return
        self.playing = True
        self._tick()

    def pause(self):
        self.playing = False

    def _tick(self):
        if not self.playing:
            return
        if self.step_index >= len(self.steps):
            self._append_log("Шаги закончились.")
            self.playing = False
            return

        self.do_one_step()
        self.root.after(int(self.speed_var.get()), self._tick)


if __name__ == "__main__":
    root = tk.Tk()
    app = SudokuDynamicApp(root)
    root.mainloop()
