export function evaluateGuess(cards, guesses, choice) {
  if (!['higher', 'lower'].includes(choice) || guesses.length >= cards.length - 1) return null;
  const previous = cards[guesses.length], current = cards[guesses.length + 1];
  const answer = current.amount > previous.amount ? 'higher' : current.amount < previous.amount ? 'lower' : 'equal';
  return {choice, answer, correct: choice === answer};
}

export function restoreGuesses(cards, saved) {
  if (!Array.isArray(saved)) return [];
  return saved.slice(0, cards.length - 1).reduce((guesses, item) => {
    const result = evaluateGuess(cards, guesses, item?.choice);
    return result ? [...guesses, result] : guesses;
  }, []);
}
