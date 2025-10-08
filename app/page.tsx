'use client';

import { useMemo, useState } from "react";

type Player = "black" | "white";
type Cell = Player | null;

const BOARD_SIZE = 8;

const DIRECTIONS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
] as const;

function createInitialBoard(): Cell[][] {
  const board: Cell[][] = Array.from({ length: BOARD_SIZE }, () =>
    Array<Cell>(BOARD_SIZE).fill(null)
  );

  const mid = BOARD_SIZE / 2;
  board[mid - 1][mid - 1] = "white";
  board[mid][mid] = "white";
  board[mid - 1][mid] = "black";
  board[mid][mid - 1] = "black";

  return board;
}

function cloneBoard(board: Cell[][]): Cell[][] {
  return board.map((row) => [...row]);
}

function getOpponent(player: Player): Player {
  return player === "black" ? "white" : "black";
}

function collectFlips(board: Cell[][], row: number, col: number, player: Player) {
  if (board[row][col]) return [] as [number, number][];

  const opponent = getOpponent(player);
  const flips: [number, number][] = [];

  for (const [dx, dy] of DIRECTIONS) {
    const candidates: [number, number][] = [];
    let x = row + dx;
    let y = col + dy;

    while (x >= 0 && x < BOARD_SIZE && y >= 0 && y < BOARD_SIZE) {
      const cell = board[x][y];

      if (!cell) {
        candidates.length = 0;
        break;
      }

      if (cell === opponent) {
        candidates.push([x, y]);
        x += dx;
        y += dy;
        continue;
      }

      if (cell === player) {
        flips.push(...candidates);
      }

      break;
    }
  }

  return flips;
}

function hasAnyValidMove(board: Cell[][], player: Player) {
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      if (collectFlips(board, row, col, player).length) {
        return true;
      }
    }
  }

  return false;
}

