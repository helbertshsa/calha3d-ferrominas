import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ==========================================
// 1. TABELA DE MATERIAIS (FERROMINAS)
// ==========================================
const BOBINAS = [
  { larguraM: 0.20, codigo: "001924", desc: "BOBINA GALVANIZADA 0,20 CM (#0,40) 0,6KG/MT", preco: 12.50 },
  { larguraM: 0.25, codigo: "002716", desc: "BOBINA GALVANIZADA 0,25 CM - 0,38 (0,95 KG/MT)", preco: 13.90 },
  { larguraM: 0.30, codigo: "002156", desc: "BOBINA GALVANIZADA 0,30 CM 0,38MM (0,9KG/MT)", preco: 16.50 },
  { larguraM: 0.40, codigo: "001386", desc: "BOBINA GALVANIZADA 0,40CM #0,40mm (1,3 KG/MT)", preco: 22.60 },
  { larguraM: 0.50, codigo: "002637", desc: "BOBINA GALVANIZADA 0,50 CM - 0,40 (1,50 KG)", preco: 28.20 },
  { larguraM: 0.60, codigo: "001650", desc: "BOBINA GALVANIZADA 0,60CM # 0,40mm (1,9KG/M)", preco: 35.20 },
  { larguraM: 0.70, codigo: "002301", desc: "BOBINA GALVANIZADA 0,70 CM 0,40 (2,66KG/MT)", preco: 39.90 },
  { larguraM: 0.80, codigo: "002300", desc: "BOBINA GALVANIZADA 0,80CM 0,40mm (2,4KG/MT)", preco: 42.60 },
  { larguraM: 1.00, codigo: "001703", desc: "BOBINA GALVANIZADA 1 MT 0,40 (3,1KG/MT)", preco: 52.90 },
  { larguraM: 1.20, codigo: "033683", desc: "BOBINA GALVANIZADA 1,20 CM 0,43", preco: 59.80 }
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

function lerNumOpcional(id, fallback) {
  const raw = document.getElementById(id).value.trim();
  if (raw === "") return fallback;
  const val = parseFloat(raw);
  return isNaN(val) ? fallback : val;
}

function lerSentidoOpcional(id, fallback) {
  const val = document.getElementById(id).value;
  return val === "igual" ? fallback : val;
}

// ==========================================
// 2. LEITURA DOS CAMPOS EM METROS (LADO A E LADO B)
// ==========================================
function lerCampos() {
  const comprimentoM = Math.max(0.2, parseFloat(document.getElementById("compM").value) || 7.0);

  const abaEsqAM = Math.max(0, parseFloat(document.getElementById("abaEsqAM").value) || 0);
  const sentidoAbaEsqA = document.getElementById("sentidoAbaEsqA").value;
  const paredeEsqAM = Math.max(0.01, parseFloat(document.getElementById("esqAM").value) || 0.20);
  const fundoAM = Math.max(0.05, parseFloat(document.getElementById("fundoAM").value) || 0.30);
  const paredeDirAM = Math.max(0.01, parseFloat(document.getElementById("dirAM").value) || 0.15);
  const abaDirAM = Math.max(0, parseFloat(document.getElementById("abaDirAM").value) || 0);
  const sentidoAbaDirA = document.getElementById("sentidoAbaDirA").value;

  const abaEsqBM = Math.max(0, lerNumOpcional("abaEsqBM", abaEsqAM));
  const sentidoAbaEsqB = lerSentidoOpcional("sentidoAbaEsqB", sentidoAbaEsqA);
  const paredeEsqBM = Math.max(0.01, lerNumOpcional("esqBM", paredeEsqAM));
  const fundoBM = Math.max(0.05, lerNumOpcional("fundoBM", fundoAM));
  const paredeDirBM = Math.max(0.01, lerNumOpcional("dirBM", paredeDirAM));
  const abaDirBM = Math.max(0, lerNumOpcional("abaDirBM", abaDirAM));
  const sentidoAbaDirB = lerSentidoOpcional("sentidoAbaDirB", sentidoAbaDirA);

  const tampasSel = document.getElementById("tampasSel").value;
  const tampaA = tampasSel === "AB" || tampasSel === "A";
  const tampaB = tampasSel === "AB" || tampasSel === "B";

  const diam = parseInt(document.getElementById("saidaDiam").value, 10) || 0;
  const qtdSaida = Math.max(0, parseInt(document.getElementById("saidaQtd").value, 10) || 0);
  const saidas = diam > 0 && qtdSaida > 0 ? [{ qtd: qtdSaida, diametro: diam }] : [];

  const paraf13Qtd = Math.max(0, parseInt(document.getElementById("inputParaf13").value, 10) || 0);
  const freteValor = Math.max(0, parseFloat(document.getElementById("inputFrete").value) || 0);

  return {
    comprimentoM,
    ladoA: {
      abaEsqM: abaEsqAM,
      sentidoEsq: sentidoAbaEsqA,
      paredeEsqM: paredeEsqAM,
      fundoM: fundoAM,
      paredeDirM: paredeDirAM,
      abaDirM: abaDirAM,
      sentidoDir: sentidoAbaDirA
    },
    ladoB: {
      abaEsqM: abaEsqBM,
      sentidoEsq: sentidoAbaEsqB,
      paredeEsqM: paredeEsqBM,
      fundoM: fundoBM,
      paredeDirM: paredeDirBM,
      abaDirM: abaDirBM,
      sentidoDir: sentidoAbaDirB
    },
    tampaA,
    tampaB,
    saidas,
    paraf13Qtd,
    freteValor
  };
}

// ==========================================
// 3. CÁLCULO DE MATERIAL E ORÇAMENTO
// ==========================================
function calcularProjeto(cfg) {
  const a = cfg.ladoA;
  const b = cfg.ladoB;

  const temQueda =
    Math.abs(b.abaEsqM - a.abaEsqM) > 0.001 ||
    Math.abs(b.paredeEsqM - a.paredeEsqM) > 0.001 ||
    Math.abs(b.fundoM - a.fundoM) > 0.001 ||
    Math.abs(b.paredeDirM - a.paredeDirM) > 0.001 ||
    Math.abs(b.abaDirM - a.abaDirM) > 0.001 ||
    b.sentidoEsq !== a.sentidoEsq ||
    b.sentidoDir !== a.sentidoDir;

  const desenvA = a.abaEsqM + a.paredeEsqM + a.fundoM + a.paredeDirM + a.abaDirM;
  const desenvB = b.abaEsqM + b.paredeEsqM + b.fundoM + b.paredeDirM + b.abaDirM;
  const desenvolvimentoM = Math.round(Math.max(desenvA, desenvB) * 100) / 100;

  const bobinaExata = BOBINAS.find((bob) => Math.abs(bob.larguraM - desenvolvimentoM) < 0.005);
  const bobinaEscolhida =
    bobinaExata || BOBINAS.find((bob) => bob.larguraM >= desenvolvimentoM) || BOBINAS[BOBINAS.length - 1];

  const alturaTampaAM = cfg.tampaA ? Math.max(a.paredeEsqM, a.paredeDirM) : 0;
  const alturaTampaBM = cfg.tampaB ? Math.max(b.paredeEsqM, b.paredeDirM) : 0;
  const somaTampasM = alturaTampaAM + alturaTampaBM;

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

  const itens = [
    {
      codigo: bobinaEscolhida.codigo,
      desc: bobinaEscolhida.desc,
      qtd: metragemTotalBobina,
      un: "MT",
      unit: bobinaEscolhida.preco,
      total: metragemTotalBobina * bobinaEscolhida.preco
    }
  ];

  const servicoDobra = temQueda ? SERVICOS_E_ACESSORIOS.dobraQueda : SERVICOS_E_ACESSORIOS.dobraSimples;
  itens.push({
    codigo: servicoDobra.codigo,
    desc: servicoDobra.desc,
    qtd: metragemTotalBobina,
    un: "MT",
    unit: servicoDobra.preco,
    total: metragemTotalBobina * servicoDobra.preco
  });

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

  if (cfg.paraf13Qtd > 0) {
    itens.push({
      codigo: SERVICOS_E_ACESSORIOS.paraf13.codigo,
      desc: SERVICOS_E_ACESSORIOS.paraf13.desc,
      qtd: cfg.paraf13Qtd,
      un: "UN",
      unit: SERVICOS_E_ACESSORIOS.paraf13.preco,
      total: cfg.paraf13Qtd * SERVICOS_E_ACESSORIOS.paraf13.preco
    });
  }

  if (cfg.tampaA || cfg.tampaB || cfg.saidas.length > 0) {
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
  const totalGeral = subtotalProdutos + cfg.freteValor;

  let alerta = null;
  if (desenvolvimentoM > 1.20) {
    alerta = `Soma das dobras ${desenvolvimentoM.toFixed(2).replace(".", ",")} m acima da bobina máxima (1,20 m).`;
  } else if (!bobinaExata) {
    alerta = `Soma das dobras = ${desenvolvimentoM.toFixed(2).replace(".", ",")} m. Selecionada bobina de ${bobinaEscolhida.larguraM.toFixed(2).replace(".", ",")} m.`;
  }

  return {
    temQueda,
    desenvolvimentoM,
    bobinaExata: Boolean(bobinaExata),
    bobinaEscolhida,
    numPecas,
    comprimentoPecaM,
    metragemTotalBobina,
    itens,
    subtotalProdutos,
    totalGeral,
    alerta
  };
}

// ==========================================
// 4. THREE.JS + OVERLAY 2D
// ==========================================
const threeCanvas = document.getElementById("threeCanvas");
const overlayCanvas = document.getElementById("overlayCanvas");
const ctx2d = overlayCanvas.getContext("2d");
const fallbackBox = document.getElementById("fallbackBox");

let renderer = null;
let scene = null;
let camera = null;
let controls = null;
let calhaGroup = null;
let matChapa = null;
let matLuva = null;
let ancorasCotas = [];
let webglOk = true;

try {
  renderer = new THREE.WebGLRenderer({
    canvas: threeCanvas,
    antialias: true,
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0xffffff, 1);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);

  camera = new THREE.PerspectiveCamera(38, 1, 0.05, 100);
  camera.position.set(1.35, 1.15, 2.35);

  controls = new OrbitControls(camera, threeCanvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c2cc, 1.25));
  const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.1);
  dirLight1.position.set(3, 5, 4);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0xdbeafe, 0.55);
  dirLight2.position.set(-4, 2, -3);
  scene.add(dirLight2);

  matChapa = new THREE.MeshStandardMaterial({
    color: 0xd5dce3,
    metalness: 0.35,
    roughness: 0.48,
    side: THREE.DoubleSide
  });

  matLuva = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.1,
    roughness: 0.4
  });

  calhaGroup = new THREE.Group();
  scene.add(calhaGroup);
} catch (err) {
  webglOk = false;
  fallbackBox.textContent = "Não foi possível iniciar o WebGL 3D neste navegador: " + err.message;
  fallbackBox.classList.remove("hidden");
}

