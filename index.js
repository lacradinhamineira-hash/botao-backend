const express = require('express');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

// ===== BASE DE DADOS (TEMPORÁRIA) =====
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
  },
  {
    nome: "Lanchonete Noite",
    lat: -21.419,
    lng: -45.942,
    tipo: "jantar",
    aberto: true,
    vantagem: true,
    urgente: false
  },
  {
    nome: "Posto 24h",
    lat: -21.418,
    lng: -45.943,
    tipo: "urgencia",
    aberto: true,
    vantagem: false,
    urgente: true
  }
];

// ===== DEFINIR TIPO POR HORÁRIO =====
function tipoPorHorario() {
  const hora = new Date().getHours();

  if (hora >= 5 && hora < 11) return "cafe";
  if (hora >= 11 && hora < 17) return "almoco";
  if (hora >= 17 && hora < 23) return "jantar";
  return "urgencia";
}

// ===== CALCULAR DISTÂNCIA =====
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
  return R * c * 1000; // metros
}

// ===== ALGORITMO PRINCIPAL =====
function gerarResultados(userLat, userLng) {
  const tipoAtual = tipoPorHorario();

  return locais
    .filter(l => l.aberto)
    .filter(l => l.tipo === tipoAtual)
    .map(l => {
      const distancia = calcularDistancia(userLat, userLng, l.lat, l.lng);

      let score = 0;

      // prioridade
      score += (1000 - distancia); // proximidade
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

// ===== ROTA PRINCIPAL =====
app.get('/agora', (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({
      erro: "Envie lat e lng"
    });
  }

  const resultados = gerarResultados(Number(lat), Number(lng));

  res.json({
    agora: new Date(),
    contexto: tipoPorHorario(),
    opcoes: resultados
  });
});

// ===== ROTA TESTE =====
app.get('/', (req, res) => {
  res.send("🔥 BOTÃO API ONLINE");
});

// ===== START =====
app.listen(PORT, () => {
  console.log(`🔥 Rodando na porta ${PORT}`);
});