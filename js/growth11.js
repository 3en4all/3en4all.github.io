'use strict';
(() => {
const byId = id => document.getElementById(id);
const demo = byId('demo');
const result = byId('result');
function show(head, text) {
  result.hidden = false;
  result.querySelector('strong').textContent = head;
  result.querySelector('p').textContent = text;
}
const money = cents => (cents / 100).toLocaleString('pl-PL', {style:'currency',currency:'PLN'});
const tools = {
  catalog() {
    const clean = byId('dedupe').checked;
    const valid = byId('restore').checked;
    byId('repeat').textContent = clean ? '69 zł' : '68 i 69 zł';
    byId('zero').textContent = valid ? '85 zł' : '0 zł';
    const issues = [];
    if (!clean) issues.push('LN-11 ma dwie ceny.');
    if (!valid) issues.push('LN-12 ma zerową cenę.');
    show('Gotowe do importu · ' + (3 - issues.length) + ' z 3', issues.length
      ? 'LN-10 przechodzi kontrolę. ' + issues.join(' ')
      : 'Kody są unikalne, a ceny dodatnie. Przed zapisem potwierdź jeszcze walutę i właściwe warianty produktów.');
  },
  knowledge() {
    const topic = byId('question').value;
    if (topic === 'fault') return show('Zgłoś awarię w panelu IT', 'Wybierz Sprzęt → Nowe zgłoszenie i podaj numer urządzenia. Źródło — Instrukcja IT, wersja 3, punkt 2.');
    if (topic === 'limit' && byId('role').value === 'manager')
      return show('Kierownik działu', 'Zakup zatwierdza kierownik działu po sprawdzeniu budżetu. Źródło — Procedura zakupów, wersja 2, punkt 4.');
    show('Brak dostępnego źródła', 'W dokumentach dostępnych dla tej roli nie ma potwierdzonej odpowiedzi. Zapytaj opiekuna procedury.');
  },
  booking() {
    const free = byId('cancel').checked;
    const duration = Number(byId('duration').value);
    const gap = Number(byId('gap').value);
    const total = duration + gap;
    const end = (10 + Math.floor(total / 60)) + ':' + String(total % 60).padStart(2, '0');
    byId('service').style.width = (free ? duration / 60 * 100 : 0) + '%';
    byId('pause').style.width = (free ? Math.min(gap, 60 - duration) / 60 * 100 : 0) + '%';
    if (!free) return show('Termin zajęty', 'Od 10:00 do 11:00 stanowisko jest już zarezerwowane. Zaznacz odwołanie, aby sprawdzić dostępność.');
    const summary = 'Usługa i przygotowanie stanowiska zajmą ' + total + ' min. ';
    if (total > 60) return show('Brakuje ' + (total - 60) + ' min', summary + 'Koniec o ' + end + ' koliduje z kolejną wizytą.');
    show('Wolny termin o 10:00', summary + 'Stanowisko będzie gotowe o ' + end + '. ' + (total === 60 ? 'To dokładnie początek kolejnej wizyty.' : 'Zostanie ' + (60-total) + ' min zapasu.'));
  },
  calculator() {
    const field = byId('quantity');
    const valid = field.validity.valid;
    field.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
      byId('regular').textContent = byId('variant').textContent = '—';
      return show(field.valueAsNumber > 10000 ? 'Wycena indywidualna' : 'Sprawdź nakład', 'Kalkulator obsługuje całkowite liczby od 1 do 10 000. Dla większego nakładu poproś o odrębną ofertę.');
    }
    const print = field.valueAsNumber * Number(byId('paper').value);
    const extra = byId('rush').checked ? Math.round(print / 4) : 0;
    byId('regular').textContent = money(print + 4000);
    byId('variant').textContent = money(print + 4000 + extra);
    show('Różnica ' + money(extra), 'Przygotowanie 40 zł, druk ' + money(print) + ', dopłata za ekspres ' + money(extra) + '.');
  },
  podcast() {
    const clips = [...demo.querySelectorAll('.clip input:checked')];
    const total = clips.reduce((n, node) => n + Number(node.value), 0);
    byId('cuts').replaceChildren(...clips.map(node => {
      const part = document.createElement('span');
      part.style.width = Number(node.value) / 47 * 100 + '%';
      return part;
    }));
    if (!total) return show('Wybierz fragment', 'Zaznacz przynajmniej jedną wypowiedź, żeby utworzyć listę cięć.');
    const cuts = clips.map(node => node.closest('label').querySelector('b').textContent.split(' · ')[0]);
    show(total + ' s montażu', 'Lista cięć w kolejności nagrania — ' + cuts.join(' → '));
  }
};
const update = tools[demo.dataset.tool];
demo.addEventListener('input', update);
demo.addEventListener('change', update);
update();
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
})();
