//guarda en un nodelist(no tiene todos sus metodos) el nodelist de elementos contiene todo lo que tenga role=tab
//y array from la convierte en un array de verdad
const tabs   = Array.from(document.querySelectorAll('[role="tab"]'));
//lo mismo q role=tab pero con tabpanel
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
//guardamos el data step del profile-athlete.ejs <main>
const savedStep = document.querySelector('[data-current-step]').dataset.currentStep;
const exists = tabs.some(function (tab) { return tab.dataset.tab === savedStep; });
showTab(exists ? savedStep : 'account');

//funcion q recibe el nombre del tab y un dato optional
function showTab(id, focus) {
    //loop through the bottons 
  tabs.forEach(function (tab) {
    //compara si dataset es igual al id
    const on = tab.dataset.tab === id;
    //pone en true el boton elegido y falso en los demas
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
    //0 para q sea accesible y -1 para q se salte 
    tab.tabIndex = on ? 0 : -1;
    //si es verdad mueve el cursor a el (caso flechas)
    if (on && focus) 
        tab.focus();
  });
  //recorre el resto de los paneles ocultos excepto el q tiene data-panel=id
  panels.forEach(function (panel) {
    panel.hidden = panel.dataset.panel !== id;
  });
}

//recorre the buttons again but with two datas tab and 0,1,2,3
tabs.forEach(function (tab, i) {
//cuando se hace click se llama a showtab function
  tab.addEventListener('click', function () { showTab(tab.dataset.tab); });
  tab.addEventListener('keydown', function (e) {
    let next = null;
    if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (e.key === 'ArrowLeft')  next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (next) { e.preventDefault(); showTab(next.dataset.tab, true); }
  });
});



//condicional para campos que se despliegan (injuries, competir -> deporte -> other)
const revealBoxes = Array.from(document.querySelectorAll('[data-reveal-field]'));

// la caja esta abierta si su campo tiene el valor esperado
function revealMatches(box) {
  const field = box.closest('form').elements[box.dataset.revealField];
  // sirve para select y para grupos de radios
  return !!field && field.value === box.dataset.revealValue;
}

function updateReveals() {
  // en orden del documento: primero la caja de afuera, luego la de adentro
  revealBoxes.forEach(function (box) {
    // solo se muestra si esta caja y todas las de afuera estan abiertas
    let show = true;
    for (let b = box; b; b = b.parentElement.closest('[data-reveal-field]')) {
      if (!revealMatches(b)) { show = false; break; }
    }

    box.classList.toggle('grid-rows-[1fr]', show);
    box.classList.toggle('grid-rows-[0fr]', !show);
    box.toggleAttribute('inert', !show);

    box.querySelectorAll('input, textarea, select').forEach(function (el) {
      // los campos de una caja interna los maneja esa caja
      if (el.closest('[data-reveal-field]') !== box) return;
      if (el.hasAttribute('data-reveal-required')) el.required = show;
      if (!show) {
        // si cambia a "No", no viaja un valor viejo
        // en radios/checkbox se desmarca: borrar el value los romperia
        if (el.type === 'radio' || el.type === 'checkbox') el.checked = false;
        else el.value = '';
      }
    });
  });
}

const revealNames = new Set(revealBoxes.map(function (box) { return box.dataset.revealField; }));
document.addEventListener('change', function (e) {
  if (revealNames.has(e.target.name)) updateReveals();
});
// estado inicial
updateReveals();