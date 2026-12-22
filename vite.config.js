import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// 版本号单一真源：public/version.json
// 同一个文件既作为 /version.json 对外提供（插件查更新用），
// 又在构建时注入 HTML 的 {{APP_VERSION}} 占位符，页面展示不会漂移。
function appVersionPlugin() {
  const readVersion = () => {
    try {
      return JSON.parse(readFileSync(resolve(root, 'public/version.json'), 'utf8')).latest || '';
    } catch {
      return '';
    }
  };
  return {
    name: 'heli-app-version',
    transformIndexHtml(html) {
      return html.replace(/\{\{APP_VERSION\}\}/g, readVersion());
    },
  };
}

export default defineConfig({
  plugins: [appVersionPlugin()],
  server: {
    host: '127.0.0.1',
  },
  preview: {
    host: '127.0.0.1',
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      // 多入口：首页 + 使用说明 + 视频教程
      input: {
        main: resolve(root, 'index.html'),
        guide: resolve(root, 'guide.html'),
        videos: resolve(root, 'videos.html'),
      },
    },
  },
});
