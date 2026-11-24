import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

/**
 * Discovers component entry points adhering to the convention:
 * src/components/fin-<name>/fin-<name>.js
 */
function getComponentEntries() {
  const componentsDir = resolve(__dirname, 'src/components');
  if (!existsSync(componentsDir)) {
    return {};
  }

  const entries = {};
  const entriesList = readdirSync(componentsDir, { withFileTypes: true });
  for (const dirent of entriesList) {
    if (dirent.isDirectory()) {
      const componentName = dirent.name;
      const entryFile = resolve(componentsDir, componentName, `${componentName}.js`);
      if (existsSync(entryFile)) {
        entries[componentName] = entryFile;
      }
    }
  }
  return entries;
}

/**
 * Emits the framework-free example page into `dist/examples/` so `vite preview`
 * can serve it next to the built library. Asset paths are rewritten because the
 * page moves from the project root into the build output.
 * @returns {import('vite').Plugin}
 */
function examplesPagePlugin() {
  let enabled = true;
  return {
    name: 'fin-elements:examples-page',
    apply: 'build',
    configResolved(config) {
      // Storybook reuses this config; only the library build emits the example page.
      enabled = !config.build.outDir.includes('storybook-static');
    },
    generateBundle() {
      if (!enabled) {
        return;
      }
      const source = readFileSync(resolve(__dirname, 'examples/index.html'), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'examples/index.html',
        source: source.replaceAll('../dist/', '../'),
      });
    },
  };
}

export default defineConfig({
  plugins: [examplesPagePlugin()],
  preview: {
    port: 4173,
    open: '/examples/index.html',
  },
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.js'),
        ...getComponentEntries(),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: [/^lit(\/.*)?$/],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
    outDir: 'dist',
    emptyOutDir: false,
  },
});
