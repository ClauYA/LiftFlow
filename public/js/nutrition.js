const input  = document.getElementById('food-search');
const list   = document.getElementById('food-list');
const status = document.getElementById('food-status');
const dateInput = document.getElementById('date');
let timer, controller;

//TABS
document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('input[name="tab"]');
  const contents = document.querySelectorAll('.tab-content > section');
  //console.log(contents)
  tabs.forEach((tab, index) => {
    tab.addEventListener('change', () => {
      if (tab.checked) {
        contents.forEach(content => content.classList.add('hidden'));
        contents[index].classList.remove('hidden');
        
      }
    });
  });
});

//current date on the top 
function getTodayLocal() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}


if(dateInput){
  dateInput.addEventListener('change', function(){
    if(!dateInput.value)
      return;
    window.location.href = '/nutrition?date=' + dateInput.value;
  })
}



//API Fat Secret
//console.log('script cargado');

input.addEventListener('input', function () {
  //console.log('evento input:', input.value);
  clearTimeout(timer);
  timer = setTimeout(search, 400);
});

async function search() {
  //console.log('entra a search()');
  const q = input.value.trim();
  //cancela la busqueda anterior 
  if (controller) controller.abort();
  list.replaceChildren();
  //console.log('antes del fetch:', q);
  //cuando tiene menos de 2 letras no busca
  if (q.length < 2) { status.textContent = ''; return; }
  status.textContent = 'Searching...';
  //crea un nuevo interruptor nueva para la busqueda
  controller = new AbortController();
  //request del API de Fat Secret encodeURIComponent=convierte caracteres especiales(espacios, tildes)
  try {
    const res  = await fetch('/api/foods?q=' + encodeURIComponent(q), { signal: controller.signal });
    const data = await res.json();
    if (!res.ok) {
        status.textContent = data.error || 'Something went wrong'; 
        return; 
    }
    if (!data.foods.length) { 
        status.textContent = 'No foods found'; 
        return; }

    status.textContent = data.total + ' results';
    data.foods.forEach(function (food) {
      const li = document.createElement('li');
      li.className = 'p-4';

      const name = document.createElement('p');
      name.className = 'font-medium text-gray-900';
      name.textContent = food.brand ? food.name + ' (' + food.brand + ')' : food.name;

      const info = document.createElement('p');
      info.className = 'mt-1 text-sm text-gray-600';
      info.textContent = food.description;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full p-4 text-left hover:bg-red-50 focus:bg-red-50 focus:outline-none';
      btn.addEventListener('click', function () { openFood(food.id); });
      btn.append(name, info);

      li.className = '';   // el padding ahora lo tiene el botón
      li.append(btn);
      list.append(li);
    });
  } catch (err) {
    if (err.name !== 'AbortError') status.textContent = 'Could not reach the server.';
  }
}
