import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function squareToIndex(sq: string): number {
  const file = sq.charCodeAt(0) - 97;
  const rank = 8 - parseInt(sq[1]);
  return rank * 8 + file;
}

export function indexToSquare(idx: number): string {
  const file = String.fromCharCode(97 + (idx % 8));
  const rank = 8 - Math.floor(idx / 8);
  return `${file}${rank}`;
}

export function squareToRowCol(sq: string): { row: number; col: number } {
  return {
    col: sq.charCodeAt(0) - 97,
    row: 8 - parseInt(sq[1]),
  };
}

export function rowColToSquare(row: number, col: number): string {
  return `${String.fromCharCode(97 + col)}${8 - row}`;
}
