const STORAGE_KEY = 'lyra:openingAccount';

interface RememberedAccount {
  workspaceId: string;
  accountId: string;
}

const readStored = (): Partial<RememberedAccount> => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
};

// Only the id is kept, so the account's requests can start before the accounts list arrives.
export const rememberAccount = (account: RememberedAccount) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(account));

export const recallAccountId = (workspaceId: string) => {
  const stored = readStored();

  return stored.workspaceId === workspaceId ? stored.accountId : undefined;
};
