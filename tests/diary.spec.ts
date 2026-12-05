import { test, expect } from '@playwright/test'
test('Полный сценарий школьника', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('/')
  await page.getByLabel('Показать пароль').click()
  await expect(page.getByLabel('Пароль', { exact: true })).toHaveAttribute(
    'type',
    'text',
  )
  await page.getByRole('button', { name: 'Войти в дневник' }).click()
  await expect(page.getByText('Привет, Саша!')).toBeVisible()
  const count = async () =>
    Number(await page.locator('.metric strong').nth(2).textContent())
  const before = await count()
  await page.locator('.task input').first().click()
  expect(await count()).toBe(before + 1)
  await page.reload()
  expect(await count()).toBe(before + 1)
  await page.getByRole('link', { name: 'Домашние задания' }).click()
  await page.getByPlaceholder('Поиск по заданиям и заметкам').fill('245')
  await expect(page.locator('.task')).toHaveCount(1)
  await page.locator('.task input').click()
  await page.getByLabel('Подробности').click()
  await page.getByLabel('Личная заметка').fill('Проверить корни')
  await page.getByPlaceholder('Поиск по заданиям и заметкам').fill('корни')
  await page.getByLabel('Приоритет', { exact: true }).selectOption('Низкий')
  await page.getByLabel('Все приоритеты').selectOption('Высокий')
  await expect(page.locator('.task')).toHaveCount(0)
  await page.getByLabel('Все приоритеты').selectOption('Низкий')
  await page.getByLabel('Сортировка').selectOption('По предмету')
  await expect(page.locator('.task')).toHaveCount(1)
  await page.goto('/subjects')
  await page.getByRole('button', { name: /Алгебра/ }).click()
  await expect(page.locator('.task')).toHaveCount(3)
  await page.goto('/calendar')
  await page.getByLabel('Следующий месяц').click()
  await page.getByLabel('Предыдущий месяц').click()
  await page.locator('.calendar .today').click()
  await expect(page.locator('.task')).toHaveCount(4)
  await page.goto('/settings')
  for (let i = 0; i < 2; i++) {
    await page.getByText('Синхронизировать', { exact: true }).click()
    await expect(
      page
        .getByRole('status')
        .filter({
          hasText:
            i === 0 ? 'Добавлено 1 задание по физике' : 'Новых заданий нет',
        }),
    ).toBeVisible()
    await expect(
      page.getByText('Синхронизировать', { exact: true }),
    ).toBeEnabled()
  }
  await context.setOffline(true)
  await page.getByText('Синхронизировать', { exact: true }).click()
  await expect(
    page.getByText('Ошибка подключения', { exact: true }),
  ).toBeVisible()
  await context.setOffline(false)
  await page.getByLabel('Тёмная тема').check()
  await page.reload()
  await expect(page.locator('html')).toHaveClass('dark')
  await page.getByLabel('Внутренние напоминания').uncheck()
  await page.goto('/statistics')
  await expect(page.locator('.metric strong').first()).toHaveText('37')
  expect(await count()).toBe(before)
  await page.goto('/notifications')
  await page.getByText('Прочитать все').click()
  await expect(page.getByText('Прочитать все')).toBeDisabled()
  await page.getByRole('button', { name: 'Удалить' }).first().click()
  await page.goto('/settings')
  page.on('dialog', (d) => d.accept())
  await page.getByText('Сбросить данные').click()
  await expect(page.getByLabel('Тёмная тема')).not.toBeChecked()
  await expect(page.getByLabel('Внутренние напоминания')).toBeChecked()
  await page.getByRole('button', { name: 'Выйти', exact: true }).click()
  await expect(page.getByText('Вход в дневник')).toBeVisible()
  expect(errors).toEqual([])
})
test('Размеры экранов и страницы', async ({ page }) => {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
    [2560, 1664],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    if (await page.getByText('Вход в дневник').isVisible()) {
      await expect(page.locator('body')).toBeInViewport()
      await page.screenshot({ path: '/tmp/studyflow-login-' + width + '.png' })
      await page.getByText('Войти в дневник').click()
      await expect(page.getByText('Привет, Саша!')).toBeVisible()
    }
    for (const path of [
      '/',
      '/diary',
      '/calendar',
      '/subjects',
      '/statistics',
      '/notifications',
      '/settings',
    ]) {
      await page.goto(path)
      await expect(page.locator('.content h1')).toBeVisible()
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + ' ' + width,
      ).toBeLessThanOrEqual(width)
      if (width === 1280 || width === 390)
        await page.screenshot({
          path:
            '/tmp/studyflow-' +
            (path.slice(1) || 'home') +
            '-' +
            width +
            '.png',
        })
    }
    await page.evaluate(() => localStorage.clear())
  }
})

test('Восстановление, ошибка входа и мобильная навигация', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.setItem('studyflow.v1', '{broken'))
  await page.reload()
  await expect(page.getByRole('status')).toContainText('восстановлены')
  await page.getByLabel('Пароль', { exact: true }).fill('wrong')
  await page.getByText('Войти в дневник').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Пароль', { exact: true }).fill('studyflow')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByText('Войти в дневник').click()
  await page.getByLabel('Меню', { exact: true }).click()
  await page.getByRole('link', { name: 'Календарь' }).click()
  await expect(
    page.getByRole('heading', { name: 'Календарь', exact: true }),
  ).toBeVisible()
})

test('Оценка нагрузки и даты старого дневника после смены дня', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 5, 12))
  await page.goto('/')
  await page.getByText('Войти в дневник').click()
  await expect(page.locator('.hero')).toContainText('2 задания · около 50 мин')
  await page.getByRole('checkbox', { name: /Доказать признаки/ }).click()
  await expect(page.locator('.hero')).toContainText('1 задание · около 20 мин')
  const before = await page.evaluate(() => {
    const key = 'studyflow.v1'
    const snapshot = JSON.parse(localStorage.getItem(key)!)
    snapshot.anchor = '2026-12-05'
    localStorage.setItem(key, JSON.stringify(snapshot))
    return snapshot.tasks
  })
  await page.clock.setFixedTime(new Date(2026, 11, 6, 12))
  await page.reload()
  await expect(
    page.locator('.task').filter({ hasText: 'причастиях' }),
  ).toContainText('Просрочено на 1 день')
  await expect(
    page.locator('.task').filter({ hasText: 'главу «Бэла»' }),
  ).toContainText('Сдать сегодня')
  await page.getByText('Синхронизировать', { exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Добавлено')
  const after = await page.evaluate(
    () => JSON.parse(localStorage.getItem('studyflow.v1')!).tasks,
  )
  expect(after.slice(0, before.length)).toEqual(before)
  await page.reload()
  await page.getByText('Синхронизировать', { exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Новых заданий нет')
})
