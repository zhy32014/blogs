import { defineConfig } from 'vite';

// base: './' 让构建产物用相对路径，可部署到任意子目录
// （如 GitHub Pages 的 https://username.github.io/repo/）。
export default defineConfig({
  base: './',
});
