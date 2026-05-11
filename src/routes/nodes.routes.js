const express = require("express");
const Node = require("../models/Node");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const nodes = await Node.find().sort({ updatedAt: -1 });
    res.json(nodes);
  } catch (error) {
    res.status(500).json({ message: "Error obteniendo nodos" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { devEUI, nombre, ubicacion } = req.body;

    if (!devEUI) {
      return res.status(400).json({ message: "El DevEUI es obligatorio" });
    }

    const node = await Node.create({
      devEUI,
      nombre,
      ubicacion
    });

    res.status(201).json(node);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/:devEUI", async (req, res) => {
  try {
    const node = await Node.findOne({ devEUI: req.params.devEUI });

    if (!node) {
      return res.status(404).json({ message: "Nodo no encontrado" });
    }

    res.json(node);
  } catch (error) {
    res.status(500).json({ message: "Error obteniendo nodo" });
  }
});

router.put("/:devEUI", async (req, res) => {
  try {
    const node = await Node.findOneAndUpdate(
      { devEUI: req.params.devEUI },
      req.body,
      { new: true }
    );

    if (!node) {
      return res.status(404).json({ message: "Nodo no encontrado" });
    }

    res.json(node);
  } catch (error) {
    res.status(500).json({ message: "Error actualizando nodo" });
  }
});
router.post("/:devEUI/uplink", async (req, res) => {
  try {
    const { payloadBase64, payloadDecoded, rssi, snr } = req.body;

    const uplink = {
      payloadBase64: payloadBase64 || null,
      payloadDecoded: payloadDecoded || {},
      rssi: rssi ?? null,
      snr: snr ?? null,
      receivedAt: new Date()
    };

    const node = await Node.findOneAndUpdate(
      { devEUI: req.params.devEUI },
      {
        $set: {
          ultimoUplink: uplink
        },
        $push: {
          historial: uplink
        }
      },
      {
        new: true
      }
    );

    if (!node) {
      return res.status(404).json({ message: "Nodo no encontrado" });
    }

    res.json(node);
  } catch (error) {
    res.status(500).json({ message: "Error guardando uplink" });
  }
});
module.exports = router;