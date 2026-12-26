(() => {
  if (location.protocol === 'file:') {
    for (const link of document.querySelectorAll('a.brand, a.lang')) {
      link.href += 'index.html';
    }
  }

  const button = document.getElementById('review');
  const first = document.getElementById('first');
  const copy = document.getElementById('copy');
  const note = document.getElementById('explanation');
  const initial = {
    first: first.textContent,
    copy: copy.textContent,
    note: note.textContent,
    action: button.textContent
  };

  button.hidden = false;
  button.addEventListener('click', () => {
    const reject = !first.classList.contains('rejected');
    first.classList.toggle('rejected', reject);
    copy.classList.toggle('duplicate', !reject);
    first.textContent = reject ? first.dataset.rejected : initial.first;
    copy.textContent = reject ? initial.first : initial.copy;
    note.textContent = reject ? note.dataset.after : initial.note;
    button.textContent = reject ? button.dataset.restore : initial.action;
  });
})();
