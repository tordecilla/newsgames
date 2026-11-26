const base=import.meta.env?.BASE_URL||'/';
export const appPath=(suffix='')=>base+suffix.replace(/^\/+/, '');
export const quizHref=id=>appPath(`?puzzle=${encodeURIComponent(id)}`);
