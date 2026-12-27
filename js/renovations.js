(() => {
  if (location.protocol === 'file:') {
    for (const link of document.querySelectorAll('a.brand, a.lang')) {
      link.href += 'index.html';
    }
  }

  const compare = document.querySelector('.compare');
  const slider = compare.querySelector('input');
  const scene = compare.querySelector('.scene');
  const buttons = document.querySelectorAll('.choices button');
  const room = document.querySelector('#quote-form [name=room]');
  const en = document.documentElement.lang === 'en';

  function position() {
    const value = slider.valueAsNumber;
    compare.style.setProperty('--cut', value + '%');
    compare.dataset.edge = value < 20 ? 'after' : value > 80 ? 'before' : '';
    slider.setAttribute('aria-valuetext', en
      ? value + '% before, ' + (100 - value) + '% after'
      : value + '% przed, ' + (100 - value) + '% po');
  }

  function show(button) {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    compare.dataset.room = button.dataset.room;
    scene.setAttribute('aria-label', button.dataset.description);
    slider.value = '48';
    position();
  }

  for (const button of buttons) {
    button.addEventListener('click', () => show(button));
  }
  slider.addEventListener('input', position);
  room.addEventListener('change', () => {
    const selected = Array.from(buttons).find(button => button.dataset.room === room.value);
    if (selected) show(selected);
  });
  document.getElementById('start-quote').addEventListener('click', () => {
    if (!room.value) {
      room.value = compare.dataset.room;
      room.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  position();
})();
