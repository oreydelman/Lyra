import { defineConfig } from 'vitest/config';

// The auth suite in one run, unit and integration together, so coverage of the auth code is one report.
const AUTH_FILES = [
  'src/auth/**',
  'src/controllers/passwordAuthController.ts',
  'src/controllers/authController.ts',
  'src/middlewares/authMiddleware.ts',
  'src/middlewares/validate.ts',
  'src/middlewares/errorHandlerMiddleware.ts',
  'src/repositories/authAuditEventRepository.ts',
  'src/repositories/authCodeRepository.ts',
  'src/repositories/authThrottleRepository.ts',
  'src/routes/authRoutes.ts',
  'src/services/authAuditService.ts',
  'src/services/authCodeService.ts',
  'src/services/authEmailService.ts',
  'src/services/authService.ts',
  'src/services/authThrottleService.ts',
  'src/services/passwordAuthService.ts',
  'src/utils/mongoErrors.ts',
];

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: AUTH_FILES,
      reporter: ['text', 'json-summary'],
      reportsDirectory: 'coverage/auth',
    },
    projects: [
      {
        test: {
          name: 'auth-unit',
          environment: 'node',
          include: ['tests/auth/**/*.test.ts'],
          setupFiles: ['tests/setup/env.ts', 'tests/setup/mocks.ts'],
          testTimeout: 60000,
        },
      },
      {
        test: {
          name: 'auth-integration',
          environment: 'node',
          include: ['tests/integration/auth/**/*.test.ts'],
          globalSetup: ['tests/integration/setup/globalSetup.ts'],
          setupFiles: ['tests/setup/env.ts', 'tests/integration/setup/perFile.ts'],
          testTimeout: 30000,
          hookTimeout: 120000,
        },
      },
    ],
  },
});
