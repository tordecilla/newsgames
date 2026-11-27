export const normalizeAnswer = value => String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
export const freshClueState = () => ({ revealed: 1, guesses: [], status: 'playing', score: 0 });
export function submitGuess(puzzle, state, value) {
  const guess = normalizeAnswer(value);
  if (state.status !== 'playing' || !guess) return { state, message: 'Enter your guess first.' };
  if (state.guesses.some(previous => normalizeAnswer(previous) === guess)) return { state, message: 'You tried that already. Try another answer or reveal a clue.' };
  const guesses = [...state.guesses, value.trim().slice(0, 100)];
  if (puzzle.aliases.some(alias => normalizeAnswer(alias) === guess)) return { state: { ...state, guesses, status: 'won', score: 6 - state.revealed }, message: 'You got it!' };
  if (state.revealed === 5) return { state: { ...state, guesses, status: 'lost', score: 0 }, message: 'That was the last guess. Here’s the story.' };
  return { state: { ...state, guesses, revealed: state.revealed + 1 }, message: 'Not quite. Here’s another clue.' };
}
export function revealClue(state) {
  return state.status === 'playing' && state.revealed < 5 ? { ...state, revealed: state.revealed + 1 } : state;
}
export function restoreClueState(puzzle, value) {
  if (!value || !Number.isInteger(value.revealed) || value.revealed < 1 || value.revealed > 5 || !Array.isArray(value.guesses) || value.guesses.length > 5 || !value.guesses.every(item => typeof item === 'string' && item.length <= 100) || !['playing','won','lost'].includes(value.status)) return freshClueState();
  const won = value.guesses.some(guess => puzzle.aliases.some(alias => normalizeAnswer(alias) === normalizeAnswer(guess)));
  if ((value.status === 'won') !== won || (value.status === 'lost' && value.revealed !== 5)) return freshClueState();
  return { revealed: value.revealed, guesses: value.guesses, status: value.status, score: value.status === 'won' ? 6 - value.revealed : 0 };
}
