import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';
// base './' = relative asset paths: works on https://USER.github.io/REPO/ and on any other static host.
// To force an absolute base instead: VITE_BASE=/REPO/ npm run build
export default defineConfig({base:process.env.VITE_BASE||'./',plugins:[react()],
build:{rollupOptions:{input:{main:'index.html',prototype:'prototype.html'}}}});