function limparGrupo(grupo) {
  if (!grupo) return;
  while (grupo.children.length > 0) {
    const obj = grupo.children[0];
    if (obj.geometry) obj.geometry.dispose();
    grupo.remove(obj);
  }
}

function addQuad(pos, p0, p1, p2, p3) {
  pos.push(
    p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z,
    p0.x, p0.y, p0.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z
  );
}

function pontosPerfil(lado, zPos) {
  const halfW = lado.fundoM / 2;
  const hEsq = lado.paredeEsqM;
  const hDir = lado.paredeDirM;
  const abaE = lado.abaEsqM;
  const abaD = lado.abaDirM;

  const pBotEsq = new THREE.Vector3(-halfW, 0, zPos);
  const pTopEsq = new THREE.Vector3(-halfW, hEsq, zPos);
  const pBotDir = new THREE.Vector3(halfW, 0, zPos);
  const pTopDir = new THREE.Vector3(halfW, hDir, zPos);

  const pAbaEsq =
    abaE > 0.001
      ? new THREE.Vector3(lado.sentidoEsq === "dentro" ? -halfW + abaE : -halfW - abaE, hEsq, zPos)
      : pTopEsq.clone();

  const pAbaDir =
    abaD > 0.001
      ? new THREE.Vector3(lado.sentidoDir === "dentro" ? halfW - abaD : halfW + abaD, hDir, zPos)
      : pTopDir.clone();

  return { pAbaEsq, pTopEsq, pBotEsq, pBotDir, pTopDir, pAbaDir, halfW, hEsq, hDir, abaE, abaD };
}

