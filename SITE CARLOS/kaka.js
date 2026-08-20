// Reveal on scroll
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
},{threshold:0.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// Tilt effect on food cards
document.querySelectorAll('.food-card').forEach(card=>{
  card.addEventListener('mousemove', (e)=>{
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left)/r.width - 0.5;
    const y = (e.clientY - r.top)/r.height - 0.5;
    card.style.transform = `rotateY(${x*10}deg) rotateX(${-y*10}deg) scale(1.02)`;
  });
  card.addEventListener('mouseleave', ()=>{ card.style.transform = 'rotateY(0) rotateX(0) scale(1)'; });
});

// Water tracker (in-memory + persisted)
const glassesEl = document.getElementById('glasses');
const wtCount = document.getElementById('wt-count');
const TOTAL_GLASSES = 8;
let waterCount = 0;

function renderGlasses(){
  glassesEl.innerHTML = '';
  for(let i=0;i<TOTAL_GLASSES;i++){
    const g = document.createElement('div');
    g.className = 'glass' + (i < waterCount ? ' filled' : '');
    g.addEventListener('click', ()=>{
      waterCount = (i < waterCount && i === waterCount-1) ? waterCount-1 : i+1;
      wtCount.textContent = `${waterCount} / ${TOTAL_GLASSES}`;
      renderGlasses();
      saveState();
    });
    glassesEl.appendChild(g);
  }
}

// Checklist
const items = document.querySelectorAll('.check-item');
const ringFg = document.getElementById('ring-fg');
const ringPercent = document.getElementById('ring-percent');
const ringLabel = document.getElementById('ring-label');
const CIRC = 2*Math.PI*78;

function updateRing(){
  const total = items.length;
  const done = document.querySelectorAll('.check-item.done').length;
  const pct = total ? done/total : 0;
  ringFg.style.strokeDasharray = CIRC;
  ringFg.style.strokeDashoffset = CIRC - (CIRC*pct);
  ringPercent.textContent = Math.round(pct*100)+'%';
  ringLabel.textContent = `${done} de ${total} hábitos`;
}

items.forEach(item=>{
  item.addEventListener('click', ()=>{
    item.classList.toggle('done');
    updateRing();
    saveState();
  });
});

document.getElementById('reset-checklist').addEventListener('click', ()=>{
  items.forEach(i=>i.classList.remove('done'));
  waterCount = 0;
  wtCount.textContent = `0 / ${TOTAL_GLASSES}`;
  renderGlasses();
  updateRing();
  saveState();
});

async function saveState(){
  try{
    const state = {
      water: waterCount,
      checked: Array.from(items).filter(i=>i.classList.contains('done')).map(i=>i.dataset.key)
    };
    if(window.storage){ await window.storage.set('intestino-ralado-daily', JSON.stringify(state), false); }
  }catch(err){ console.warn('Não foi possível salvar o progresso agora.', err); }
}

async function loadState(){
  try{
    if(window.storage){
      const res = await window.storage.get('intestino-ralado-daily', false);
      if(res && res.value){
        const state = JSON.parse(res.value);
        waterCount = state.water || 0;
        (state.checked||[]).forEach(key=>{
          const el = document.querySelector(`.check-item[data-key="${key}"]`);
          if(el) el.classList.add('done');
        });
      }
    }
  }catch(err){ /* sem progresso salvo ainda */ }
  wtCount.textContent = `${waterCount} / ${TOTAL_GLASSES}`;
  renderGlasses();
  updateRing();
}

loadState();