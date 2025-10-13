const inputField = document.getElementById('input-temp');
const fromUnitField = document.getElementById('input-unit');
const toUnitField = document.getElementById('output-unit');
const outputField = document.getElementById('output-temp');
const form = document.getElementById('converter');

function convertTemp(value, fromUnit, toUnit) {
  if (fromUnit === 'c') {
    if (toUnit === 'f') {
      return value * 9 / 5 + 32;
    } else if (toUnit === 'k') {
      return value + 273.15;
    }
    return value;
  }
  if (fromUnit === 'f') {
    if (toUnit === 'c') {
      return (value - 32) * 5 / 9;
    } else if (toUnit === 'k') {
      return (value + 459.67) * 5 / 9;
    }
    return value;
  }
  if (fromUnit === 'k') {
    if (toUnit === 'c') {
      return value - 273.15;
    } else if (toUnit === 'f') {
      return value * 9 / 5 - 459.67;
    }
    return value;
  }
  throw new Error('Invalid unit');
}

// Lógica principal de la aplicación (Conversión)
form.addEventListener('input', () => {
  const inputTemp = parseFloat(inputField.value);
  const fromUnit = fromUnitField.value;
  const toUnit = toUnitField.value;

  const outputTemp = convertTemp(inputTemp, fromUnit, toUnit);
  outputField.value = (Math.round(outputTemp * 100) / 100) + ' ' + toUnit.toUpperCase();
});


// ⚡️ Lógica Service Worker (Registro y Función Extra)

// 1. Registrar el Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('SW registrado con éxito. Scope:', reg.scope))
            .catch(err => console.error('Fallo el registro de SW:', err));
    });

    // 2. Escuchar respuestas del Service Worker (la funcionalidad extra)
    navigator.serviceWorker.addEventListener('message', event => {
        if (event.data && event.data.type === 'STATUS_RESPONSE') {
            console.log('App: Recibí la respuesta del SW. Estado:', event.data.message, 'a las', event.data.time);
            // Puedes mostrar esto en la UI si quieres.
        }
    });

    // 3. Enviar un mensaje simple al Service Worker después de un tiempo
    navigator.serviceWorker.ready.then(registration => {
        setTimeout(() => {
            console.log('App: Enviando consulta de estado al Service Worker...');
            // Esto dispara el listener 'message' que agregamos al sw.js
            registration.active.postMessage({ type: 'STATUS_CHECK' });
        }, 3000); // 3 segundos después de que la app cargue
    });
}