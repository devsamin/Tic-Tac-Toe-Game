import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Howl } from "howler";

const clickSound = new Howl({ src: ["/click.mp3"] });
const winSound = new Howl({ src: ["/win.mp3"] });
const drawSound = new Howl({ src: ["/draw.mp3"] });

const winningCombos = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

const AI_NAME = "Samin";

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [current, setCurrent] = useState("X");
  const [mode, setMode] = useState("solo");
  const [difficulty, setDifficulty] = useState("hard");
  const [theme, setTheme] = useState("dark");
  const [winner, setWinner] = useState(null);
  const [muted, setMuted] = useState(false);

  const [playerX, setPlayerX] = useState("Player X");
  const [playerO, setPlayerO] = useState("Player O");

  const [scores, setScores] = useState(() => JSON.parse(localStorage.getItem("scores")) || { X: 0, O: 0, D: 0 });
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem("history")) || []);

  useEffect(() => {
    document.documentElement.className = theme;
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("scores", JSON.stringify(scores));
    localStorage.setItem("history", JSON.stringify(history));
  }, [scores, history]);

  useEffect(() => {
    if (mode === "solo" && current === "O" && !winner) {
      setTimeout(() => aiMove(), 600);
    }
  }, [current, board, mode, winner]);

  function playSound(sound) {
    if (!muted) sound.play();
  }

  function checkWinner(bd = board) {
    for (let combo of winningCombos) {
      const [a, b, c] = combo;
      if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) return bd[a];
    }
    return bd.includes(null) ? null : "draw";
  }

  function handleClick(index) {
    if (board[index] || winner) return;
    playSound(clickSound);

    const newBoard = [...board];
    newBoard[index] = current;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) finishGame(result);
    else setCurrent(current === "X" ? "O" : "X");
  }

  function finishGame(result) {
    setWinner(result);
    const newScores = { ...scores };

    if (result === "draw") {
      newScores.D++;
      playSound(drawSound);
    } else {
      newScores[result]++;
      playSound(winSound);
    }

    setScores(newScores);

    const winnerName =
      result === "draw"
        ? "Draw"
        : result === "X"
        ? playerX
        : mode === "solo"
        ? AI_NAME
        : playerO;

    setHistory([{ result: winnerName, date: new Date().toLocaleString() }, ...history]);
  }

  function restart() {
    setBoard(Array(9).fill(null));
    setCurrent("X");
    setWinner(null);
  }

  function resetAll() {
    setScores({ X: 0, O: 0, D: 0 });
    setHistory([]);
    restart();
  }

  function aiMove() {
    let move;
    if (difficulty === "easy") move = randomMove();
    else if (difficulty === "medium") move = Math.random() < 0.5 ? randomMove() : bestMove();
    else move = bestMove();

    const newBoard = [...board];
    newBoard[move] = "O";
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) finishGame(result);
    else setCurrent("X");
  }

  function randomMove() {
    const available = board.map((v, i) => v === null ? i : null).filter(v => v !== null);
    return available[Math.floor(Math.random() * available.length)];
  }

  function bestMove() {
    let bestScore = -Infinity;
    let move;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = "O";
        let score = minimax(board, 0, false);
        board[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  function minimax(bd, depth, isMax) {
    const result = checkWinner(bd);
    if (result !== null) return result === "O" ? 10 : result === "X" ? -10 : 0;

    if (isMax) {
      let best = -Infinity;
      for (let i = 0; i < bd.length; i++) {
        if (bd[i] === null) {
          bd[i] = "O";
          best = Math.max(best, minimax(bd, depth + 1, false));
          bd[i] = null;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < bd.length; i++) {
        if (bd[i] === null) {
          bd[i] = "X";
          best = Math.min(best, minimax(bd, depth + 1, true));
          bd[i] = null;
        }
      }
      return best;
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 bg-gradient-to-br ${theme === "dark" ? "from-slate-900 to-black" : theme === "light" ? "from-white to-slate-200" : "from-purple-900 to-black"} transition-all duration-700`}>
      <div className="w-full max-w-7xl rounded-3xl shadow-2xl bg-black/50 backdrop-blur-xl p-6 md:p-10 grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT PANEL */}
        <div className="space-y-5">
          <h1 className="text-3xl font-bold text-white">Tic Tac Toe Samin Pro</h1>

          {/* Player Names */}
          <div className="space-y-3">
            <p className="text-sm text-slate-400">Player Names</p>

            <input
              value={playerX}
              onChange={e => setPlayerX(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-800 text-white border border-slate-600"
              placeholder="Your Name"
            />

            {mode === "duo" ? (
              <input
                value={playerO}
                onChange={e => setPlayerO(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-800 text-white border border-slate-600"
                placeholder="Player O Name"
              />
            ) : (
              <input
                disabled
                value={AI_NAME}
                className="w-full p-3 rounded-xl bg-slate-900 text-slate-400 border border-slate-700 cursor-not-allowed"
              />
            )}
          </div>

          {/* Mode */}
          <div>
            <p className="text-sm text-slate-400 mb-2">Game Mode</p>
            <div className="flex gap-3">
              <button onClick={() => setMode("solo")} className={`px-5 py-2 rounded-xl font-medium transition ${mode === "solo" ? "bg-blue-600 text-white shadow-lg" : "bg-slate-700 text-slate-300"}`}>Solo</button>
              <button onClick={() => setMode("duo")} className={`px-5 py-2 rounded-xl font-medium transition ${mode === "duo" ? "bg-blue-600 text-white shadow-lg" : "bg-slate-700 text-slate-300"}`}>Duo</button>
            </div>
          </div>

          {/* Difficulty */}
          {mode === "solo" && (
            <div>
              <p className="text-sm text-slate-400 mb-2">AI Difficulty</p>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 text-white border border-slate-600">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard (Unbeatable)</option>
              </select>
            </div>
          )}

          {/* Theme */}
          <div>
            <p className="text-sm text-slate-400 mb-2">Theme</p>
            <select value={theme} onChange={(e) => setTheme(e.target.value)} className="w-full p-3 rounded-xl bg-slate-800 text-white border border-slate-600">
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="neon">Neon</option>
            </select>
          </div>

          {/* Sound Toggle */}
          <div className="flex items-center justify-between bg-slate-800/60 p-4 rounded-xl">
            <span className="text-white font-semibold">Sound</span>
            <button onClick={() => setMuted(!muted)} className={`px-4 py-2 rounded-xl font-semibold ${muted ? "bg-red-600" : "bg-green-600"} text-white`}>
              {muted ? "Muted" : "On"}
            </button>
          </div>

          {/* Scores */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-800/60 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">{playerX} Wins</p>
              <p className="text-2xl font-bold text-sky-400">{scores.X}</p>
            </div>
            <div className="bg-slate-800/60 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">{mode === "solo" ? AI_NAME : playerO} Wins</p>
              <p className="text-2xl font-bold text-emerald-400">{scores.O}</p>
            </div>
            <div className="bg-slate-800/60 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">Draws</p>
              <p className="text-2xl font-bold text-yellow-400">{scores.D}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button onClick={restart} className="bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition">Restart Round</button>
            <button onClick={resetAll} className="bg-slate-700 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition">Reset Scores</button>
          </div>
        </div>

        {/* GAME BOARD */}
        <div className="flex flex-col items-center justify-center gap-5">
          <AnimatePresence mode="wait">
            <motion.p
              key={winner ? "winner" : current}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="text-white text-xl font-semibold"
            >
              {winner
                ? winner === "draw"
                  ? "It's a Draw!"
                  : `${winner === "X" ? playerX : mode === "solo" ? AI_NAME : playerO} Wins! 🎉`
                : `${current === "X" ? playerX : mode === "solo" ? AI_NAME : playerO}'s Turn`}
            </motion.p>
          </AnimatePresence>

          <div className="grid grid-cols-3 gap-5">
            {board.map((cell, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                animate={cell ? { rotate: 360 } : {}}
                transition={{ duration: 0.4 }}
                onClick={() => handleClick(i)}
                className={`w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 flex items-center justify-center rounded-3xl text-4xl md:text-5xl font-bold cursor-pointer border border-slate-600 shadow-xl bg-black/40
                  ${cell === "X" ? "text-sky-400" : cell === "O" ? "text-emerald-400" : "text-white"}
                  ${winner && "opacity-60"}
                `}
              >
                {cell}
              </motion.div>
            ))}
          </div>

          {winner && (
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              onClick={restart}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white py-3 px-8 rounded-xl font-semibold shadow-lg"
            >
              Play Again
            </motion.button>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div className="space-y-5">
          <h2 className="text-xl font-semibold text-white">Match History</h2>
          <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
            {history.length === 0 && <p className="text-slate-400 text-sm">No matches played yet.</p>}
            {history.map((match, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-slate-800/60 rounded-2xl p-4 flex justify-between items-center"
              >
                <span className="text-white font-medium">
                  {match.result === "Draw" ? "Draw" : `${match.result} Won`}
                </span>
                <span className="text-xs text-slate-400">{match.date}</span>
              </motion.div>
            ))}
          </div>

          <div className="bg-slate-800/50 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Online Multiplayer</h3>
            <p className="text-sm text-slate-400 mb-4">Coming soon — Firebase / WebSocket support ready.</p>
            <button disabled className="w-full bg-slate-700 text-slate-400 py-3 rounded-xl">Connect Online</button>
          </div>
        </div>
      </div>
    </div>
  );
}
