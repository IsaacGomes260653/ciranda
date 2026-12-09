<p align="center">
  <picture>
    <source media="(max-width: 767px)" srcset="https://raw.githubusercontent.com/IsaacGomes260653/ciranda/main/.github/banner-mobile.svg">
    <img src="https://raw.githubusercontent.com/IsaacGomes260653/ciranda/main/.github/banner.svg" alt="Ciranda, trabalho em grupo de Análise e Projeto de Sistemas no UniCEUB: brechó online que mostra quanta água e carbono cada peça poupa a cada nova volta. Feito com JavaScript, React e three.js">
  </picture>
</p>

<p align="center">
  <b>Brechó online em que cada peça mostra quantas voltas já deu e quanto de água e carbono deixou de ser gasto.</b><br>
  Tem catálogo com arara 3D, sacola, reserva, Pix simulado, consignação e programa de pontos, tudo rodando no navegador.<br>
  <a href="https://ciranda-seven.vercel.app"><b>Abrir o site no ar</b></a> · versão original do grupo, publicada pelo Lucas Amaral
</p>

<p align="center">
  <a href="https://github.com/IsaacGomes260653/ciranda/actions/workflows/ci.yml"><img alt="Status da CI" src="https://img.shields.io/github/actions/workflow/status/IsaacGomes260653/ciranda/ci.yml?branch=main&style=flat-square&label=CI&color=122039&labelColor=0b1324"></a>
  <a href="https://github.com/IsaacGomes260653/ciranda/commits/main"><img alt="Data do último commit" src="https://img.shields.io/github/last-commit/IsaacGomes260653/ciranda?style=flat-square&label=%C3%BAltimo%20commit&color=122039&labelColor=0b1324"></a>
  <img alt="Linguagem principal: JavaScript" src="https://img.shields.io/github/languages/top/IsaacGomes260653/ciranda?style=flat-square&logo=javascript&logoColor=white&color=122039&labelColor=0b1324">
</p>

<p align="center">
  <a href="#sobre-o-projeto">Sobre</a> ·
  <a href="#capturas">Capturas</a> ·
  <a href="#o-que-o-mvp-faz">O que o MVP faz</a> ·
  <a href="#tecnologias">Tecnologias</a> ·
  <a href="#como-rodar">Como rodar</a> ·
  <a href="#testes">Testes</a> ·
  <a href="#estrutura-de-pastas">Estrutura</a> ·
  <a href="#créditos">Créditos</a> ·
  <a href="#english-summary">English</a>
</p>

As correções e os testes deste repositório (expiração da reserva, avisos de armazenamento e versionamento dos dados) ainda não estão no site publicado.

## Sobre o projeto

Projeto desenvolvido em grupo na disciplina **Análise e Projeto de Sistemas** do UniCEUB (Ciência da Computação, 2026.2). O MVP põe em prática os casos de uso, as regras de negócio e os diagramas de sequência da disciplina. O painel “Bastidores” mostra, em tempo real, as mensagens entre fronteira, controle e entidades.

## Capturas

<p align="center">
  <img src="site/og.png" width="720" height="378" alt="Catálogo do Ciranda: faixa amarela avisando que é um MVP acadêmico e que Pix e entrega são simulados, menu com Catálogo, Pedidos, Impacto e Sacola, o título Roupa boa não acaba. Ela dá voltas., o selo de 16 peças na roda e a arara 3D com dez peças penduradas">
</p>

## O que o MVP faz

- Catálogo com arara 3D, busca e filtros.
- Página da peça com visor 3D que gira.
- Sacola, reserva de 30 minutos e pagamento por Pix (simulado).
- Linha do tempo do pedido, etiqueta e rastreio (simulados).
- Consignação: o fornecedor publica, a administradora aprova e o repasse é calculado.
- Impacto ambiental por peça e programa de pontos.
- Painel “Bastidores”: mostra as mensagens entre fronteira, controle e entidades na ordem em que acontecem, como no diagrama de sequência.

Pix, entrega e banco de dados são simulados no navegador. Nenhuma compra é real. Os dados ficam no `localStorage` de quem acessa.

### Perfis de demonstração

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Cliente | ana@ciranda.app | ciranda123 |
| Fornecedor | beatriz@ciranda.app | ciranda123 |
| Administradora | lucia@ciranda.app | ciranda123 |

São contas fictícias, só para demonstração. No rodapé do site há um botão para restaurar os dados iniciais.

> **Sobre as senhas:** o hash de senha é simplificado porque esta é uma demonstração com todos os dados no navegador. Ele usa SHA-256 com um sal fixo e, em navegadores sem `crypto.subtle`, um hash simples de 32 bits. Isso evita guardar a senha em texto, mas não protege de verdade: qualquer pessoa com acesso ao navegador vê os dados. Num sistema real, a senha seria conferida num servidor, com um algoritmo lento e sal por usuário (Argon2, bcrypt ou PBKDF2).

## Tecnologias

| Parte | Tecnologia |
| --- | --- |
| Aplicação | HTML, CSS e JavaScript puro, sem framework |
| Arara 3D e estúdio de fotos | React 19, three.js, TypeScript, Tailwind CSS 4 |
| Empacotamento | esbuild (arara 3D) e um script Python que monta o site |
| Persistência | `localStorage` do navegador |
| Hospedagem | Vercel (site estático) |

## Como funciona

