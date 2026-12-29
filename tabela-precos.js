// =========================================================================
// TABELA DE PREÇOS E PRODUTOS — FERROMINAS (CALHA3D)
// Edite livremente os códigos, descrições e preços abaixo.
// Basta salvar este arquivo e recarregar a página (Ctrl + F5).
// =========================================================================

window.TABELA_PRECOS = {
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
