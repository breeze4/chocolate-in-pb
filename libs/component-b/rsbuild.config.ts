import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  lib: {
    format: ['esm', 'cjs'],
    umd: {
      name: 'ChocolatePbComponentB',
      globals: {
        react: 'React',
        'react-dom': 'ReactDOM'
      }
    }
  },
  output: {
    target: 'web'
  },
  externals: {
    react: 'React',
    'react-dom': 'ReactDOM'
  }
});