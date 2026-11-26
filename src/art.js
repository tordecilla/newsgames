import {validateIllustration} from './illustration.js';

export function art(event, mini = false) {
 const type=typeof event==='string'?event:event?.art;
 if (event?.illustration) {
  try {
   const illustration=validateIllustration(event.illustration);
   return `<svg class="illustration ${mini?'mini':''}" viewBox="0 0 240 175" fill="none" stroke="#344d40" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${illustration.paths.map(path=>`<path d="${path.d}" fill="${path.fill}"/>`).join('')}</svg>`;
  } catch { /* Legacy artwork remains available for invalid imported data. */ }
 }
 const drawings = {
 plane: '<path d="M30 103 199 72 173 97 71 116Z" fill="#e8b44e"/><path d="m106 89-31-45 13-3 57 41M98 107l-18 35 12 2 43-44" fill="#f1d591"/><path d="m171 78 14-27 9 1-1 28" fill="#e8b44e"/><path d="m57 108-11 14m122-22 8 14"/><circle cx="47" cy="125" r="5"/><circle cx="177" cy="116" r="5"/><path d="m204 62-4 37M198 81h12M21 128h28M24 139h55M157 39h34"/>',
 moon: '<circle cx="116" cy="88" r="53" fill="#d0d0bd"/><circle cx="96" cy="65" r="12" fill="#b6b8a1"/><circle cx="135" cy="110" r="17" fill="#b6b8a1"/><circle cx="140" cy="63" r="7" fill="#b6b8a1"/><path d="M44 142 187 142M173 139V50l28 10-28 11"/><path d="m29 48 5-9 5 9-5 8ZM193 111l4-8 4 8-4 7Z" fill="#e8b44e"/>',
 print: '<path d="M65 41h108v107H65z" fill="#d8c49c"/><path d="M80 25h79v106H80z" fill="#fbf5e5"/><path d="M93 47h53M93 58h53M93 69h24M93 89h53M93 100h53M93 111h38M48 148h142"/><text x="127" y="78" font-size="25" fill="#283f37" stroke="none" font-family="Georgia">A</text>',
 web: '<rect x="53" y="35" width="137" height="99" rx="5" fill="#b6c6b7"/><path d="M65 47h113v72H65z" fill="#f8f3e6"/><path d="M107 134v16m29-16v16m-45 1h59M78 65h82M78 80h52M78 95h69"/><circle cx="171" cy="126" r="2" fill="#283f37"/>',
 torch: '<path d="m102 91 10 58h16l9-58Z" fill="#d6b77f"/><path d="M119 91c-37-1-28-27-17-42 1 21 13 15 13-22 33 29 42 61 4 64Z" fill="#d79742"/><path d="M119 85c-17-3-11-17-2-25 0 8 16 20 2 25Z" fill="#f6d277"/><path d="M96 95h47M100 102h38M88 151h64"/>',
 science: '<circle cx="120" cy="91" r="54" fill="#b8cab7"/><circle cx="120" cy="91" r="44"/><path d="m89 82 12 3m35-21 9 4m-23 43 6 5m15-18 8-4m-46 29 8-3M119 73l4 4" stroke-width="7"/><path d="m58 41 17 15m92 77 15 15"/>',
 wall: '<path d="M42 65h66v74H42zM137 65h65v74h-65z" fill="#c8bba4"/><path d="M42 90h66m-66 25h66m29-25h65m-65 25h65M65 66v24m25 0v25m-26 0v24m96-73v24m25 0v25m-25 0v24M31 141h183"/><path d="m116 64 10-24m-7 55 12-9m-15 47 9-19"/>',
 satellite: '<circle cx="120" cy="83" r="32" fill="#c4cab9"/><path d="m100 60-36-31m40 79-42 42m82-45 40 41m-37-78 45-26M104 79q8-16 23-12"/><path d="M40 99c12-58 128-81 163-15M34 113c21 51 120 62 158 17" stroke-dasharray="4 6"/>',
 };
 return `<svg class="illustration ${mini ? 'mini' : ''}" viewBox="0 0 240 175" fill="none" stroke="#344d40" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[type] || drawings.print}</svg>`;
}
