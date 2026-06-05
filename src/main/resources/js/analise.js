// Inicializar AOS
AOS.init({ duration: 1000, once: true, offset: 100 });

// Header scroll effect
window.addEventListener('scroll', function() {
  const header = document.querySelector('header');
  if (window.scrollY > 50) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
});

// ==================== DADOS ====================
let anoSelecionado = 2026;
let faturamentoMensal = {};
let ocupacaoMensal = {};
let quartosRequisitados = {};
let avaliacoes = [];

// Dados de faturamento por mês
const dadosFaturamento = {
  2024: [18500, 19200, 21000, 22500, 24500, 26800, 28900, 29500, 27800, 25900, 23500, 21500],
  2025: [19800, 20500, 22800, 24200, 26800, 28900, 31200, 32500, 30800, 28500, 26200, 24100],
  2026: [22500, 23800, 25900, 28100, 31200, 34500, 36800, 38200, 35900, 33100, 29800, 27200]
};

// Dados de ocupação por mês (%)
const dadosOcupacao = {
  2024: [58, 62, 68, 72, 78, 82, 88, 86, 79, 71, 64, 59],
  2025: [62, 65, 72, 76, 82, 86, 91, 89, 83, 75, 68, 63],
  2026: [68, 71, 78, 82, 88, 92, 95, 94, 89, 81, 73, 67]
};

// Dados de quartos mais requisitados
const dadosQuartosRequisitados = {
  "Prime 1": 245,
  "Prime 2": 189,
  "Prime 3": 156,
  "Comum 1": 312,
  "Comum 2": 278,
  "Comum 3": 198,
  "Comum 4": 145,
  "Comum 5": 98,
  "Comum 6": 87
};

// Avaliações iniciais
let avaliacoesList = [
  { id: 1, nome: "Carlos Alberto Silva", nota: 5, comentario: "Hotel maravilhoso, atendimento impecável! Quarto muito confortável e limpo. Com certeza voltarei.", data: "2026-03-15" },
  { id: 2, nome: "Mariana Santos", nota: 4, comentario: "Ótima experiência, café da manhã excelente. Apenas o check-in demorou um pouco.", data: "2026-03-10" },
  { id: 3, nome: "Roberto Oliveira", nota: 5, comentario: "Melhor hotel que já fiquei! Estrutura completa, funcionários super atenciosos.", data: "2026-03-05" },
  { id: 4, nome: "Fernanda Lima", nota: 3, comentario: "Hotel bonito mas o ar condicionado estava com problema. Atendimento bom.", data: "2026-02-28" },
  { id: 5, nome: "Ricardo Mendes", nota: 5, comentario: "Fantástico! Piscina aquecida, spa maravilhoso. Recomendo!", data: "2026-02-20" },
  { id: 6, nome: "Patrícia Costa", nota: 4, comentario: "Quarto espaçoso, cama confortável. Ótimo custo-benefício.", data: "2026-02-15" },
  { id: 7, nome: "André Rodrigues", nota: 5, comentario: "Atendimento nota 10! Equipe muito prestativa.", data: "2026-02-10" },
  { id: 8, nome: "Juliana Ferreira", nota: 4, comentario: "Muito bom, só a localização que é um pouco afastada.", data: "2026-02-05" }
];

// Gráficos
let chartFaturamento = null;
let chartQuartos = null;
let chartAvaliacoes = null;
let chartOcupacao = null;

// Carregar dados do localStorage
function carregarDados() {
  const saved = localStorage.getItem('avaliacoes');
  if (saved) {
    avaliacoesList = JSON.parse(saved);
  } else {
    avaliacoesList.forEach(a => { if (!a.id) a.id = Date.now() + Math.random(); });
    salvarDados();
  }
}

function salvarDados() {
  localStorage.setItem('avaliacoes', JSON.stringify(avaliacoesList));
}

// Meses
const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

// Atualizar resumo
function atualizarResumo() {
  const faturamentoAno = dadosFaturamento[anoSelecionado] || dadosFaturamento[2026];
  const ocupacaoAno = dadosOcupacao[anoSelecionado] || dadosOcupacao[2026];
  
  const totalFaturamento
}