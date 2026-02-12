// NUEVA URL del script (la que acabás de crear)
const ENDPOINT = "https://script.google.com/macros/s/AKfycbx2oS2HtKtPiHqoM8jebUkrt0VUX6yvdkMEsbq0k4CM57jagRJCY7h4qrS6p-VmRGVMYQ/exec";

// Cargar productos desde data/products.json
fetch('data/products.json')
  .then(response => {
    if (!response.ok) {
      throw new Error('No se pudo cargar data/products.json (status: ' + response.status + ')');
    }
    return response.json();
  })
  .then(data => {
    const grid = document.getElementById('productos-grid');
    grid.innerHTML = '';  // Borra el mensaje "Cargando..."

    // Validación básica del JSON
    if (!data.products || !Array.isArray(data.products)) {
      grid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: red; padding: 2rem;">El archivo products.json no tiene el formato esperado.</p>';
      return;
    }

    // Crear cada card
    data.products.forEach(product => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <img src="${product.image}" alt="${product.alt || product.title}">
        <h3>${product.title}</h3>
        <p>${product.description}</p>
        <button class="btn-interes" 
                data-producto="${product.title}"
                data-descripcion="${product.description}">Me interesa</button>
      `;
      grid.appendChild(card);
    });

    // Asignar evento click a todos los botones "Me interesa"
    document.querySelectorAll('.btn-interes').forEach(btn => {
      btn.addEventListener('click', () => {
        const producto = btn.dataset.producto;
        const descripcion = btn.dataset.descripcion;

        document.getElementById('producto-modal').value = producto;
        document.getElementById('descripcion-modal').value = descripcion;

        document.getElementById('modal-interes').style.display = 'flex';
      });
    });
  })
  .catch(error => {
    console.error('Error cargando catálogo:', error);
    document.getElementById('productos-grid').innerHTML = `
      <p style="grid-column: 1 / -1; text-align: center; color: red; padding: 3rem;">
        Error al cargar el catálogo: ${error.message}<br>
        Verificá que data/products.json exista y esté bien formado.
      </p>
    `;
  });

// Cerrar modal
function cerrarModal() {
  document.getElementById('modal-interes').style.display = 'none';
  document.getElementById('form-contacto').reset();
}

// Enviar datos del modal al Apps Script
document.getElementById('form-contacto').addEventListener('submit', function(e) {
  e.preventDefault();

  const nombre = document.getElementById('nombre').value.trim();
  const telefono = document.getElementById('telefono').value.trim();
  const producto = document.getElementById('producto-modal').value;
  const descripcion = document.getElementById('descripcion-modal').value;

  if (!nombre || !telefono) {
    alert("Por favor completá nombre y teléfono.");
    return;
  }

  const btnEnviar = document.querySelector('.btn-enviar');
  btnEnviar.disabled = true;
  btnEnviar.innerText = "Enviando...";

  fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8"
    },
    body: JSON.stringify({
      producto: producto,
      descripcion: descripcion,
      nombre: nombre,
      telefono: telefono
    })
  })
  .then(res => res.text())
  .then(text => {
    const trimmed = text.trim();
    if (trimmed === "OK") {
      alert(`¡Gracias ${nombre}!\n\nRecibimos tu interés en "${producto}".\nRodrigo te contactará pronto.`);
      cerrarModal();
    } else {
      alert(`Problema al enviar: ${trimmed || "Respuesta desconocida"}`);
    }
  })
  .catch(error => {
    console.error("Error al enviar:", error);
    alert("❌ Error al enviar. Intentá de nuevo o llamanos directamente.");
  })
  .finally(() => {
    btnEnviar.disabled = false;
    btnEnviar.innerText = "Enviar consulta";
  });
});