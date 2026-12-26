// Fixed ports, so the tests and the stack agree without passing anything around.
export const E2E_PORTS = {
  app: 3099,
  api: 5099,
  mongo: 27999,
  mail: 4599,
};

export const E2E_MONGO_URI = `mongodb://127.0.0.1:${E2E_PORTS.mongo}/lyra-e2e?replicaSet=e2e`;
export const E2E_JWT_SECRET = 'e2e-only-jwt-secret';
