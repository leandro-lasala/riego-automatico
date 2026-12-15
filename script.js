// ---------- Conexión a Supabase ----------
const SUPABASE_URL = "https://mpjjkmikvjzvksmtjsnj.supabase.co";
const SUPABASE_KEY = "sb_publishable_skfZvj2j3GeJC4XZ1Diifw_bdML9p4_";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ---------- Mismos límites que el Arduino ----------
const TIERRA_SECA = 500;
const TIERRA_HUMEDA = 700;

let regando = false;
let ultimaLectura = 600;

function decidirRiego(lectura) {
  if (lectura < TIERRA_SECA) return true;
  if (lectura > TIERRA_HUMEDA) return false;
  return regando; // en el medio no cambia
}

async function guardar(lectura, riego) {
  const { error } = await db.from("lecturas").insert({ lectura, riego });
  if (error) {
    document.getElementById("estado").textContent =
      "Error al guardar: " + error.message;
    return;
  }
  document.getElementById("estado").textContent = "Lectura guardada";
  await mostrar();
}

async function mostrar() {
  const { data, error } = await db
    .from("lecturas")
    .select("*")
    .order("fecha", { ascending: false })
    .limit(10);

  if (error) {
    document.getElementById("actual").textContent =
      "Error al leer: " + error.message;
    return;
  }

  document.getElementById("filas").innerHTML = data
    .map(
      (f) => `
    <tr>
      <td>${new Date(f.fecha).toLocaleString("es-AR")}</td>
      <td>${f.lectura}</td>
      <td>${f.riego ? "Sí" : "No"}</td>
    </tr>`,
    )
    .join("");

  if (data.length) {
    regando = data[0].riego;
    ultimaLectura = data[0].lectura;
    document.getElementById("actual").textContent =
      `Humedad: ${ultimaLectura} · Bomba ${regando ? "prendida" : "apagada"}`;
  } else {
    document.getElementById("actual").textContent = "Sin lecturas";
  }
}

// ---------- Simulación: sube si riega, baja si no ----------
document.getElementById("simular").onclick = async () => {
  const paso = 40 + Math.floor(Math.random() * 60);
  let lectura;

  if (regando) {
    lectura = ultimaLectura + paso; // riega: sube la humedad
  } else {
    lectura = ultimaLectura - paso; // no riega: baja
  }

  lectura = Math.max(0, Math.min(1023, lectura)); // entre 0 y 1023
  await guardar(lectura, decidirRiego(lectura));
};

// ---------- Arduino por Web Serial ----------
document.getElementById("conectar").onclick = async () => {
  if (!("serial" in navigator)) {
    document.getElementById("estado").textContent =
      "Usá Chrome o Edge en una PC";
    return;
  }
  try {
    const puerto = await navigator.serial.requestPort();
    await puerto.open({ baudRate: 9600 });
    document.getElementById("estado").textContent = "Arduino conectado";

    const texto = new TextDecoderStream();
    puerto.readable.pipeTo(texto.writable);
    const lector = texto.readable.getReader();

    let buffer = "";
    let ultimoGuardado = 0;

    while (true) {
      const { value, done } = await lector.read();
      if (done) break;

      buffer += value;
      const lineas = buffer.split("\n");
      buffer = lineas.pop(); // la última puede estar incompleta

      for (const linea of lineas) {
        if (!/^\d+$/.test(linea.trim())) continue;

        const lectura = Number(linea);
        const riego = decidirRiego(lectura);

        // guarda si cambia la bomba o cada 5 segundos
        if (riego !== regando || Date.now() - ultimoGuardado > 5000) {
          regando = riego;
          ultimoGuardado = Date.now();
          await guardar(lectura, riego);
        }
      }
    }
  } catch (e) {
    document.getElementById("estado").textContent =
      "No se pudo leer el Arduino: " + e.message;
  }
};

mostrar();
