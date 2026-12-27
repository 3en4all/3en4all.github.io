(() => {
  const en = document.documentElement.lang === 'en';
  const form = document.getElementById('quote-form');
  const { town, room, area, timing, details } = form.elements;
  const result = document.getElementById('quote-result');
  const draft = document.getElementById('draft');
  const email = document.getElementById('email');
  const status = document.getElementById('copy-status');

  function clearDraft() {
    result.hidden = true;
    draft.value = '';
    email.removeAttribute('href');
    status.textContent = '';
  }

  function onEdit(event) {
    event.target.setCustomValidity('');
    clearDraft();
  }

  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  form.addEventListener('reset', () => {
    for (const field of [town, room, area, timing]) field.setCustomValidity('');
    clearDraft();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const size = area.value.trim();
    const validSize = /^\d*(?:[.,]\d{1,2})?$/.test(size) && /[1-9]/.test(size);
    town.setCustomValidity(town.value.trim() ? '' : (en ? 'Enter a town or city.' : 'Podaj miejscowość.'));
    room.setCustomValidity(room.value ? '' : (en ? 'Choose a room.' : 'Wybierz pomieszczenie.'));
    area.setCustomValidity(validSize ? '' : (en
      ? 'Enter an area greater than zero with up to two decimal places.'
      : 'Podaj powierzchnię większą od zera, z maksymalnie dwoma miejscami po przecinku.'));
    timing.setCustomValidity(timing.value.trim() ? '' : (en ? 'Enter a preferred date.' : 'Podaj preferowany termin.'));
    if (!form.reportValidity()) return;

    const squareMetres = size.replace(/^[.,]/, '0$&').replace(/[.,]/, en ? '.' : ',') + ' m²';
    const lines = [
      en ? 'Hello,' : 'Dzień dobry,',
      '',
      en ? 'Could you provide a quote for the following renovation?' : 'Proszę o wycenę remontu w poniższym zakresie.',
      '',
      (en ? 'Location: ' : 'Miejscowość: ') + town.value.trim(),
      (en ? 'Room: ' : 'Pomieszczenie: ') + room.selectedOptions[0].text,
      (en ? 'Area: ' : 'Powierzchnia: ') + squareMetres,
      (en ? 'Preferred date: ' : 'Preferowany termin: ') + timing.value.trim()
    ];
    if (details.value.trim()) lines.push((en ? 'Details: ' : 'Szczegóły: ') + details.value.trim());
    lines.push(
      '',
      en ? 'Please let me know when you could start.' : 'Proszę o informację, kiedy mogą Państwo zacząć prace.',
      '',
      en ? 'Kind regards,' : 'Pozdrawiam,'
    );

    const subject = en ? 'Renovation quote request' : 'Zapytanie o wycenę remontu';
    draft.value = lines.join('\n');
    email.href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
    status.textContent = '';
    result.hidden = false;
    draft.focus();
  });

  document.getElementById('copy').addEventListener('click', async () => {
    const text = draft.value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (draft.value === text) status.textContent = en ? 'Draft copied.' : 'Skopiowano szkic.';
    } catch {
      if (draft.value !== text) return;
      draft.focus();
      draft.select();
      status.textContent = en ? 'Text selected. Choose Copy on your device.' : 'Tekst zaznaczony. Wybierz opcję „Kopiuj” na urządzeniu.';
    }
  });

  form.querySelector('[type="submit"]').disabled = false;
})();
