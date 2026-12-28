import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ==========================================
// 1. TABELA DE MATERIAIS (FERROMINAS)
// ==========================================
const BOBINAS = [
  { larguraCm: 20, codigo: "001924", desc: "BOBINA GALVANIZADA 0,20 CM (#0,40) 0,6KG/MT", preco: 12.50 },
  { larguraCm: 25, codigo: "002716", desc: "BOBINA GALVANIZADA 0,25 CM - 0,38 (0,95 KG/MT)", preco: 13.90 },
  { larguraCm: 30, codigo: "002156", desc: "BOBINA GALVANIZADA 0,30 CM 0,38MM (0,9KG/MT)", preco: 16.50 },
  { larguraCm: 40, codigo: "001386", desc: "BOBINA GALVANIZADA 0,40CM #0,40mm (1,3 KG/MT)", preco: 22.60 },
  { larguraCm: 50, codigo: "002637", desc: "BOBINA GALVANIZADA 0,50 CM - 0,40 (1,50 KG)", preco: 28.20 },
  { larguraCm: 60, codigo: "001650", desc: "BOBINA GALVANIZADA 0,60CM # 0,40mm (1,9KG/M)", preco: 35.20 },
  { larguraCm: 70, codigo: "002301", desc: "BOBINA GALVANIZADA 0,70 CM 0,40 (2,66KG/MT)", preco: 39.90 },
  { larguraCm: 80, codigo: "002300", desc: "BOBINA GALVANIZADA 0,80CM 0,40mm (2,4KG/MT)", preco: 42.60 },
  { larguraCm: 100, codigo: "001703", desc: "BOBINA GALVANIZADA 1 MT 0,40 (3,1KG/MT)", preco: 52.90 },
  { larguraCm: 120, codigo: "033683", desc: "BOBINA GALVANIZADA 1,20 CM 0,43", preco: 59.80 }
];

const SERVICOS_E_ACESSORIOS = {
  dobraSimples: { codigo: "033479", desc: "DOBRA CALHA METRO LINEAR", preco: 12.00 },
  dobraQueda:   { codigo: "035368", desc: "DOBRA CALHA COM QUEDA OU MAIS DE UMA DOBRA MT", preco: 14.00 },
  pu40:         { codigo: "036074", desc: "PU 40 ARGACON CARTUCHO CINZA 400G", preco: 21.90 },
  paraf19:      { codigo: "033574", desc: "PAR AUTO BROC 4,2X19 PB FLANGE", preco: 0.15 },
  paraf13:      { codigo: "001676", desc: "PAR AUTO BROC 4,2X13 PONTA BROCA FLANG", preco: 0.10 },
  luvas: {
    75:  { codigo: "033221", desc: "AG LUVA SOLD 75MM KRONA", preco: 35.90, parafusos: 4 },
    100: { codigo: "001939", desc: "ESG LUVA 100MM KRONA/FORTLEV", preco: 9.10, parafusos: 4 },
    150: { codigo: "033565", desc: "ESG LUVA 150MM PLASTILIT", preco: 44.90, parafusos: 10 }
  }
};

