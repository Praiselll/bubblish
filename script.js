const items=document.querySelectorAll('.item'),cats=document.querySelectorAll('.cat'),box=document.querySelector('dialog');
cats.forEach(c=>c.onclick=()=>{
  cats.forEach(x=>x.setAttribute('aria-pressed',x===c));
  items.forEach(i=>i.hidden=c.dataset.filter!=='all'&&i.dataset.cat!==c.dataset.filter);
});
items.forEach(i=>i.onclick=()=>{
  const img=box.querySelector('img');
  img.src=i.querySelector('img').src; img.alt=i.innerText;
  box.querySelector('h2').textContent=i.innerText;
  box.querySelector('.price').textContent=i.dataset.price.split('|').join('\n');
  box.querySelector('.note').textContent=i.dataset.note;
  box.showModal();
});