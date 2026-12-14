/*
  SISTEMA DE RIEGO AUTOMATICO
  Examen final - Internet de las Cosas (2026)

  Mide la humedad de la tierra y prende o apaga una bomba de agua.
  Version: simulacion en Tinkercad.
*/

// =========================================================
// BLOQUE 1: LIBRERIAS Y VARIABLES
// No se usan librerias externas: alcanza con las funciones
// propias de Arduino.
// =========================================================

// Pines
const int PIN_ALIM_SENSOR = A0;  // da energia al sensor
const int PIN_SENSOR = A1;       // lee la senal del sensor
const int PIN_RELE = 4;          // controla el rele de la bomba

// Limites de humedad (lectura de 0 a 1023)
// En el sensor de Tinkercad: numero bajo = seco, alto = humedo
const int TIERRA_SECA = 500;     // por debajo de esto: regar
const int TIERRA_HUMEDA = 700;   // por encima de esto: parar

// =========================================================
// BLOQUE 2: CONFIGURACION
// setup() se ejecuta una sola vez, al encender la placa.
// =========================================================
void setup() {
  Serial.begin(9600);                // comunicacion con la PC
  pinMode(PIN_ALIM_SENSOR, OUTPUT);  // salida: alimenta el sensor
  pinMode(PIN_RELE, OUTPUT);         // salida: maneja el rele
}

// =========================================================
// BLOQUE 3: FUNCIONES PROPIAS
// =========================================================

// Prende el sensor, mide, lo apaga y devuelve la lectura
int leerSensor() {
  digitalWrite(PIN_ALIM_SENSOR, HIGH);  // prende el sensor
  delay(10);                            // espera que se estabilice
  int lectura = analogRead(PIN_SENSOR); // mide
  digitalWrite(PIN_ALIM_SENSOR, LOW);   // apagado se corroe menos
  return lectura;
}

// Decide si prender o apagar la bomba.
// Entre 500 y 700 no cambia nada, para que la bomba no
// prenda y apague todo el tiempo.
void controlarRiego(int lectura) {
  if (lectura < TIERRA_SECA) {
    digitalWrite(PIN_RELE, HIGH);  // tierra seca: prende la bomba
  }
  if (lectura > TIERRA_HUMEDA) {
    digitalWrite(PIN_RELE, LOW);   // tierra humeda: apaga la bomba
  }
}

// =========================================================
// BLOQUE 4: LOGICA PRINCIPAL
// loop() se repite mientras la placa este encendida.
// =========================================================
void loop() {
  int lectura = leerSensor();  // 1. medir
  controlarRiego(lectura);     // 2. decidir
  Serial.println(lectura);     // 3. enviar el dato (para la base)
  delay(500);                  // 4. esperar medio segundo
}