// ==========================================
// 2. PARSER DA LINHA DE COMANDO
// ==========================================
function parseComando(texto) {
  const tokens = texto
    .split("|")
    .map((t) => t.trim())
    .filter(Boolean);

  const config = {
    comprimentoM: 7.0,
    paredeEsqCm: 20,
    fundoCm: 30,
    paredeDirCm: 15,
    abaCm: 5,
    abaParaDentro: false,
    quedaParedeEsqCm: null, // Se definido, parede esquerda varia de paredeEsqCm (Lado A) até quedaParedeEsqCm (Lado B)
    tampaA: true,
    tampaB: true,
    saidas: [] // { qtd, diametro }
  };

  tokens.forEach((tok, idx) => {
    const lower = tok.toLowerCase();

    // Token 0 ou termina com 'm': comprimento (ex: 7m, 4.5m, 3,5m)
    if (idx === 0 || /^[\d.,]+\s*m$/i.test(lower)) {
      const num = parseFloat(lower.replace("m", "").replace(",", "."));
      if (!isNaN(num) && num > 0) config.comprimentoM = num;
      return;
    }

    // Perfil de medidas: ex 20-30-15-5 ou 20-30-15-5d ou 15-25-15
    if (/^[\d.,]+(-[\d.,]+[df]?){2,3}$/i.test(lower)) {
      const partes = lower.split("-");
      config.paredeEsqCm = parseFloat(partes[0].replace(",", ".")) || 20;
      config.fundoCm = parseFloat(partes[1].replace(",", ".")) || 30;
      config.paredeDirCm = parseFloat(partes[2].replace(",", ".")) || 15;
      if (partes[3]) {
        config.abaParaDentro = partes[3].endsWith("d");
        config.abaCm = parseFloat(partes[3].replace(/[df]/g, "").replace(",", ".")) || 0;
      } else {
        config.abaCm = 0;
      }
      return;
    }

    // Queda: ex queda:25 ou queda:25cm
    if (lower.startsWith("queda:")) {
      const val = parseFloat(lower.replace("queda:", "").replace("cm", "").replace(",", "."));
      if (!isNaN(val) && val > 0) config.quedaParedeEsqCm = val;
      return;
    }

    // Tampas: tampas:AB, tampas:A, tampas:B, tampas:nenhuma, semtampa
    if (lower === "semtampa" || lower === "aberta") {
      config.tampaA = false;
      config.tampaB = false;
      return;
    }
    if (lower.startsWith("tampas:") || lower.startsWith("tampa:")) {
      const val = lower.split(":")[1].trim();
      if (val === "nenhuma" || val === "nao" || val === "0") {
        config.tampaA = false;
        config.tampaB = false;
      } else {
        config.tampaA = val.includes("a");
        config.tampaB = val.includes("b");
      }
      return;
    }

    // Saída: saida:1x100, saida:2x75, saida:150
    if (lower.startsWith("saida:") || lower.startsWith("saidas:")) {
      const val = lower.split(":")[1].trim();
      const match = val.match(/^(\d+)\s*x\s*(75|100|150)$/);
      if (match) {
        config.saidas.push({ qtd: parseInt(match[1], 10), diametro: parseInt(match[2], 10) });
      } else if (["75", "100", "150"].includes(val)) {
        config.saidas.push({ qtd: 1, diametro: parseInt(val, 10) });
      }
    }
  });

  return config;
}

