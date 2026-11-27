const base=import.meta.env?.BASE_URL||'/';
export const appPath=(suffix='')=>base+suffix.replace(/^\/+/, '');
export const gameHref=game=>appPath(`games/${game}/`);
export const quizHref=id=>`${gameHref('flashback')}?puzzle=${encodeURIComponent(id)}`;
