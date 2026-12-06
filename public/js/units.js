const cmPerIn = 2.54;
const kgPerLb = 0.45359237;

// traemos lo q esta en la base de datos y convertimos imperial in to cm
function lengthToCm(value, system) {
  if (value === '' || value == null) 
    return undefined;   
    //parse value
    const valor = Number(value);
  return system === 'Imperial' ? round(valor * cmPerIn) : valor;
}
// traemos lo q esta en la base de datos y convertimos el peso lb a kg
function weightToKg(value, system) {
  if (value === '' || value == null) 
    return undefined;
  const valor = Number(value);
  return system === 'Imperial' ? round(valor * kgPerLb) : valor;
}

// si en la DB esta en metric y el atleta tiene configurada en imperial entonces convertir de metric al imperial
function cmToDisplay(cm, system) {
  if (cm == null) return '';
  return system === 'Imperial' ? round(cm / cmPerIn) : cm;
}
//same
function kgToDisplay(kg, system) {
  if (kg == null) return '';
  return system === 'Imperial' ? round(kg / kgPerLb) : kg;
}

function unitLabels(system) {
  return system === 'Imperial'
    ? { length: 'in', weight: 'lb', text: 'inches and pounds' }
    : { length: 'cm', weight: 'kg', text: 'cm and kg' };
}

function round(n) { 
    return Math.round(n * 10) / 10; 
} 

module.exports = { lengthToCm, weightToKg, cmToDisplay, kgToDisplay, unitLabels };