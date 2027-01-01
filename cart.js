(() => {
  let cart = [];
  const load = () => { try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch { cart = []; } };
  const save = () => { try { localStorage.setItem('cart', JSON.stringify(cart)); } catch {} draw(); };
  const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text || ''; if (cls) e.className = cls; return e; };

  const open = el('button', '', 'cart-open');
  const box = el('dialog', '', 'cart');
  box.innerHTML = `<h2>Кошик</h2><div class="rows"></div><p class="total"></p>
    <input name="name" placeholder="Ваше ім’я"><input name="phone" type="tel" placeholder="Телефон">
    <input name="when" placeholder="Дата і час"><input name="address" placeholder="Адреса або самовивіз">
    <button class="send">Оформити в Telegram</button><p class="hint"></p><button class="close clear">Очистити кошик</button><button class="close">Закрити</button>`;
  document.body.append(open, box);

  // кнопка «У кошик» біля кожної ціни
  document.querySelectorAll('article').forEach(a => {
    const section = a.closest('section')?.querySelector('h2') || document.querySelector('body > h2');
    const title = (section ? section.textContent + ': ' : '') + a.querySelector('h3').textContent.replace('. Наповнення сету:', '');
    a.querySelectorAll('p').forEach(p => {
      const m = p.textContent.match(/(\d+)\s*грн/);
      if (!m) return;
      const name = title + (p.textContent.includes(':') ? ', ' + p.textContent.split(':')[0] : '');
      const from = p.textContent.startsWith('від');
      const add = el('button', '+ У кошик', 'add');
      add.onclick = () => {
        load();
        const item = cart.find(i => i.name === name);
        if (item) item.qty++; else cart.push({ name, price: +m[1], qty: 1, from });
        save();
        add.textContent = '✓ Додано';
        setTimeout(() => add.textContent = '+ У кошик', 900);
      };
      p.append(document.createElement('br'), add);
    });
  });

  const total = () => (cart.some(i => i.from) ? 'від ' : '') + cart.reduce((s, i) => s + i.price * i.qty, 0) + ' грн';
  function draw() {
    open.textContent = '🛒 ' + cart.reduce((s, i) => s + i.qty, 0);
    const rows = box.querySelector('.rows');
    rows.replaceChildren(...cart.map(i => {
      const row = el('div', '', 'row');
      const step = d => () => { i.qty += d; cart = cart.filter(x => x.qty > 0); save(); };
      const minus = el('button', '−'), plus = el('button', '+');
      minus.onclick = step(-1); plus.onclick = step(1);
      row.append(el('span', `${i.name} (${i.price} грн)`), minus, el('b', i.qty), plus);
      return row;
    }));
    box.querySelector('.total').textContent = cart.length ? 'Разом: ' + total() : 'Кошик порожній';
    box.querySelector('.send').disabled = !cart.length;
    box.querySelector('.clear').hidden = !cart.length;
  }

  open.onclick = () => box.showModal();
  box.querySelector('.close:not(.clear)').onclick = () => box.close();
  const clear = box.querySelector('.clear');
  const reset = () => { clear.textContent = 'Очистити кошик'; delete clear.dataset.sure; };
  clear.onclick = () => {
    if (!clear.dataset.sure) { clear.dataset.sure = 1; clear.textContent = 'Точно очистити?'; return; }
    cart = []; reset(); box.querySelector('.hint').textContent = ''; save();
  };
  box.addEventListener('close', reset);
  box.querySelector('.send').onclick = () => {
    const v = n => box.querySelector(`[name=${n}]`).value.trim();
    const hint = box.querySelector('.hint');
    if (!v('name') || !v('phone')) { hint.textContent = 'Вкажіть ім’я та телефон.'; return; }
    const text = ['Замовлення:', ...cart.map(i => `• ${i.name} × ${i.qty} = ${i.from ? 'від ' : ''}${i.price * i.qty} грн`),
      'Разом: ' + total(), 'Ім’я: ' + v('name'), 'Телефон: ' + v('phone'), 'Коли: ' + v('when'), 'Адреса: ' + v('address')].join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    hint.textContent = 'Натисніть «Надіслати» в Telegram. Якщо поле порожнє, вставте скопійоване замовлення.';
    window.open('https://t.me/Bubblish_kh?text=' + encodeURIComponent(text), '_blank');
  };
  addEventListener('pageshow', () => { load(); draw(); });
  load(); draw();
})();
