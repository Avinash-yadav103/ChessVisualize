import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({plugins:[react()],resolve:{alias:{'chess.js':'/src/vendor/chess.ts'}},build:{target:'es2022'}});