// ==========================================
// 3. MOTOR DE CÁLCULO DE MATERIAL E ORÇAMENTO
// ==========================================
function calcularProjeto(cfg, paraf13Qtd, freteValor) {
  const temQueda =
    cfg.quedaParedeEsqCm !== null &&
    Math.abs(cfg.quedaParedeEsqCm - cfg.paredeEsqCm) > 0.01;

  const hEsqA = cfg.paredeEsqCm;
  const hEsqB = temQueda ? cfg.quedaParedeEsqCm : cfg.paredeEsqCm;
  const maxParedeEsq = Math.max(hEsqA, hEsqB);

  // Soma das dobras (largura necessária da bobina)
  const desenvolvimentoCm = Math.round((maxParedeEsq + cfg.fundoCm + cfg.paredeDirCm + cfg.abaCm) * 10) / 10;

  // Encontra bobina exata ou imediatamente superior (aviso se não bater exato)
  const bobinaExata = BOBINAS.find((b) => Math.abs(b.larguraCm - desenvolvimentoCm) < 0.05);
  const bobinaEscolhida =
    bobinaExata || BOBINAS.find((b) => b.larguraCm >= desenvolvimentoCm) || BOBINAS[BOBINAS.length - 1];

  // Limite da dobradeira: 6,00 m contando comprimento + tampas + transpasses
  const alturaTampaACm = cfg.tampaA ? Math.max(hEsqA, cfg.paredeDirCm) : 0;
  const alturaTampaBCm = cfg.tampaB ? Math.max(hEsqB, cfg.paredeDirCm) : 0;
  const somaTampasM = (alturaTampaACm + alturaTampaBCm) / 100;

  let numPecas = 1;
  while (true) {
    const transpassesM = (numPecas - 1) * 0.10;
    const totalDobradoM = cfg.comprimentoM + somaTampasM + transpassesM;
    if (totalDobradoM / numPecas <= 6.0 || numPecas > 20) break;
    numPecas++;
  }

  const comprimentoPecaM = cfg.comprimentoM / numPecas;
  const transpassesM = (numPecas - 1) * 0.10;
  const metragemTotalBobina = Math.round((cfg.comprimentoM + somaTampasM + transpassesM) * 100) / 100;

  // Monta itens do orçamento
  const itens = [];
  itens.push({
    codigo: bobinaEscolhida.codigo,
    desc: bobinaEscolhida.desc,
    qtd: metragemTotalBobina,
    un: "MT",
    unit: bobinaEscolhida.preco,
    total: metragemTotalBobina * bobinaEscolhida.preco
  });

  const servicoDobra = temQueda ? SERVICOS_E_ACESSORIOS.dobraQueda : SERVICOS_E_ACESSORIOS.dobraSimples;
  itens.push({
    codigo: servicoDobra.codigo,
    desc: servicoDobra.desc,
    qtd: metragemTotalBobina,
    un: "MT",
    unit: servicoDobra.preco,
    total: metragemTotalBobina * servicoDobra.preco
  });

  // Saídas e parafusos 4,2x19
  let totalParaf19 = 0;
  cfg.saidas.forEach((s) => {
    const luva = SERVICOS_E_ACESSORIOS.luvas[s.diametro];
    if (luva && s.qtd > 0) {
      itens.push({
        codigo: luva.codigo,
        desc: luva.desc,
        qtd: s.qtd,
        un: "UN",
        unit: luva.preco,
        total: s.qtd * luva.preco
      });
      totalParaf19 += s.qtd * luva.parafusos;
    }
  });

  if (totalParaf19 > 0) {
    itens.push({
      codigo: SERVICOS_E_ACESSORIOS.paraf19.codigo,
      desc: SERVICOS_E_ACESSORIOS.paraf19.desc,
      qtd: totalParaf19,
      un: "UN",
      unit: SERVICOS_E_ACESSORIOS.paraf19.preco,
      total: totalParaf19 * SERVICOS_E_ACESSORIOS.paraf19.preco
    });
  }

  if (paraf13Qtd > 0) {
    itens.push({
      codigo: SERVICOS_E_ACESSORIOS.paraf13.codigo,
      desc: SERVICOS_E_ACESSORIOS.paraf13.desc,
      qtd: paraf13Qtd,
      un: "UN",
      unit: SERVICOS_E_ACESSORIOS.paraf13.preco,
      total: paraf13Qtd * SERVICOS_E_ACESSORIOS.paraf13.preco
    });
  }

  // PU 40 vai incluído sempre que houver tampa ou saída
  const precisaPU = cfg.tampaA || cfg.tampaB || cfg.saidas.length > 0;
  if (precisaPU) {
    itens.push({
      codigo: SERVICOS_E_ACESSORIOS.pu40.codigo,
      desc: SERVICOS_E_ACESSORIOS.pu40.desc,
      qtd: 1,
      un: "UN",
      unit: SERVICOS_E_ACESSORIOS.pu40.preco,
      total: SERVICOS_E_ACESSORIOS.pu40.preco
    });
  }

  const subtotalProdutos = itens.reduce((acc, item) => acc + item.total, 0);
  const totalGeral = subtotalProdutos + freteValor;

  // Alertas de validação de bobina
  let alerta = null;
  if (desenvolvimentoCm > 120) {
    alerta = `A soma das dobras deu ${desenvolvimentoCm} cm, acima da maior bobina disponível (120 cm).`;
  } else if (!bobinaExata) {
    alerta = `Soma das dobras = ${desenvolvimentoCm} cm. Não há bobina exata nesse tamanho; selecionada a de ${bobinaEscolhida.larguraCm} cm (sobra de ${(bobinaEscolhida.larguraCm - desenvolvimentoCm).toFixed(1)} cm).`;
  }

  return {
    temQueda,
    hEsqA,
    hEsqB,
    desenvolvimentoCm,
    bobinaExata: Boolean(bobinaExata),
    bobinaEscolhida,
    numPecas,
    comprimentoPecaM,
    metragemTotalBobina,
    itens,
    subtotalProdutos,
    freteValor,
    totalGeral,
    alerta
  };
}

