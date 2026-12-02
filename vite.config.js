import {defineConfig} from 'vite';
export default defineConfig({base:'/newsgames/',build:{rollupOptions:{input:{main:'index.html',flashback:'games/flashback/index.html',clues:'games/clues/index.html',budget:'games/budget/index.html',ranking:'games/highest-to-lowest/index.html'}}}});
