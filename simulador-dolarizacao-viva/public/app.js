const form = document.querySelector("#strategy-form");
const errorBox = document.querySelector("#form-error");
const dashboard = document.querySelector("#dashboard");
const formSection = document.querySelector("#form-section");
const dialog = document.querySelector("#card-dialog");
let currentSimulation = null;

const money = value => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(Number(value)||0);
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

form.addEventListener("submit", async event => {
  event.preventDefault();
  errorBox.textContent = "";
  const data = Object.fromEntries(new FormData(form).entries());
  data.tem_experiencia = data.tem_experiencia === "true";
  for (const key of ["preco_atual","clientes_mensais","budget_mensal","risco_maximo"]) data[key] = Number(data[key]);
  const button = form.querySelector("button[type=submit]");
  button.disabled = true; button.textContent = "CALCULANDO...";
  try {
    const response = await fetch("/api/strategy",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({respostas:data})});
    const payload = await response.json();
    if (!response.ok || !payload.success) throw new Error(payload.error || "Não foi possível simular.");
    currentSimulation = payload.simulation;
    renderDashboard();
    formSection.classList.add("hidden");
    dashboard.classList.remove("hidden");
    dashboard.scrollIntoView({behavior:"smooth"});
  } catch (error) { errorBox.textContent = error.message; }
  finally { button.disabled = false; button.innerHTML = 'SIMULAR MINHA ESTRATÉGIA <span>↗</span>'; }
});

function renderDashboard() {
  const s = currentSimulation, a = s.respostas, p = s.simulacoes.selectedPrice;
  document.querySelector("#summary").innerHTML = [
    ["Seu limite de risco",money(a.risco_maximo)],["Orçamento mensal",money(a.budget_mensal)],["Margem estimada",p.marginPercent+"%"]
  ].map(([label,value])=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>').join("");
  document.querySelector("#cards").innerHTML = s.cards.map((card,i)=>'<button class="module-card" data-card="'+escapeHtml(card.id)+'"><span class="number">MÓDULO 0'+(i+1)+'</span><h3>'+escapeHtml(card.titulo)+'</h3><p>'+escapeHtml(card.descricao)+'</p></button>').join("");
  document.querySelector("#recommendation").textContent = s.recommendation;
  document.querySelectorAll("[data-card]").forEach(button=>button.addEventListener("click",()=>openCard(button.dataset.card)));
}

async function openCard(id) {
  const card = currentSimulation.cards.find(c=>c.id===id);
  if (!card) return;
  document.querySelector("#dialog-title").textContent = card.titulo;
  const body = document.querySelector("#dialog-content");
  body.innerHTML = renderSimulator(card.id);
  dialog.showModal();
  wireSimulator(card.id);
}

function renderSimulator(id) {
  const s=currentSimulation, a=s.respostas, price=s.simulacoes.selectedPrice;
  if (id==="diagnostico" || id==="precificacao") return '<p>Altere o preço em dólar e observe o impacto estimado. Premissas: câmbio R$ 5,50, imposto configurado e custo de entrega estimado.</p><div class="sim-control"><label>Preço do serviço: <strong id="price-label">US$ 850</strong></label><input id="price-slider" type="range" min="600" max="1400" step="25" value="850"><div class="sim-values" id="price-values"></div></div><button class="copy-btn" id="copy-card">Copiar resumo</button>';
  if (id==="mapeamento") return '<p>Comparação heurística de rotas. Os valores são hipóteses para planejar experimentos, não dados de mercado garantidos.</p>'+s.simulacoes.routes.map(r=>'<div class="route-row"><strong>'+escapeHtml(r.label)+' · '+r.probabilityPercent+'% indicador relativo</strong><span>'+r.estimatedLeads+' leads estimados · '+r.expectedConversions+' conversões esperadas · custo de validação '+money(r.validationCostBrl)+' · risco '+r.riskLevel+'</span></div>').join("")+'<button class="copy-btn" id="copy-card">Copiar rotas</button>';
  if (id==="criativos") return '<p>Ângulos para testar com o mesmo público e oferta. Score é checklist qualitativo, não previsão de conversão.</p>'+["Resultado específico e mensurável","Demonstração antes/depois do processo","Estudo de caso com contexto e prova","Oferta de diagnóstico inicial","Redução de risco: escopo e prazo claros"].map((x,i)=>'<div class="route-row"><strong>Variação '+(i+1)+'</strong><span>'+x+'</span></div>').join("")+'<button class="copy-btn" id="copy-card">Copiar criativos</button>';
  if (id==="funil") return '<p>Funil simples para medir cada etapa antes de aumentar investimento.</p>'+["Contato qualificado: origem e necessidade","Resposta: prazo e clareza da proposta","Reunião/briefing: escopo e orçamento","Proposta: valor, prazo, entregáveis","Fechamento: contrato e pagamento"].map((x,i)=>'<div class="route-row"><strong>Etapa '+(i+1)+'</strong><span>'+x+'</span></div>').join("")+'<button class="copy-btn" id="copy-card">Copiar funil</button>';
  return '<p>Calendário de 30 dias com orçamento limitado pelo risco declarado.</p>'+[
    ["Dias 1–7","Ajustar portfólio, oferta, perfil e mensagens. Validar organicamente; sem anúncio obrigatório."],
    ["Dias 8–14","Executar um teste pequeno. Limite inicial sugerido: "+money(Math.min(a.risco_maximo*.25,a.budget_mensal))+". Pausar ao atingir o limite."],
    ["Dias 15–21","Revisar qualidade dos contatos, respostas e objeções. Corrigir uma variável por vez."],
    ["Dias 22–30","Repetir apenas se houver sinal mensurável e orçamento restante. Caso contrário, pivotar para a rota seguinte."]
  ].map(([t,d])=>'<div class="route-row"><strong>'+t+'</strong><span>'+d+'</span></div>').join("")+'<button class="copy-btn" id="copy-card">Copiar calendário</button>';
}

function wireSimulator(id) {
  const slider=document.querySelector("#price-slider");
  if (slider) {
    const update=()=>{
      const usd=Number(slider.value), assumptions=currentSimulation.simulacoes.selectedPrice.assumptions, fx=assumptions.exchangeRate, gross=usd*fx, tax=gross*assumptions.taxRate, delivery=gross*assumptions.deliveryCostRate, net=gross-tax-delivery;
      document.querySelector("#price-label").textContent="US$ "+usd.toLocaleString("pt-BR");
      document.querySelector("#price-values").innerHTML=[
        ["Preço em reais",money(gross)],["Após imposto",money(gross-tax)],["Contribuição estimada",money(net)],["Margem estimada","65%"],["Pior perda de teste",money(-Math.min(currentSimulation.respostas.risco_maximo,currentSimulation.respostas.budget_mensal))]
      ].map(([l,v])=>'<div class="sim-value"><small>'+l+'</small><strong>'+v+'</strong></div>').join("");
    };
    slider.addEventListener("input",update); update();
  }
  const copy=document.querySelector("#copy-card");
  if(copy) copy.addEventListener("click",async()=>{
    const text=document.querySelector("#dialog-content").innerText;
    try { await navigator.clipboard.writeText(text); copy.textContent="Copiado!"; }
    catch { copy.textContent="Selecione e copie o conteúdo"; }
  });
}

document.querySelector("#close-dialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
document.querySelector("#new-simulation").addEventListener("click",()=>{
  dashboard.classList.add("hidden"); formSection.classList.remove("hidden"); formSection.scrollIntoView({behavior:"smooth"});
});
