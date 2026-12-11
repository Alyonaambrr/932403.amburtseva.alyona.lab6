const form = document.querySelector('#converter');
const button = form.querySelector('button');
const result = document.querySelector('#result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = new URLSearchParams(new FormData(form));
  button.disabled = true;
  result.textContent = 'Вычисляем…';

  try {
    const response = await fetch(`/api/temp?${query}`);
    if (response.status === 400) {
      result.textContent = 'Проверьте значение температуры и единицы измерения.';
      return;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const unit = data.to === 'K' ? 'K' : `°${data.to}`;
    result.textContent = `${data.result} ${unit}`;
  } catch {
    result.textContent = 'Не удалось получить результат. Попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
