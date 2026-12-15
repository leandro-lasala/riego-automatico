# Riego automático

Examen final de Internet de las Cosas (2026).

Un Arduino Uno mide la humedad de la tierra y prende una bomba de agua cuando está seca. Una página web muestra las lecturas y las guarda en una base de datos.

## Archivos

| Archivo | Qué es |
|---|---|
| `riego_automatico.ino` | Código del Arduino (versión para Tinkercad) |
| `index.html` | Página web |
| `script.js` | Lectura del Arduino, simulación y conexión con Supabase |

## Cómo funciona

1. El Arduino mide la humedad cada medio segundo (0 a 1023).
2. Con menos de 500 prende la bomba y con más de 700 la apaga. En el medio no cambia.
3. Manda la lectura por USB a 9600 baudios.
4. La página la lee con Web Serial y la guarda en Supabase cuando cambia la bomba o cada 5 segundos.

## Conexiones

| Componente | Arduino |
|---|---|
| Sensor VCC | A0 |
| Sensor GND | GND |
| Sensor señal | A1 |
| Relé (control) | Pin 4 |


## Circuito (Tinkercad)

![Página de riego automático](Sensordehumedad.png)


## Base de datos

Tabla `lecturas` en Supabase: `id`, `fecha`, `lectura` y `riego`.

## Cómo usar la página

1. Abrir `index.html` en Chrome o Edge (PC).
2. **Simular lectura** genera un dato de prueba.
3. **Conectar Arduino** lee la placa por USB (con el Monitor Serie cerrado).

## Aclaraciones

- No hay prototipo físico: los datos cargados son simulados.
- La conexión con un Arduino real no está probada.
- Un sensor real puede marcar al revés (número alto en seco): habría que medirlo y ajustar los límites.
