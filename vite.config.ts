import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],resolve:{alias:{'chess.js':'/src/vendor/chess.ts'}},server:{host:'0.0.0.0'},build:{target:'es2022'}});
