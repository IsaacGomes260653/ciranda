const test = require("node:test");
const assert = require("node:assert/strict");
const { comSemente, criarAmbiente } = require("./ambiente");

const DIA = 24 * 60 * 60 * 1000;

test("RN10: repasse é o percentual da consignação sobre o preço praticado", () => {
  const { api } = comSemente();
  assert.equal(api.Consignacao.registrarRepasse("PC01", 39.9), 23.94);   // C01: 60%
  assert.equal(api.Consignacao.registrarRepasse("PC03", 149), 81.95);    // C02: 55%
  const r = api.db.repasses.at(-1);
  assert.equal(r.peca, "PC03");
  assert.equal(r.consignacao, "C02");
  assert.equal(r.pago, false);
});

test("RN10: repasse é arredondado para centavos", () => {
  const { api } = comSemente();
  assert.equal(api.Consignacao.registrarRepasse("PC04", 109.9), 60.45);  // 60,445
});

test("pontos: crédito soma o fator de cada peça e vale por 12 meses", () => {
  const amb = comSemente();
  const { api } = amb;
  const pedido = { id: "P-T1", itens: [{ peca: "PC01" }, { peca: "PC07" }] };  // camiseta (35) + calçado (sem fator)
  assert.equal(api.ImpactoPontos.creditar("U01", pedido), 35);
  assert.equal(api.Repositorio.usuario("U01").saldoDePontos, 148 + 35);
  const x = api.db.extratoPontos.at(-1);
  assert.equal(x.tipo, "credito");
  assert.equal(x.expiraEm, amb.ctx.relogio + 365 * DIA);
});

test("pontos: peça sem fator de impacto não gera crédito", () => {
  const { api } = comSemente();
  const antes = api.db.extratoPontos.length;
  assert.equal(api.ImpactoPontos.creditar("U01", { id: "P-T2", itens: [{ peca: "PC07" }] }), 0);
  assert.equal(api.db.extratoPontos.length, antes);
});

test("RN22: desconto com pontos é limitado a 20% das peças e ao saldo", () => {
  const { api } = comSemente();                                            // saldo 148 = R$ 14,80
  assert.deepEqual({ ...api.ImpactoPontos.descontoMaximo("U01", 39.9) }, { desconto: 7.98, pontos: 80 });
  assert.deepEqual({ ...api.ImpactoPontos.descontoMaximo("U01", 200) }, { desconto: 14.8, pontos: 148 });
});

test("pontos: débito e estorno mexem no saldo", () => {
  const { api } = comSemente();
  api.ImpactoPontos.debitar("U01", 80, "P-T3");
  assert.equal(api.Repositorio.usuario("U01").saldoDePontos, 68);
  api.ImpactoPontos.devolver("U01", 80, "P-T3");
  assert.equal(api.Repositorio.usuario("U01").saldoDePontos, 148);
});

test("reserva: uma peça só pode ser reservada por um pedido", () => {
  const { api } = comSemente();
  assert.equal(api.Catalogo.reservar("PC01", "P-A"), true);
  assert.equal(api.Repositorio.peca("PC01").situacao, "Reservada");
  assert.equal(api.Catalogo.reservar("PC01", "P-B"), false);
  api.Catalogo.liberarReserva("PC01");
  assert.equal(api.Repositorio.peca("PC01").situacao, "Disponível");
});

test("reserva: finalizar reserva as peças disponíveis e tira as vendidas da sacola", () => {
  const amb = comSemente();
  const { api } = amb;
  api.db.sacola.U01 = ["PC01", "PC13"];                                    // PC13 já foi vendida
  const { pedido, removidas } = api.FachadaDeCompra.iniciarFinalizacao("U01");
  assert.deepEqual([...pedido.itens.map((i) => i.peca)], ["PC01"]);
  assert.deepEqual([...removidas], ["Camiseta gola careca"]);
  assert.deepEqual([...api.db.sacola.U01], ["PC01"]);
  assert.equal(pedido.expiraEm, amb.ctx.relogio + 30 * api.MIN);
});

