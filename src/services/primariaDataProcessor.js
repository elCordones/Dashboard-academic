/**
 * Pre-procesador para el CSV de datos de primaria.
 * Transforma el CSV de formato ancho (raw per-student) a un formato
 * CSV estructurado y agregado que el parser principal de la aplicación puede entender.
 */

// Helper para calcular la desviación estándar
function calcularDesviacionEstandar(array, media) {
  if (array.length < 2) return 0;
  const n = array.length;
  const varianza = array.reduce((acc, val) => acc + Math.pow(val - media, 2), 0) / (n - 1);
  return Math.sqrt(varianza);
}

// Helper para calcular la moda
function calcularModa(array) {
  if (array.length === 0) return null;
  const frequency = {};
  let maxFreq = 0;
  let modes = [];

  array.forEach(val => {
    frequency[val] = (frequency[val] || 0) + 1;
    if (frequency[val] > maxFreq) {
      maxFreq = frequency[val];
    }
  });

  if (maxFreq === 1) return array[0]; // Si no hay repetidos, devolver el primero

  for (const key in frequency) {
    if (frequency[key] === maxFreq) {
      modes.push(parseFloat(key));
    }
  }
  return modes.join(', ');
}


export function preprocesarCSVCPrimaria(csvText) {
  const lineas = csvText.split('\n').map(l => l.trim()).filter(l => l);

  if (lineas.length < 4) {
    // No es el formato esperado, devolver el texto original
    return csvText;
  }

  // 1. Parsear Cabeceras
  const header1 = lineas[0].split(',');
  const header2 = lineas[1].split(',');
  const header3 = lineas[2].split(',');
  const dataRows = lineas.slice(3);

  const columnMap = [];
  let currentSubject = '';
  for (let i = 2; i < header1.length; i++) {
    if (header1[i]) {
      currentSubject = header1[i].trim();
    }
    const dimension = header2[i] ? header2[i].trim() : '';
    const trimester = header3[i] ? header3[i].trim() : '';

    if (dimension) {
        columnMap[i] = {
            subject: currentSubject,
            dimension: dimension,
            trimester: trimester,
            fullHeader: `${currentSubject}-${dimension}-${trimester}`
        };
    }
  }
  
  // 2. Extraer Notas
  const gradesBySubject = {};
  
  dataRows.forEach(row => {
    const cols = row.split(',');
    // Ignorar filas de alumnos sin notas (ej. "Alumne 27")
    if (cols.length < 3 || !cols[2]) return;

    columnMap.forEach((colInfo, i) => {
        // Nos interesan las notas finales del 1T
        if (colInfo && colInfo.dimension === 'FINAL' && colInfo.trimester === '1T') {
            const subjectName = colInfo.subject;
            const gradeStr = cols[i]?.replace(/"/g, '').replace(',', '.').trim();
            const grade = parseFloat(gradeStr);

            if (!isNaN(grade)) {
                if (!gradesBySubject[subjectName]) {
                    gradesBySubject[subjectName] = [];
                }
                gradesBySubject[subjectName].push(grade);
            }
        }
    });
  });

  // 3. Calcular Estadísticas
  const estadisticas = Object.entries(gradesBySubject).map(([subject, grades]) => {
    const registros = grades.length;
    if (registros === 0) return null;

    const notaMedia = grades.reduce((a, b) => a + b, 0) / registros;
    const desviacion = calcularDesviacionEstandar(grades, notaMedia);
    
    const aprobados = grades.filter(g => g >= 5);
    const suspendidos = grades.filter(g => g < 5);

    const pctAprobados = (aprobados.length / registros) * 100;
    const pctSuspendidos = (suspendidos.length / registros) * 100;

    const moda = calcularModa(grades);
    const modaAprobados = calcularModa(aprobados);
    const modaSuspendidos = calcularModa(suspendidos);

    const distribucion = {};
    for (let i = 1; i <= 10; i++) {
        distribucion[i] = grades.filter(g => Math.round(g) === i).length;
    }

    return {
      Nivel: 'GLOBAL',
      Asignatura: subject,
      Registros: registros,
      NotaMedia: notaMedia.toFixed(2),
      Desviacion: desviacion.toFixed(2),
      Moda: moda,
      Aprobados: pctAprobados.toFixed(2),
      Suspendidos: pctSuspendidos.toFixed(2),
      ModaAprobados: modaAprobados,
      ModaSuspendidos: modaSuspendidos,
      Dist1: distribucion[1] || 0,
      Dist2: distribucion[2] || 0,
      Dist3: distribucion[3] || 0,
      Dist4: distribucion[4] || 0,
      Dist5: distribucion[5] || 0,
      Dist6: distribucion[6] || 0,
      Dist7: distribucion[7] || 0,
      Dist8: distribucion[8] || 0,
      Dist9: distribucion[9] || 0,
      Dist10: distribucion[10] || 0
    };
  }).filter(Boolean);

  // 4. Construir el nuevo CSV
  let output = '#METADATA\n';
  output += 'Campo;Valor\n';
  output += 'Trimestre;1EV\n';
  output += 'CursoAcademico;2025-2026\n';
  output += 'Centro;Escola Primària\n\n';

  output += '#ESTADISTICAS\n';
  const headers = ['Nivel', 'Asignatura', 'Registros', 'NotaMedia', 'Desviacion', 'Moda', 'Aprobados', 'Suspendidos', 'ModaAprobados', 'ModaSuspendidos', 'Dist1', 'Dist2', 'Dist3', 'Dist4', 'Dist5', 'Dist6', 'Dist7', 'Dist8', 'Dist9', 'Dist10'];
  output += headers.join(';') + '\n';
  
  estadisticas.forEach(stat => {
    output += headers.map(h => stat[h]).join(';') + '\n';
  });
  
  output += '\n#CORRELACIONES\n';
  output += 'Nivel;Asignatura1;Asignatura2;Correlacion\n\n';
  
  output += '#AGRUPACIONES\n';
  output += 'Asignatura;Grupos\n';

  return output;
}
