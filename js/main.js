const btn = document.getElementById('menuBtn');
const menu = document.getElementById('menu');
const setMenu = (open) => {
  menu.classList.toggle('hidden', !open);
  menu.classList.toggle('flex', open);
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Затвори менюто' : 'Отвори менюто');
};
btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

const form = document.getElementById('form');
const dialog = document.getElementById('confirmDialog');
const submitBtn = document.getElementById('submitBtn');
const editBtn = document.getElementById('editBtn');
const confirmBtn = document.getElementById('confirmBtn');
const statusEl = document.getElementById('status');
const dialogError = document.getElementById('dialogError');
let sending = false;

const setSending = (value) => {
  sending = value;
  confirmBtn.disabled = editBtn.disabled = value;
  confirmBtn.textContent = value ? 'Изпращане…' : 'Потвърди и изпрати';
};

// Събитието submit се задейства само след успешна HTML валидация
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  dialog.querySelectorAll('[data-field]').forEach((el) => {
    el.textContent = data.get(el.dataset.field).trim() || '—';
  });
  statusEl.textContent = dialogError.textContent = '';
  dialog.showModal();
});

editBtn.addEventListener('click', () => dialog.close());
dialog.addEventListener('cancel', (e) => { if (sending) e.preventDefault(); });
dialog.addEventListener('close', () => submitBtn.focus());

confirmBtn.addEventListener('click', async () => {
  if (sending) return;
  setSending(true);
  dialogError.textContent = '';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(response.status);
    form.reset();
    statusEl.className = 'font-bold text-green-800';
    statusEl.textContent = 'Благодарим! Получихме запитването Ви и ще се свържем с Вас в най-кратък срок в работно време.';
    dialog.close();
  } catch {
    const text = 'Запитването не беше изпратено. Моля, обадете се директно на 0888 123 456 или опитайте отново.';
    if (dialog.open) dialogError.textContent = text;
    else { statusEl.className = 'font-bold text-red-700'; statusEl.textContent = text; }
  } finally {
    setSending(false);
  }
});
