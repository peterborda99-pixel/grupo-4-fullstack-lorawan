require("dotenv").config();

const mqtt = require("mqtt");
const Node = require("./models/Node");

const MQTT_URL = process.env.MQTT_URL;
const MQTT_TOPIC = process.env.MQTT_TOPIC;

function decodePayload(base64Data) {
  if (!base64Data) {
    return null;
  }

  const buffer = Buffer.from(base64Data, "base64");

  return {
    bytes: Array.from(buffer),
    text: buffer.toString("utf8")
  };
}

function iniciarMQTT() {
  const client = mqtt.connect(MQTT_URL);

  client.on("connect", () => {
    console.log("Conectado al broker MQTT:", MQTT_URL);

    client.subscribe(MQTT_TOPIC, (error) => {
      if (error) {
        console.error("Error suscribiendo al tópico MQTT:", error.message);
      } else {
        console.log("Suscrito al tópico MQTT:", MQTT_TOPIC);
      }
    });
  });

  client.on("message", async (topic, message) => {
    try {
      const json = JSON.parse(message.toString());

      const devEUI = json.deviceInfo?.devEui || topic.split("/")[3];
      const payloadBase64 = json.data || null;
      const payloadDecoded = decodePayload(payloadBase64);

      const rssi = json.rxInfo?.[0]?.rssi ?? null;
      const snr = json.rxInfo?.[0]?.snr ?? null;

      const uplink = {
        payloadBase64,
        payloadDecoded,
        rssi,
        snr,
        receivedAt: new Date()
      };

      await Node.findOneAndUpdate(
        { devEUI },
        {
          $set: {
            devEUI,
            ultimoUplink: uplink
          },
          $push: {
            historial: uplink
          }
        },
        {
          upsert: true,
          new: true
        }
      );

      console.log("Uplink MQTT guardado:", devEUI);
    } catch (error) {
      console.error("Error procesando mensaje MQTT:", error.message);
    }
  });

  client.on("error", (error) => {
    console.error("Error MQTT:", error.message);
  });
}

module.exports = iniciarMQTT;