import {
  test,
  expect,
} from '@playwright/test';

test.beforeEach(async ({ page, request }) => {
  const response = await request.post('/api/test/reset');

  expect(response.status()).toBe(204);

  await page.goto('/');
});

test('初期タスクが表示される', async ({ page }) => {
  await expect(
    page.getByRole('heading', {
      name: 'タスク管理',
    }),
  ).toBeVisible();

  await expect(
    page.getByText('Playwrightを勉強する'),
  ).toBeVisible();

  await expect(
    page.getByText('GitHub Actionsを作る'),
  ).toBeVisible();

  await expect(
    page.getByText('全2件・完了0件'),
  ).toBeVisible();
});

test('新しいタスクを追加できる', async ({ page }) => {
  await page
    .getByLabel('タスク名')
    .fill('PR承認後にテストする');

  await page
    .getByLabel('優先度')
    .selectOption('high');

  await page
    .getByRole('button', {
      name: 'タスクを追加',
    })
    .click();

  await expect(
    page.getByText('PR承認後にテストする'),
  ).toBeVisible();

  const task = page
    .getByRole('listitem')
    .filter({
      hasText: 'PR承認後にテストする',
    });

  await expect(task.getByText('高')).toBeVisible();

  await expect(
    page.getByText('全3件・完了0件'),
  ).toBeVisible();
});

test('空のタスクは追加できない', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'タスクを追加',
    })
    .click();

  await expect(
    page.getByRole('alert'),
  ).toHaveText('タスク名を入力してください。');

  await expect(
    page.getByText('全2件・完了0件'),
  ).toBeVisible();
});

test('同じ名前のタスクは追加できない', async ({
  page,
}) => {
  await page
    .getByLabel('タスク名')
    .fill('Playwrightを勉強する');

  await page
    .getByRole('button', {
      name: 'タスクを追加',
    })
    .click();

  await expect(
    page.getByRole('alert'),
  ).toHaveText(
    '同じ名前のタスクが既に存在します。',
  );
});

test('タスクを完了にできる', async ({ page }) => {
  await page
    .getByRole('checkbox', {
      name: 'Playwrightを勉強するを完了にする',
    })
    .check();

  await expect(
    page.getByText('全2件・完了1件'),
  ).toBeVisible();

  await expect(
    page.getByText('Playwrightを勉強する'),
  ).toHaveClass(/completed/);
});

test('未完了のタスクだけ表示できる', async ({
  page,
}) => {
  await page
    .getByRole('checkbox', {
      name: 'Playwrightを勉強するを完了にする',
    })
    .check();

  await page
    .getByLabel('未完了のみ表示')
    .check();

  await expect(
    page.getByText('Playwrightを勉強する'),
  ).not.toBeVisible();

  await expect(
    page.getByText('GitHub Actionsを作る'),
  ).toBeVisible();
});

test('タスクを削除できる', async ({ page }) => {
  await page
    .getByRole('button', {
      name: 'GitHub Actionsを作るを削除',
    })
    .click();

  await expect(
    page.getByText('GitHub Actionsを作る'),
  ).not.toBeVisible();

  await expect(
    page.getByText('全1件・完了0件'),
  ).toBeVisible();
});