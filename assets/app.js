/* ArroyoMonitor · Consultas SQL — templates, query bank and in-browser simulator */
(function () {
  "use strict";
  const D = window.AM_DATA;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";   // SQL text literal
  let SQL = null, db = null;

  /* ---------------- SQL syntax highlighting ---------------- */
  const KW = new Set("SELECT FROM JOIN LEFT RIGHT INNER OUTER ON WHERE AND OR NOT GROUP BY HAVING ORDER LIMIT OFFSET AS CASE WHEN THEN ELSE END INSERT INTO VALUES UPDATE SET DELETE BETWEEN LIKE IN IS NULL DISTINCT ASC DESC USE CREATE TABLE DATABASE PRIMARY KEY FOREIGN REFERENCES CASCADE RESTRICT CONSTRAINT UNIQUE CHECK DEFAULT AUTO_INCREMENT".split(" "));
  const FN = new Set("COUNT AVG MIN MAX SUM ROUND CONCAT LAST_INSERT_ID UPPER LOWER YEAR MONTH DAY NOW COALESCE IFNULL".split(" "));
  const TYPES = new Set("INT INTEGER VARCHAR DECIMAL DATE TIME".split(" "));
  const TABLES = new Set("Municipio Arroyo Punto_Muestreo Responsable Laboratorio Parametro Muestra Resultado_Muestra".split(" "));
  const TOKEN = /(--[^\n]*)|('(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)(\.)([A-Za-z_][A-Za-z0-9_]*)|([A-Za-z_][A-Za-z0-9_]*)|([*=<>!]+|[(),;])/g;
  function highlight(sql) {
    let out = "", last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(sql))) {
      out += esc(sql.slice(last, m.index));
      if (m[1]) out += `<span class="t-com">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="t-str">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="t-num">${m[3]}</span>`;
      else if (m[4]) out += `<span class="t-ali">${esc(m[4])}</span>.<span class="t-col">${esc(m[6])}</span>`;
      else if (m[7]) {
        const w = m[7], u = w.toUpperCase();
        if (KW.has(u)) out += `<span class="t-kw">${esc(w)}</span>`;
        else if (FN.has(u) && sql[TOKEN.lastIndex] === "(") out += `<span class="t-fn">${esc(w)}</span>`;
        else if (TYPES.has(u)) out += `<span class="t-fn">${esc(w)}</span>`;
        else if (TABLES.has(w)) out += `<span class="t-tbl">${esc(w)}</span>`;
        else out += esc(w);
      } else out += /[(),;]/.test(m[8]) ? esc(m[8]) : `<span class="t-op">${esc(m[8])}</span>`;
      last = TOKEN.lastIndex;
    }
    return out + esc(sql.slice(last));
  }
  const paint = (pre, sql) => { pre.innerHTML = highlight(sql); };

  const lists = { arroyos: [], municipios: [], ciudades: [], parametros: [], responsables: [], laboratorios: [], muestras: [], puntos: [] };

  /* ---------------- toast + copy ---------------- */
  const toast = document.createElement("div"); toast.className = "toast"; document.body.appendChild(toast);
  function say(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove("show"), 1600); }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    say("Consulta copiada ✔");
  }
  function tryIt(sql) {
    $("#sql").value = sql;
    syncEditor();
    document.querySelector('.tab[data-tab="editor"]').click();
    document.getElementById("simulador").scrollIntoView();
    run();
  }

  /* ---------------- static content ---------------- */
  $("#words").innerHTML = D.words.map((w) => `<div class="word"><p class="say">${esc(w.say)}</p><p class="sql">${esc(w.sql)}</p></div>`).join("");
  paint($("#joins"), D.joins);
  const MAP = [
    ["Municipio", "mu / ml", "id_municipio, nombre, ciudad"],
    ["Arroyo", "a", "id_arroyo, nombre, longitud_km"],
    ["Punto_Muestreo", "pm", "id_punto, nombre_punto, ubicacion, latitud, longitud, <u>id_arroyo</u>, <u>id_municipio</u>"],
    ["Responsable", "r", "id_responsable, nombre, apellido, telefono, email, cargo"],
    ["Laboratorio", "l", "id_laboratorio, nombre, direccion, telefono, email, <u>id_municipio</u>"],
    ["Parametro", "p", "id_parametro, nombre, unidad_medida, limite_minimo, limite_maximo"],
    ["Muestra", "m", "id_muestra, fecha, hora, observaciones, <u>id_punto</u>, <u>id_responsable</u>"],
    ["Resultado_Muestra", "rm", "<u>id_muestra</u>, <u>id_parametro</u>, valor_obtenido, fecha_analisis, <u>id_laboratorio</u>"],
  ];
  $("#map-table").innerHTML = "<tr><th>Tabla</th><th>Alias</th><th>Columnas</th></tr>" +
    MAP.map((r) => `<tr><td><b>${r[0]}</b></td><td class="mono">${r[1]}</td><td class="mono">${r[2]}</td></tr>`).join("");
  $("#theory").innerHTML = D.theory.map((t) => `<div class="qa"><p class="qq">${esc(t.q)}</p><p>${esc(t.a)}</p></div>`).join("");
  $("#errors").innerHTML = D.errors.map((e) => `<div class="errrow"><span class="c">${esc(e.code)}</span><div><p class="m">${esc(e.msg)}</p><p>${esc(e.fix)}</p></div></div>`).join("");
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copy($("#" + b.dataset.copy).textContent)));

  /* ---------------- templates ---------------- */
  const ALERT_COND = {
    todas: "(rm.valor_obtenido < p.limite_minimo OR rm.valor_obtenido > p.limite_maximo)",
    alto: "rm.valor_obtenido > p.limite_maximo",
    bajo: "rm.valor_obtenido < p.limite_minimo",
  };
  const opt = (arr, all) => (all ? [["", all]] : []).concat(arr.map((v) => (Array.isArray(v) ? v : [v, v])));

  const TEMPLATES = [
    {
      id: "t-alertas", screen: "Consulta 1", title: "Alertas fuera de rango con filtros",
      desc: "La consulta 1 con filtros: tipo de alerta (Alto/Bajo), un arroyo, un parámetro y la página.",
      fields: [
        { k: "tipo", label: "Tipo de alerta", type: "select", options: () => [["todas", "Todas (Alto y Bajo)"], ["alto", "Solo Alto"], ["bajo", "Solo Bajo"]] },
        { k: "arroyo", label: "Arroyo", type: "select", options: () => opt(lists.arroyos, "Todos") },
        { k: "param", label: "Parámetro", type: "select", options: () => opt(lists.parametros, "Todos") },
        { k: "pag", label: "Página", type: "number", min: 1, value: 1 },
        { k: "n", label: "Filas por página", type: "number", min: 1, value: 6 },
      ],
      build(v) {
        const w = [ALERT_COND[v.tipo]];
        if (v.arroyo) w.push(`a.nombre = ${q(v.arroyo)}`);
        if (v.param) w.push(`p.nombre = ${q(v.param)}`);
        const n = Math.max(1, +v.n || 6), off = (Math.max(1, +v.pag || 1) - 1) * n;
        return `SELECT
    m.id_muestra,
    CONCAT(pm.nombre_punto, ' / ', mu.nombre) AS punto_municipio,
    a.nombre AS arroyo,
    p.nombre AS parametro,
    CONCAT(rm.valor_obtenido, ' ', p.unidad_medida) AS valor_unidad,
    CONCAT(p.limite_minimo, ' – ', p.limite_maximo) AS intervalo,
    l.nombre AS laboratorio,
    CASE
        WHEN rm.valor_obtenido < p.limite_minimo THEN 'Bajo'
        ELSE 'Alto'
    END AS estado
FROM Resultado_Muestra rm
JOIN Muestra m ON rm.id_muestra = m.id_muestra
JOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto
JOIN Arroyo a ON pm.id_arroyo = a.id_arroyo
JOIN Municipio mu ON pm.id_municipio = mu.id_municipio
JOIN Parametro p ON rm.id_parametro = p.id_parametro
JOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio
WHERE ${w.join("\n  AND ")}
ORDER BY m.id_muestra, p.id_parametro
LIMIT ${n} OFFSET ${off};`;
      },
      explain: (v) => `OFFSET = (página − 1) × filas = ${(Math.max(1, +v.pag || 1) - 1) * Math.max(1, +v.n || 6)}. Si mezclas OR con AND, el OR va entre paréntesis.`,
    },
    {
      id: "t-puntos", screen: "Consulta 2", title: "Directorio de puntos de muestreo filtrado",
      desc: "La consulta 2 filtrada por municipio, arroyo o ciudad.",
      fields: [
        { k: "por", label: "Filtrar por", type: "select", options: () => [["", "Sin filtro"], ["mu.nombre", "Municipio"], ["a.nombre", "Arroyo"], ["mu.ciudad", "Ciudad"]] },
        { k: "val", label: "Valor", type: "select", options: (v) => v.por === "mu.nombre" ? opt(lists.municipios) : v.por === "a.nombre" ? opt(lists.arroyos) : v.por === "mu.ciudad" ? opt(lists.ciudades) : [["", "—"]], dependsOn: "por" },
        { k: "pag", label: "Página", type: "number", min: 1, value: 1 },
      ],
      build(v) {
        const where = v.por && v.val ? `\nWHERE ${v.por} = ${q(v.val)}` : "";
        return `SELECT
    pm.id_punto,
    pm.nombre_punto,
    pm.ubicacion,
    CONCAT('Lat. ', pm.latitud, ' / Long. ', pm.longitud) AS coordenadas,
    a.nombre AS arroyo,
    mu.nombre AS municipio,
    mu.ciudad
FROM Punto_Muestreo pm
JOIN Arroyo a ON pm.id_arroyo = a.id_arroyo
JOIN Municipio mu ON pm.id_municipio = mu.id_municipio${where}
ORDER BY pm.id_punto
LIMIT 6 OFFSET ${(Math.max(1, +v.pag || 1) - 1) * 6};`;
      },
      explain: () => "El WHERE se pone entre los JOIN y el ORDER BY.",
    },
    {
      id: "t-stats", screen: "Consulta 3", title: "Estadísticas (COUNT, AVG, MIN, MAX)",
      desc: "La consulta 3: eliges cómo agrupar, un parámetro y, si quieres, un mínimo para el promedio (HAVING).",
      fields: [
        { k: "grp", label: "Agrupar por", type: "select", options: () => [["ap", "Arroyo y parámetro"], ["p", "Solo parámetro"], ["a", "Solo arroyo"], ["mp", "Municipio y parámetro"]] },
        { k: "param", label: "Parámetro", type: "select", options: () => opt(lists.parametros, "Todos") },
        { k: "having", label: "Promedio mayor a (opcional)", type: "number", value: "" },
        { k: "orden", label: "Ordenar", type: "select", options: () => [["id", "Por id"], ["prom_desc", "Promedio de mayor a menor"], ["prom_asc", "Promedio de menor a mayor"]] },
      ],
      build(v) {
        const G = {
          ap: { sel: "a.nombre AS arroyo,\n    p.nombre AS parametro,\n    p.unidad_medida,", grp: "a.id_arroyo, a.nombre, p.id_parametro, p.nombre, p.unidad_medida", ord: "a.id_arroyo, p.id_parametro", needA: true, needMu: false },
          p: { sel: "p.nombre AS parametro,\n    p.unidad_medida,", grp: "p.id_parametro, p.nombre, p.unidad_medida", ord: "p.id_parametro", needA: false, needMu: false },
          a: { sel: "a.nombre AS arroyo,", grp: "a.id_arroyo, a.nombre", ord: "a.id_arroyo", needA: true, needMu: false },
          mp: { sel: "mu.nombre AS municipio,\n    p.nombre AS parametro,\n    p.unidad_medida,", grp: "mu.id_municipio, mu.nombre, p.id_parametro, p.nombre, p.unidad_medida", ord: "mu.id_municipio, p.id_parametro", needA: false, needMu: true },
        }[v.grp];
        let joins = "JOIN Parametro p ON rm.id_parametro = p.id_parametro";
        if (G.needA || G.needMu) joins = "JOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\n" +
          (G.needA ? "JOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\n" : "") + (G.needMu ? "JOIN Municipio mu ON pm.id_municipio = mu.id_municipio\n" : "") + joins;
        const where = v.param ? `\nWHERE p.nombre = ${q(v.param)}` : "";
        const hav = v.having !== "" && !isNaN(+v.having) ? `\nHAVING AVG(rm.valor_obtenido) > ${+v.having}` : "";
        const ord = v.orden === "prom_desc" ? "promedio_valor DESC" : v.orden === "prom_asc" ? "promedio_valor ASC" : G.ord;
        return `SELECT
    ${G.sel}
    COUNT(*) AS total_analisis,
    ROUND(AVG(rm.valor_obtenido), 2) AS promedio_valor,
    MIN(rm.valor_obtenido) AS valor_minimo,
    MAX(rm.valor_obtenido) AS valor_maximo
FROM Resultado_Muestra rm
${joins}${where}
GROUP BY ${G.grp}${hav}
ORDER BY ${ord};`;
      },
      explain: () => "WHERE filtra filas ANTES de agrupar; HAVING filtra los grupos DESPUÉS (por eso el promedio va en HAVING).",
    },
    {
      id: "t-traza", screen: "Consulta 4", title: "Trazabilidad por responsable, laboratorio o fechas",
      desc: "La consulta 4 filtrada por quién tomó la muestra, qué laboratorio la analizó y un rango de fechas de toma.",
      fields: [
        { k: "resp", label: "Responsable", type: "select", options: () => opt(lists.responsables, "Todos") },
        { k: "lab", label: "Laboratorio", type: "select", options: () => opt(lists.laboratorios, "Todos") },
        { k: "desde", label: "Fecha desde", type: "date", value: "" },
        { k: "hasta", label: "Fecha hasta", type: "date", value: "" },
      ],
      build(v) {
        const w = [];
        if (v.resp) { const [n, ap] = v.resp.split(" "); w.push(`r.nombre = ${q(n)} AND r.apellido = ${q(ap)}`); }
        if (v.lab) w.push(`l.nombre = ${q(v.lab)}`);
        if (v.desde && v.hasta) w.push(`m.fecha BETWEEN ${q(v.desde)} AND ${q(v.hasta)}`);
        else if (v.desde) w.push(`m.fecha >= ${q(v.desde)}`);
        else if (v.hasta) w.push(`m.fecha <= ${q(v.hasta)}`);
        return `SELECT
    m.id_muestra,
    m.fecha AS fecha_toma,
    CONCAT(pm.nombre_punto, ' / ', mu.nombre) AS punto_municipio,
    CONCAT(r.nombre, ' ', r.apellido) AS responsable,
    p.nombre AS parametro,
    l.nombre AS laboratorio,
    ml.nombre AS municipio_laboratorio
FROM Resultado_Muestra rm
JOIN Muestra m ON rm.id_muestra = m.id_muestra
JOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto
JOIN Municipio mu ON pm.id_municipio = mu.id_municipio
JOIN Responsable r ON m.id_responsable = r.id_responsable
JOIN Parametro p ON rm.id_parametro = p.id_parametro
JOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio
JOIN Municipio ml ON l.id_municipio = ml.id_municipio${w.length ? "\nWHERE " + w.join("\n  AND ") : ""}
ORDER BY m.id_muestra, rm.id_parametro;`;
      },
      explain: () => "Municipio aparece dos veces: mu (municipio del punto) y ml (municipio del laboratorio).",
    },
    {
      id: "t-detalle", screen: "Consulta 5", title: "Detalle de una muestra por su ID",
      desc: "La consulta 5 completa: la ficha de la muestra y sus parámetros con el estado Dentro o Fuera de rango.",
      fields: [{ k: "id", label: "ID de la muestra", type: "select", options: () => opt(lists.muestras) }],
      build(v) {
        const id = +v.id || 1;
        return `-- Parte 1: ficha de la muestra
SELECT
    m.id_muestra,
    m.fecha AS fecha_toma,
    m.hora,
    pm.nombre_punto,
    mu.nombre AS municipio,
    a.nombre AS arroyo,
    CONCAT(r.nombre, ' ', r.apellido) AS responsable,
    m.observaciones
FROM Muestra m
JOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto
JOIN Municipio mu ON pm.id_municipio = mu.id_municipio
JOIN Arroyo a ON pm.id_arroyo = a.id_arroyo
JOIN Responsable r ON m.id_responsable = r.id_responsable
WHERE m.id_muestra = ${id};

-- Parte 2: parámetros evaluados
SELECT
    p.nombre AS parametro,
    rm.valor_obtenido,
    p.unidad_medida,
    p.limite_minimo,
    p.limite_maximo,
    CASE
        WHEN rm.valor_obtenido < p.limite_minimo
          OR rm.valor_obtenido > p.limite_maximo
        THEN 'Fuera de rango'
        ELSE 'Dentro de rango'
    END AS estado_parametro
FROM Resultado_Muestra rm
JOIN Parametro p ON rm.id_parametro = p.id_parametro
WHERE rm.id_muestra = ${id}
ORDER BY p.nombre;`;
      },
      explain: () => "Son dos consultas. El id se cambia en los dos WHERE.",
    },
    {
      id: "t-contar", screen: "Agrupar", title: "¿Cuántos … hay por cada …?",
      desc: "Cuenta muestras, análisis o alertas por municipio, arroyo, responsable, laboratorio, parámetro o ciudad.",
      fields: [
        { k: "que", label: "Contar", type: "select", options: () => [["muestras", "Muestras"], ["analisis", "Análisis (resultados)"], ["alertas", "Alertas (fuera de rango)"]] },
        { k: "por", label: "Por cada", type: "select", options: () => [["municipio", "Municipio"], ["arroyo", "Arroyo"], ["responsable", "Responsable"], ["laboratorio", "Laboratorio"], ["parametro", "Parámetro"], ["ciudad", "Ciudad"]] },
        { k: "ceros", label: "Incluir los que tienen 0 (LEFT JOIN)", type: "checkbox", value: true },
        { k: "min", label: "Solo si el total es mayor a (opcional)", type: "number", value: "" },
      ],
      build(v) {
        const J = v.ceros ? "LEFT JOIN" : "JOIN";
        const P = {
          municipio: { from: "Municipio g", name: "g.nombre AS municipio", grp: "g.id_municipio, g.nombre", path: [["pm", "Punto_Muestreo pm ON pm.id_municipio = g.id_municipio"], ["m", "Muestra m ON m.id_punto = pm.id_punto"], ["rm", "Resultado_Muestra rm ON rm.id_muestra = m.id_muestra"], ["p", "Parametro p ON p.id_parametro = rm.id_parametro"]] },
          ciudad: { from: "Municipio g", name: "g.ciudad", grp: "g.ciudad", path: [["pm", "Punto_Muestreo pm ON pm.id_municipio = g.id_municipio"], ["m", "Muestra m ON m.id_punto = pm.id_punto"], ["rm", "Resultado_Muestra rm ON rm.id_muestra = m.id_muestra"], ["p", "Parametro p ON p.id_parametro = rm.id_parametro"]] },
          arroyo: { from: "Arroyo g", name: "g.nombre AS arroyo", grp: "g.id_arroyo, g.nombre", path: [["pm", "Punto_Muestreo pm ON pm.id_arroyo = g.id_arroyo"], ["m", "Muestra m ON m.id_punto = pm.id_punto"], ["rm", "Resultado_Muestra rm ON rm.id_muestra = m.id_muestra"], ["p", "Parametro p ON p.id_parametro = rm.id_parametro"]] },
          responsable: { from: "Responsable g", name: "CONCAT(g.nombre, ' ', g.apellido) AS responsable", grp: "g.id_responsable, g.nombre, g.apellido", path: [["m", "Muestra m ON m.id_responsable = g.id_responsable"], ["rm", "Resultado_Muestra rm ON rm.id_muestra = m.id_muestra"], ["p", "Parametro p ON p.id_parametro = rm.id_parametro"]] },
          laboratorio: { from: "Laboratorio g", name: "g.nombre AS laboratorio", grp: "g.id_laboratorio, g.nombre", path: [["rm", "Resultado_Muestra rm ON rm.id_laboratorio = g.id_laboratorio"], ["p", "Parametro p ON p.id_parametro = rm.id_parametro"]] },
          parametro: { from: "Parametro p", name: "p.nombre AS parametro", grp: "p.id_parametro, p.nombre", path: [["rm", "Resultado_Muestra rm ON rm.id_parametro = p.id_parametro"]] },
        }[v.por];
        const hasM = P.path.some((x) => x[0] === "m");
        let need, cnt;
        if (v.que === "muestras") { need = hasM ? "m" : "rm"; cnt = hasM ? "COUNT(DISTINCT m.id_muestra)" : "COUNT(DISTINCT rm.id_muestra)"; }
        else if (v.que === "analisis") { need = "rm"; cnt = "COUNT(rm.id_muestra)"; }
        else { need = "p"; cnt = "SUM(CASE WHEN rm.valor_obtenido < p.limite_minimo OR rm.valor_obtenido > p.limite_maximo THEN 1 ELSE 0 END)"; if (v.por === "parametro") need = "rm"; }
        const joins = [];
        for (const [alias, txt] of P.path) { joins.push(`${J} ${txt}`); if (alias === need) break; }
        const label = { muestras: "total_muestras", analisis: "total_analisis", alertas: "total_alertas" }[v.que];
        const hav = v.min !== "" && !isNaN(+v.min) ? `\nHAVING ${cnt} > ${+v.min}` : "";
        return `SELECT
    ${P.name},
    ${cnt} AS ${label}
FROM ${P.from}
${joins.join("\n")}
GROUP BY ${P.grp}${hav}
ORDER BY ${label} DESC;`;
      },
      explain: (v) => (v.ceros ? "LEFT JOIN conserva también los que tienen 0." : "JOIN normal: solo aparecen los que tienen al menos 1.") + " COUNT(DISTINCT …) evita contar dos veces la misma muestra.",
    },
    {
      id: "t-top", screen: "Ordenar", title: "Los valores más altos o más bajos de un parámetro",
      desc: "Para preguntas como «¿cuál es la turbidez más alta?» o «los 3 pH más bajos».",
      fields: [
        { k: "param", label: "Parámetro", type: "select", options: () => opt(lists.parametros) },
        { k: "dir", label: "Orden", type: "select", options: () => [["DESC", "Más altos primero"], ["ASC", "Más bajos primero"]] },
        { k: "n", label: "Cuántos", type: "number", min: 1, value: 3 },
      ],
      build(v) {
        return `SELECT
    rm.id_muestra,
    a.nombre AS arroyo,
    m.fecha,
    rm.valor_obtenido,
    p.unidad_medida
FROM Resultado_Muestra rm
JOIN Parametro p ON rm.id_parametro = p.id_parametro
JOIN Muestra m ON rm.id_muestra = m.id_muestra
JOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto
JOIN Arroyo a ON pm.id_arroyo = a.id_arroyo
WHERE p.nombre = ${q(v.param || "pH")}
ORDER BY rm.valor_obtenido ${v.dir}
LIMIT ${Math.max(1, +v.n || 1)};`;
      },
      explain: () => "ORDER BY … DESC + LIMIT 1 = «el más alto». ASC = «el más bajo».",
    },
    {
      id: "t-buscar", screen: "Filtrar", title: "Buscar muestras por fecha, texto o punto",
      desc: "Combina BETWEEN (rango de fechas), LIKE (texto que contiene) y un punto de muestreo.",
      fields: [
        { k: "desde", label: "Desde", type: "date", value: "2026-11-01" },
        { k: "hasta", label: "Hasta", type: "date", value: "2026-11-30" },
        { k: "txt", label: "Observaciones contienen", type: "text", value: "" },
        { k: "punto", label: "Punto de muestreo", type: "select", options: () => opt(lists.puntos, "Todos") },
      ],
      build(v) {
        const w = [];
        if (v.desde && v.hasta) w.push(`m.fecha BETWEEN ${q(v.desde)} AND ${q(v.hasta)}`);
        else if (v.desde) w.push(`m.fecha >= ${q(v.desde)}`);
        else if (v.hasta) w.push(`m.fecha <= ${q(v.hasta)}`);
        if (v.txt) w.push(`m.observaciones LIKE ${q("%" + v.txt + "%")}`);
        if (v.punto) w.push(`pm.nombre_punto = ${q(v.punto)}`);
        return `SELECT
    m.id_muestra,
    m.fecha,
    m.hora,
    pm.nombre_punto,
    m.observaciones
FROM Muestra m
JOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto${w.length ? "\nWHERE " + w.join("\n  AND ") : ""}
ORDER BY m.fecha;`;
      },
      explain: () => "% en LIKE significa «cualquier texto». BETWEEN incluye las dos fechas.",
    },
    {
      id: "t-insert", screen: "CRUD", title: "Insertar (INSERT)",
      desc: "Agregar un municipio, un arroyo o una muestra nueva.",
      fields: [
        { k: "tabla", label: "Qué insertar", type: "select", options: () => [["municipio", "Municipio"], ["arroyo", "Arroyo"], ["muestra", "Muestra"]] },
        { k: "a", label: "Nombre / fecha", type: "text", value: "San Martin" },
        { k: "b", label: "Ciudad / longitud / punto", type: "text", value: "Ciudad Aurora" },
      ],
      build(v) {
        if (v.tabla === "arroyo") return `INSERT INTO Arroyo (nombre, longitud_km)\nVALUES (${q(v.a || "Arroyo Nuevo")}, ${isNaN(+v.b) || v.b === "" ? 5.5 : +v.b});`;
        if (v.tabla === "muestra") return `INSERT INTO Muestra (fecha, hora, observaciones, id_punto, id_responsable)\nVALUES (${q(/^\d{4}-\d{2}-\d{2}$/.test(v.a) ? v.a : "2026-12-14")}, '09:00:00', 'Muestra de prueba', ${+v.b > 0 ? +v.b : 1}, 1);`;
        return `INSERT INTO Municipio (nombre, ciudad)\nVALUES (${q(v.a || "San Martin")}, ${q(v.b || "Ciudad Aurora")});`;
      },
      explain: (v) => ({ municipio: "Campos: nombre y ciudad. El id lo pone AUTO_INCREMENT.", arroyo: "Campos: nombre y longitud en km (número > 0, por el CHECK).", muestra: "Campos: fecha (AAAA-MM-DD) e id del punto (1 a 10). El responsable queda en 1." })[v.tabla],
    },
    {
      id: "t-upddel", screen: "CRUD", title: "Modificar o borrar (UPDATE / DELETE)",
      desc: "Siempre con WHERE: sin WHERE se modifican o borran TODAS las filas.",
      fields: [
        { k: "op", label: "Operación", type: "select", options: () => [["upd", "UPDATE: cambiar la longitud de un arroyo"], ["del", "DELETE: borrar un municipio por nombre"], ["delm", "DELETE: borrar una muestra (CASCADE)"]] },
        { k: "x", label: "Nombre / id", type: "text", value: "Arroyo Cristal" },
        { k: "y", label: "Nuevo valor (UPDATE)", type: "text", value: "11.25" },
      ],
      build(v) {
        if (v.op === "del") return `DELETE FROM Municipio\nWHERE nombre = ${q(v.x || "San Martin")};`;
        if (v.op === "delm") return `DELETE FROM Muestra\nWHERE id_muestra = ${+v.x > 0 ? +v.x : 20};`;
        return `UPDATE Arroyo\nSET longitud_km = ${isNaN(+v.y) || v.y === "" ? 11.25 : +v.y}\nWHERE nombre = ${q(v.x || "Arroyo Cristal")};`;
      },
      explain: (v) => v.op === "del" ? "Si el municipio tiene puntos o laboratorios, da el error 1451 (RESTRICT). Es correcto: protege los datos." :
        v.op === "delm" ? "Al borrar la muestra se borran también sus resultados (ON DELETE CASCADE)." :
        "En Workbench, si sale el error 1175, ejecuta antes SET SQL_SAFE_UPDATES = 0;",
    },
  ];

  function fieldHTML(t, f) {
    const id = `${t.id}-${f.k}`;
    if (f.type === "select") return `<div class="field"><label for="${id}">${f.label}</label><select id="${id}" data-k="${f.k}"></select></div>`;
    if (f.type === "checkbox") return `<div class="field check"><input id="${id}" type="checkbox" data-k="${f.k}" ${f.value ? "checked" : ""}><label for="${id}">${f.label}</label></div>`;
    return `<div class="field"><label for="${id}">${f.label}</label><input id="${id}" type="${f.type}" data-k="${f.k}" value="${esc(f.value ?? "")}" ${f.min !== undefined ? `min="${f.min}"` : ""}></div>`;
  }
  function vals(el) {
    const v = {};
    el.querySelectorAll("[data-k]").forEach((i) => { v[i.dataset.k] = i.type === "checkbox" ? i.checked : i.value; });
    return v;
  }
  function fillSelect(sel, options, keep) {
    const prev = keep ? sel.value : null;
    sel.innerHTML = options.map(([val, txt]) => `<option value="${esc(val)}">${esc(txt)}</option>`).join("");
    if (prev !== null && options.some((o) => o[0] === prev)) sel.value = prev;
  }
  function renderTemplates() {
    $("#stat-tpl").textContent = TEMPLATES.length;
    $("#tpl-list").innerHTML = TEMPLATES.map((t) => `
      <div class="card tpl" id="${t.id}">
        <div class="tpl-head"><span class="tag">${t.screen}</span><h3>${t.title}</h3></div>
        <p class="desc">${t.desc}</p>
        <div class="fields">${t.fields.map((f) => fieldHTML(t, f)).join("")}</div>
        <pre class="code"></pre>
        <div class="actions"><button class="btn" data-act="copy">Copiar</button><button class="btn blue" data-act="try">Probar en el simulador</button></div>
        <p class="explain"></p>
      </div>`).join("");
    TEMPLATES.forEach((t) => {
      const el = document.getElementById(t.id);
      const update = (changedKey) => {
        let v = vals(el);
        t.fields.forEach((f) => {
          if (f.type === "select" && (changedKey === undefined || f.dependsOn === changedKey)) {
            fillSelect(el.querySelector(`[data-k="${f.k}"]`), f.options(v), changedKey === undefined);
          }
        });
        v = vals(el);
        paint(el.querySelector("pre"), t.build(v));
        el.querySelector(".explain").textContent = "💡 " + t.explain(v);
      };
      t._update = update;
      el.addEventListener("input", (e) => update(e.target.dataset.k));
      el.addEventListener("change", (e) => update(e.target.dataset.k));
      el.querySelector('[data-act="copy"]').addEventListener("click", () => copy(el.querySelector("pre").textContent));
      el.querySelector('[data-act="try"]').addEventListener("click", () => tryIt(el.querySelector("pre").textContent));
      update();
    });
  }

  /* ---------------- bank ---------------- */
  const SECS = [["O", "Sus 5 consultas"]].concat([...new Map(D.bank.map((b) => [b.sec, b.secName]))]);
  let activeSec = "";
  const allItems = D.originals.map((o) => ({ id: o.id, sec: "O", secName: "Sus 5 consultas", ask: o.title + " (" + o.screen + ")", sql: o.sql, tip: "Consulta original del documento.", rows: null }))
    .concat(D.bank);
  function renderChips() {
    $("#chips").innerHTML = [["", "Todas"]].concat(SECS).map(([k, n]) => `<button class="chip ${k === activeSec ? "on" : ""}" data-sec="${k}">${esc(n)}</button>`).join("");
    $("#chips").querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => { activeSec = c.dataset.sec; renderChips(); renderBank(); }));
  }
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function renderBank() {
    const term = norm($("#search").value.trim());
    const items = allItems.filter((b) => (!activeSec || b.sec === activeSec) && (!term || norm(b.ask + " " + b.sql + " " + b.tip + " " + b.secName).includes(term)));
    $("#stat-bank").textContent = allItems.length;
    $("#bank-list").innerHTML = items.length ? items.map((b, i) => `
      <div class="card q">
        <p class="ask"><span class="id">${esc(b.id)}</span>${b.sec === "O" ? "" : "Si la profe pide: "}<b>${esc(b.ask)}</b></p>
        <p class="tip">💡 ${esc(b.tip)} ${b.rows !== null && b.rows !== undefined ? `<span class="rows">· Resultado esperado: ${b.rows} fila${b.rows === 1 ? "" : "s"}</span>` : ""}</p>
        <pre class="code">${highlight(b.sql)}</pre>
        <div class="actions"><button class="btn" data-i="${i}" data-act="copy">Copiar</button><button class="btn blue" data-i="${i}" data-act="try">Probar en el simulador</button></div>
      </div>`).join("") : `<p class="empty">No hay consultas con esa palabra. Prueba con otra (por ejemplo «promedio», «arroyo» o «página»).</p>`;
    $("#bank-list").querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => {
      const b = items[+btn.dataset.i];
      btn.dataset.act === "copy" ? copy(b.sql) : tryIt(b.sql);
    }));
  }
  $("#search").addEventListener("input", renderBank);

  /* ---------------- simulator ---------------- */
  const HINTS = [
    [/no such column: (\S+)/i, (m) => `La columna ${m[1]} no existe (en MySQL es el error 1054). Revisa cómo se escribe en el mapa de tablas o si usaste el alias correcto.`],
    [/ambiguous column name: (\S+)/i, (m) => `«${m[1]}» está en varias tablas (en MySQL, error 1052). Ponle el alias delante, por ejemplo a.nombre o p.nombre.`],
    [/no such table: (\S+)/i, (m) => `La tabla ${m[1]} no existe (en MySQL, error 1146). Revisa mayúsculas y guion bajo: Punto_Muestreo, Resultado_Muestra.`],
    [/syntax error/i, () => "Error de sintaxis (en MySQL, error 1064). Revisa comas sobrantes antes de FROM, comillas sin cerrar y el orden SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT."],
    [/FOREIGN KEY constraint failed/i, () => "Falla una clave foránea: estás borrando algo que se usa en otra tabla (en MySQL, 1451) o pusiste un id que no existe (en MySQL, 1452)."],
    [/UNIQUE constraint failed|PRIMARY KEY/i, () => "Valor repetido en una clave primaria o UNIQUE (en MySQL, error 1062)."],
    [/CHECK constraint failed/i, () => "No cumple una regla CHECK (por ejemplo, longitud_km debe ser mayor a 0)."],
    [/misuse of aggregate/i, () => "Usaste COUNT/AVG en el WHERE: va en HAVING (después del GROUP BY)."],
  ];
  function adapt(sql) {
    // MySQL-only statements → no-ops in SQLite
    return sql.replace(/^\s*USE\s+\w+\s*;/gim, "").replace(/^\s*SET\s+SQL_SAFE_UPDATES\s*=\s*\d\s*;/gim, "").replace(/LAST_INSERT_ID\(\)/gi, "last_insert_rowid()");
  }
  function fmt(v) { return v === null ? "NULL" : typeof v === "number" && !Number.isInteger(v) ? (Math.round(v * 100) / 100).toFixed(2) : String(v); }
  function run() {
    const out = $("#out");
    if (!db) { out.innerHTML = `<div class="err">La base todavía se está cargando…</div>`; return; }
    const sql = adapt($("#sql").value);
    if (!sql.trim()) { out.innerHTML = ""; return; }
    try {
      const res = db.exec(sql);
      const changed = db.getRowsModified();
      if (!res.length) {
        out.innerHTML = `<div class="ok">✔ Ejecutado. Filas afectadas: <b>${changed}</b>. (Si era un SELECT, no devolvió filas.)</div>`;
        return;
      }
      out.innerHTML = res.map((r, i) => `
        <div class="result">
          ${res.length > 1 ? `<p class="rows">Resultado ${i + 1}</p>` : ""}
          <p class="rows">${r.values.length} fila${r.values.length === 1 ? "" : "s"}</p>
          <table class="tbl"><tr>${r.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>
          ${r.values.map((row) => `<tr>${row.map((v) => `<td>${esc(fmt(v))}</td>`).join("")}</tr>`).join("")}</table>
        </div>`).join("");
    } catch (e) {
      const msg = String(e.message || e);
      const h = HINTS.find(([re]) => re.test(msg));
      out.innerHTML = `<div class="err"><b>Error:</b> ${esc(msg)}${h ? `<p class="hint">💡 ${esc(h[1](msg.match(h[0])))}</p>` : ""}</div>`;
    }
  }
  function loadDB() {
    db = new SQL.Database();
    db.run("PRAGMA foreign_keys = ON;");
    db.exec(D.seed);
  }
  function hasConcat() { try { db.exec("SELECT CONCAT('a','b')"); return true; } catch (e) { return false; } }
  function col(sql) { return (db.exec(sql)[0] || { values: [] }).values.map((r) => r[0]); }
  function fillLists() {
    lists.arroyos = col("SELECT nombre FROM Arroyo ORDER BY id_arroyo");
    lists.municipios = col("SELECT nombre FROM Municipio ORDER BY id_municipio");
    lists.ciudades = col("SELECT DISTINCT ciudad FROM Municipio ORDER BY ciudad");
    lists.parametros = col("SELECT nombre FROM Parametro ORDER BY id_parametro");
    lists.responsables = col("SELECT nombre || ' ' || apellido FROM Responsable ORDER BY id_responsable");
    lists.laboratorios = col("SELECT nombre FROM Laboratorio ORDER BY id_laboratorio");
    lists.puntos = col("SELECT nombre_punto FROM Punto_Muestreo ORDER BY id_punto");
    lists.muestras = col("SELECT id_muestra FROM Muestra ORDER BY id_muestra").map((id) => [String(id), "Muestra " + id]);
  }


  /* editor overlay: colored copy of the textarea behind transparent text */
  function syncEditor() {
    const ta = $("#sql"), pre = $("#sql-hl");
    pre.innerHTML = highlight(ta.value) + "\n";
    pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft;
  }
  $("#sql").addEventListener("input", syncEditor);
  $("#sql").addEventListener("scroll", syncEditor);
  $("#sql").addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); const t = e.target, a = t.selectionStart; t.setRangeText("    ", a, t.selectionEnd, "end"); syncEditor(); }
  });
  syncEditor();

  /* tabs, full script, quick table buttons, clear */
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x === t));
    document.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.tab; });
    if (t.dataset.tab === "codigo" && !$("#full-script").dataset.done) { paint($("#full-script"), D.fullScript); $("#full-script").dataset.done = "1"; }
  }));
  $("#copy-full").addEventListener("click", () => copy(D.fullScript));
  document.querySelectorAll("[data-table]").forEach((b) => b.addEventListener("click", () => { $("#sql").value = `SELECT * FROM ${b.dataset.table};`; syncEditor(); run(); }));
  $("#clear").addEventListener("click", () => { $("#sql").value = ""; syncEditor(); $("#out").innerHTML = ""; $("#sql").focus(); });
  $("#run").addEventListener("click", run);
  $("#sql").addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); run(); } });
  $("#reset").addEventListener("click", () => { if (SQL) { loadDB(); $("#out").innerHTML = `<div class="ok">Base reiniciada con los 120 registros originales.</div>`; } });
  $("#copy-sim").addEventListener("click", () => copy($("#sql").value));

  renderChips();
  renderBank();

  if (typeof initSqlJs === "function") {
    initSqlJs({ locateFile: (f) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.12.0/${f}` }).then((S) => {
      SQL = S; loadDB(); fillLists(); renderTemplates();
      $("#sim-status").textContent = hasConcat() ? "Base lista ✔ (120 registros)" : "Base lista ✔";
      run();
    }).catch((e) => { $("#sim-status").textContent = "No se pudo cargar el simulador: " + e; renderTemplates(); });
  } else {
    $("#sim-status").textContent = "Sin conexión: el simulador necesita internet. Las plantillas y el banco funcionan igual.";
    renderTemplates();
  }
})();
