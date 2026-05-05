const express = require('express');
const app = express();

app.use(express.json());
app.use(require('cors')());

const PORT = 3000;

// ===== LISTA =====
const locais = [
  {
    nome: "Padaria Central",
    lat: -21.42,
    lng: -45.94,
    tipo: "cafe",
    aberto: true,
    vantagem: true,
    urgente: false
  },
  {
    nome: "Restaurante Sabor",
    lat: -21.421,
    lng: -45.941,
    tipo: "almoco",
    aberto: true,
    vantagem: false,
    urgente: true
  }
];

// ===== HORÁRIO =====
function tipoPorHorario() {
  const hora = new Date().getHours();

  if (hora >= 5 && hora < 11) return "cafe";
  if (hora >= 11 && hora < 17) return "almoco";
  if (hora >= 17 && hora < 23) return "jantar";
  return "urgencia";
}

// ===== DISTÂNCIA =====
function calcularDistancia(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c * 1000;
}

// ===== ALGORITMO =====
function gerarResultados(userLat, userLng) {
  const tipoAtual = tipoPorHorario();

  return locais
    .filter(l => l.aberto)
    .filter(l => l.tipo === tipoAtual)
    .map(l => {
      const distancia = calcularDistancia(userLat, userLng, l.lat, l.lng);

      let score = 0;
      score += (1000 - distancia);
      if (l.vantagem) score += 200;
      if (l.urgente) score += 150;

      return {
        nome: l.nome,
        distancia: Math.round(distancia) + "m",
        motivo: `Ideal para ${tipoAtual}`,
        score
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

// ===== ROTA =====
app.get('/agora', (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ erro: "Envie lat e lng" });
  }

  const resultados = gerarResultados(Number(lat), Number(lng));

  res.json({
    agora: new Date(),
    opcoes: resultados
  });
});

// ===== START =====
app.listen(PORT, () => {
  console.log(`🔥 Rodando em http://localhost:${PORT}`);
});