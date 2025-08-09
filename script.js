(function () {
  const boardElement = document.getElementById('board');
  const statusElement = document.getElementById('status');
  const undoButton = document.getElementById('undo');
  const resetButton = document.getElementById('reset');
  const resetScoresButton = document.getElementById('reset-scores');
  const scoreX = document.getElementById('score-x');
  const scoreO = document.getElementById('score-o');
  const scoreDraw = document.getElementById('score-draw');

  const winningCombos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  /** @type {(('X'|'O'|null)[])} */
  let board = Array(9).fill(null);
  /** @type {('X'|'O')} */
  let currentPlayer = 'X';
  let gameActive = true;
  /** @type {('X'|'O'|'draw'|null)} */
  let lastResult = null;
  /** @type {number[]|null} */
  let winningLine = null;
  /** @type {('X'|'O'|null)[][]} */
  let history = [board.slice()];

  let scores = { X: 0, O: 0, draw: 0 };

  function loadScores() {
    try {
      const raw = localStorage.getItem('ttt-scores');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          typeof parsed === 'object' &&
          parsed &&
          typeof parsed.X === 'number' &&
          typeof parsed.O === 'number' &&
          typeof parsed.draw === 'number'
        ) {
          scores = parsed;
        }
      }
    } catch (_) {}
  }
  function saveScores() {
    localStorage.setItem('ttt-scores', JSON.stringify(scores));
  }

  function updateScoreboard() {
    scoreX.textContent = String(scores.X);
    scoreO.textContent = String(scores.O);
    scoreDraw.textContent = String(scores.draw);
  }

  function getCurrentPlayerFromBoard() {
    const xCount = board.filter((v) => v === 'X').length;
    const oCount = board.filter((v) => v === 'O').length;
    return xCount === oCount ? 'X' : 'O';
  }

  function setStatus(message) {
    statusElement.textContent = message;
  }

  function checkResult() {
    for (const [a, b, c] of winningCombos) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], line: [a, b, c], draw: false };
      }
    }
    const isDraw = board.every((v) => v !== null);
    return { winner: null, line: null, draw: isDraw };
  }

  function clearWinHighlights() {
    const cells = /** @type {NodeListOf<HTMLButtonElement>} */ (
      boardElement.querySelectorAll('.cell')
    );
    cells.forEach((cell) => cell.classList.remove('win'));
  }

  function renderBoard() {
    const cells = /** @type {NodeListOf<HTMLButtonElement>} */ (
      boardElement.querySelectorAll('.cell')
    );
    cells.forEach((cell, idx) => {
      const mark = board[idx];
      cell.textContent = mark ? mark : '';
      cell.classList.toggle('x', mark === 'X');
      cell.classList.toggle('o', mark === 'O');
    });

    clearWinHighlights();
    if (winningLine) {
      for (const i of winningLine) {
        const cell = /** @type {HTMLButtonElement} */ (
          boardElement.querySelector(`.cell[data-index="${i}"]`)
        );
        if (cell) cell.classList.add('win');
      }
    }

    undoButton.disabled = history.length <= 1;
  }

  function handleCellClick(e) {
    const cell = /** @type {HTMLButtonElement} */ (e.currentTarget);
    const index = Number(cell.dataset.index);
    if (!gameActive || board[index] !== null) return;

    currentPlayer = getCurrentPlayerFromBoard();
    board[index] = currentPlayer;
    history.push(board.slice());
    renderBoard();

    const { winner, line, draw } = checkResult();
    if (winner) {
      gameActive = false;
      lastResult = winner;
      winningLine = line;
      scores[winner] += 1;
      saveScores();
      updateScoreboard();
      renderBoard();
      setStatus(`${winner} wins!`);
      return;
    }

    if (draw) {
      gameActive = false;
      lastResult = 'draw';
      winningLine = null;
      scores.draw += 1;
      saveScores();
      updateScoreboard();
      setStatus("It's a draw.");
      return;
    }

    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    setStatus(`${currentPlayer}'s turn`);
  }

  function resetBoard() {
    board = Array(9).fill(null);
    history = [board.slice()];
    gameActive = true;
    lastResult = null;
    winningLine = null;
    currentPlayer = 'X';
    renderBoard();
    setStatus("X's turn");
  }

  function undoMove() {
    if (history.length <= 1) return;

    // If undoing a finished game, revert scoreboard
    if (lastResult) {
      if (lastResult === 'X') scores.X = Math.max(0, scores.X - 1);
      else if (lastResult === 'O') scores.O = Math.max(0, scores.O - 1);
      else if (lastResult === 'draw') scores.draw = Math.max(0, scores.draw - 1);
      lastResult = null;
      winningLine = null;
      gameActive = true;
      saveScores();
      updateScoreboard();
    }

    history.pop();
    board = history[history.length - 1].slice();
    currentPlayer = getCurrentPlayerFromBoard();
    renderBoard();
    setStatus(`${currentPlayer}'s turn`);
  }

  function resetScores() {
    scores = { X: 0, O: 0, draw: 0 };
    saveScores();
    updateScoreboard();
  }

  function init() {
    loadScores();
    updateScoreboard();

    const cells = /** @type {NodeListOf<HTMLButtonElement>} */ (
      boardElement.querySelectorAll('.cell')
    );
    cells.forEach((cell) => {
      cell.addEventListener('click', handleCellClick);
    });
    undoButton.addEventListener('click', undoMove);
    resetButton.addEventListener('click', resetBoard);
    resetScoresButton.addEventListener('click', resetScores);

    renderBoard();
  }

  // Kickoff
  init();
})();