Camadas de fronteira (telas), controle (módulos de negócio) e entidades, com persistência em `localStorage`. A finalização do pedido passa por uma Fachada (`FachadaDeCompra`), que coordena Pedidos, Catálogo, Pontos, Pagamento e Consignação para que a tela não precise conhecer a ordem das operações.

## Como rodar

Não precisa instalar nada além do Python 3. O site já vem pronto na pasta `site/`:

```sh
git clone https://github.com/IsaacGomes260653/ciranda.git
cd ciranda
python3 -m http.server 8000 --directory site
```

No Windows, use `python` em vez de `python3`. Depois, abra http://localhost:8000.

## Testes

Os testes usam o executor nativo do Node (`node:test`), sem instalar nada. Precisa do Node 22 ou mais novo:

```sh
node --test "test/*.test.js"
```

Eles carregam `src/app/dominio.js` num contexto isolado do Node, com `localStorage`, avisos e relógio simulados (`test/ambiente.js`), e cobrem:

| Assunto | O que é conferido |
| --- | --- |
| Repasse (RN10) | Percentual da consignação sobre o preço praticado, arredondado para centavos |
| Pontos | Crédito por fator de impacto e validade de 12 meses; peça sem fator não gera pontos; desconto limitado a 20% e ao saldo (RN22); débito e estorno |
| Reserva (RN08) | Uma peça só pode ser reservada por um pedido; peças vendidas saem da sacola; a reserva vale 30 minutos e, vencida, devolve peças e pontos, inclusive quando a aba foi fechada e a página é aberta de novo |
| Armazenamento | Aviso quando o navegador não consegue salvar os dados |
| Versão dos dados | Dados de outra versão ou corrompidos recomeçam com aviso; dados da versão atual são mantidos |

O [CI](.github/workflows/ci.yml) roda os testes a cada push e pull request e confere se `site/` está atualizada em relação a `src/`. Se mudar algo em `src/`, rode `python3 scripts/build.py` e faça commit da pasta `site/` junto.

## Gerar o site de novo

```sh
python3 scripts/build.py
```

O script junta os arquivos de `src/`, minifica (se o esbuild estiver instalado em `src/arara3d/node_modules`) e grava `site/`.

As fotos das peças de demonstração já vêm renderizadas em `src/estatico/fotos/`, para o site funcionar mesmo em navegador sem WebGL. Se mudar as peças ou os modelos 3D, gere as fotos de novo com `python3 scripts/fotos.py` e rode o build outra vez.

Para recompilar a arara 3D, veja [`src/arara3d/README.md`](src/arara3d/README.md).

## Deploy

O `vercel.json` da raiz já aponta a pasta `site/` como saída e configura cache e cabeçalhos. Na Vercel, importe o repositório com framework “Other” e sem comando de build. Em outro serviço de site estático, publique a pasta `site/`.

## Estrutura de pastas

```
site/            site pronto (gerado, versionado para facilitar o deploy)
src/app/         aplicação em JavaScript puro
  dominio.js     regras de negócio, repositório e a Fachada de Compra
  arte.js        logo, ícones e fotos das peças
  ui.js          telas e eventos
  estilo.css     base do visual
  vida.css       cor, divisórias e movimento
src/arara3d/     arara 3D e estúdio de fotos (React + three.js)
src/estatico/    ícones e arquivos copiados como estão
scripts/build.py gera site/ a partir de src/
scripts/fotos.py renderiza de novo as fotos das peças
test/            testes do domínio (node:test)
.github/         CI (GitHub Actions)
marca/           logo e símbolo
vercel.json      configuração de deploy, cache e cabeçalhos
```

## Créditos

O Ciranda é um **projeto em grupo**. Quem idealizou e projetou o sistema foi **Lucas Amaral Evangelista** ([@lucasamarale](https://github.com/lucasamarale)). O repositório original dele é [lucasamarale/ciranda](https://github.com/lucasamarale/ciranda).

**Integrantes do grupo:**

- Lucas Amaral Evangelista: idealização e projeto do sistema
- Bruno Rodrigues dos Santos
- Eduardo Clemente
- Isaac Gomes de Moraes

Esta é uma cópia publicada por Isaac Gomes de Moraes ([@IsaacGomes260653](https://github.com/IsaacGomes260653)), com autorização do Lucas. Ela mantém todo o histórico e a autoria dos commits originais e acrescenta melhorias minhas.

**Bibliotecas e recursos de terceiros:**

- Arara 3D: componente [Clothes Rack](https://ui.dimaac.com/components/clothes-rack), de DiMaac UI. O código-fonte do componente não está neste repositório; veja `src/arara3d/README.md`.
- [three.js](https://threejs.org) e [React](https://react.dev).
- Fontes: Bricolage Grotesque, Hanken Grotesk e DM Mono (SIL Open Font License).

Projeto acadêmico do grupo Ciranda, UniCEUB, 2026.

---

## English summary

**Ciranda** is an online second-hand clothing store built as a group MVP for the *Systems Analysis and Design* course at UniCEUB (Brazil, 2026). Each item shows how many times it has been resold and how much water and CO₂ were saved. It features a 3D clothes rack (React + three.js), cart, 30-minute reservation, simulated Pix payment, consignment and a points program, all running in the browser with `localStorage`.

The system was conceived and designed by [Lucas Amaral Evangelista](https://github.com/lucasamarale) (original repo: [lucasamarale/ciranda](https://github.com/lucasamarale/ciranda)). This copy is published with his permission, keeps the full original history, and adds my own improvements.

Run it locally with `python3 -m http.server 8000 --directory site` and open http://localhost:8000.