// ==========================================
// 4. VISUALIZADOR 3D (THREE.JS + COTAS 2D)
// ==========================================
const threeCanvas = document.getElementById("threeCanvas");
const overlayCanvas = document.getElementById("overlayCanvas");
const ctx2d = overlayCanvas.getContext("2d");

const renderer = new THREE.WebGLRenderer({
  canvas: threeCanvas,
  antialias: true,
  preserveDrawingBuffer: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0xffffff, 1);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);
camera.position.set(1.35, 1.15, 2.35);

const controls = new OrbitControls(camera, threeCanvas);
controls.enableDamping = true;
controls.dampingFactor = 0.07;

// Iluminação estilo estúdio claro para destacar chapa galvanizada
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb8c2cc, 1.25);
scene.add(hemiLight);

const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.1);
dirLight1.position.set(3, 5, 4);
scene.add(dirLight1);

const dirLight2 = new THREE.DirectionalLight(0xdbeafe, 0.55);
dirLight2.position.set(-4, 2, -3);
scene.add(dirLight2);

// Textura procedural sutil de aço galvanizado
function criarTexturaGalvanizada() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#c8cfd6";
  g.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 4 + Math.random() * 14;
    const shade = 185 + Math.floor(Math.random() * 38);
    g.fillStyle = `rgba(${shade}, ${shade + 4}, ${shade + 8}, 0.28)`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + r, y + r * 0.4);
    g.lineTo(x + r * 0.3, y + r);
    g.closePath();
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

const matChapa = new THREE.MeshStandardMaterial({
  map: criarTexturaGalvanizada(),
  color: 0xd5dce3,
  metalness: 0.42,
  roughness: 0.48,
  side: THREE.DoubleSide
});

const matLuva = new THREE.MeshStandardMaterial({
  color: 0xe2e8f0,
  metalness: 0.1,
  roughness: 0.4
});

const calhaGroup = new THREE.Group();
scene.add(calhaGroup);

let ancorasCotas = []; // Pontos 3D projetados no canvas 2D

function limparGrupo(grupo) {
  while (grupo.children.length > 0) {
    const obj = grupo.children[0];
    if (obj.geometry) obj.geometry.dispose();
    grupo.remove(obj);
  }
}

function adicionarFaceQuad(positions, p0, p1, p2, p3) {
  positions.push(
    p0.x, p0.y, p0.z,
    p1.x, p1.y, p1.z,
    p2.x, p2.y, p2.z,
    p0.x, p0.y, p0.z,
    p2.x, p2.y, p2.z,
    p3.x, p3.y, p3.z
  );
}

