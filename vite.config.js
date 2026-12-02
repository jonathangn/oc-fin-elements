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
 * Emits the framework-free example page into `dist/examples/`.
 *
 * The library build keeps `lit` external, so the built chunks cannot run in a
 * plain browser without an import map. The example therefore gets its own
 * self-contained bundle, built in a second pass with `lit` bundled in.
 * @returns {import('vite').Plugin}
 */
function examplesPagePlugin() {
  let enabled = true;
  let root = __dirname;
  return {
    name: 'fin-elements:examples-page',
    apply: 'build',
    configResolved(config) {
      // Storybook reuses this config; only the library build emits the example page.
      enabled = !config.build.outDir.includes('storybook-static');
      root = config.root;
    },
    async generateBundle() {
      if (!enabled) {
        return;
      }
      const { build } = await import('vite');
      const bundle = await build({
        root,
        configFile: false,
        logLevel: 'error',
        build: {
          write: false,
          outDir: 'dist/examples',
          emptyOutDir: false,
          lib: {
            entry: resolve(root, 'src/index.js'),
            formats: ['es'],
            fileName: () => 'fin-elements.js',
          },
          rollupOptions: { output: { entryFileNames: 'fin-elements.js' } },
        },
      });
      const result = Array.isArray(bundle) ? bundle[0] : bundle;
      for (const item of result.output) {
        if (item.type === 'chunk' && item.isEntry) {
          this.emitFile({
            type: 'asset',
            fileName: 'examples/fin-elements.js',
            source: item.code,
          });
        }
      }
      // Also publish the self-contained bundle at the package root, so a plain
      // HTML page can load it with a script tag: dist/bundle.js.
      const rootBundle = result.output.find((item) => item.type === 'chunk' && item.isEntry);
      if (rootBundle) {
        this.emitFile({
          type: 'asset',
          fileName: 'bundle.js',
          source: rootBundle.code,
        });
      }

      const source = readFileSync(resolve(root, 'examples/index.html'), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'examples/index.html',
        source: source
          .replaceAll('../dist/', '../')
          .replace("import '../index.js';", "import './fin-elements.js';"),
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
        'open-cells': resolve(__dirname, 'src/open-cells/index.js'),
        ...getComponentEntries(),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: [/^lit(\/.*)?$/, /^@open-cells\/localize$/],
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
      },
    },
    outDir: 'dist',
    emptyOutDir: false,
  },
});
