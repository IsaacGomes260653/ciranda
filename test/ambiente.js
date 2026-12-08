// Carrega src/app/dominio.js no Node, com localStorage, toast e relógio falsos.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const CODIGO = fs.readFileSync(path.join(__dirname, "../src/app/dominio.js"), "utf8");
const EXPORTA = "\n;({ Repositorio, Catalogo, Pedidos, Consignacao, ImpactoPontos, FachadaDeCompra, rotina, CHAVE, MIN, get db() { return db; } })";

function criarAmbiente({ armazenado = {}, relogio = Date.UTC(2026, 0, 15, 12) } = {}) {
  const dados = new Map(Object.entries(armazenado));
  const avisos = [];
  const ctx = {
    relogio,
    cheio: false,
    localStorage: {
      getItem: (k) => (dados.has(k) ? dados.get(k) : null),
      setItem: (k, v) => {
        if (ctx.cheio) { const e = new Error("quota"); e.name = "QuotaExceededError"; throw e; }
        dados.set(k, String(v));
      },
    },
    document: { querySelector: () => null, querySelectorAll: () => [] },
    toast: (texto, tipo = "") => avisos.push({ texto, tipo }),
    render() {},
    ir() {},
    crypto: globalThis.crypto,
    TextEncoder,
    setTimeout,
  };
  vm.createContext(ctx);
  vm.runInContext("Date.now = () => globalThis.relogio;", ctx);
  const api = vm.runInContext(CODIGO + EXPORTA, ctx);
  return { api, ctx, dados, avisos, avancar: (ms) => { ctx.relogio += ms; } };
}

// Ambiente com os dados de demonstração já carregados.
function comSemente(opcoes) {
  const amb = criarAmbiente(opcoes);
  amb.api.Repositorio.carregar();
  return amb;
}

module.exports = { criarAmbiente, comSemente };