function criarMalhaPeca(cfg, hEsqIniM, hEsqFimM, compM, xOffset, mostrarArestas) {
  const pecaGroup = new THREE.Group();
  pecaGroup.position.x = xOffset;

  const w = cfg.fundoCm / 100;
  const hDir = cfg.paredeDirCm / 100;
  const aba = cfg.abaCm / 100;
  const halfW = w / 2;
  const zA = compM / 2;   // Lado A (frente)
  const zB = -compM / 2;  // Lado B (fundo)

  // Pontos na extremidade A (z = +compM/2)
  const aTopEsq = new THREE.Vector3(-halfW, hEsqIniM, zA);
  const aBotEsq = new THREE.Vector3(-halfW, 0, zA);
  const aBotDir = new THREE.Vector3(halfW, 0, zA);
  const aTopDir = new THREE.Vector3(halfW, hDir, zA);
  const abaDirX = cfg.abaParaDentro ? halfW - aba : halfW + aba;
  const aAbaFim = new THREE.Vector3(abaDirX, hDir, zA);

  // Pontos na extremidade B (z = -compM/2)
  const bTopEsq = new THREE.Vector3(-halfW, hEsqFimM, zB);
  const bBotEsq = new THREE.Vector3(-halfW, 0, zB);
  const bBotDir = new THREE.Vector3(halfW, 0, zB);
  const bTopDir = new THREE.Vector3(halfW, hDir, zB);
  const bAbaFim = new THREE.Vector3(abaDirX, hDir, zB);

  const pos = [];
  // Parede esquerda
  adicionarFaceQuad(pos, aTopEsq, aBotEsq, bBotEsq, bTopEsq);
  // Fundo
  adicionarFaceQuad(pos, aBotEsq, aBotDir, bBotDir, bBotEsq);
  // Parede direita
  adicionarFaceQuad(pos, aBotDir, aTopDir, bTopDir, bBotDir);
  // Aba superior direita
  if (aba > 0.001) {
    adicionarFaceQuad(pos, aTopDir, aAbaFim, bAbaFim, bTopDir);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, matChapa);
  pecaGroup.add(mesh);

  if (mostrarArestas) {
    const edges = new THREE.EdgesGeometry(geom, 15);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x111827 })
    );
    pecaGroup.add(line);
  }

  return { pecaGroup, halfW, hDir, aba, zA, zB };
}

function adicionarTampa(pecaGroup, halfW, hEsqM, hDirM, zPos, mostrarArestas) {
  const pos = [];
  const p0 = new THREE.Vector3(-halfW, 0, zPos);
  const p1 = new THREE.Vector3(halfW, 0, zPos);
  const p2 = new THREE.Vector3(halfW, hDirM, zPos);
  const p3 = new THREE.Vector3(-halfW, hEsqM, zPos);
  adicionarFaceQuad(pos, p0, p1, p2, p3);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, matChapa);
  pecaGroup.add(mesh);

  if (mostrarArestas) {
    const edges = new THREE.EdgesGeometry(geom, 15);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x111827 })
    );
    pecaGroup.add(line);
  }
}

function adicionarLuvaVisual(pecaGroup, diametroMm, zPos, mostrarArestas) {
  const raio = diametroMm / 1000 / 2;
  const altura = 0.08;
  const geom = new THREE.CylinderGeometry(raio, raio, altura, 24);
  const mesh = new THREE.Mesh(geom, matLuva);
  mesh.position.set(0, -altura / 2, zPos);
  pecaGroup.add(mesh);

  if (mostrarArestas) {
    const edges = new THREE.EdgesGeometry(geom, 25);
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x334155 })
    );
    line.position.copy(mesh.position);
    pecaGroup.add(line);
  }
}