function criarMalhaPeca(ladoIni, ladoFim, compM, xOffset, mostrarArestas) {
  const pecaGroup = new THREE.Group();
  pecaGroup.position.x = xOffset;

  const zA = compM / 2;
  const zB = -compM / 2;
  const pA = pontosPerfil(ladoIni, zA);
  const pB = pontosPerfil(ladoFim, zB);

  const pos = [];
  if (ladoIni.abaEsqM > 0.001 || ladoFim.abaEsqM > 0.001) {
    addQuad(pos, pA.pAbaEsq, pA.pTopEsq, pB.pTopEsq, pB.pAbaEsq);
  }
  addQuad(pos, pA.pTopEsq, pA.pBotEsq, pB.pBotEsq, pB.pTopEsq);
  addQuad(pos, pA.pBotEsq, pA.pBotDir, pB.pBotDir, pB.pBotEsq);
  addQuad(pos, pA.pBotDir, pA.pTopDir, pB.pTopDir, pB.pBotDir);
  if (ladoIni.abaDirM > 0.001 || ladoFim.abaDirM > 0.001) {
    addQuad(pos, pA.pTopDir, pA.pAbaDir, pB.pAbaDir, pB.pTopDir);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geom.computeVertexNormals();
  pecaGroup.add(new THREE.Mesh(geom, matChapa));

  if (mostrarArestas) {
    pecaGroup.add(
      new THREE.LineSegments(new THREE.EdgesGeometry(geom, 15), new THREE.LineBasicMaterial({ color: 0x111827 }))
    );
  }

  return { pecaGroup, pA, pB, zA, zB };
}

function adicionarTampa(pecaGroup, p, mostrarArestas) {
  const pos = [];
  addQuad(pos, p.pBotEsq, p.pBotDir, p.pTopDir, p.pTopEsq);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geom.computeVertexNormals();
  pecaGroup.add(new THREE.Mesh(geom, matChapa));
  if (mostrarArestas) {
    pecaGroup.add(
      new THREE.LineSegments(new THREE.EdgesGeometry(geom, 15), new THREE.LineBasicMaterial({ color: 0x111827 }))
    );
  }
}

function adicionarLuva(pecaGroup, diametroMm, zPos, mostrarArestas) {
  const raio = diametroMm / 1000 / 2;
  const altura = 0.08;
  const geom = new THREE.CylinderGeometry(raio, raio, altura, 24);
  const mesh = new THREE.Mesh(geom, matLuva);
  mesh.position.set(0, -altura / 2, zPos);
  pecaGroup.add(mesh);
  if (mostrarArestas) {
    const line = new THREE.LineSegments(
      new THREE.EdgesGeometry(geom, 25),
      new THREE.LineBasicMaterial({ color: 0x334155 })
    );
    line.position.copy(mesh.position);
    pecaGroup.add(line);
  }
}

function interpolarLado(a, b, t) {
  return {
    abaEsqM: a.abaEsqM + (b.abaEsqM - a.abaEsqM) * t,
    sentidoEsq: t < 0.5 ? a.sentidoEsq : b.sentidoEsq,
    paredeEsqM: a.paredeEsqM + (b.paredeEsqM - a.paredeEsqM) * t,
    fundoM: a.fundoM + (b.fundoM - a.fundoM) * t,
    paredeDirM: a.paredeDirM + (b.paredeDirM - a.paredeDirM) * t,
    abaDirM: a.abaDirM + (b.abaDirM - a.abaDirM) * t,
    sentidoDir: t < 0.5 ? a.sentidoDir : b.sentidoDir
  };
}

function ajustarCamera(vista, compPeca = 3.5) {
  if (!webglOk) return;
  const dist = Math.max(2.2, compPeca * 0.92);
  controls.target.set(0, 0.1, 0);
  if (vista === "iso") camera.position.set(dist * 0.45, dist * 0.48, dist * 0.95);
  else if (vista === "ladoA") camera.position.set(0, 0.16, dist * 0.72);
  else if (vista === "ladoB") camera.position.set(0, 0.16, -dist * 0.72);
  else if (vista === "top") camera.position.set(0, dist * 1.15, 0.01);
  controls.update();
}

function reconstruir3D(cfg, calc) {
  if (!webglOk) return;
  limparGrupo(calhaGroup);
  ancorasCotas = [];

  const mostrarArestas = document.getElementById("chkArestas").checked;
  const n = calc.numPecas;
  const compPeca = calc.comprimentoPecaM;
  const maxLargura = Math.max(
    cfg.ladoA.fundoM + cfg.ladoA.abaEsqM + cfg.ladoA.abaDirM,
    cfg.ladoB.fundoM + cfg.ladoB.abaEsqM + cfg.ladoB.abaDirM
  );
  const espacamentoX = maxLargura + 0.34;
  const startX = -((n - 1) * espacamentoX) / 2;

  const listaSaidas = [];
  cfg.saidas.forEach((s) => {
    for (let i = 0; i < s.qtd; i++) listaSaidas.push(s.diametro);
  });

  for (let i = 0; i < n; i++) {
    const ladoIni = interpolarLado(cfg.ladoA, cfg.ladoB, i / n);
    const ladoFim = interpolarLado(cfg.ladoA, cfg.ladoB, (i + 1) / n);
    const xOff = startX + i * espacamentoX;

    const { pecaGroup, pA, pB, zA, zB } = criarMalhaPeca(ladoIni, ladoFim, compPeca, xOff, mostrarArestas);

    if (i === 0 && cfg.tampaA) adicionarTampa(pecaGroup, pA, mostrarArestas);
    if (i === n - 1 && cfg.tampaB) adicionarTampa(pecaGroup, pB, mostrarArestas);

    if (listaSaidas.length > 0) {
      if (i === 0 && listaSaidas[0]) adicionarLuva(pecaGroup, listaSaidas[0], zA - Math.min(0.25, compPeca * 0.2), mostrarArestas);
      if (i === n - 1 && listaSaidas.length > 1) adicionarLuva(pecaGroup, listaSaidas[1], zB + Math.min(0.25, compPeca * 0.2), mostrarArestas);
    }

    calhaGroup.add(pecaGroup);

    const ladoX = i === 0 ? -pA.halfW : pA.halfW;
    ancorasCotas.push({
      ponto3D: new THREE.Vector3(xOff + ladoX, 0.04, 0),
      offset2D: { x: i === 0 ? -38 : 38, y: 0 },
      texto: `${compPeca.toFixed(2).replace(".", ",")} m`,
      tipo: "cota"
    });

    if (i === 0) {
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff, 0, zA),
        offset2D: { x: 0, y: 36 },
        texto: cfg.tampaA ? "LADO A (TAMPA)" : "LADO A (ABERTO)",
        tipo: "lado"
      });
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff - pA.halfW, pA.hEsq / 2, zA),
        offset2D: { x: -58, y: 0 },
        texto: `${cfg.ladoA.paredeEsqM.toFixed(2).replace(".", ",")} m`,
        tipo: "medida"
      });
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff, 0, zA),
        offset2D: { x: -42, y: 18 },
        texto: `${cfg.ladoA.fundoM.toFixed(2).replace(".", ",")} m`,
        tipo: "medida"
      });
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff + pA.halfW, pA.hDir / 2, zA),
        offset2D: { x: 52, y: 6 },
        texto: `${cfg.ladoA.paredeDirM.toFixed(2).replace(".", ",")} m`,
        tipo: "medida"
      });
    }

    if (i === n - 1) {
      const labelB = cfg.tampaB ? "LADO B (TAMPA)" : "LADO B (ABERTO)";
      const extraQueda = calc.temQueda ? ` • ${cfg.ladoB.paredeEsqM.toFixed(2).replace(".", ",")} m` : "";
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff, pB.hEsq, zB),
        offset2D: { x: 55, y: -28 },
        texto: labelB + extraQueda,
        tipo: "lado"
      });
    }
  }

  ajustarCamera("iso", calc.comprimentoPecaM);
}

