// pagina.ts — dark urban-maquette dashboard, purple accent, fully
// trilingual (EN default / PT / ES) with a visible selector and the
// preference saved in localStorage. Hero: canopy/albedo/permeable
// sliders driving a live temperature curve vs the reference baseline.

export const I18N = {
  en: {
    title: "Urban Climate Lab",
    tagline: "Plant trees, brighten roofs, open the soil — watch the city's day cool down.",
    simulator: "Scenario simulator",
    canopy: "Tree canopy",
    albedo: "Surface albedo",
    permeable: "Permeable soil",
    baseTemp: "Base temperature",
    curve: "Hourly temperature — scenario vs baseline",
    scenario: "Scenario",
    baseline: "Reference baseline",
    peak: "Peak",
    mean: "Daily mean",
    deltaPeak: "Peak delta",
    deltaMean: "Mean delta",
    verdictCooler: "This scenario runs cooler than the baseline.",
    verdictSimilar: "This scenario is close to the baseline.",
    verdictHotter: "This scenario runs hotter than the baseline.",
    model: "How the lab model works",
    modelBody: "Temperature = base + diurnal wave (peak at 15:00) − 0.045 °C per canopy % − 6 °C per albedo unit above 0.15 in daylight − 0.025 °C per permeable %. Baseline: canopy 10%, albedo 0.15, permeable 10%.",
    disclaimer: "Simplified laboratory model for comparing scenarios — not a weather forecast and no substitute for official meteorological services.",
    local: "Local and private: everything runs on this machine, nothing leaves it.",
    hour: "h",
  },
  pt: {
    title: "Laboratório de Clima Urbano",
    tagline: "Plante árvores, clareie telhados, abra o solo — veja o dia da cidade esfriar.",
    simulator: "Simulador de cenários",
    canopy: "Arborização",
    albedo: "Albedo das superfícies",
    permeable: "Solo permeável",
    baseTemp: "Temperatura base",
    curve: "Temperatura horária — cenário × base",
    scenario: "Cenário",
    baseline: "Base de referência",
    peak: "Pico",
    mean: "Média diária",
    deltaPeak: "Delta no pico",
    deltaMean: "Delta médio",
    verdictCooler: "Este cenário fica mais fresco que a base.",
    verdictSimilar: "Este cenário fica perto da base.",
    verdictHotter: "Este cenário fica mais quente que a base.",
    model: "Como funciona o modelo do laboratório",
    modelBody: "Temperatura = base + onda diurna (pico às 15h) − 0,045 °C por % de arborização − 6 °C por unidade de albedo acima de 0,15 sob sol − 0,025 °C por % de solo permeável. Base: arborização 10%, albedo 0,15, permeável 10%.",
    disclaimer: "Modelo simplificado de laboratório para comparar cenários — não é previsão meteorológica nem substitui órgãos oficiais de meteorologia.",
    local: "Local e privado: tudo roda nesta máquina, nada sai dela.",
    hour: "h",
  },
  es: {
    title: "Laboratorio de Clima Urbano",
    tagline: "Planta árboles, aclara tejados, abre el suelo: mira cómo se enfría el día de la ciudad.",
    simulator: "Simulador de escenarios",
    canopy: "Arbolado",
    albedo: "Albedo de las superficies",
    permeable: "Suelo permeable",
    baseTemp: "Temperatura base",
    curve: "Temperatura por hora — escenario frente a base",
    scenario: "Escenario",
    baseline: "Base de referencia",
    peak: "Pico",
    mean: "Media diaria",
    deltaPeak: "Delta en el pico",
    deltaMean: "Delta medio",
    verdictCooler: "Este escenario es más fresco que la base.",
    verdictSimilar: "Este escenario está cerca de la base.",
    verdictHotter: "Este escenario es más cálido que la base.",
    model: "Cómo funciona el modelo del laboratorio",
    modelBody: "Temperatura = base + onda diurna (pico a las 15 h) − 0,045 °C por % de arbolado − 6 °C por unidad de albedo sobre 0,15 con sol − 0,025 °C por % de suelo permeable. Base: arbolado 10 %, albedo 0,15, permeable 10 %.",
    disclaimer: "Modelo simplificado de laboratorio para comparar escenarios: no es un pronóstico meteorológico ni sustituye a los servicios meteorológicos oficiales.",
    local: "Local y privado: todo funciona en esta máquina, nada sale de ella.",
    hour: "h",
  },
} as const;

