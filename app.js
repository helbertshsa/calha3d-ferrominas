// Botão de teste imediato (roda mesmo se o Three.js falhar)
(function registrarTesteJS() {
  const btnTeste = document.getElementById("btnTesteJS");
  if (btnTeste) {
    btnTeste.addEventListener("click", function () {
      alert("JavaScript está ativo! Three carregado: " + (typeof window.THREE !== "undefined"));
    });
  }
})();

window.addEventListener("DOMContentLoaded", function () {
  const THREE = window.THREE;
  const fallbackBox = document.getElementById("fallbackBox");

  function mostrarErro3D(msg) {
    console.error("[Calha3D]", msg);
    if (fallbackBox) {
      fallbackBox.textContent = msg;
      fallbackBox.classList.remove("hidden");
    }
  }

  // ==========================================
  // 1. TABELA DE MATERIAIS (CARREGADA DE tabela-precos.js)
  // ==========================================
  const TABELA_PADRAO = {
    bobinas: [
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
    ],
    servicos: {
      dobraSimples: { codigo: "033479", desc: "DOBRA CALHA METRO LINEAR", preco: 12.00 },
      dobraQueda:   { codigo: "035368", desc: "DOBRA CALHA COM QUEDA OU MAIS DE UMA DOBRA MT", preco: 14.00 }
    },
    acessorios: {
      pu40:    { codigo: "036074", desc: "PU 40 ARGACON CARTUCHO CINZA 400G", preco: 21.90 },
      paraf19: { codigo: "033574", desc: "PAR AUTO BROC 4,2X19 PB FLANGE", preco: 0.15 },
      paraf13: { codigo: "001676", desc: "PAR AUTO BROC 4,2X13 PONTA BROCA FLANG", preco: 0.10 }
    },
    luvas: {
      75:  { codigo: "033221", desc: "AG LUVA SOLD 75MM KRONA", preco: 35.90, parafusos: 4 },
      100: { codigo: "001939", desc: "ESG LUVA 100MM KRONA/FORTLEV", preco: 9.10, parafusos: 4 },
      150: { codigo: "033565", desc: "ESG LUVA 150MM PLASTILIT", preco: 44.90, parafusos: 10 }
    }
  };

  const TABELA = window.TABELA_PRECOS || TABELA_PADRAO;
  const BOBINAS = TABELA.bobinas;
  const SERVICOS_E_ACESSORIOS = {
    dobraSimples: TABELA.servicos.dobraSimples,
    dobraQueda:   TABELA.servicos.dobraQueda,
    pu40:         TABELA.acessorios.pu40,
    paraf19:      TABELA.acessorios.paraf19,
    paraf13:      TABELA.acessorios.paraf13,
    luvas:        TABELA.luvas
  };

  function formatarCM(metros) {
    const cm = Math.round(metros * 1000) / 10;
    const texto = Number.isInteger(cm) ? String(cm) : cm.toFixed(1).replace(".", ",");
    return `${texto} cm`;
  }

  function formatarM(metros) {
    return `${metros.toFixed(2).replace(".", ",")} m`;
  }

  // ==========================================
  // LISTA CONFIGURÁVEL DE SAÍDAS POR ITEM
  // ==========================================
  let saidasConfig = [
    {
      id: 1,
      diametro: 100,
      montagem: "fundo",   // "fundo" | "tampa"
      lado: "B",           // "A" | "B"
      distanciaM: 0.25,    // distância da borda da saída até o final da calha (quando fundo)
      deslocDir: "nenhum", // "nenhum" | "esquerda" | "direita"
      deslocM: 0.00
    }
  ];
  let proximoIdSaida = 2;

  function renderizarSaidasUI() {
    const container = document.getElementById("saidasLista");
    if (!container) return;
    container.innerHTML = "";

    if (saidasConfig.length === 0) {
      const vazio = document.createElement("div");
      vazio.className = "saida-vazio";
      vazio.textContent = "Nenhuma saída adicionada. Clique em '+ Adicionar saída' para incluir luvas.";
      container.appendChild(vazio);
      return;
    }

    saidasConfig.forEach((s, idx) => {
      const row = document.createElement("div");
      row.className = "saida-row";
      const ehTampa = s.montagem === "tampa";

      row.innerHTML = `
        <label>
          Diâmetro
          <select data-idx="${idx}" data-campo="diametro">
            <option value="75" ${s.diametro === 75 ? "selected" : ""}>75 mm</option>
            <option value="100" ${s.diametro === 100 ? "selected" : ""}>100 mm</option>
            <option value="150" ${s.diametro === 150 ? "selected" : ""}>150 mm</option>
          </select>
        </label>

        <label>
          Montagem
          <select data-idx="${idx}" data-campo="montagem">
            <option value="fundo" ${s.montagem === "fundo" ? "selected" : ""}>Fundo da calha</option>
            <option value="tampa" ${s.montagem === "tampa" ? "selected" : ""}>Na tampa</option>
          </select>
        </label>

        <label>
          ${ehTampa ? "Tampa" : "Lado ref."}
          <select data-idx="${idx}" data-campo="lado">
            <option value="A" ${s.lado === "A" ? "selected" : ""}>Lado A</option>
            <option value="B" ${s.lado === "B" ? "selected" : ""}>Lado B</option>
          </select>
        </label>

        <label>
          Dist. final (m)
          <input type="number" step="0.01" min="0" value="${s.distanciaM}" ${ehTampa ? "disabled" : ""} data-idx="${idx}" data-campo="distanciaM" placeholder="Ex: 0.25" />
        </label>

        <label>
          Desloc. horiz.
          <select data-idx="${idx}" data-campo="deslocDir">
            <option value="nenhum" ${s.deslocDir === "nenhum" ? "selected" : ""}>Centro</option>
            <option value="esquerda" ${s.deslocDir === "esquerda" ? "selected" : ""}>Esquerda</option>
            <option value="direita" ${s.deslocDir === "direita" ? "selected" : ""}>Direita</option>
          </select>
        </label>

        <label>
          Dist. desloc. (m)
          <input type="number" step="0.01" min="0" value="${s.deslocM}" ${s.deslocDir === "nenhum" ? "disabled" : ""} data-idx="${idx}" data-campo="deslocM" placeholder="0.00" />
        </label>

        <button type="button" class="btn danger" data-remove="${idx}" title="Remover saída">Remover</button>
      `;

      container.appendChild(row);
    });

    container.querySelectorAll("select[data-idx], input[data-idx]").forEach((el) => {
      el.addEventListener("change", function () {
        const idx = parseInt(el.dataset.idx, 10);
        const campo = el.dataset.campo;
        const item = saidasConfig[idx];
        if (!item) return;

        if (campo === "diametro") item.diametro = parseInt(el.value, 10) || 100;
        else if (campo === "montagem") {
          item.montagem = el.value;
          renderizarSaidasUI();
        } else if (campo === "lado") item.lado = el.value;
        else if (campo === "distanciaM") item.distanciaM = Math.max(0, parseFloat(el.value) || 0);
        else if (campo === "deslocDir") {
          item.deslocDir = el.value;
          if (item.deslocDir === "nenhum") item.deslocM = 0;
          renderizarSaidasUI();
        } else if (campo === "deslocM") item.deslocM = Math.max(0, parseFloat(el.value) || 0);

        atualizarTudo();
      });
    });

    container.querySelectorAll("button[data-remove]").forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(btn.dataset.remove, 10);
        saidasConfig.splice(idx, 1);
        renderizarSaidasUI();
        atualizarTudo();
      });
    });
  }

  function lerNumOpcional(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    const raw = el.value.trim();
    if (raw === "") return fallback;
    const val = parseFloat(raw);
    return isNaN(val) ? fallback : val;
  }

  function lerSentidoOpcional(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    return el.value === "igual" ? fallback : el.value;
  }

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

    const paraf13Qtd = Math.max(0, parseInt(document.getElementById("inputParaf13").value, 10) || 0);

    return {
      comprimentoM,
      ladoA: {
        abaEsqM: abaEsqAM, sentidoEsq: sentidoAbaEsqA,
        paredeEsqM: paredeEsqAM, fundoM: fundoAM, paredeDirM: paredeDirAM,
        abaDirM: abaDirAM, sentidoDir: sentidoAbaDirA
      },
      ladoB: {
        abaEsqM: abaEsqBM, sentidoEsq: sentidoAbaEsqB,
        paredeEsqM: paredeEsqBM, fundoM: fundoBM, paredeDirM: paredeDirBM,
        abaDirM: abaDirBM, sentidoDir: sentidoAbaDirB
      },
      tampaA,
      tampaB,
      saidas: saidasConfig.map((s) => ({ ...s })),
      paraf13Qtd
    };
  }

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

    // Cada tampa usa apenas a altura da maior parede do respectivo lado (sem dobrar e sem somar transpasse)
    const alturaTampaAM = cfg.tampaA ? Math.max(a.paredeEsqM, a.paredeDirM) : 0;
    const alturaTampaBM = cfg.tampaB ? Math.max(b.paredeEsqM, b.paredeDirM) : 0;
    const somaTampasM = alturaTampaAM + alturaTampaBM;

    let numPecas = 1;
    while (true) {
      const totalDobradoM = cfg.comprimentoM + somaTampasM;
      if (totalDobradoM / numPecas <= 6.0 || numPecas > 20) break;
      numPecas++;
    }

    const comprimentoPecaM = cfg.comprimentoM / numPecas;
    const metragemTotalBobina = Math.round((cfg.comprimentoM + somaTampasM) * 100) / 100;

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

    const contagemLuvas = {};
    let totalParaf19 = 0;
    cfg.saidas.forEach((s) => {
      const luva = SERVICOS_E_ACESSORIOS.luvas[s.diametro];
      if (luva) {
        contagemLuvas[s.diametro] = (contagemLuvas[s.diametro] || 0) + 1;
        totalParaf19 += luva.parafusos;
      }
    });

    Object.keys(contagemLuvas).forEach((diamKey) => {
      const diam = parseInt(diamKey, 10);
      const qtd = contagemLuvas[diamKey];
      const luva = SERVICOS_E_ACESSORIOS.luvas[diam];
      if (luva && qtd > 0) {
        itens.push({
          codigo: luva.codigo,
          desc: luva.desc,
          qtd,
          un: "UN",
          unit: luva.preco,
          total: qtd * luva.preco
        });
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

    const totalGeral = itens.reduce((acc, item) => acc + item.total, 0);

    let alerta = null;
    if (desenvolvimentoM > 1.20) {
      alerta = `Desenvolvimento ${formatarCM(desenvolvimentoM)} acima da bobina máxima (${formatarCM(1.20)}).`;
    } else if (!bobinaExata) {
      alerta = `Desenvolvimento ${formatarCM(desenvolvimentoM)}. Selecionada bobina de ${formatarCM(bobinaEscolhida.larguraM)}.`;
    }

    return {
      temQueda, desenvolvimentoM, bobinaExata: Boolean(bobinaExata), bobinaEscolhida,
      numPecas, comprimentoPecaM, metragemTotalBobina, itens, totalGeral, alerta
    };
  }

  function descreverSaida(s) {
    const deslocTexto =
      s.deslocDir === "nenhum" || s.deslocM <= 0
        ? "centro"
        : `${formatarCM(s.deslocM)} p/ ${s.deslocDir}`;

    if (s.montagem === "tampa") {
      return `Luva Ø${s.diametro} mm — na tampa do Lado ${s.lado} (${deslocTexto})`;
    }
    return `Luva Ø${s.diametro} mm — fundo, ${formatarM(s.distanciaM)} do final do Lado ${s.lado} (${deslocTexto})`;
  }

  // ==========================================
  // 2. THREE.JS (GLOBAL UMD) + OVERLAY 2D
  // ==========================================
  const threeCanvas = document.getElementById("threeCanvas");
  const overlayCanvas = document.getElementById("overlayCanvas");
  const ctx2d = overlayCanvas.getContext("2d");

  let renderer = null, scene = null, camera = null, controls = null;
  let calhaGroup = null, matChapa = null, matLuva = null;
  let ancorasCotas = [];
  let modoVistaAtual = "iso";
  let zoomFator = 1.0;
  let webglOk = false;

  if (!THREE || typeof THREE.WebGLRenderer !== "function") {
    mostrarErro3D("Three.js não carregou pela CDN (unpkg.com). Verifique bloqueador de anúncios/rede.");
  } else {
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

      if (typeof THREE.OrbitControls === "function") {
        controls = new THREE.OrbitControls(camera, threeCanvas);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
      }

      scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c2cc, 1.3));
      const dir1 = new THREE.DirectionalLight(0xffffff, 1.1);
      dir1.position.set(3, 5, 4);
      scene.add(dir1);

      const dir2 = new THREE.DirectionalLight(0xdbeafe, 0.6);
      dir2.position.set(-4, 2, -3);
      scene.add(dir2);

      matChapa = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        metalness: 0.35,
        roughness: 0.45,
        side: THREE.DoubleSide
      });

      matLuva = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.1,
        roughness: 0.4
      });

      calhaGroup = new THREE.Group();
      scene.add(calhaGroup);
      webglOk = true;
    } catch (err) {
      mostrarErro3D("Falha ao inicializar WebGL: " + err.message);
    }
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

  function adicionarLuvaFundo(pecaGroup, diametroMm, xPos, zPos, mostrarArestas) {
    const raio = diametroMm / 1000 / 2;
    const altura = 0.08;
    const geom = new THREE.CylinderGeometry(raio, raio, altura, 24);
    const mesh = new THREE.Mesh(geom, matLuva);
    mesh.position.set(xPos, -altura / 2, zPos);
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

  function adicionarLuvaTampa(pecaGroup, diametroMm, xPos, zPos, direcaoZ, mostrarArestas) {
    const raio = diametroMm / 1000 / 2;
    const comprimento = 0.08;
    const geom = new THREE.CylinderGeometry(raio, raio, comprimento, 24);
    geom.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geom, matLuva);
    // Encostada no fundo da calha (y = raio) e saindo horizontalmente pela tampa
    mesh.position.set(xPos, raio, zPos + direcaoZ * (comprimento / 2));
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

  function ajustarCamera(vista, compPeca = 3.5, larguraTotal = 1.6) {
    if (!webglOk) return;
    const span = Math.max(compPeca, larguraTotal * 1.8);
    const dist = Math.max(2.8, span * 1.38) / zoomFator;
    const distPerfil = Math.max(2.4, larguraTotal * 2.4) / zoomFator;
    if (controls) controls.target.set(0, 0.08, 0);
    if (vista === "iso") camera.position.set(dist * 0.68, dist * 0.62, dist * 1.05);
    else if (vista === "ladoA") camera.position.set(0, 0.18, distPerfil);
    else if (vista === "ladoB") camera.position.set(0, 0.18, -distPerfil);
    else if (vista === "top") camera.position.set(0, dist * 1.35, 0.01);
    camera.lookAt(0, 0.08, 0);
    if (controls) controls.update();
  }

  function atualizarBotaoZoom() {
    const btnReset = document.getElementById("btnZoomReset");
    if (btnReset) btnReset.textContent = `${Math.round(zoomFator * 100)}%`;
  }

  function reaplicarVistaAtual() {
    const cfg = lerCampos();
    const calc = calcularProjeto(cfg);
    const larguraTotal = calc.numPecas * (Math.max(
      cfg.ladoA.fundoM + cfg.ladoA.abaEsqM + cfg.ladoA.abaDirM,
      cfg.ladoB.fundoM + cfg.ladoB.abaEsqM + cfg.ladoB.abaDirM
    ) + 0.34);
    ajustarCamera(modoVistaAtual, calc.comprimentoPecaM, larguraTotal);
  }

  function calcularDeslocX(s, ladoRef) {
    if (s.deslocDir === "nenhum" || s.deslocM <= 0) return 0;
    const sinal = s.deslocDir === "esquerda" ? -1 : 1;
    const fatorLado = ladoRef === "B" ? -1 : 1;
    return sinal * fatorLado * s.deslocM;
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

    const pecasDados = [];

    for (let i = 0; i < n; i++) {
      const ladoIni = interpolarLado(cfg.ladoA, cfg.ladoB, i / n);
      const ladoFim = interpolarLado(cfg.ladoA, cfg.ladoB, (i + 1) / n);
      const xOff = startX + i * espacamentoX;

      const { pecaGroup, pA, pB, zA, zB } = criarMalhaPeca(ladoIni, ladoFim, compPeca, xOff, mostrarArestas);

      if (i === 0 && cfg.tampaA) adicionarTampa(pecaGroup, pA, mostrarArestas);
      if (i === n - 1 && cfg.tampaB) adicionarTampa(pecaGroup, pB, mostrarArestas);

      calhaGroup.add(pecaGroup);
      pecasDados.push({ pecaGroup, pA, pB, zA, zB, xOff, ladoIni, ladoFim });

      // Cota de comprimento útil partindo do meio da calha (perspectiva e topo)
      ancorasCotas.push({
        ponto3D: new THREE.Vector3(xOff, ladoIni.fundoM * 0.15, 0),
        offset2D: { x: i === 0 ? -74 : 74, y: -26 },
        texto: `Peça ${i + 1}: ${formatarM(compPeca)}`,
        tipo: "cota",
        vistas: ["iso", "top"]
      });

      // Rótulos de ponta: Lado A e Lado B com cotas limpas em cm (fundo, altura, aba)
      if (i === 0) {
        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff, 0, zA),
          offset2D: { x: 0, y: 34 },
          texto: `Lado A${cfg.tampaA ? " — Tampa" : ""}`,
          tipo: "lado",
          vistas: ["iso", "ladoA", "top"]
        });

        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff, 0, zA),
          offset2D: { x: 0, y: 18 },
          texto: `fundo ${formatarCM(ladoIni.fundoM)}`,
          tipo: "medida",
          vistas: ["ladoA"]
        });
        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff - pA.halfW, pA.hEsq / 2, zA),
          offset2D: { x: -92, y: 0 },
          texto: `altura ${formatarCM(ladoIni.paredeEsqM)}`,
          tipo: "medida",
          vistas: ["ladoA"]
        });
        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff + pA.halfW, pA.hDir / 2, zA),
          offset2D: { x: 92, y: 0 },
          texto: `altura ${formatarCM(ladoIni.paredeDirM)}`,
          tipo: "medida",
          vistas: ["ladoA"]
        });
        if (ladoIni.abaEsqM > 0.001) {
          ancorasCotas.push({
            ponto3D: pA.pAbaEsq.clone().add(new THREE.Vector3(xOff, 0, 0)),
            offset2D: { x: -92, y: -24 },
            texto: `aba ${formatarCM(ladoIni.abaEsqM)}`,
            tipo: "medida",
            vistas: ["ladoA"]
          });
        }
        if (ladoIni.abaDirM > 0.001) {
          ancorasCotas.push({
            ponto3D: pA.pAbaDir.clone().add(new THREE.Vector3(xOff, 0, 0)),
            offset2D: { x: 92, y: -24 },
            texto: `aba ${formatarCM(ladoIni.abaDirM)}`,
            tipo: "medida",
            vistas: ["ladoA"]
          });
        }
      }

      if (i === n - 1) {
        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff, pB.hEsq, zB),
          offset2D: { x: 0, y: -34 },
          texto: `Lado B${cfg.tampaB ? " — Tampa" : ""}`,
          tipo: "lado",
          vistas: ["iso", "ladoB", "top"]
        });

        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff, 0, zB),
          offset2D: { x: 0, y: 18 },
          texto: `fundo ${formatarCM(ladoFim.fundoM)}`,
          tipo: "medida",
          vistas: ["ladoB"]
        });
        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff - pB.halfW, pB.hEsq / 2, zB),
          offset2D: { x: 92, y: 0 },
          texto: `altura ${formatarCM(ladoFim.paredeEsqM)}`,
          tipo: "medida",
          vistas: ["ladoB"]
        });
        ancorasCotas.push({
          ponto3D: new THREE.Vector3(xOff + pB.halfW, pB.hDir / 2, zB),
          offset2D: { x: -92, y: 0 },
          texto: `altura ${formatarCM(ladoFim.paredeDirM)}`,
          tipo: "medida",
          vistas: ["ladoB"]
        });
        if (ladoFim.abaEsqM > 0.001) {
          ancorasCotas.push({
            ponto3D: pB.pAbaEsq.clone().add(new THREE.Vector3(xOff, 0, 0)),
            offset2D: { x: 92, y: -24 },
            texto: `aba ${formatarCM(ladoFim.abaEsqM)}`,
            tipo: "medida",
            vistas: ["ladoB"]
          });
        }
        if (ladoFim.abaDirM > 0.001) {
          ancorasCotas.push({
            ponto3D: pB.pAbaDir.clone().add(new THREE.Vector3(xOff, 0, 0)),
            offset2D: { x: -92, y: -24 },
            texto: `aba ${formatarCM(ladoFim.abaDirM)}`,
            tipo: "medida",
            vistas: ["ladoB"]
          });
        }
      }
    }

    // Posiciona cada saída individualmente (fundo ou tampa)
    cfg.saidas.forEach((s) => {
      const dx = calcularDeslocX(s, s.lado);
      if (s.montagem === "tampa") {
        const ref = s.lado === "A" ? pecasDados[0] : pecasDados[n - 1];
        if (!ref) return;
        const zFace = s.lado === "A" ? ref.zA : ref.zB;
        const dirZ = s.lado === "A" ? 1 : -1;
        adicionarLuvaTampa(ref.pecaGroup, s.diametro, dx, zFace, dirZ, mostrarArestas);
      } else {
        const raio = s.diametro / 1000 / 2;
        const distCentro = s.distanciaM + raio;
        if (s.lado === "A") {
          const idxPeca = Math.min(n - 1, Math.max(0, Math.floor(distCentro / compPeca)));
          const localDist = distCentro - idxPeca * compPeca;
          const ref = pecasDados[idxPeca];
          const zPos = ref.zA - localDist;
          adicionarLuvaFundo(ref.pecaGroup, s.diametro, dx, zPos, mostrarArestas);
        } else {
          const idxPeca = Math.max(0, Math.min(n - 1, n - 1 - Math.floor(distCentro / compPeca)));
          const distDesdeFinal = distCentro - (n - 1 - idxPeca) * compPeca;
          const ref = pecasDados[idxPeca];
          const zPos = ref.zB + distDesdeFinal;
          adicionarLuvaFundo(ref.pecaGroup, s.diametro, dx, zPos, mostrarArestas);
        }
      }
    });

    const larguraTotal = n * espacamentoX;
    modoVistaAtual = "iso";
    ajustarCamera("iso", calc.comprimentoPecaM, larguraTotal);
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

    const caixasUsadas = [];
    ancorasCotas.forEach((item) => {
      if (item.vistas && !item.vistas.includes(modoVistaAtual)) return;
      const proj = item.ponto3D.clone().project(camera);
      if (proj.z > 1) return;

      const sx = (proj.x * 0.5 + 0.5) * viewW;
      const sy = (-proj.y * 0.5 + 0.5) * viewH;
      let tx = sx + item.offset2D.x;
      let ty = sy + item.offset2D.y;

      ctx2d.font = item.tipo === "lado" ? "bold 12px Segoe UI, sans-serif" : "600 12px Segoe UI, sans-serif";
      const metrics = ctx2d.measureText(item.texto);
      const boxW = metrics.width + 10;
      const boxH = 18;

      let tentativas = 0;
      while (
        tentativas < 12 &&
        caixasUsadas.some(
          (r) =>
            Math.abs(r.x - tx) < (r.w + boxW) * 0.52 &&
            Math.abs(r.y - ty) < (r.h + boxH) * 0.65
        )
      ) {
        ty += item.offset2D.y >= 0 ? 20 : -20;
        tentativas++;
      }
      tx = Math.max(boxW / 2 + 8, Math.min(viewW - boxW / 2 - 8, tx));
      ty = Math.max(boxH / 2 + 8, Math.min(viewH - boxH / 2 - 8, ty));
      caixasUsadas.push({ x: tx, y: ty, w: boxW, h: boxH });

      ctx2d.strokeStyle = "#64748b";
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      ctx2d.moveTo(sx, sy);
      ctx2d.lineTo(tx, ty);
      ctx2d.stroke();

      ctx2d.fillStyle = "#111827";
      ctx2d.beginPath();
      ctx2d.arc(sx, sy, 2.5, 0, Math.PI * 2);
      ctx2d.fill();

      ctx2d.fillStyle = item.tipo === "lado" ? "rgba(239, 246, 255, 0.96)" : "rgba(255, 255, 255, 0.96)";
      ctx2d.fillRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH);
      ctx2d.strokeStyle = item.tipo === "lado" ? "#93c5fd" : "#cbd5e1";
      ctx2d.strokeRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH);

      ctx2d.fillStyle = item.tipo === "lado" ? "#1e3a8a" : "#0f172a";
      ctx2d.textAlign = "center";
      ctx2d.textBaseline = "middle";
      ctx2d.fillText(item.texto, tx, ty);
    });

    ctx2d.restore();
  }

  function redimensionar() {
    if (!webglOk) return;
    const wrapper = document.getElementById("canvasWrapper");
    const w = Math.max(100, wrapper.clientWidth);
    const h = Math.max(100, wrapper.clientHeight);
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
    if (controls) controls.update();
    renderer.render(scene, camera);
    desenharOverlay2D();
  }

  // ==========================================
  // 3. INTERFACE E FICHA PDF PARA ASSINATURA
  // ==========================================
  let ultimoResumoTexto = "";

  function formatarBRL(val) {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function atualizarTudo() {
    const cfg = lerCampos();
    const calc = calcularProjeto(cfg);

    document.getElementById("infoPecas").textContent =
      `${calc.numPecas}x ${formatarM(calc.comprimentoPecaM)}`;
    document.getElementById("infoDesenv").textContent =
      formatarCM(calc.desenvolvimentoM);
    document.getElementById("infoMetragem").textContent =
      formatarM(calc.metragemTotalBobina);

    const statusBadge = document.getElementById("statusBadge");
    const alertBox = document.getElementById("alertBox");
    if (calc.alerta) {
      statusBadge.textContent = "Atenção na bobina";
      statusBadge.className = "status-warn";
      alertBox.textContent = calc.alerta;
      alertBox.classList.remove("hidden");
    } else {
      statusBadge.textContent = `Bobina ${formatarCM(calc.bobinaEscolhida.larguraM)} OK`;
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

    document.getElementById("totalGeral").textContent = formatarBRL(calc.totalGeral);

    const a = cfg.ladoA;
    const b = cfg.ladoB;
    const linhasSaidas = cfg.saidas.length > 0
      ? cfg.saidas.map((s) => `• ${descreverSaida(s)}`)
      : ["• Sem saídas"];

    ultimoResumoTexto = [
      "*ORÇAMENTO CALHA GALVANIZADA*",
      `Peças: ${calc.numPecas}x de ${formatarM(calc.comprimentoPecaM)} (Total: ${formatarM(cfg.comprimentoM)})`,
      `Desenvolvimento: ${formatarCM(calc.desenvolvimentoM)} (Bobina ${formatarCM(calc.bobinaEscolhida.larguraM)})`,
      `Lado A: aba ${formatarCM(a.abaEsqM)} (${a.sentidoEsq}) / altura ${formatarCM(a.paredeEsqM)} / fundo ${formatarCM(a.fundoM)} / altura ${formatarCM(a.paredeDirM)} / aba ${formatarCM(a.abaDirM)} (${a.sentidoDir})`,
      `Lado B: aba ${formatarCM(b.abaEsqM)} (${b.sentidoEsq}) / altura ${formatarCM(b.paredeEsqM)} / fundo ${formatarCM(b.fundoM)} / altura ${formatarCM(b.paredeDirM)} / aba ${formatarCM(b.abaDirM)} (${b.sentidoDir})`,
      "Saídas:",
      ...linhasSaidas,
      "",
      ...calc.itens.map(
        (i) => `• [${i.codigo}] ${i.desc}: ${i.qtd.toFixed(i.un === "MT" ? 2 : 0).replace(".", ",")} ${i.un} — ${formatarBRL(i.total)}`
      ),
      "",
      `*Total Estimado: ${formatarBRL(calc.totalGeral)}*`
    ].join("\n");

    reconstruir3D(cfg, calc);
  }

  function capturarVistaDataURL(vista, compPeca, larguraTotal) {
    modoVistaAtual = vista;
    ajustarCamera(vista, compPeca, larguraTotal);
    renderer.render(scene, camera);
    desenharOverlay2D();

    const out = document.createElement("canvas");
    out.width = threeCanvas.width;
    out.height = threeCanvas.height;
    const octx = out.getContext("2d");
    octx.fillStyle = "#ffffff";
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(threeCanvas, 0, 0);
    octx.drawImage(overlayCanvas, 0, 0);
    return out.toDataURL("image/png");
  }

  function gerarFichaPDF() {
    if (!webglOk) {
      alert("3D não inicializado para gerar o PDF.");
      return;
    }

    const cfg = lerCampos();
    const calc = calcularProjeto(cfg);
    const larguraTotal = calc.numPecas * (Math.max(
      cfg.ladoA.fundoM + cfg.ladoA.abaEsqM + cfg.ladoA.abaDirM,
      cfg.ladoB.fundoM + cfg.ladoB.abaEsqM + cfg.ladoB.abaDirM
    ) + 0.34);

    const estadoPrevio = {
      pos: camera.position.clone(),
      target: controls ? controls.target.clone() : new THREE.Vector3(0, 0.08, 0),
      vista: modoVistaAtual
    };

    const imgIso = capturarVistaDataURL("iso", calc.comprimentoPecaM, larguraTotal);
    const imgLadoA = capturarVistaDataURL("ladoA", calc.comprimentoPecaM, larguraTotal);
    const imgLadoB = capturarVistaDataURL("ladoB", calc.comprimentoPecaM, larguraTotal);

    // Restaura câmera na tela
    modoVistaAtual = estadoPrevio.vista;
    camera.position.copy(estadoPrevio.pos);
    if (controls) {
      controls.target.copy(estadoPrevio.target);
      controls.update();
    }

    const popup = window.open("", "_blank");
    if (!popup) {
      alert("O navegador bloqueou a janela do PDF. Permita pop-ups para este site e clique novamente.");
      return;
    }

    popup.document.write(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Calha3D — PDF para Assinatura</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: #fff; color: #0f172a; font-family: "Segoe UI", Arial, sans-serif; }
    .stack {
      display: flex;
      flex-direction: column;
      gap: 6mm;
    }
    .view-card {
      border: 1px solid #cbd5e1;
      border-radius: 4px;
      padding: 3mm;
      height: 126mm;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .view-card h3 {
      font-size: 12px;
      text-transform: uppercase;
      color: #334155;
      text-align: center;
      margin-bottom: 2mm;
      flex-shrink: 0;
    }
    .view-card img {
      width: 100%;
      flex: 1;
      min-height: 0;
      object-fit: contain;
      display: block;
    }
    .sig-area {
      padding: 16mm 0 4mm;
      display: flex;
      justify-content: center;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sig-line {
      width: 70%;
      border-top: 1px solid #0f172a;
      padding-top: 4px;
      font-size: 12px;
      text-align: center;
    }
    @media print {
      .no-print { display: none; }
    }
    .no-print {
      background: #1e293b;
      color: #fff;
      padding: 8px 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 12px;
    }
    .no-print button {
      background: #16a34a;
      color: #fff;
      border: none;
      padding: 6px 14px;
      border-radius: 4px;
      font-weight: 700;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="no-print">
    <span>Pré-visualização do PDF — Ajuste o zoom se precisar antes de imprimir:</span>
    <div style="display:flex; gap:6px; align-items:center;">
      <button type="button" style="background:#475569;" onclick="alterarZoomPDF(-0.15)">- Zoom</button>
      <span id="lblZoomPDF" style="min-width:44px; text-align:center; font-weight:700;">100%</span>
      <button type="button" style="background:#475569;" onclick="alterarZoomPDF(0.15)">+ Zoom</button>
      <button type="button" style="background:#475569;" onclick="resetZoomPDF()">100%</button>
      <button type="button" onclick="window.print()">Imprimir / Salvar PDF</button>
    </div>
  </div>

  <div class="stack">
    <div class="view-card">
      <h3>Perspectiva</h3>
      <img src="${imgIso}" alt="Perspectiva" />
    </div>
    <div class="view-card">
      <h3>Perfil Lado A</h3>
      <img src="${imgLadoA}" alt="Perfil Lado A" />
    </div>
    <div class="view-card">
      <h3>Perfil Lado B</h3>
      <img src="${imgLadoB}" alt="Perfil Lado B" />
    </div>
    <div class="sig-area">
      <div class="sig-line">Assinatura do cliente</div>
    </div>
  </div>

  <script>
    let escalaPDF = 1.0;
    function aplicarZoomPDF() {
      document.querySelectorAll(".view-card img").forEach(function (img) {
        img.style.transform = "scale(" + escalaPDF + ")";
        img.style.transformOrigin = "center center";
      });
      var lbl = document.getElementById("lblZoomPDF");
      if (lbl) lbl.textContent = Math.round(escalaPDF * 100) + "%";
    }
    function alterarZoomPDF(delta) {
      escalaPDF = Math.min(2.5, Math.max(0.4, Math.round((escalaPDF + delta) * 100) / 100));
      aplicarZoomPDF();
    }
    function resetZoomPDF() {
      escalaPDF = 1.0;
      aplicarZoomPDF();
    }
  <\/script>
</body>
</html>`);
    popup.document.close();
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
    if (preset === "padrao") {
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
      document.getElementById("inputParaf13").value = "40";
      saidasConfig = [
        { id: proximoIdSaida++, diametro: 100, montagem: "fundo", lado: "B", distanciaM: 0.25, deslocDir: "nenhum", deslocM: 0 }
      ];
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
      saidasConfig = [
        { id: proximoIdSaida++, diametro: 100, montagem: "tampa", lado: "A", distanciaM: 0, deslocDir: "direita", deslocM: 0.04 }
      ];
    }
    renderizarSaidasUI();
    atualizarTudo();
  }

  document.getElementById("btnAddSaida").addEventListener("click", function () {
    saidasConfig.push({
      id: proximoIdSaida++,
      diametro: 100,
      montagem: "fundo",
      lado: "B",
      distanciaM: 0.25,
      deslocDir: "nenhum",
      deslocM: 0
    });
    renderizarSaidasUI();
    atualizarTudo();
  });

  document.getElementById("btnAtualizar").addEventListener("click", atualizarTudo);
  document.getElementById("btnExportarPDF").addEventListener("click", gerarFichaPDF);
  document.getElementById("btnCopiarLadoA").addEventListener("click", copiarLadoAParaB);
  document.getElementById("btnPresetPadrao").addEventListener("click", () => aplicarPreset("padrao"));
  document.getElementById("btnPresetQueda").addEventListener("click", () => aplicarPreset("queda"));

  [
    "compM", "abaEsqAM", "sentidoAbaEsqA", "esqAM", "fundoAM", "dirAM", "abaDirAM", "sentidoAbaDirA",
    "abaEsqBM", "sentidoAbaEsqB", "esqBM", "fundoBM", "dirBM", "abaDirBM", "sentidoAbaDirB",
    "tampasSel", "inputParaf13", "chkCotas", "chkArestas"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("change", atualizarTudo);
  });

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      modoVistaAtual = btn.dataset.view;
      reaplicarVistaAtual();
    });
  });

  const btnZoomMais = document.getElementById("btnZoomMais");
  const btnZoomMenos = document.getElementById("btnZoomMenos");
  const btnZoomReset = document.getElementById("btnZoomReset");

  if (btnZoomMais) {
    btnZoomMais.addEventListener("click", () => {
      zoomFator = Math.min(2.5, Math.round((zoomFator + 0.15) * 100) / 100);
      atualizarBotaoZoom();
      reaplicarVistaAtual();
    });
  }

  if (btnZoomMenos) {
    btnZoomMenos.addEventListener("click", () => {
      zoomFator = Math.max(0.4, Math.round((zoomFator - 0.15) * 100) / 100);
      atualizarBotaoZoom();
      reaplicarVistaAtual();
    });
  }

  if (btnZoomReset) {
    btnZoomReset.addEventListener("click", () => {
      zoomFator = 1.0;
      atualizarBotaoZoom();
      reaplicarVistaAtual();
    });
  }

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

  renderizarSaidasUI();
  redimensionar();
  atualizarTudo();
  animar();
});