test("RN08: a reserva vale 30 minutos e, vencida, devolve peças e pontos", () => {
  const amb = comSemente();
  const { api } = amb;
  api.db.sacola.U01 = ["PC01"];
  const { pedido } = api.FachadaDeCompra.iniciarFinalizacao("U01");
  api.FachadaDeCompra.confirmar(pedido.id, { usarPontos: true });
  assert.equal(api.Repositorio.usuario("U01").saldoDePontos, 148 - 80);

  amb.avancar(29 * api.MIN);
  api.rotina();
  assert.equal(pedido.situacao, "Aguardando pagamento");
  assert.equal(api.Repositorio.peca("PC01").situacao, "Reservada");

  amb.avancar(2 * api.MIN);
  api.rotina();
  assert.equal(pedido.situacao, "Cancelado");
  assert.equal(api.Repositorio.peca("PC01").situacao, "Disponível");
  assert.equal(api.Repositorio.usuario("U01").saldoDePontos, 148);
});

test("RN08: reserva vencida com a aba fechada é liberada ao carregar os dados", () => {
  const aba = comSemente();
  aba.api.db.sacola.U01 = ["PC01"];
  const { pedido } = aba.api.FachadaDeCompra.iniciarFinalizacao("U01");  // salva no localStorage

  // a aba fecha; 31 minutos depois a página é aberta de novo
  const { api } = criarAmbiente({ armazenado: Object.fromEntries(aba.dados), relogio: aba.ctx.relogio + 31 * aba.api.MIN });
  api.Repositorio.carregar();
  assert.equal(api.Repositorio.pedido(pedido.id).situacao, "Cancelado");
  assert.equal(api.Repositorio.peca("PC01").situacao, "Disponível");
});

test("salvar: avisa uma vez quando o armazenamento do navegador está cheio", () => {
  const amb = comSemente();
  amb.ctx.cheio = true;
  amb.api.Repositorio.salvar();
  amb.api.Repositorio.salvar();
  assert.equal(amb.avisos.length, 1);
  assert.equal(amb.avisos[0].tipo, "erro");
  assert.match(amb.avisos[0].texto, /salvar/);

  amb.ctx.cheio = false;
  amb.api.Repositorio.salvar();          // voltou a gravar
  amb.ctx.cheio = true;
  amb.api.Repositorio.salvar();          // falhou de novo: avisa de novo
  assert.equal(amb.avisos.length, 2);
});

test("versão dos dados: dados de versão antiga recomeçam com aviso", () => {
  const { api, avisos } = criarAmbiente({ armazenado: { "ciranda-mvp-v4": JSON.stringify({ versao: 0, pecas: [], usuarios: [], pedidos: [] }) } });
  api.Repositorio.carregar();
  assert.equal(api.db.versao, 1);
  assert.ok(api.Repositorio.peca("PC01"));
  assert.equal(avisos.length, 1);
  assert.match(avisos[0].texto, /versão/);
});

test("versão dos dados: dados corrompidos recomeçam com aviso, sem quebrar", () => {
  for (const salvo of ["{quebrado", "null", "[]"]) {
    const { api, avisos } = criarAmbiente({ armazenado: { "ciranda-mvp-v4": salvo } });
    api.Repositorio.carregar();
    assert.ok(api.Repositorio.peca("PC01"), salvo);
    assert.equal(avisos.length, 1, salvo);
  }
});

test("versão dos dados: dados da versão atual são mantidos, sem aviso", () => {
  const aba = comSemente();
  aba.api.Repositorio.usuario("U01").saldoDePontos = 999;
  aba.api.Repositorio.salvar();
  const { api, avisos } = criarAmbiente({ armazenado: Object.fromEntries(aba.dados) });
  api.Repositorio.carregar();
  assert.equal(api.Repositorio.usuario("U01").saldoDePontos, 999);
  assert.equal(avisos.length, 0);
});
