import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      // describe, it, expect and vi without imports; Testing Library also cleans up by itself
      globals: true,
      setupFiles: './src/test/setup.ts',
    },
  }),
);
