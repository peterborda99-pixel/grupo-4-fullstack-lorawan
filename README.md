# Grupo 4 - Aplicativo Fullstack LoRaWAN

Aplicativo fullstack desarrollado para recibir datos de nodos LoRaWAN desde ChirpStack mediante MQTT, almacenarlos en MongoDB y mostrarlos en una interfaz web.

## Objetivo

El objetivo del Grupo 4 es desarrollar la aplicación fullstack del sistema LoRaWAN. La aplicación permite registrar nodos, recibir uplinks mediante MQTT, guardar los datos en MongoDB y visualizarlos en una interfaz web.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB
- Mongoose
- MQTT.js
- Mosquitto MQTT Broker
- HTML
- CSS
- JavaScript
- Chart.js

## Funcionalidades implementadas

- Registro de nodos LoRaWAN.
- API REST para consultar, registrar y actualizar nodos.
- Recepción de uplinks mediante MQTT.
- Almacenamiento de datos en MongoDB.
- Visualización de RSSI y SNR.
- Visualización del último uplink.
- Historial de uplinks por nodo.
- Gráfica RSSI en el tiempo usando Chart.js.
- Decodificación básica de payload en base64.

## Arquitectura del sistema

```text
Nodo Heltec LoRaWAN
        ↓
ChirpStack
        ↓ MQTT
Aplicación Node.js + Express
        ↓
MongoDB
        ↓
Frontend Web
```



