/** @type { import('@storybook/web-components-vite').StorybookConfig } */
const config = {
  stories: ['../src/components/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-a11y'],
  framework: {
    name: '@storybook/web-components-vite',
    options: {},
  },
  docs: {
    autodocs: 'tag',
  },
  // Relative asset URLs keep the build working under the repository subpath
  // that GitHub Pages project sites use.
  viteFinal: async (config) => ({ ...config, base: './' }),
};

export default config;
