'use strict';
const result = document.querySelector('#result');
const cases = document.querySelectorAll('[data-case]');
cases.forEach((button, index) => {
  button.addEventListener('click', () => {
    cases.forEach((item, i) => {
      item.setAttribute('aria-pressed', String(i === index));
      result.children[i].hidden = i !== index;
    });
  });
});

const fields = [...document.querySelectorAll('.fields input')];
if (fields.length) {
  const format = (n, digits) => n.toLocaleString('pl-PL', {
    minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: true
  });
  const zl = n => format(n, 2) + ' zł';
  function calculate() {
    const valid = fields.every(input => input.validity.valid);
    fields.forEach(input => input.setAttribute('aria-invalid', String(!input.validity.valid)));
    const [loaded, empty, rate] = fields.map(input => input.valueAsNumber);
    const total = loaded + empty;
    const cost = total * rate;
    document.querySelector('#bar').style.width = valid ? loaded / total * 100 + '%' : '0%';
    document.querySelector('#share').textContent = valid ? format(empty / total * 100, 1) + '% na pusto' : '—';
    result.querySelector('strong').textContent = valid ? zl(cost / loaded) + '/km' : 'Sprawdź dane';
    result.querySelector('p').textContent = valid
      ? 'Koszt na kilometr z ładunkiem. Kurs ' + format(total, 0) + ' km kosztuje ' + zl(cost) +
        '. Skrócenie pustego odcinka o połowę oszczędzi ' + zl(empty * rate / 2) + '.'
      : 'Podaj pełne kilometry do 100 000, w tym co najmniej 1 km z ładunkiem, oraz koszt od 0 do 1 000 zł z dokładnością do grosza.';
  }
  fields.forEach(input => input.addEventListener('input', calculate));
  calculate();
}
const copy = document.querySelector('#copy');
const brief = document.querySelector('#brief');
const notice = document.querySelector('#notice');
const hint = notice.textContent;
brief.addEventListener('input', () => { notice.textContent = hint; });
copy.hidden = false;
copy.addEventListener('click', async () => {
  if (!brief.value.trim()) {
    notice.textContent = 'Wpisz krótki opis zlecenia.';
    brief.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(brief.value);
    notice.textContent = 'Skopiowano. Otwórz wycenę i wklej opis w formularzu.';
  } catch {
    brief.focus();
    brief.select();
    notice.textContent = 'Zaznaczyliśmy tekst. Użyj polecenia Kopiuj na urządzeniu.';
  }
});
