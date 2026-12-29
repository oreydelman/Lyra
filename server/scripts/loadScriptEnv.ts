import { config } from 'dotenv';

// Imported first, because some modules read process.env as soon as they are imported.
config({ path: [process.env.ENV_FILE, '.env'].filter((p): p is string => Boolean(p)), quiet: true });
