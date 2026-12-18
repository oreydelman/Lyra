import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

// Component tests run in jsdom with the app's real locales and theme; Playwright covers the browser.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@lyra/shared': resolve(__dirname, '../shared/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    testTimeout: 15_000,
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage',
      exclude: ['**/__tests__/**'],
      include: [
        'src/components/features/auth/**',
        'src/pages/Login/email/**',
        'src/components/features/users/SettingsModal/SignInSecurityGroup.tsx',
        'src/components/features/users/SettingsModal/SetPasswordDialog.tsx',
        'src/components/features/users/BillingDayOnboardingModal/Onboarding*.tsx',
        'src/components/features/consent/ConsentBanner.tsx',
        'src/hooks/auth/**',
        'src/hooks/common/useCountdown.ts',
        'src/utils/authErrors.ts',
      ],
    },
  },
});