function reconstruir3D(cfg, calc) {
  limparGrupo(calhaGroup);
  ancorasCotas = [];

  const mostrarArestas = document.getElementById("chkArestas").checked;
  const n = calc.numPecas;
  const compPeca = calc.comprimentoPecaM;
  const espacamentoX = (cfg.fundoCm + cfg.abaCm) / 100 + 0.32;
  const startX = -((n - 1) * espacamentoX) / 2;

  const hEsqStart = calc.hEsqA / 100;
  const hEsqEnd = calc.hEsqB / 100;

  // Distribui saídas visualmente nas peças
  const listaSaidas = [];
  cfg.saidas.forEach((s) => {
    for (let i = 0; i < s.qtd; i++) listaSaidas.push(s.diametro);
  });

  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const hIni = hEsqStart + (hEsqEnd - hEsqStart) * t0;
    const hFim = hEsqStart + (hEsqEnd - hEsqStart) * t1;
    const xOff = startX + i * espacamentoX;

    const { pecaGroup, halfW, hDir, aba, zA, zB } = criarMalhaPeca(
      cfg,
      hIni,
      hFim,
      compPeca,
      xOff,
      mostrarArestas
    );

    // Tampa Lado A apenas na primeira peça (extremidade frontal)
    if (i === 0 && cfg.tampaA) {
      adicionarTampa(pecaGroup, halfW, hIni, hDir, zA, mostrarArestas);
    }

    // Tampa Lado B apenas na última peça (extremidade traseira)
    if (i === n - 1 && cfg.tampaB) {
      adicionarTampa(pecaGroup, halfW, hFim, hDir, zB, mostrarArestas);
    }

    // Luvas de saída
    if (listaSaidas.length > 0) {
      if (i === 0 && listaSaidas[0]) {
        adicionarLuvaVisual(pecaGroup, listaSaidas[0], zA - Math.min(0.25, compPeca * 0.2), mostrarArestas);
      }
      if (i === n - 1 && listaSaidas.length > 1) {
        adicionarLuvaVisual(pecaGroup, listaSaidas[1], zB + Math.min(0.25, compPeca * 0.2), mostrarArestas);
      }
    }

    calhaGroup.add(pecaGroup);

    // Âncora de comprimento de cada peça
    const compFmt = compPeca.toFixed(2).replace(".", ",") + " metros";
    const ladoX = i === 0 ? -halfW : halfW + (cfg.abaParaDentro ? 0 : aba);
    const offsetTextoX = i === 0 ? -0.26 : 0.26;
    ancorasCotas.push({
      ponto3D: new THREE.Vector3(xOff + ladoX, 0.04, 0),
      offset2D: { x: offsetTextoX * 140, y: 0 },
      texto: compFmt,
      tipo: "cota"
    });

    // Etiquetas LADO A e LADO B + medidas do perfil
    if (i === 0) {
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff, 0, zA),
        offset2D: { x: 0, y: 36 },
        texto: cfg.tampaA ? "LADO A (C/ TAMPA)" : "LADO A (ABERTO)",
        tipo: "lado"
      });

      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff - halfW, hIni / 2, zA),
        offset2D: { x: -58, y: 0 },
        texto: `${calc.hEsqA} cm`,
        tipo: "medida"
      });

      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff, 0, zA),
        offset2D: { x: -42, y: 18 },
        texto: `${cfg.fundoCm} cm`,
        tipo: "medida"
      });

      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff + halfW, hDir / 2, zA),
        offset2D: { x: 52, y: 6 },
        texto: `${cfg.paredeDirCm} cm`,
        tipo: "medida"
      });

      if (cfg.abaCm > 0) {
        const abaMidX = cfg.abaParaDentro ? halfW - aba / 2 : halfW + aba / 2;
        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff + abaMidX, hDir, zA),
          offset2D: { x: 45, y: -26 },
          texto: `${cfg.abaCm} cm`,
          tipo: "medida"
        });
      }
    }

    if (i === n - 1) {
      const labelB = cfg.tampaB ? "LADO B (C/ TAMPA)" : "LADO B (ABERTO)";
      const extraQueda = calc.temQueda ? ` • ${calc.hEsqB} cm` : "";
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff, hFim, zB),
        offset2D: { x: 55, y: -28 },
        texto: labelB + extraQueda,
        tipo: "lado"
      });
    }
  }

  // Enquadra câmera automaticamente na primeira renderização ou mudança brusca
  ajustarCamera("iso", calc.comprimentoPecaM);
}

function ajustarCamera(vista, compPeca = 3.5) {
  const dist = Math.max(2.2, compPeca * 0.92);
  controls.target.set(0, 0.1, 0);

  if (vista === "iso") {
    camera.position.set(dist * 0.45, dist * 0.48, dist * 0.95);
  } else if (vista === "ladoA") {
    camera.position.set(0, 0.16, dist * 0.72);
  } else if (vista === "ladoB") {
    camera.position.set(0, 0.16, -dist * 0.72);
  } else if (vista === "top") {
    camera.position.set(0, dist * 1.15, 0.01);
  }
  controls.update();
}

