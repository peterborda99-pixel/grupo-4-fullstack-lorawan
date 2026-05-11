const mongoose = require("mongoose");

const uplinkSchema = new mongoose.Schema({
  payloadBase64: String,
  payloadDecoded: Object,
  rssi: Number,
  snr: Number,
  receivedAt: {
    type: Date,
    default: Date.now
  }
});

const nodeSchema = new mongoose.Schema(
  {
    devEUI: {
      type: String,
      required: true,
      unique: true
    },
    nombre: {
      type: String,
      default: "Nodo sin nombre"
    },
    ubicacion: {
      type: String,
      default: "Sin ubicación"
    },
    ultimoUplink: uplinkSchema,
    historial: [uplinkSchema]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Node", nodeSchema);