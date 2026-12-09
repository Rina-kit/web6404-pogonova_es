'use strict';

// Конструктор сохраняет данные конкретной заявки, метод использует this.
class TastingBooking {
  constructor(data) {
    this.name = data.get('name').trim();
    this.email = data.get('email').trim();
    this.guests = Number(data.get('guests'));
    this.coffee = data.get('coffee');
    this.comment = data.get('comment').trim();
    this.consent = data.get('consent') === 'yes';
  }

  printToConsole() {
    console.group('Coffee Compass — заявка на дегустацию');
    console.table({
      'Имя': this.name,
      'Электронная почта': this.email,
      'Гостей': this.guests,
      'Зёрна': this.coffee,
      'Комментарий': this.comment || 'Без комментария',
      'Согласие': this.consent ? 'Да' : 'Нет'
    });
    console.groupEnd();
  }
}

const form = document.querySelector('.booking-form');
const formStatus = form.querySelector('.booking-form__status');
const submit = form.querySelector('.booking-form__submit');

const fields = [...form.querySelectorAll('[name]')];
const hints = {
  name: 'Введите имя, состоящее хотя бы из одного непробельного символа.',
  email: 'Введите адрес в формате name@example.com.',
  guests: 'Укажите целое число гостей от 1 до 6.',
  coffee: 'Выберите один из вариантов дегустации.',
  consent: 'Для отправки заявки подтвердите согласие.',
  comment: 'Сократите комментарий до 1000 символов.'
};

function validateField(field) {
  const valid = field.validity.valid;
  const hint = document.getElementById(field.getAttribute('aria-describedby'));
  hint.textContent = valid ? '' : hints[field.name];
  field.setAttribute('aria-invalid', String(!valid));
  return valid;
}

function handleEdit(event) {
  if (fields.includes(event.target)) {
    validateField(event.target);
    formStatus.textContent = '';
  }
}

form.noValidate = true;
form.addEventListener('input', handleEdit);
form.addEventListener('change', handleEdit);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  const invalidFields = fields.filter(field => !validateField(field));
  if (invalidFields.length) {
    formStatus.textContent = 'Проверьте выделенные поля.';
    invalidFields[0].focus();
    return;
  }
  const booking = new TastingBooking(new FormData(form));
  booking.printToConsole();
  submit.disabled = true;
  for (const field of fields) field.disabled = true;
  formStatus.classList.remove('booking-form__status_error');
  formStatus.textContent = 'Отправляем заявку…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error('Сервер отклонил заявку');
    const result = await response.json();
    if (result.accepted !== true) throw new Error('Нет подтверждения приёма');
    formStatus.textContent = `Спасибо, ${booking.name}! Заявка отправлена.`;
    form.reset();
  } catch (error) {
    formStatus.classList.add('booking-form__status_error');
    formStatus.textContent = 'Не удалось отправить заявку. Проверьте, что сайт запущен через npm start, и повторите попытку. Введённые данные сохранены в форме.';
  } finally {
    for (const field of fields) field.disabled = false;
    submit.disabled = false;
  }
});