function desenharOverlay2D() {
  const w = overlayCanvas.width;
  const h = overlayCanvas.height;
  ctx2d.clearRect(0, 0, w, h);

  if (!document.getElementById("chkCotas").checked) return;

  const dpr = renderer.getPixelRatio();
  ctx2d.save();
  ctx2d.scale(dpr, dpr);

  const viewW = w / dpr;
  const viewH = h / dpr;

  ancorasCotas.forEach((item) => {
    const proj = item.ponto3D.clone().project(camera);
    if (proj.z > 1) return;

    const sx = (proj.x * 0.5 + 0.5) * viewW;
    const sy = (-proj.y * 0.5 + 0.5) * viewH;

    const tx = sx + item.offset2D.x;
    const ty = sy + item.offset2D.y;

    // Linha de chamada estilo SketchUp
    ctx2d.strokeStyle = "#334155";
    ctx2d.lineWidth = 1.1;
    ctx2d.beginPath();
    ctx2d.moveTo(sx, sy);
    ctx2d.lineTo(tx, ty);
    ctx2d.stroke();

    // Ponto na peça
    ctx2d.fillStyle = "#111827";
    ctx2d.beginPath();
    ctx2d.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx2d.fill();

    // Texto com fundo branco limpo
    ctx2d.font = item.tipo === "lado" ? "bold 12px Segoe UI, sans-serif" : "600 12px Segoe UI, sans-serif";
    const metrics = ctx2d.measureText(item.texto);
    const padX = 5;
    const boxW = metrics.width + padX * 2;
    const boxH = 18;

    ctx2d.fillStyle = item.tipo === "lado" ? "rgba(239, 246, 255, 0.94)" : "rgba(255, 255, 255, 0.92)";
    ctx2d.fillRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH);

    if (item.tipo === "lado") {
      ctx2d.strokeStyle = "#93c5fd";
      ctx2d.strokeRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH);
    }

    ctx2d.fillStyle = item.tipo === "lado" ? "#1e3a8a" : "#111827";
    ctx2d.textAlign = "center";
    ctx2d.textBaseline = "middle";
    ctx2d.fillText(item.texto, tx, ty);
  });

  ctx2d.restore();
}

