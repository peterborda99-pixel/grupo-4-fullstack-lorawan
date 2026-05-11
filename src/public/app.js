const nodeForm = document.getElementById("nodeForm");
const nodesTable = document.getElementById("nodesTable");
const detailSection = document.getElementById("detailSection");
const nodeDetail = document.getElementById("nodeDetail");
const historyTable = document.getElementById("historyTable");
let rssiChart = null;
async function cargarNodos() {
  try {
    const response = await fetch("/nodes");
    const nodes = await response.json();

    nodesTable.innerHTML = "";

    if (nodes.length === 0) {
      nodesTable.innerHTML = `
        <tr>
          <td colspan="7">Sin nodos registrados todavía</td>
        </tr>
      `;
      return;
    }

    nodes.forEach((node) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${node.devEUI}</td>
        <td>${node.nombre}</td>
        <td>${node.ubicacion}</td>
        <td>${node.ultimoUplink?.rssi ?? "Sin dato"}</td>
        <td>${node.ultimoUplink?.snr ?? "Sin dato"}</td>
        <td>${formatearFecha(node.ultimoUplink?.receivedAt)}</td>
        <td>
          <button class="btn-small" onclick="verDetalle('${node.devEUI}')">
            Ver historial
          </button>
        </td>
      `;

      nodesTable.appendChild(row);
    });
  } catch (error) {
    console.error("Error cargando nodos:", error);
  }
}

nodeForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const devEUI = document.getElementById("devEUI").value.trim();
  const nombre = document.getElementById("nombre").value.trim();
  const ubicacion = document.getElementById("ubicacion").value.trim();

  if (!devEUI) {
    alert("El DevEUI es obligatorio");
    return;
  }

  try {
    const response = await fetch("/nodes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        devEUI,
        nombre,
        ubicacion
      })
    });

    const result = await response.json();

    if (!response.ok) {
      alert("Error guardando nodo: " + result.message);
      return;
    }

    nodeForm.reset();
    cargarNodos();
  } catch (error) {
    console.error("Error guardando nodo:", error);
    alert("Error conectando con el servidor");
  }
});

async function verDetalle(devEUI) {
  try {
    const response = await fetch(`/nodes/${devEUI}`);
    const node = await response.json();

    if (!response.ok) {
      alert("No se pudo cargar el detalle del nodo");
      return;
    }

    detailSection.classList.remove("hidden");

    nodeDetail.innerHTML = `
      <div class="detail-card">
        <p><strong>DevEUI:</strong> ${node.devEUI}</p>
        <p><strong>Nombre:</strong> ${node.nombre}</p>
        <p><strong>Ubicación:</strong> ${node.ubicacion}</p>
        <p><strong>Total de uplinks recibidos:</strong> ${node.historial?.length ?? 0}</p>
        <p><strong>Última actualización:</strong> ${formatearFecha(node.updatedAt)}</p>
      </div>
    `;

    cargarHistorial(node.historial || []);
    dibujarGraficaRSSI(node.historial || []);
  } catch (error) {
    console.error("Error cargando detalle:", error);
  }
}

function cargarHistorial(historial) {
  historyTable.innerHTML = "";

  if (historial.length === 0) {
    historyTable.innerHTML = `
      <tr>
        <td colspan="5">Este nodo todavía no tiene uplinks registrados</td>
      </tr>
    `;
    return;
  }

  historial
    .slice()
    .reverse()
    .forEach((uplink) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${formatearFecha(uplink.receivedAt)}</td>
        <td>${uplink.payloadBase64 ?? "Sin payload"}</td>
        <td>
          <pre>${JSON.stringify(uplink.payloadDecoded ?? {}, null, 2)}</pre>
        </td>
        <td>${uplink.rssi ?? "Sin dato"}</td>
        <td>${uplink.snr ?? "Sin dato"}</td>
      `;

      historyTable.appendChild(row);
    });
}

function formatearFecha(fecha) {
  if (!fecha) {
    return "Sin uplink";
  }

  return new Date(fecha).toLocaleString("es-CO");
}
function dibujarGraficaRSSI(historial) {
  const canvas = document.getElementById("rssiChart");

  if (!canvas) {
    return;
  }

  const datos = historial
    .filter((uplink) => uplink.rssi !== null && uplink.rssi !== undefined)
    .map((uplink) => ({
      fecha: formatearFecha(uplink.receivedAt),
      rssi: uplink.rssi
    }));

  const labels = datos.map((item) => item.fecha);
  const valoresRSSI = datos.map((item) => item.rssi);

  if (rssiChart) {
    rssiChart.destroy();
  }

  rssiChart = new Chart(canvas, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "RSSI (dBm)",
          data: valoresRSSI,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: true
        },
        title: {
          display: true,
          text: "Variación del RSSI por uplink"
        }
      },
      scales: {
        y: {
          title: {
            display: true,
            text: "RSSI (dBm)"
          }
        },
        x: {
          title: {
            display: true,
            text: "Fecha de recepción"
          }
        }
      }
    }
  });
}

cargarNodos();
setInterval(cargarNodos, 5000);