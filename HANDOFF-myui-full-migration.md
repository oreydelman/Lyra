# Handoff: migrate all of Lyra's generic components to MyUI

Goal (from Or): move every Lyra component that belongs in MyUI to MyUI. Check each one against Lyra `CLAUDE.md` ("MyUI" section, rules 1-5) and `MyUI/CLAUDE.md` ("What belongs in MyUI": no app words, two apps need it, display only, apps differ only by props). Verify everything works. All of it goes on this separate branch.

## Where things are
- Lyra worktree: `Lyra/.claude/worktrees/myui-full-migration`, branch `refactor/myui-full-migration`, stacked on `refactor/myui-dialogs-fields` (PR oreydelman/Lyra#48, open when this was written).
  - When #48 merges, rebase onto main. Stacked PRs don't get auto-merge, so retarget each PR to main.
- MyUI: released **v0.16.0** (PR oreydelman/MyUI#2 merged, tag pushed). The worktree `Projects/MyUI-dialogs-fields` is on the merged branch. Start a new MyUI branch from `origin/main` for the changes below.
- Lyra pins `github:oreydelman/MyUI#v0.16.0`. For a bump: edit `client/package.json`, then edit the root `package-lock.json` entry `client/node_modules/@oreydelman/myui` (version + commit SHA) by hand. Verify with `npx npm@10 ci` in a clean copy (local npm 11 breaks the xlsx override).
- Screenshot harness (mocked API, no server needed): `C:\Users\orhar\AppData\Local\Temp\claude\s\237835555416\scratchpad\dlg\`
  - Build: `cd client; VITE_API_URL=http://lyra.test VITE_GOOGLE_CLIENT_ID=mock npx vite build --mode shots --outDir <dir> --emptyOutDir`
  - Shots: `node shots.mjs <build> <out> [filter]` (9 form dialogs + the pages behind them) and `node confirm.mjs <build> <out> [filter]` (settings confirmations). Compare with `cmp.py`. `rects.mjs` / `cards.mjs` dump boxes and computed styles to find the cause of a diff.
  - Add scenes to `confirm.mjs` (it has extra mocks: a shared household and an MCP connection) for each swapped component. Take the "before" from a build of the commit before the swap.
- Codemod for import swaps: `C:\Users\orhar\AppData\Local\Temp\claude\s\484837525717\scratchpad\mig\swap.py <dir> <old module> <old name> <new module> <new name>`.
  - Run with `MSYS_NO_PATHCONV=1` and a `C:/` script path, or Git Bash mangles `@/...`.
  - It handles CRLF.
- Gotcha: MyUI merges a caller's `sx` with its defaults, where Lyra's old components replaced them. When a swap changes the layout, check for callers that relied on dropping a default.

## Done on this branch
- `e3ed0f1`: `PageLayout` (17 pages) now comes from MyUI. The two are identical (1600 max width, same padding). The unused `PageHeader` is deleted. tsc shows only the 4 errors already on main; eslint is clean.
  - Screenshot-verified: all 48 scenes (`shots.mjs` + `confirm.mjs`) are pixel-identical to the #48 build. The pages behind the dialogs (accounts, categories, payment methods, overview, budgets, fixed expenses, goals, net salary) all use `PageLayout`.

## Session 2 (2026-12-19): sure components only (Or: skip anything not certain; existing ones must look the same)
- MyUI PR oreydelman/MyUI#3 (branch `feat/lyra-parity-chips-pickers`) brings `MetricChip`, `QuickPickChip` and `MonthSelector` to Lyra's look and sets the version to 0.17.0. `npm run check` passes.
  - **Merge + tag `v0.17.0` was blocked by the permission classifier.** Or must allow or do it.
- Lyra commit: TrendChip → `MetricChip` (BudgetChangeBadge, TrendBadge; `getTrendIcon` added to trendColor.ts), QuickChip → `QuickPickChip` (QuickChipsRow), MonthDateSelector → `MonthSelector` (useNavBarMonth). Lyra's copies are deleted.
  - Verified with the local 0.17.0 dist: `parity.mjs` (budgets, month-grid, tx-chips; it has budget and quick-chip mocks) plus the 48 earlier scenes. All 60 are pixel-identical.
  - **Still to do:** after the tag, bump `client/package.json` + root lockfile to v0.17.0 (SHA of main after #3), run `npx npm@10 ci`, then push and open the Lyra PR.
- Skipped as not certain (Or's rule):
  - `MultiSelectChipList`: needs a new MyUI list, and Lyra already shows two list looks (filters 36px vs chip menus 40px).
  - `IconPickerDialog`: Lyra's is a raw MUI Dialog; MyUI's is AppDialog-based, so swapping changes the look.
  - `DayDateSelector`: about 150 diff lines, not compared yet.
  - The "needs a decision" list.

## CHECKPOINT (end of session 3, 2026-12-20): start here
- Released: MyUI v0.16.0, v0.17.0, v0.18.0. Lyra #48 and #50 are merged into main.
- Open: Lyra PR oreydelman/Lyra#52 (branch `refactor/myui-day-swipe-actions`, rebased on main after #51, which deleted the account skeleton). It holds the day selector, swipe-to-delete and edit/delete buttons, plus the bump to MyUI v0.18.0.
  - Before merging: delete this file in that PR, or in the next one.
- Open: MyUI PR oreydelman/MyUI#4 (web `SegmentedToggle` icons). Or: keep it, don't use it in Lyra yet.
- Next work: the raw-MUI cleanup (list and notes below). It's about 35 spots, and each needs its own before/after screenshot scene. Some may need a MyUI change first to keep Lyra's look.
- Screenshot harness: `C:/Users/orhar/AppData/Local/Temp/claude/s/237835555416/scratchpad/dlg/`. That folder is temporary, so copy the scripts somewhere durable if you need them.
  - Scripts: shots.mjs, confirm.mjs, parity.mjs, swipe.mjs.
  - Build: `cd client; VITE_API_URL=http://lyra.test VITE_GOOGLE_CLIENT_ID=mock npx vite build --mode shots --outDir <dir> --emptyOutDir`. Run a scene with `node <script>.mjs <build> <outdir> [scene]`.

## Session 3 (2026-12-20)
- MyUI v0.17.0 is released. Lyra PR oreydelman/Lyra#50 (branch `refactor/myui-full-migration`: PageLayout, trend badges, quick chips, month selector, bump to v0.17.0) is open.
- MyUI PR oreydelman/MyUI#4 (web `SegmentedToggle` icon / iconOnly) is open. Or: don't use it in Lyra yet.
- MyUI PR oreydelman/MyUI#5 (branch `fix/day-selector-menu`, version 0.18.0) adds `EditDeleteButtons`, gives `SwipeToDelete` Lyra's red and text, and makes `DaySelector` a menu on every screen with Lyra's look.
  - **Still to do:** merge #5, tag `v0.18.0` (the permission classifier asks Or for merges and tags), then bump Lyra.
- Lyra branch `refactor/myui-day-swipe-actions` (stacked on #50), commit f76bdd21: DayDateSelector → `DaySelector`, SwipeableCard → `SwipeToDelete` (pass `className="swipeable-wrapper"`, which Lyra's card styles target), EditAndDeleteButtons → `EditDeleteButtons` (BudgetCard, AccountCardSkeleton).
  - 72 scenes are pixel-identical. Swipe scene: `swipe.mjs`. Day scenes: `day` / `day-open` in `parity.mjs`.
  - The account skeleton isn't screenshot-verified. Its disabled buttons now use the budget card's look: an outlined bin and a 4px gap.
  - **Still to do:** bump to v0.18.0, run `npx npm@10 ci`, push, open the PR (base `refactor/myui-full-migration` until #50 merges).
- Lyra's theme sets `MuiDatePicker` defaults that hide the day grid (meant for month pickers). Any MUI `DatePicker` in Lyra shows no days. MyUI's `DaySelector` now avoids this with `DesktopDatePicker`.
- Next: the raw-MUI cleanup list below. Nothing is committed yet. Notes from a first look:
  - `CalendarDayCell`: `Stack` → MyUI `Column` is exact (Column forwards refs and renders the same Stack), so the "Stack instead of Column" comment is out of date. Not done because no scene shows the money calendar yet: the overview with the current mocks is the onboarding empty state, so it needs recurring-template and balance mocks.
  - `ScrollableColumn` adds `pr: { md: 1 }` and always scrolls. DuplicateReviewPanel (desktop) would need `sx={{ pr: 0 }}` to keep its look.
  - HelpModal's wrapper scrolls only on phones, and making it always scroll could change the desktop dialog. Check before swapping.
  - The Transactions `FilterSectionList` is a MUI `List`: add `getScrollbarStyle` rather than making it a Column.
  - Each item needs its own scene: the Import wizard steps need file-upload mocks.

## Inventory: Lyra components vs MyUI

### Has a MyUI equivalent, but MyUI must change first (Lyra is the baseline)
| Lyra | MyUI | Differences to bring into MyUI (web + native) |
| --- | --- | --- |
| `shared/ui/TrendChip` (2 uses) | `MetricChip` | Tint alpha 0x18 (≈0.094) vs 0.12. Always stops click propagation, even when not clickable (it sits inside clickable cards). Icon margin `ml: 0.5` vs `marginInlineStart` (differs in RTL; check which Lyra really shows). `cursor: default`, no border. Lyra passes a raw color from `getTrendColor` (keep that in Lyra; MyUI takes a color). |
| `shared/ui/QuickChip` (1 use) | `QuickPickChip` | MyUI grows to 40 on coarse pointer and wraps the trailing text in `<bdi>`. Lyra formats `₪{amount}` itself, so pass it as `trailing`. Decide the coarse-pointer growth with Or (DECISIONS #12). |
| `shared/inputs/MultiSelectChip/MultiSelectChipList` + `buildGroupedItems` (Transactions filters, 6 files) | logic inside `MultiSelectChip` | MyUI doesn't export a list. Add `MultiSelectList` to MyUI. Rename the item type: Lyra's `renderRow` becomes MyUI's `content`, and `MultiSelectChipItem` becomes `MultiSelectItem`. The list also has a raw `overflowY: auto`; use `ScrollableColumn`. |
| `shared/ui/MonthDateSelector` + `MonthGridPanel` (nav bar month) | `MonthSelector` (`/date`) | About 110 / 94 diff lines. Lyra uses `useMonthLabels` and `MAX_SELECTABLE_DATE`; MyUI takes `formatLabel`, `formatMonthName` and `min/maxDate`. Compare visually. |
| `shared/ui/DayDateSelector` (TransactionForm) | `DaySelector` (`/date`) | About 150 diff lines; compare closely. |
| `shared/ui/IconPicker/*` (Accounts icon picker, categories) | `IconPickerDialog` / `RHFIconPicker` | `IconOption` is identical. Diff `IconPickerDialog` (it has a raw `TextField`). `IconPickerButton` is unused: delete it. |

### Candidates that need a decision (generic, but does a second app need them?)
- `shared/ui/SwipeableCard` (swipe-to-action card), `shared/ui/EditAndDeleteButtons` (maybe `ActionMenu` instead).
- `components/dialogs/AndroidInstallDialog`, `IosInstallGuideDialog` (PWA install prompts). They use a raw MUI `Dialog`, and `AppDialog` would fit.
- `shared/layout/NavBar/ThemeToggleButton`, `sidebar/settings/ThemeToggle`: MyUI's `AppLayout` has `showThemeToggle`. Check whether Lyra can use it instead.

### Stays in Lyra (fails a MyUI rule): no move
- `CurrencyText`, `AmountInput` (₪ money), `TypeToggleField` (Expense/Income/Transfer), `dialogs/deletion/DeleteWithReassignDialog` (category reassign), `WorkspaceSwitcher/*` (MyUI table says app), `SidebarShareCard`, `SidebarFooter`, `Footer`, `PublicLayout`, `AuthenticatedLayout`, `LanguageSelect` (DECISIONS #20: not in the package), everything under `components/features/*` and `pages/*` (app features).

### Raw MUI in Lyra where MyUI has a component (CLAUDE.md rules 2 and 3, the scroll rule)
- Raw `TextField` should be `TextInput` (inside forms) or stay raw only outside RHF:
  - BalanceStepContent, UserDeletion ConfirmStep, UserDeletion HelpCard, IconPickerButton, IconPickerDialog, Admin UsersTable, Chat ChatInput, Investments FundSearchField, Overview MonthlyFinancialOverview.
- Raw `Dialog`/`Drawer` should be `AppDialog`/`ConfirmDialog`:
  - CreateCategoryBottomSheet, PremiumGiftScreen, BillingDayOnboardingDialog, LegalModal, Admin Debug DeleteSnapshotConfirmDialog and RestoreConfirmDialog. The last two should be `ConfirmDialog`.
- Raw `overflowY: auto` should be `ScrollableColumn`:
  - HelpModal, MultiSelectChipList, Import MobileCategorizeView, Import DuplicateReviewPanel.
- Raw `ToggleButtonGroup` should be `ToggleGroup`/`RHFToggleGroup`/`SegmentedToggle`:
  - DayGrid, TypeToggleField, sidebar ThemeToggle, Admin PremiumFilterToggle, NetSalary SexToggle, Goals ImportanceToggle, Import DuplicateRow, Transactions TransactionTypeToggle.
- Raw `Menu` should be `ActionMenu`:
  - LanguageSelect, GoalDetailHeader, Attachments AttachmentSourceMenu.
- Raw `Switch` should be `RHFSwitch` in forms or `SettingsRow`:
  - GeneralSettingsTab, UserDeletion HelpCard, Calculators SwitchField, Transactions ReviewApplyToggle.
- MUI `Stack`: Overview MoneyCalendar CalendarDayCell (use `Row`/`Column`).

## Next steps, in order (one commit per group; split into PRs per rule 1 when opening)
1. MyUI branch: `MetricChip` and `QuickPickChip` parity, a `MultiSelectList` export, then `MonthSelector`/`DaySelector`/`IconPickerDialog` parity with Lyra. Every change goes to web + native, with story, tests, COMPONENTS.md and CHANGELOG. `npm run check` (with `NODE_OPTIONS=--no-experimental-webstorage`), then release 0.17.0.
2. Lyra: bump to 0.17.0, swap those components and delete Lyra's copies. Take before/after screenshots of each (add scenes: Transactions filters, nav-bar month picker, transaction form day selector, account icon picker, a trend chip on the overview).
3. Raw-MUI cleanup list above. Each item has to keep the look, so screenshot before and after.
4. Ask Or about the "needs a decision" list.
5. Update `LyraVault/pending-work.md` (append-only) and open the PRs.

Known noise: the 1px bottom-border raster difference on the mobile transaction-type toggle (`transaction-create`/`fixed-create` mob-en-light) is not a real change; DOM and styles are identical. `tests/web/backStack.test.ts` in MyUI is flaky.