function redimensionar() {
  const wrapper = document.getElementById("canvasWrapper");
  const w = wrapper.clientWidth;
  const h = wrapper.clientHeight;
  const dpr = renderer.getPixelRatio();

  renderer.setSize(w, h, false);
  overlayCanvas.width = Math.floor(w * dpr);
  overlayCanvas.height = Math.floor(h * dpr);

  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", redimensionar);

function animar() {
  requestAnimationFrame(animar);
  controls.update();
  renderer.render(scene, camera);
  desenharOverlay2D();
}

// ==========================================
// 5. INTERFACE E EXPORTAÇÃO PNG
// ==========================================
let ultimoResumoTexto = "";

function formatarBRL(val) {
  return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function atualizarTudo() {
  const cmd = document.getElementById("cmdInput").value;
  const paraf13 = parseInt(document.getElementById("inputParaf13").value, 10) || 0;
  const frete = parseFloat(document.getElementById("inputFrete").value) || 0;

  const cfg = parseComando(cmd);
  const calc = calcularProjeto(cfg, paraf13, frete);

  // Atualiza cards
  document.getElementById("infoPecas").textContent =
    `${calc.numPecas}x ${calc.comprimentoPecaM.toFixed(2).replace(".", ",")} m`;
  document.getElementById("infoDesenv").textContent = `${calc.desenvolvimentoCm} cm`;
  document.getElementById("infoMetragem").textContent =
    `${calc.metragemTotalBobina.toFixed(2).replace(".", ",")} m`;

  // Status e alertas
  const statusBadge = document.getElementById("statusBadge");
  const alertBox = document.getElementById("alertBox");
  if (calc.alerta) {
    statusBadge.textContent = "Atenção na medida";
    statusBadge.className = "status-warn";
    alertBox.textContent = calc.alerta;
    alertBox.classList.remove("hidden");
  } else {
    statusBadge.textContent = `Bobina ${calc.bobinaEscolhida.larguraCm} cm OK`;
    statusBadge.className = "status-ok";
    alertBox.classList.add("hidden");
  }

  // Tabela de orçamento
  const tbody = document.getElementById("orcamentoBody");
  tbody.innerHTML = "";
  calc.itens.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.codigo}</td>
      <td>${item.desc}</td>
      <td>${item.qtd.toFixed(item.un === "MT" ? 2 : 0).replace(".", ",")} ${item.un}</td>
      <td>${formatarBRL(item.unit)}</td>
      <td><strong>${formatarBRL(item.total)}</strong></td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("subtotalProdutos").textContent = formatarBRL(calc.subtotalProdutos);
  document.getElementById("valorFrete").textContent = formatarBRL(calc.freteValor);
  document.getElementById("totalGeral").textContent = formatarBRL(calc.totalGeral);

  // Texto pronto para copiar
  const linhasTexto = [
    `*ORÇAMENTO CALHA GALVANIZADA*`,
    `Peças: ${calc.numPecas}x de ${calc.comprimentoPecaM.toFixed(2).replace(".", ",")}m (Total: ${cfg.comprimentoM.toFixed(2).replace(".", ",")}m)`,
    `Corte/Dobras: ${calc.hEsqA}cm x ${cfg.fundoCm}cm x ${cfg.paredeDirCm}cm` +
      (cfg.abaCm > 0 ? ` x ${cfg.abaCm}cm` : "") +
      (calc.temQueda ? ` (queda até ${calc.hEsqB}cm)` : ""),
    `Tampas: ${cfg.tampaA && cfg.tampaB ? "Lado A e Lado B" : cfg.tampaA ? "Somente Lado A" : cfg.tampaB ? "Somente Lado B" : "Sem tampas"}`,
    ``,
    ...calc.itens.map(
      (i) => `• [${i.codigo}] ${i.desc}: ${i.qtd.toFixed(i.un === "MT" ? 2 : 0).replace(".", ",")} ${i.un} — ${formatarBRL(i.total)}`
    ),
    ``,
    `Frete: ${formatarBRL(calc.freteValor)}`,
    `*Total Estimado: ${formatarBRL(calc.totalGeral)}*`
  ];
  ultimoResumoTexto = linhasTexto.join("
");

  reconstruir3D(cfg, calc);
}

function exportarPNG() {
  // Garante frame atualizado
  renderer.render(scene, camera);
  desenharOverlay2D();

  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = threeCanvas.width;
  finalCanvas.height = threeCanvas.height;
  const fctx = finalCanvas.getContext("2d");

  // Fundo branco sólido + render 3D + camada de cotas 2D
  fctx.fillStyle = "#ffffff";
  fctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
  fctx.drawImage(threeCanvas, 0, 0);
  fctx.drawImage(overlayCanvas, 0, 0);

  const link = document.createElement("a");
  link.download = `calha-3d-${Date.now()}.png`;
  link.href = finalCanvas.toDataURL("image/png");
  link.click();
}

// Eventos
document.getElementById("btnGerar").addEventListener("click", atualizarTudo);
document.getElementById("cmdInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") atualizarTudo();
});
document.getElementById("inputParaf13").addEventListener("input", atualizarTudo);
document.getElementById("inputFrete").addEventListener("input", atualizarTudo);
document.getElementById("btnExportar").addEventListener("click", exportarPNG);

document.querySelectorAll(".preset-chip").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById("cmdInput").value = btn.dataset.cmd;
    atualizarTudo();
  });
});

document.querySelectorAll("[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const cmd = parseComando(document.getElementById("cmdInput").value);
    const calc = calcularProjeto(cmd, 0, 0);
    ajustarCamera(btn.dataset.view, calc.comprimentoPecaM);
  });
});

document.getElementById("btnCopiarTexto").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(ultimoResumoTexto);
    const btn = document.getElementById("btnCopiarTexto");
    const orig = btn.textContent;
    btn.textContent = "Copiado para a área de transferência!";
    setTimeout(() => (btn.textContent = orig), 2000);
  } catch {
    alert(ultimoResumoTexto);
  }
});

// Inicialização
redimensionar();
atualizarTudo();
animar();
