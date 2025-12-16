
const categorias = [
  { name: 'Normal', s:[80,99], d:[40,64], med: null, dosis: 0 },
  { name: 'Óptima', s:[100,139], d:[65,89], med: null, dosis: 0 },
  { name: 'HTA1', s:[140,159], d:[90,99], med: 'med1', dosis: 1 },
  { name: 'HTA2', s:[160,179], d:[100,109], med: 'med1', dosis: 2 },
  { name: 'HTA3', s:[180,199], d:[110,119], med: 'med2', dosis: 3 },
  { name: 'HRAS', s:[200,1000], d:[120,1000], med: 'med2', dosis: 4 }
];

// ---------------------------------------------------

let state = {
  stockMed1: 0,
  stockMed2: 0,
  pacientesAtendidos: 0,
  pacientesNoAtendidos: 0,
  totalPacientesProcesados: 0,
  logItems: []
};

function $(id){ return document.getElementById(id); }

function updateAssumptionsText(){
  const elem = $('assumptions');
  elem.innerHTML = `Suposición: HTA1/HTA2 ➜ Medicamento 1; HTA3/HRAS ➜ Medicamento 2. Dosis: HTA1=1, HTA2=2, HTA3=3, HRAS=4. (Modifica script.js si deseas otro mapeo)`;
}

// inicializar UI
function updateStockDisplay(){
  $('med1Display').textContent = `Medicamento1: ${state.stockMed1}`;
  $('med2Display').textContent = `Medicamento2: ${state.stockMed2}`;
}
function updateStatsDisplay(){
  const content = `
    Pacientes procesados: ${state.totalPacientesProcesados} <br>
    Pacientes atendidos: ${state.pacientesAtendidos} <br>
    Pacientes no atendidos por falta de medicamento: ${state.pacientesNoAtendidos} <br>
    Porcentaje atendidos (sobre procesados): ${ state.totalPacientesProcesados ? ((state.pacientesAtendidos / state.totalPacientesProcesados)*100).toFixed(2) : '0' }% <br>
    Existencias restantes: Medicamento1=${state.stockMed1}, Medicamento2=${state.stockMed2}
  `;
  $('statsContent').innerHTML = content;
}

function addLog(text){
  const log = $('log');
  const div = document.createElement('div');
  div.className = 'item';
  div.innerHTML = text;
  log.prepend(div);
  state.logItems.unshift(text);
}

function establecerInventario(){
  const m1 = parseInt($('stockMed1').value) || 0;
  const m2 = parseInt($('stockMed2').value) || 0;
  state.stockMed1 = m1;
  state.stockMed2 = m2;
  state.pacientesAtendidos = 0;
  state.pacientesNoAtendidos = 0;
  state.totalPacientesProcesados = 0;
  state.logItems = [];
  $('log').innerHTML = '';
  addLog(`Inventario establecido — Med1: ${m1}, Med2: ${m2}`);
  updateStockDisplay();
  updateStatsDisplay();
}

function buscarCategoria(sis,dias){
  for(let c of categorias){
    if(sis >= c.s[0] && sis <= c.s[1] && dias >= c.d[0] && dias <= c.d[1]){
      return c;
    }
  }
  return { name:'No clasificado', med:null, dosis:0 };
}

function puedeAtender(med,dosis){
  if(!med) return true; // no necesita medicamento
  if(med === 'med1') return state.stockMed1 >= dosis;
  if(med === 'med2') return state.stockMed2 >= dosis;
  return false;
}

function descontar(med,dosis){
  if(!med) return;
  if(med === 'med1') state.stockMed1 -= dosis;
  if(med === 'med2') state.stockMed2 -= dosis;
}

function procesarPaciente(sis,dias){
  state.totalPacientesProcesados++;
  const cat = buscarCategoria(sis,dias);
  const med = cat.med;
  const dosis = cat.dosis;

  if(!puedeAtender(med,dosis)){
    state.pacientesNoAtendidos++;
    addLog(`Paciente ${state.totalPacientesProcesados}: S=${sis}, D=${dias} => ${cat.name}. NO atendido por falta de existencias (necesita ${dosis} de ${med || 'ninguno'}).`);
    updateStatsDisplay();
    return false;
  }

  // si puede, descontar y registrar
  descontar(med,dosis);
  state.pacientesAtendidos++;
  addLog(`Paciente ${state.totalPacientesProcesados}: S=${sis}, D=${dias} => ${cat.name}. Atendido con ${dosis} unidad(es) de ${med || 'ninguno'}.`);
  updateStockDisplay();
  updateStatsDisplay();

  // si se agotó cualquiera de los dos, avisar
  if(state.stockMed1 <= 0 || state.stockMed2 <= 0){
    addLog(`*** Aviso: Se ha agotado ${ state.stockMed1 <= 0 ? 'Medicamento 1' : '' } ${ state.stockMed2 <= 0 ? 'Medicamento 2' : '' } ***`);
    // opcional: podríamos bloquear más procesos; en esta implementación el botón sigue activo,
    // pero procesarPaciente hará que próximos pacientes sean no atendidos por falta de existencias.
  }

  return true;
}

// Handlers UI
window.addEventListener('load',()=>{
  updateAssumptionsText();
  $('setStocksBtn').addEventListener('click', establecerInventario);
  $('procesarBtn').addEventListener('click', ()=>{
    const sis = parseInt($('sis').value);
    const dias = parseInt($('dias').value);
    if(isNaN(sis) || isNaN(dias)){
      alert('Ingresa sistólica y diastólica válidas.');
      return;
    }
    procesarPaciente(sis,dias);
  });
  $('resetBtn').addEventListener('click', ()=>{
    if(!confirm('Reiniciar todo el sistema y estadísticas?')) return;
    state = { stockMed1:0, stockMed2:0, pacientesAtendidos:0, pacientesNoAtendidos:0, totalPacientesProcesados:0, logItems:[] };
    $('log').innerHTML = '';
    $('stockMed1').value = 100;
    $('stockMed2').value = 100;
    $('sis').value = '';
    $('dias').value = '';
    updateStockDisplay();
    updateStatsDisplay();
    addLog('Sistema reiniciado.');
  });

  // botón para generar una lista de ejemplo
  $('procesarAutoBtn').addEventListener('click', ()=>{
    // Lista de ejemplo (puedes cambiarla): array de [sis,dias]
    const listaEj = [
      [120,78],[145,92],[170,105],[182,112],[200,125],
      [130,85],[158,95],[165,102],[190,115],[210,130]
    ];
    addLog('--- Iniciando simulación de lista de pacientes (ejemplo) ---');
    for(let p of listaEj){
      procesarPaciente(p[0],p[1]);
    }
    addLog('--- Fin simulación ---');
  });

  // mostrar valores iniciales
  updateStockDisplay();
  updateStatsDisplay();
});