function desenharOverlay2D() {
  if (!webglOk) return;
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

    ctx2d.strokeStyle = "#334155";
    ctx2d.lineWidth = 1.1;
    ctx2d.beginPath();
    ctx2d.moveTo(sx, sy);
    ctx2d.lineTo(tx, ty);
    ctx2d.stroke();

    ctx2d.fillStyle = "#111827";
    ctx2d.beginPath();
    ctx2d.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx2d.fill();

    ctx2d.font = item.tipo === "lado" ? "bold 12px Segoe UI, sans-serif" : "600 12px Segoe UI, sans-serif";
    const metrics = ctx2d.measureText(item.texto);
    const boxW = metrics.width + 10;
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
  if (!webglOk) return;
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
  if (!webglOk) return;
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
  const cfg = lerCampos();
  const calc = calcularProjeto(cfg);

  document.getElementById("infoPecas").textContent =
    `${calc.numPecas}x ${calc.comprimentoPecaM.toFixed(2).replace(".", ",")} m`;
  document.getElementById("infoDesenv").textContent =
    `${calc.desenvolvimentoM.toFixed(2).replace(".", ",")} m`;
  document.getElementById("infoMetragem").textContent =
    `${calc.metragemTotalBobina.toFixed(2).replace(".", ",")} m`;

  const statusBadge = document.getElementById("statusBadge");
  const alertBox = document.getElementById("alertBox");
  if (calc.alerta) {
    statusBadge.textContent = "Atenção na medida";
    statusBadge.className = "status-warn";
    alertBox.textContent = calc.alerta;
    alertBox.classList.remove("hidden");
  } else {
    statusBadge.textContent = `Bobina ${calc.bobinaEscolhida.larguraM.toFixed(2).replace(".", ",")} m OK`;
    statusBadge.className = "status-ok";
    alertBox.classList.add("hidden");
  }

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
  document.getElementById("valorFrete").textContent = formatarBRL(cfg.freteValor);
  document.getElementById("totalGeral").textContent = formatarBRL(calc.totalGeral);

  const a = cfg.ladoA;
  const b = cfg.ladoB;
  ultimoResumoTexto = [
    "*ORÇAMENTO CALHA GALVANIZADA*",
    `Peças: ${calc.numPecas}x de ${calc.comprimentoPecaM.toFixed(2).replace(".", ",")} m (Total: ${cfg.comprimentoM.toFixed(2).replace(".", ",")} m)`,
    `Lado A: ${a.abaEsqM.toFixed(2)} / ${a.paredeEsqM.toFixed(2)} / ${a.fundoM.toFixed(2)} / ${a.paredeDirM.toFixed(2)} / ${a.abaDirM.toFixed(2)} m`,
    `Lado B: ${b.abaEsqM.toFixed(2)} / ${b.paredeEsqM.toFixed(2)} / ${b.fundoM.toFixed(2)} / ${b.paredeDirM.toFixed(2)} / ${b.abaDirM.toFixed(2)} m`,
    "",
    ...calc.itens.map(
      (i) => `• [${i.codigo}] ${i.desc}: ${i.qtd.toFixed(i.un === "MT" ? 2 : 0).replace(".", ",")} ${i.un} — ${formatarBRL(i.total)}`
    ),
    "",
    `Frete: ${formatarBRL(cfg.freteValor)}`,
    `*Total Estimado: ${formatarBRL(calc.totalGeral)}*`
  ].join("
");

  reconstruir3D(cfg, calc);
}

function exportarPNG() {
  if (!webglOk) return;
  renderer.render(scene, camera);
  desenharOverlay2D();

  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = threeCanvas.width;
  finalCanvas.height = threeCanvas.height;
  const fctx = finalCanvas.getContext("2d");

  fctx.fillStyle = "#ffffff";
  fctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
  fctx.drawImage(threeCanvas, 0, 0);
  fctx.drawImage(overlayCanvas, 0, 0);

  const link = document.createElement("a");
  link.download = `calha-3d-${Date.now()}.png`;
  link.href = finalCanvas.toDataURL("image/png");
  link.click();
}

function copiarLadoAParaB() {
  document.getElementById("abaEsqBM").value = document.getElementById("abaEsqAM").value;
  document.getElementById("sentidoAbaEsqB").value = document.getElementById("sentidoAbaEsqA").value;
  document.getElementById("esqBM").value = document.getElementById("esqAM").value;
  document.getElementById("fundoBM").value = document.getElementById("fundoAM").value;
  document.getElementById("dirBM").value = document.getElementById("dirAM").value;
  document.getElementById("abaDirBM").value = document.getElementById("abaDirAM").value;
  document.getElementById("sentidoAbaDirB").value = document.getElementById("sentidoAbaDirA").value;
  atualizarTudo();
}

function aplicarPreset(preset) {
  if (preset === "lafaete") {
    document.getElementById("compM").value = "7.00";
    document.getElementById("abaEsqAM").value = "0.00";
    document.getElementById("sentidoAbaEsqA").value = "fora";
    document.getElementById("esqAM").value = "0.20";
    document.getElementById("fundoAM").value = "0.30";
    document.getElementById("dirAM").value = "0.15";
    document.getElementById("abaDirAM").value = "0.05";
    document.getElementById("sentidoAbaDirA").value = "fora";
    ["abaEsqBM", "esqBM", "fundoBM", "dirBM", "abaDirBM"].forEach((id) => {
      document.getElementById(id).value = "";
    });
    document.getElementById("sentidoAbaEsqB").value = "igual";
    document.getElementById("sentidoAbaDirB").value = "igual";
    document.getElementById("tampasSel").value = "AB";
    document.getElementById("saidaDiam").value = "100";
    document.getElementById("saidaQtd").value = "1";
    document.getElementById("inputParaf13").value = "40";
    document.getElementById("inputFrete").value = "10";
  } else if (preset === "queda") {
    document.getElementById("compM").value = "4.50";
    document.getElementById("abaEsqAM").value = "0.05";
    document.getElementById("sentidoAbaEsqA").value = "fora";
    document.getElementById("esqAM").value = "0.20";
    document.getElementById("fundoAM").value = "0.30";
    document.getElementById("dirAM").value = "0.15";
    document.getElementById("abaDirAM").value = "0.05";
    document.getElementById("sentidoAbaDirA").value = "fora";
    document.getElementById("abaEsqBM").value = "0.05";
    document.getElementById("sentidoAbaEsqB").value = "fora";
    document.getElementById("esqBM").value = "0.25";
    document.getElementById("fundoBM").value = "0.30";
    document.getElementById("dirBM").value = "0.15";
    document.getElementById("abaDirBM").value = "0.05";
    document.getElementById("sentidoAbaDirB").value = "fora";
    document.getElementById("tampasSel").value = "A";
    document.getElementById("saidaDiam").value = "100";
    document.getElementById("saidaQtd").value = "1";
  }
  atualizarTudo();
}

document.getElementById("btnAtualizar").addEventListener("click", atualizarTudo);
document.getElementById("btnExportar").addEventListener("click", exportarPNG);
document.getElementById("btnCopiarLadoA").addEventListener("click", copiarLadoAParaB);
document.getElementById("btnPresetLafaete").addEventListener("click", () => aplicarPreset("lafaete"));
document.getElementById("btnPresetQueda").addEventListener("click", () => aplicarPreset("queda"));

[
  "compM", "abaEsqAM", "sentidoAbaEsqA", "esqAM", "fundoAM", "dirAM", "abaDirAM", "sentidoAbaDirA",
  "abaEsqBM", "sentidoAbaEsqB", "esqBM", "fundoBM", "dirBM", "abaDirBM", "sentidoAbaDirB",
  "tampasSel", "saidaDiam", "saidaQtd", "inputParaf13", "inputFrete"
].forEach((id) => {
  document.getElementById(id).addEventListener("change", atualizarTudo);
});

document.querySelectorAll("[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const calc = calcularProjeto(lerCampos());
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

redimensionar();
atualizarTudo();
animar();
