//guarda en un nodelist(no tiene todos sus metodos) el nodelist de elementos contiene todo lo que tenga role=tab
//y array from la convierte en un array de verdad
const tabs   = Array.from(document.querySelectorAll('[role="tab"]'));
//lo mismo q role=tab pero con tabpanel
const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
//guardamos el data step del profile-athlete.ejs <main>
const savedStep = document.querySelector('[data-current-step]').dataset.currentStep;
if (savedStep) showTab(savedStep);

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



//condicional para injuries
document.querySelectorAll('[data-reveal-field]').forEach(function (box) {
  const form = box.closest('form');
  const name = box.dataset.revealField;
  const want = box.dataset.revealValue;

  function update() {
    const field = form.elements[name];            
    // sirve para select y para grupos de radios
    const show  = !!field && field.value === want;

    box.classList.toggle('grid-rows-[1fr]', show);
    box.classList.toggle('grid-rows-[0fr]', !show);
    box.toggleAttribute('inert', !show);

    box.querySelectorAll('input, textarea, select').forEach(function (el) {
      if (el.hasAttribute('data-reveal-required')) el.required = show;
      if (!show) el.value = '';                   
      // si cambia a "No", no viaja una nota vieja
    });
  }

  form.addEventListener('change', function (e) {
    if (e.target.name === name) update();
  });
  update();                                       
  // estado inicial
});