import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';

export default defineConfig({
  plugins: [pluginReact()],
  output: {
    target: 'web'
  },
  tools: {
    rspack: (config) => {
      config.externals = {
        react: 'React',
        'react-dom': 'ReactDOM'
      };
    }
  }
});