export default function Page() {
  const [board, setBoard] = useState<Cell[][]>(() => createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>("black");
  const [message, setMessage] = useState<string>(
    "黒番です。石を置ける場所をクリックしてください。"
  );
  const [isGameOver, setIsGameOver] = useState(false);

  const validMoves = useMemo(() => {
    const moves = new Set<string>();
    if (isGameOver) return moves;

    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        if (collectFlips(board, row, col, currentPlayer).length) {
          moves.add(`${row}-${col}`);
        }
      }
    }

    return moves;
  }, [board, currentPlayer, isGameOver]);

  const scores = useMemo(() => {
    let black = 0;
    let white = 0;

    for (const row of board) {
      for (const cell of row) {
        if (cell === "black") black += 1;
        if (cell === "white") white += 1;
      }
    }

    return { black, white };
  }, [board]);

  const winner = useMemo(() => {
    if (!isGameOver) return null;
    if (scores.black === scores.white) return "引き分け";
    return scores.black > scores.white ? "黒の勝ち" : "白の勝ち";
  }, [isGameOver, scores.black, scores.white]);

  const handleCellClick = (row: number, col: number) => {
    if (isGameOver) return;

    const flips = collectFlips(board, row, col, currentPlayer);
    if (!flips.length) return;

    const nextBoard = cloneBoard(board);
    nextBoard[row][col] = currentPlayer;
    for (const [x, y] of flips) {
      nextBoard[x][y] = currentPlayer;
    }

    const opponent = getOpponent(currentPlayer);
    const opponentHasMove = hasAnyValidMove(nextBoard, opponent);
    const currentHasMove = hasAnyValidMove(nextBoard, currentPlayer);

    if (!opponentHasMove && !currentHasMove) {
      setBoard(nextBoard);
      setIsGameOver(true);
      setMessage("双方打つ手がないためゲーム終了です。");
      setCurrentPlayer(currentPlayer);
      return;
    }

    if (opponentHasMove) {
      setBoard(nextBoard);
      setCurrentPlayer(opponent);
      setMessage(`${currentPlayer === "black" ? "黒" : "白"}が置きました。次は${opponent === "black" ? "黒" : "白"}番です。`);
      return;
    }

    setBoard(nextBoard);
    setCurrentPlayer(currentPlayer);
    setMessage(`${opponent === "black" ? "黒" : "白"}は置ける場所がないため、${currentPlayer === "black" ? "黒" : "白"}の番が続きます。`);
  };

  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer("black");
    setIsGameOver(false);
    setMessage("黒番です。石を置ける場所をクリックしてください。");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 16px",
        background:
          "radial-gradient(circle at top, rgba(34,139,34,0.2), rgba(0,0,0,0.7))",
      }}
    >
      <div
        style={{
          width: "min(640px, 100%)",
          background: "rgba(15, 32, 15, 0.9)",
          borderRadius: 16,
          padding: 24,
          color: "#f5f5f5",
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        }}
      >
        <header style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
          <div>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 700,
                margin: 0,
                letterSpacing: "0.08em",
              }}
            >
              Othello Arena
            </h1>
            <p style={{ marginTop: 6, marginBottom: 0, fontSize: 14 }}>
              挟んで返すシンプルな戦術ゲーム。戦局を読み切り勝利を掴みましょう。
            </p>
          </div>
          <button
            type="button"
            onClick={resetGame}
            style={{
              background: "linear-gradient(120deg, #2ed573, #1e90ff)",
              border: "none",
              color: "white",
              fontWeight: 700,
              padding: "10px 18px",
              borderRadius: 999,
              cursor: "pointer",
              boxShadow: "0 12px 20px rgba(30,144,255,0.25)",
            }}
          >
            リセット
          </button>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            alignItems: "center",
            gap: 20,
            marginTop: 24,
          }}
        >
          <article>
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>ステータス</h2>
            <div
              style={{
                display: "grid",
                gap: 12,
                fontSize: 14,
                background: "rgba(0,0,0,0.25)",
                padding: 16,
                borderRadius: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>黒</span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <Disc color="black" size={18} />
                  {scores.black}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>白</span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <Disc color="white" size={18} />
                  {scores.white}
                </span>
              </div>
              <div
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.1)",
                  paddingTop: 12,
                  fontSize: 13,
                  lineHeight: 1.6,
                }}
              >
                <strong>状況:</strong> {isGameOver
                  ? `${message}${winner ? ` (${winner})` : ""}`
                  : message}
              </div>
            </div>
          </article>

          <article>
            <h2 style={{ fontSize: 18, marginBottom: 12 }}>現在の番</h2>
            <div
              style={{
                background: "rgba(0,0,0,0.25)",
                padding: 16,
                borderRadius: 12,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <Disc color={isGameOver ? null : currentPlayer} size={28} />
              <div>
                <div style={{ fontSize: 16, fontWeight: 600 }}>
                  {isGameOver ? "ゲーム終了" : currentPlayer === "black" ? "黒の番" : "白の番"}
                </div>
                <div style={{ fontSize: 13, opacity: 0.85 }}>
                  {isGameOver
                    ? winner
                      ? `${winner}`
                      : "決着は引き分けでした。"
                    : "合法手のマスを選択してください。"}
                </div>
              </div>
            </div>
          </article>
        </section>

        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>盤面</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))`,
              gap: 4,
              background: "#0f421a",
              padding: 6,
              borderRadius: 16,
              border: "4px solid #0a3013",
            }}
          >
            {board.map((row, rowIndex) =>
              row.map((cell, colIndex) => {
                const key = `${rowIndex}-${colIndex}`;
                const isValid = validMoves.has(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    style={{
                      position: "relative",
                      aspectRatio: "1",
                      border: "none",
                      background: isValid
                        ? "radial-gradient(circle, rgba(76, 209, 55, 0.65), rgba(28, 100, 42, 0.9))"
                        : "rgba(32, 96, 48, 0.9)",
                      borderRadius: 10,
                      cursor: isValid && !isGameOver ? "pointer" : "default",
                      transition: "transform 0.15s ease, box-shadow 0.15s ease",
                      boxShadow: isValid
                        ? "0 0 12px rgba(76,209,55,0.35)"
                        : "inset 0 0 8px rgba(0,0,0,0.4)",
                    }}
                    aria-label={`${rowIndex + 1}行${colIndex + 1}列`}
                  >
                    {cell && <Disc color={cell} />}
                    {!cell && isValid && !isGameOver && (
                      <span
                        style={{
                          position: "absolute",
                          inset: "50%",
                          width: "28%",
                          height: "28%",
                          margin: "-14%",
                          borderRadius: "50%",
                          background: "rgba(255,255,255,0.6)",
                          boxShadow: "0 0 6px rgba(255,255,255,0.45)",
                        }}
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        <footer style={{ marginTop: 28, fontSize: 13, lineHeight: 1.6, opacity: 0.9 }}>
          <p style={{ margin: 0 }}>
            配置可能なマスは光って表示されます。石を置けないターンが発生した場合は自動的にパスとなります。
          </p>
          <p style={{ margin: "8px 0 0" }}>
            ゲーム終了後はリセットボタンで新たな対局を始めてください。
          </p>
        </footer>
      </div>
    </main>
  );
}

function Disc({
  color,
  size = 44,
}: {
  color: Player | null;
  size?: number;
}) {
  const gradientMap: Record<Player, string> = {
    black: "radial-gradient(circle at 30% 30%, #4f4f4f, #050505)",
    white: "radial-gradient(circle at 30% 30%, #ffffff, #c0c0c0)",
  };

  if (!color) {
    return (
      <span
        aria-hidden="true"
        style={{
          display: "inline-block",
          width: size,
          height: size,
          borderRadius: "50%",
          background: "linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0))",
          border: "1px dashed rgba(255,255,255,0.4)",
        }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: size,
        height: size,
        borderRadius: "50%",
        background: gradientMap[color],
        boxShadow: "inset 0 4px 6px rgba(0,0,0,0.35), 0 4px 8px rgba(0,0,0,0.45)",
      }}
    />
  );
}
