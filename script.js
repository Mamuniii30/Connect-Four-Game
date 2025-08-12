(function () {
  const COLS = 6;
  const ROWS = 6;
  const boardEl = document.getElementById("board");
  const colBtnsEl = document.getElementById("colBtns");
  const statusEl = document.getElementById("status");
  const restartBtn = document.getElementById("restart");

  let board = [];
  let current = 1;
  let playing = true;

  function init() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    boardEl.innerHTML = "";
    colBtnsEl.innerHTML = "";
    playing = true;
    current = 1;
    statusEl.textContent = "Player Pink's turn";

    for (let c = 0; c < COLS; c++) {
      const btn = document.createElement("button");
      btn.className = "col-btn";
      btn.textContent = c + 1;
      btn.dataset.col = c;
      btn.addEventListener("click", onColumnClick);
      colBtnsEl.appendChild(btn);
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        const hole = document.createElement("div");
        hole.className = "hole";
        cell.appendChild(hole);
        boardEl.appendChild(cell);
      }
    }
  }

  function onColumnClick(e) {
    if (!playing) return;
    const col = Number(e.currentTarget.dataset.col);
    const row = findAvailableRow(col);
    if (row === -1) return;
    placePiece(row, col, current);
    const winner = checkWin(row, col, current);
    if (winner) {
      playing = false;
      statusEl.textContent = (current === 1 ? "Pink" : "Yellow") + " wins!";
      highlightWinning(winner);
      return;
    }
    if (isBoardFull()) {
      playing = false;
      statusEl.textContent = "It's a draw.";
      return;
    }
    current = 3 - current;
    statusEl.textContent =
      current === 1 ? "Player Pink's turn" : "Player Yellow's turn";
  }

  function findAvailableRow(col) {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (board[r][col] === 0) return r;
    }
    return -1;
  }

  function placePiece(row, col, player) {
    board[row][col] = player;
    const index = row * COLS + col;
    const cell = boardEl.children[index];
    const piece = document.createElement("div");
    piece.className = "piece " + (player === 1 ? "pink" : "y");
    cell.appendChild(piece);
    requestAnimationFrame(() => {
      piece.classList.add("drop");
    });
  }

  function isBoardFull() {
    return board.every((row) => row.every((cell) => cell !== 0));
  }

  function checkWin(r, c, player) {
    const dirs = [
      { dr: 0, dc: 1 },
      { dr: 1, dc: 0 },
      { dr: 1, dc: 1 },
      { dr: 1, dc: -1 },
    ];
    for (const { dr, dc } of dirs) {
      let count = 1;
      const coords = [[r, c]];
      let rr = r + dr,
        cc = c + dc;
      while (inBounds(rr, cc) && board[rr][cc] === player) {
        coords.push([rr, cc]);
        count++;
        rr += dr;
        cc += dc;
      }
      rr = r - dr;
      cc = c - dc;
      while (inBounds(rr, cc) && board[rr][cc] === player) {
        coords.push([rr, cc]);
        count++;
        rr -= dr;
        cc -= dc;
      }
      if (count >= 4) return coords;
    }
    return null;
  }

  function inBounds(r, c) {
    return r >= 0 && r < ROWS && c >= 0 && c < COLS;
  }

  function highlightWinning(coords) {
    for (const [r, c] of coords) {
      const index = r * COLS + c;
      const cell = boardEl.children[index];
      cell.classList.add("win");
    }
  }

  restartBtn.addEventListener("click", init);
  window.addEventListener("keydown", (e) => {
    if (!playing) return;
    if (/^[1-7]$/.test(e.key)) {
      colBtnsEl.children[Number(e.key) - 1].click();
    }
  });

  init();
})();