export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 1019 · Urban Climate Lab</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:#f2ecff;
background:radial-gradient(900px 500px at 85% -10%,#3b1d6e 0,transparent 60%),linear-gradient(160deg,#120d24,#1a1033 55%,#0d0a1c);min-height:100vh}
.wrap{max-width:1180px;margin:0 auto;padding:22px 18px 40px}
header{display:flex;flex-wrap:wrap;gap:14px;align-items:center;justify-content:space-between}
.brand{display:flex;gap:14px;align-items:center;flex-wrap:wrap;min-width:0}
.badge{background:linear-gradient(135deg,#a855f7,#6d28d9);border-radius:16px;padding:12px 16px;font-weight:800;font-size:22px;box-shadow:0 0 24px #a855f766}
h1{margin:0;font-size:clamp(24px,4vw,38px)} .tag{color:#b7a8e0;margin:4px 0 0;max-width:560px}
.langs{display:flex;gap:6px;background:#ffffff14;border:1px solid #ffffff26;border-radius:999px;padding:5px;flex-wrap:wrap}
.langs button{border:0;background:transparent;color:#cfc2f5;padding:8px 16px;border-radius:999px;cursor:pointer;font-weight:700}
.langs button.on{background:#a855f7;color:#fff;box-shadow:0 0 14px #a855f788}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:18px;margin-top:22px}
.card{background:#ffffff0d;border:1px solid #ffffff1f;border-radius:24px;padding:20px;backdrop-filter:blur(10px);box-shadow:0 18px 40px #0006}
.card h2{margin:0 0 14px;font-size:18px;color:#d8c9ff}
.maquette{display:flex;align-items:flex-end;gap:5px;height:86px;margin-bottom:16px;padding:0 4px;border-bottom:3px solid #a855f7}
.bldg{flex:1;background:linear-gradient(180deg,#4c2a85,#241447);border:1px solid #a855f755;border-radius:6px 6px 0 0;position:relative}
.bldg i{position:absolute;inset:8px 5px;background:repeating-linear-gradient(180deg,#ffd16699 0 4px,transparent 4px 11px)}
.tree{align-self:flex-end;color:#4ade80;font-size:20px;line-height:1}
label{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:#cfc2f5;margin:14px 0 4px;font-weight:600}
label b{color:#fff}input[type=range]{width:100%;accent-color:#a855f7;height:28px}
svg{width:100%;height:auto;display:block}
.legend{display:flex;gap:16px;flex-wrap:wrap;color:#cfc2f5;font-size:14px;margin-top:8px}
.dot{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr));gap:12px;margin-top:14px}
.stat{background:#a855f71a;border:1px solid #a855f740;border-radius:18px;padding:14px}
.stat small{color:#b7a8e0;display:block}.stat strong{font-size:28px}
#verdict{font-size:17px;color:#e9d5ff;margin:14px 0 0}
p.body{color:#cfc2f5;line-height:1.55}.foot{color:#8f7cc0;font-size:14px;margin-top:18px;line-height:1.5}
</style>
</head>
<body><div class="wrap">
<header>
  <div class="brand"><div class="badge">1019</div>
    <div><h1 data-i18n="title"></h1><p class="tag" data-i18n="tagline"></p></div></div>
  <nav class="langs" aria-label="Language">
    <button data-lang="en">EN</button><button data-lang="pt">PT</button><button data-lang="es">ES</button>
  </nav>
</header>
<div class="grid">
  <section class="card">
    <h2 data-i18n="simulator"></h2>
    <div class="maquette" id="maquette" aria-hidden="true"></div>
    <label><span data-i18n="canopy"></span><b id="v-canopy"></b></label>
    <input type="range" id="canopy" min="0" max="100" step="1" value="45">
    <label><span data-i18n="albedo"></span><b id="v-albedo"></b></label>
    <input type="range" id="albedo" min="0" max="100" step="1" value="45">
    <label><span data-i18n="permeable"></span><b id="v-permeable"></b></label>
    <input type="range" id="permeable" min="0" max="100" step="1" value="35">
    <label><span data-i18n="baseTemp"></span><b id="v-base"></b></label>
    <input type="range" id="base" min="-5" max="45" step="0.5" value="28">
  </section>
  <section class="card">
    <h2 data-i18n="curve"></h2>
    <svg id="chart" viewBox="0 0 640 300" role="img"></svg>
    <div class="legend">
      <span><span class="dot" style="background:#a855f7"></span><span data-i18n="scenario"></span></span>
      <span><span class="dot" style="background:#ff9f43"></span><span data-i18n="baseline"></span></span>
    </div>
    <div class="stats">
      <div class="stat"><small data-i18n="peak"></small><strong id="s-peak">–</strong></div>
      <div class="stat"><small data-i18n="mean"></small><strong id="s-mean">–</strong></div>
      <div class="stat"><small data-i18n="deltaPeak"></small><strong id="s-dpeak">–</strong></div>
      <div class="stat"><small data-i18n="deltaMean"></small><strong id="s-dmean">–</strong></div>
    </div>
    <p id="verdict"></p>
  </section>
</div>
<section class="card" style="margin-top:18px">
  <h2 data-i18n="model"></h2><p class="body" data-i18n="modelBody"></p>
</section>
<p class="foot"><span data-i18n="disclaimer"></span><br><span data-i18n="local"></span></p>
</div>
<script>
var I18N = ${JSON.stringify(I18N)};
var lang = localStorage.getItem("ara1019-lang") || "en";
if (!I18N[lang]) lang = "en";
var last = null;
function t(k){ return I18N[lang][k]; }
function applyLang(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1019 · " + t("title");
  document.querySelectorAll("[data-i18n]").forEach(function(el){ el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-lang]").forEach(function(b){
    b.classList.toggle("on", b.dataset.lang === lang);
  });
  if (last) render(last);
}
document.querySelectorAll("[data-lang]").forEach(function(b){
  b.addEventListener("click", function(){
    lang = b.dataset.lang;
    localStorage.setItem("ara1019-lang", lang);
    applyLang();
  });
});
function inputs(){
  return {
    canopy_pct: +document.getElementById("canopy").value,
    albedo: +document.getElementById("albedo").value / 100,
    permeable_pct: +document.getElementById("permeable").value,
    base_temp_c: +document.getElementById("base").value
  };
}
function maquette(canopy){
  var heights = [52,78,40,66,86,46,72,58,82,44,62,76];
  var trees = Math.round(canopy / 10), html = "";
  heights.forEach(function(h, i){
    if (i % 2 === 0 && trees > 0){ html += '<span class="tree">●</span>'; trees--; }
    html += '<div class="bldg" style="height:' + h + 'px"><i></i></div>';
  });
  document.getElementById("maquette").innerHTML = html;
}
function fmt(n){ return (n > 0 ? "+" : "") + n.toFixed(2) + " °C"; }
function render(r){
  last = r;
  document.getElementById("s-peak").textContent = r.peak_scenario_c.toFixed(1) + " °C";
  document.getElementById("s-mean").textContent = r.mean_scenario_c.toFixed(1) + " °C";
  document.getElementById("s-dpeak").textContent = fmt(r.delta_peak_c);
  document.getElementById("s-dmean").textContent = fmt(r.delta_mean_c);
  document.getElementById("verdict").textContent =
    t(r.verdict === "cooler" ? "verdictCooler" : r.verdict === "hotter" ? "verdictHotter" : "verdictSimilar") +
    " " + t("peak") + " " + String(r.peak_hour).padStart(2, "0") + ":00.";
  var all = [];
  r.hours.forEach(function(h){ all.push(h.scenario_c, h.baseline_c); });
  var lo = Math.floor(Math.min.apply(null, all) - 1), hi = Math.ceil(Math.max.apply(null, all) + 1);
  function X(h){ return 44 + h / 23 * 576; }
  function Y(v){ return 16 + (1 - (v - lo) / (hi - lo)) * 244; }
  function pts(key){ return r.hours.map(function(h){ return X(h.hour).toFixed(1) + "," + Y(h[key]).toFixed(1); }).join(" "); }
  var svg = "";
  for (var temp = lo; temp <= hi; temp += 2){
    svg += '<line x1="44" y1="' + Y(temp) + '" x2="620" y2="' + Y(temp) + '" stroke="#ffffff1c"/>' +
      '<text x="36" y="' + (Y(temp) + 4) + '" fill="#9d8fc7" font-size="11" text-anchor="end">' + temp + "°</text>";
  }
  [0,6,12,18,23].forEach(function(h){
    svg += '<text x="' + X(h) + '" y="284" fill="#9d8fc7" font-size="11" text-anchor="middle">' +
      String(h).padStart(2, "0") + ":00</text>";
  });
  svg += '<polyline points="' + pts("baseline_c") + '" fill="none" stroke="#ff9f43" stroke-width="3" stroke-linejoin="round"/>';
  svg += '<polyline points="' + pts("scenario_c") + '" fill="none" stroke="#a855f7" stroke-width="3.5" stroke-linejoin="round"/>';
  document.getElementById("chart").innerHTML = svg;
}
var timer = null;
function update(){
  var v = inputs();
  document.getElementById("v-canopy").textContent = v.canopy_pct + "%";
  document.getElementById("v-albedo").textContent = v.albedo.toFixed(2);
  document.getElementById("v-permeable").textContent = v.permeable_pct + "%";
  document.getElementById("v-base").textContent = v.base_temp_c.toFixed(1) + " °C";
  maquette(v.canopy_pct);
  clearTimeout(timer);
  timer = setTimeout(function(){
    fetch("/api/simulate", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify(v) }).then(function(r){ return r.json(); }).then(render);
  }, 60);
}
["canopy","albedo","permeable","base"].forEach(function(id){
  document.getElementById(id).addEventListener("input", update);
});
applyLang();
update();
</script>
</body>
</html>
`;
}
