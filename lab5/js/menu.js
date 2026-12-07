'use strict';

const menuBody = document.getElementById('seasonal-drinks');
const menuStatus = document.getElementById('menu-status');
const refreshDelay = 5 * 60 * 1000;

function makeDrinkRow(drink) {
  if (!drink || typeof drink.name !== 'string' || !drink.name.trim() ||
      typeof drink.description !== 'string' || !Number.isFinite(drink.price) ||
      drink.price < 0 || !Number.isFinite(drink.volume) || drink.volume <= 0) {
    throw new Error('Некорректная позиция меню');
  }
  const row = document.createElement('tr');
  const name = row.insertCell();
  name.className = 'data-table__cell_left';
  name.textContent = drink.name;
  const description = document.createElement('span');
  description.className = 'data-table__description';
  description.textContent = drink.description;
  name.append(description);

  const volume = row.insertCell();
  volume.className = 'data-table__cell_center';
  volume.textContent = `${drink.volume} мл`;
  const price = row.insertCell();
  price.className = 'data-table__cell_right data-table__price';
  price.textContent = `${drink.price} ₽`;
  return row;
}

async function refreshMenu() {
  try {
    const response = await fetch('http://127.0.0.1:8000/api/seasonal-menu', {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { drinks } = await response.json();
    if (!Array.isArray(drinks)) throw new Error('Некорректный список напитков');
    menuBody.replaceChildren(...drinks.map(makeDrinkRow));
    menuStatus.textContent = drinks.length ? '' : 'Сезонных напитков пока нет.';
  } catch {
    const message = menuBody.rows.length
      ? 'Не удалось обновить меню. Показаны ранее загруженные цены.'
      : 'Не удалось загрузить сезонное меню.';
    menuStatus.textContent = message + ' Следующая попытка через 5 минут.';
  } finally {
    window.setTimeout(refreshMenu, refreshDelay);
  }
}

refreshMenu();
