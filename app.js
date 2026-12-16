(function () {
  const D = window.RELATION_DATA;
  const color = g => D.groups[g] || "#9a9a9a";
  const DEFAULT_LINK = "#5a5245", HL = "#d9a35b";

  // 人物＋群體（群體也當成一個點，讓箭頭可以連到框）
  const people = D.nodes.map(n => ({ ...n }));
  const clusters = (D.clusters || []).map(c => ({
    ...c, id: c.id || "cluster:" + c.name, group: c.group || c.name, isCluster: true,
    nodes: c.members.map(id => people.find(n => n.id === id)).filter(Boolean)
  }));
  const nodes = [...people, ...clusters];
  const byId = new Map(nodes.map(n => [n.id, n]));
  const links = D.links.filter(l => byId.has(l.source) && byId.has(l.target)).map((l, i) => ({ ...l, i }));
  const hidden = new Set();
  let selected = null, query = "", sortKey = null, sortDir = 1;

  { const h = document.getElementById("title"); h.textContent = D.title || "人物關係網"; const s = document.createElement("span"); s.className = "title-tip"; s.textContent = "（推薦使用電腦觀看）"; h.appendChild(s); const d = document.createElement("div"); d.className = "title-note"; d.textContent = "此網頁為洛狗所創，僅代表洛狗主觀分析觀點，不全然代表客觀事實，另有AI客觀協助事件分析判斷"; h.appendChild(d); }
  document.title = D.title || "人物關係網";

  // ---------- 備註排版 ----------
  // 規則（寫在 data.js 的 desc / tip 裡）：
  //   每一行用 \n 分開
  //   「1.」「2.」開頭 → 編號清單      「- 」開頭 → 項目清單
  //   結尾是「：」 → 小標題             整行用（）包起來 → 灰色小字註記
  //   其他 → 一般段落
  //   [文字](網址) → 連結；直接貼的網址也會變成連結
  const escRaw = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // 從 YouTube 網址取出影片 ID（youtu.be/ID、watch?v=ID、shorts/ID）
  const youtubeId = url => {
    const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
  };
  const escHTML = s => {
    const parts = [];
    // ![說明](img/xxx.jpg) → 圖片（點了開大圖）
    const imgRe = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;
    const im = String(s ?? "").match(imgRe);
    if (im) return `<a class="note-img" href="${escRaw(im[2])}" target="_blank" rel="noopener"><img src="${escRaw(im[2])}" alt="${escRaw(im[1])}" loading="lazy">${im[1] ? `<small>${escRaw(im[1])}</small>` : ""}</a>`;
    const re = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s）)]+)/g;
    let last = 0, m;
    s = String(s ?? "");
    while ((m = re.exec(s))) {
      parts.push(escRaw(s.slice(last, m.index)));
      const url = m[2] || m[3], text = m[1] || m[3].replace(/^https?:\/\/(www\.)?/, "");
      const yt = youtubeId(url);
      parts.push(yt
        // YouTube 連結：顯示影片縮圖預覽卡片
        ? `<a class="yt-card" href="${escRaw(url)}" target="_blank" rel="noopener">` +
          `<span class="yt-thumb"><img src="https://i.ytimg.com/vi/${yt}/mqdefault.jpg" alt="" loading="lazy"><i class="yt-play"></i></span>` +
          `<span class="yt-text"><b>${escRaw(m[1] || "YouTube 影片")}</b><small>youtu.be/${yt}</small></span></a>`
        : `<a href="${escRaw(url)}" target="_blank" rel="noopener">${escRaw(text)}</a>`);
      last = re.lastIndex;
    }
    parts.push(escRaw(s.slice(last)));
    return parts.join("");
  };
  function fmt(text) {
    if (!text) return "";
    let html = "", list = null;
    const close = () => { if (list) { html += `</${list}>`; list = null; } };
    String(text).split("\n").map(s => s.trim()).filter(Boolean).forEach(line => {
      let m;
      if ((m = line.match(/^(\d+)[.、．]\s*(.*)$/))) {
        if (list !== "ol") { close(); html += "<ol>"; list = "ol"; }
        html += `<li>${escHTML(m[2])}</li>`;
      } else if ((m = line.match(/^[-・•]\s*(.*)$/))) {
        if (list !== "ul") { close(); html += "<ul>"; list = "ul"; }
        html += `<li>${escHTML(m[1])}</li>`;
      } else {
        close();
        if (/[：:]$/.test(line)) html += `<div class="lead">${escHTML(line)}</div>`;
        else if (/^[（(].*[）)]$/.test(line)) html += `<div class="aside">${escHTML(line)}</div>`;
        else html += `<p>${escHTML(line)}</p>`;
      }
    });
    close();
    return `<div class="fmt">${html}</div>`;
  }

  // ---------- 圖 ----------
  const ARROW = 18;            // 箭頭頭部大小（px）
  const FRAME = 7;             // 事件主角頭貼外框的距離（px）
  const openNotes = new Set(); // 已展開備註的關係
  const svg = d3.select("#graph");
  const wrap = document.getElementById("graph-wrap");
  const root = svg.append("g");

  // 每種線色一個箭頭
  const linkColors = [...new Set([DEFAULT_LINK, HL, ...links.map(l => l.color).filter(Boolean)])];
  const markerId = c => "arrow-" + linkColors.indexOf(c);
  svg.append("defs").selectAll("marker").data(linkColors).join("marker")
    .attr("id", markerId).attr("viewBox", "0 -5 10 10")
    .attr("refX", 0).attr("markerUnits", "userSpaceOnUse")
    .attr("markerWidth", ARROW).attr("markerHeight", ARROW).attr("orient", "auto-start-reverse")
    .append("path").attr("d", "M0,-5L10,0L0,5").attr("fill", c => c);

  // 事件主因（main: true 的關係）：大紅箭頭＋白框
  const BIG = 40, MAIN_RED = "#e0342b";
  svg.select("defs").append("marker").attr("id", "arrow-main").attr("viewBox", "-1 -6 12 12")
    .attr("refX", 0).attr("markerUnits", "userSpaceOnUse")
    .attr("markerWidth", BIG).attr("markerHeight", BIG).attr("orient", "auto-start-reverse")
    .append("path").attr("d", "M0,-5L10,0L0,5Z").attr("fill", MAIN_RED)
    .attr("stroke", "#fff").attr("stroke-width", 0.8).attr("stroke-linejoin", "round");
  const tipLen = d => (d.main ? BIG * 10 / 12 : ARROW);

  // 電腦版不提供縮放／平移（滑鼠滾輪只用來上下捲動網頁）；手機版縮放見 applyZoomMode()
  // 點空白處：取消選取，並收起所有展開的備註
  svg.on("click", e => {
    if (e.target !== svg.node()) return;
    select(null);
    if (openNotes.size) { openNotes.clear(); drawLabels(); }
  });

  const clusterG = root.append("g");
  // 線上文字（含展開的備註）放最上層，備註才不會被人物蓋住
  const linkG = root.append("g"), nodeG = root.append("g"), labelG = root.append("g");

  // 滑鼠提示框
  const tip = document.createElement("div");
  tip.id = "tip";
  wrap.appendChild(tip);
  function showTip(e, d) {
    if (!d.tip) { tip.style.display = "none"; return; }
    tip.innerHTML = `<div class="tip-title">${escHTML(d.name)}</div>` + fmt(d.tip);
    tip.style.display = "block";
    const b = wrap.getBoundingClientRect();
    let x = e.clientX - b.left + 16, y = e.clientY - b.top + 16;
    if (x + tip.offsetWidth > b.width - 8) x = e.clientX - b.left - tip.offsetWidth - 16;
    if (y + tip.offsetHeight > b.height - 8) y = e.clientY - b.top - tip.offsetHeight - 16;
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  const hideTip = () => { tip.style.display = "none"; };

  const R = n => n.size || (n.main ? 30 : n.img ? 24 : 18); // 有頭貼的預設大一點

  let W = 0, H = 0;
  // pin 座標 → 畫面座標（上下各留 M px 給框的標題與弧線上的字，避免被畫面邊緣切掉）
  // 底部另外保留 BOTTOM px，給從下方大繞圈的線（via）使用
  const M = 36, BOTTOM = 120;
  // SHIFT：整張圖往右下平移的距離（px）
  const SHIFT_X = 30, SHIFT_Y = 20;
  const pinXY = p => [SHIFT_X + W / 2 + p[0] * W / 2, SHIFT_Y + M + (p[1] + 1) / 2 * (H - 2 * M - BOTTOM)];
  // 手機專用（觸控螢幕＋窄畫面）：關係圖用固定的「虛擬畫布」排版，可雙指縮放、拖曳移動
  // 電腦（就算視窗拉窄）不會進入這個模式，也不能縮放
  const MOBILE_W = 2600, MOBILE_H = 1870; // 畫布越大，頭貼和字相對越小
  const MOBILE_Q = "(max-width: 900px) and (pointer: coarse)";
  const isMobile = () => window.matchMedia(MOBILE_Q).matches;
  const zoom = d3.zoom().scaleExtent([0.1, 3]).on("zoom", e => root.attr("transform", e.transform));
  let zoomMode = null, zoomWidth = 0;
  function applyZoomMode() {
    const mobile = isMobile();
    // 只在模式或寬度改變時重設（避免手機網址列伸縮時把使用者縮放的畫面重置）
    if (mobile === zoomMode && (!mobile || wrap.clientWidth === zoomWidth)) return;
    zoomMode = mobile; zoomWidth = wrap.clientWidth;
    if (mobile) {
      svg.call(zoom).on("dblclick.zoom", null);
      const k = wrap.clientWidth / W;
      svg.call(zoom.transform, d3.zoomIdentity.translate(0, Math.max(0, (wrap.clientHeight - H * k) / 2)).scale(k));
    } else {
      svg.on(".zoom", null);
      root.attr("transform", null);
    }
  }
  function size() {
    W = isMobile() ? MOBILE_W : wrap.clientWidth;
    H = isMobile() ? MOBILE_H : wrap.clientHeight;
    applyZoomMode();
    people.forEach(n => {
      if (n.pin) [n.fx, n.fy] = pinXY(n.pin);
    });
    clusters.forEach(c => {
      if (!c.nodes.length) return;
      c.fx = c.x = d3.mean(c.nodes, n => n.fx ?? n.x ?? W / 2);
      c.fy = c.y = d3.mean(c.nodes, n => n.fy ?? n.y ?? H / 2);
    });
    sim.force("center", d3.forceCenter(W / 2, H / 2)).alpha(0.3).restart();
  }

  const sim = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id).distance(150).strength(l => (l.source.isCluster || l.target.isCluster ? 0 : 1)))
    .force("charge", d3.forceManyBody().strength(d => (d.isCluster ? 0 : -500)))
    .force("collide", d3.forceCollide(d => (d.isCluster ? 0 : R(d) + 24)));

  const lineColor = d => d.main ? MAIN_RED : (d.color || DEFAULT_LINK);
  const markerFor = (d, hl) => d.main ? "url(#arrow-main)" : `url(#${markerId(hl ? HL : lineColor(d))})`;
  // 事件主因的白色外框（畫在線的下面）
  const casingSel = linkG.selectAll("path.link-casing").data(links.filter(l => l.main)).join("path").attr("class", "link-casing");
  const linkSel = linkG.selectAll("path.link").data(links).join("path")
    .attr("class", d => "link" + (d.main ? " main-cause" : ""))
    .style("stroke", lineColor);
  // 透明粗線：讓滑鼠比較好點到箭頭
  const hitSel = linkG.selectAll("path.link-hit").data(links).join("path").attr("class", "link-hit")
    .on("mouseenter", (e, d) => focus(null, d.i))
    .on("mouseleave", () => focus(selected))
    .on("click", (e, d) => { e.stopPropagation(); toggleNote(d); });
  // 主線重點的大箭頭（含白框）蓋在其他箭頭上面；但仍在人物、線上文字之下，滑鼠感應線維持最上層
  casingSel.raise(); linkSel.filter(d => d.main).raise(); hitSel.raise();

  // 線上的字＋可展開的備註
  const labelSel = labelG.selectAll("g").data(links).join("g").attr("class", d => "link-lab" + (d.main ? " main-cause" : ""))
    .on("mouseenter", (e, d) => focus(null, d.i))
    .on("mouseleave", () => focus(selected))
    .on("click", (e, d) => {
      e.stopPropagation();
      if (e.target.closest && e.target.closest("a")) return; // 點備註裡的連結：開連結，不收起備註
      toggleNote(d);
    });
  labelSel.append("text").attr("class", "link-label").style("fill", d => d.color || null);
  // 展開的備註：用 HTML 排版（自動換行、清單），放在線上文字的正下方
  const NOTE_W = 260;
  const noteSel = labelSel.append("foreignObject").attr("class", "note")
    .attr("x", -NOTE_W / 2).attr("y", 10).attr("width", NOTE_W).attr("height", 10).style("display", "none");
  noteSel.append("xhtml:div").attr("class", "note-box")
    .on("wheel", e => e.stopPropagation())        // 在備註框裡滾輪＝捲動備註，不縮放關係圖
    .on("mousedown", e => e.stopPropagation());   // 在備註框裡按住不會拖動關係圖

  // 事件順序編號：①②③…（背景關係不編號）
  const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚";
  const orderMark = d => (d.order ? (CIRCLED[d.order - 1] || `(${d.order})`) + " " : "");
  function drawLabels() {
    labelSel.select("text.link-label").text(d =>
      (d.label || "") + (d.desc ? (openNotes.has(d.i) ? " ▾" : " ▸") : ""));
    const isOpen = d => openNotes.has(d.i) && !!d.desc;
    noteSel.style("display", d => isOpen(d) ? null : "none").each(function (d) {
      if (!isOpen(d)) return;
      const fo = d3.select(this), box = fo.select("div.note-box").node();
      box.innerHTML = fmt(d.desc);
      const fit = () => {
        fo.attr("width", NOTE_W).attr("x", -NOTE_W / 2);
        const w = box.offsetWidth, h = box.offsetHeight; // 框依內容縮放，置中在文字下方
        fo.attr("x", -w / 2).attr("width", w + 2).attr("height", h + 4).attr("y", 10);
        // 超出關係圖範圍（例如太靠底、會被下方大事記切掉）：先改放到文字上方，還不夠就往內推
        const W = wrap.getBoundingClientRect(), r = fo.node().getBoundingClientRect(), M = 6;
        const k = r.height / (h + 4) || 1;
        let dy = 0, dx = 0;
        if (r.bottom > W.bottom - M) {
          const up = -(h + 4) - 26 - 10; // 放到線上文字上方
          dy = (up - 10) * k;
          if (r.top + dy < W.top + M) dy = (W.bottom - M) - r.bottom; // 上方也放不下：貼齊底邊
        }
        if (r.top + dy < W.top + M) dy = W.top + M - r.top;
        if (r.right > W.right - M) dx = W.right - M - r.right;
        if (r.left + dx < W.left + M) dx = W.left + M - r.left;
        fo.attr("y", 10 + dy / k).attr("x", -w / 2 + dx / k);
      };
      fit();
      box.querySelectorAll("img").forEach(img => { if (!img.complete) img.onload = fit; }); // 圖片載入後重新量大小
    });
    labelSel.filter(d => openNotes.has(d.i)).raise(); // 展開中的備註放最上層
  }
  function toggleNote(d) {
    if (!d.desc) return; // 沒有備註的線不展開
    openNotes.has(d.i) ? openNotes.delete(d.i) : openNotes.add(d.i);
    drawLabels();
  }
  drawLabels();

  const nodeSel = nodeG.selectAll("g").data(people).join("g")
    .attr("class", d => "node" + (d.main || (d.size > 18 && !d.dots) ? " main" : ""))
    .on("mouseenter", (e, d) => { focus(d.id); showTip(e, d); })
    .on("mousemove", (e, d) => showTip(e, d))
    .on("mouseleave", () => { focus(selected); hideTip(); })
    .on("click", (e, d) => { e.stopPropagation(); select(d.id, false, true); })
    .call(d3.drag()
      .on("start", (e, d) => { if (!e.active) sim.alphaTarget(0.2).restart(); d.fx = d.x; d.fy = d.y; })
      .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
      .on("end", (e, d) => { if (!e.active) sim.alphaTarget(0); if (!d.pin) { d.fx = null; d.fy = null; } }));
  // 一般人物：一個圓；dots：用好幾個小點代表一群人
  nodeSel.filter(d => !d.dots).append("circle").attr("r", R).attr("fill", d => color(d.group))
    .style("stroke", d => d.ring || null); // ring：自訂外框色（黑色圓球用）
  // img：頭貼（裁成圓形，外圈用分類顏色）
  const defs = svg.select("defs");
  nodeSel.filter(d => d.img).each(function (d) {
    const id = "clip-" + d.id.replace(/[^\w-]/g, "_");
    defs.append("clipPath").attr("id", id).append("circle").attr("r", R(d));
    const g = d3.select(this);
    g.append("image").attr("href", d.img).attr("x", -R(d)).attr("y", -R(d))
      .attr("width", R(d) * 2).attr("height", R(d) * 2)
      .attr("preserveAspectRatio", "xMidYMid slice").attr("clip-path", `url(#${id})`)
      .style("pointer-events", "none");
    g.append("circle").attr("class", "ring").attr("r", R(d)).attr("fill", "none").attr("stroke", color(d.group));
  });
  // 事件主角：頭貼外再加一圈框
  nodeSel.filter(d => d.main).append("circle").attr("class", "main-frame").attr("r", d => R(d) + FRAME);
  nodeSel.filter(d => d.dots).each(function (d) {
    const g = d3.select(this);
    g.append("circle").attr("r", R(d)).attr("fill", "transparent").style("stroke", "none"); // 滑鼠感應範圍（不畫外框）
    const pts = [[-15, -9], [11, -14], [16, 9], [-9, 13], [1, -1], [-21, 5], [21, -4]].slice(0, d.dots);
    pts.forEach(([x, y]) => g.append("circle").attr("class", "dot").attr("cx", x).attr("cy", y).attr("r", 5).attr("fill", color(d.group)));
  });
  nodeSel.append("text").attr("class", "name").attr("dy", d => R(d) + (d.main ? FRAME : 0) + 18).text(d => d.name);
  nodeSel.append("text").attr("class", "role-t").attr("dy", d => R(d) + (d.main ? FRAME : 0) + 33).text(d => d.role || "");

  // ---------- 群體框 ----------
  const clusterSel = clusterG.selectAll("g").data(clusters).join("g").attr("class", "cluster")
    .on("mouseenter", (e, c) => { focus(c.id); showTip(e, c); })
    .on("mousemove", (e, c) => showTip(e, c))
    .on("mouseleave", () => { focus(selected); hideTip(); })
    .on("click", (e, c) => { e.stopPropagation(); select(c.id, false, true); });
  const ccol = c => color(c.group);
  clusterSel.append("path").attr("fill", ccol).attr("stroke", ccol);
  clusterSel.append("text").text(c => c.name + (c.tip ? " ▸" : "")).attr("fill", ccol);
  clusterSel.classed("has-tip", c => !!c.tip);
  const hullLine = d3.line().curve(d3.curveCatmullRomClosed.alpha(0.8));
  function drawClusters() {
    clusterSel.each(function (c) {
      const vis = c.nodes.filter(n => !hidden.has(n.group));
      const g = d3.select(this).style("display", vis.length ? null : "none");
      if (!vis.length) return;
      const pts = [];
      vis.forEach(n => {
        const r = R(n) + 30, below = 40; // 下方多留空間給名字
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          pts.push([n.x + Math.cos(a) * r, n.y + Math.sin(a) * r + (Math.sin(a) > 0 ? below : 0)]);
        }
      });
      c.hull = d3.polygonHull(pts);
      const [cx, cy] = d3.polygonCentroid(c.hull);
      c.x = c.fx = cx; c.y = c.fy = cy;
      g.select("path").attr("d", hullLine(c.hull));
      const top = c.hull.reduce((m, p) => (p[1] < m[1] ? p : m));
      const label = g.select("text").attr("x", d3.mean(c.hull, p => p[0])).attr("y", top[1] - 8);
      // 箭頭的邊界＝框＋上方標題，箭頭才不會刺穿標題字
      const b = label.node().getBBox();
      c.edgeHull = b.width ? d3.polygonHull([...c.hull,
        [b.x - 6, b.y - 4], [b.x + b.width + 6, b.y - 4], [b.x - 6, b.y + b.height + 2], [b.x + b.width + 6, b.y + b.height + 2]]) : c.hull;
    });
  }

  // 從點 n 的中心朝 (tx,ty) 出發，找到圓圈或框的邊緣
  function edge(n0, tx, ty, gap, ox = 0, oy = 0) {
    const n = { ...n0, x: n0.x + ox, y: n0.y + oy }; // ox/oy：平移後的起點（並排線用）
    const dx = tx - n.x, dy = ty - n.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    let r = R(n) + (n.main ? FRAME : 0); // 主角有外框，箭頭停在框外
    if (n.isCluster && n.hull) {
      r = 0;
      const h = n.edgeHull || n.hull;
      for (let k = 0; k < h.length; k++) {
        const [ax, ay] = h[k], [bx, by] = h[(k + 1) % h.length];
        const ex = bx - ax, ey = by - ay, den = ux * ey - uy * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((ax - n.x) * ey - (ay - n.y) * ex) / den;
        const s = ((ax - n.x) * uy - (ay - n.y) * ux) / den;
        if (t > 0 && s >= 0 && s <= 1) r = Math.max(r, t);
      }
    }
    return [n.x + ux * (r + gap), n.y + uy * (r + gap)];
  }

  const routeLine = d3.line().curve(d3.curveCatmullRom.alpha(0.5));
  function geometry(d) {
    const s = d.source, t = d.target;
    if (d.route) { // 指定多個經過點（pin 座標），平滑地穿過每一點
      const pts = d.route.map(pinXY);
      const p0 = edge(s, pts[0][0], pts[0][1], 2);
      const last = pts[pts.length - 1];
      const p3 = edge(t, last[0], last[1], 4 + (d.both ? 0 : tipLen(d)));
      return routeLine([p0, ...pts, p3]);
    }
    if (d.via) { // 指定兩個經過點（pin 座標），畫成大繞圈的曲線
      const c1 = pinXY(d.via[0]), c2 = pinXY(d.via[1]);
      const p0 = edge(s, c1[0], c1[1], 2), p3 = edge(t, c2[0], c2[1], 4 + (d.both ? 0 : tipLen(d)));
      const a = d.labelAt ?? 0.5, b = 1 - a;
      const bez = i => b * b * b * p0[i] + 3 * b * b * a * c1[i] + 3 * b * a * a * c2[i] + a * a * a * p3[i];
      d.labelPos = [bez(0), bez(1)];
      return `M${p0}C${c1} ${c2} ${p3}`;
    }
    const dx = t.x - s.x, dy = t.y - s.y, len = Math.hypot(dx, dy) || 1;
    const k = d.curve || 0;
    // offset：整條線往側邊平移（兩條來回的線並排用），端點仍貼齊圓圈／框的邊緣
    const ox = d.offset ? -dy / len * d.offset : 0, oy = d.offset ? dx / len * d.offset : 0;
    const c = [(s.x + t.x) / 2 - dy / len * k * len + ox, (s.y + t.y) / 2 + dx / len * k * len + oy]; // 控制點
    const p0 = edge(s, c[0], c[1], d.twoWay ? 4 + tipLen(d) : 2, ox, oy);
    const p2 = edge(t, c[0], c[1], 4 + (d.both ? 0 : tipLen(d)), ox, oy);
    const a = d.labelAt ?? 0.5, b = 1 - a;
    d.labelPos = [b * b * p0[0] + 2 * a * b * c[0] + a * a * p2[0], b * b * p0[1] + 2 * a * b * c[1] + a * a * p2[1]];
    return k ? `M${p0}Q${c} ${p2}` : `M${p0}L${p2}`;
  }

  sim.on("tick", () => {
    drawClusters();
    linkSel.attr("d", d => (d.path = geometry(d)));
    casingSel.attr("d", d => d.path);
    // route 線：沿著實際路徑長度放文字
    linkSel.filter(d => d.route).each(function (d) {
      const L = this.getTotalLength(), p = this.getPointAtLength(L * (d.labelAt ?? 0.5));
      d.labelPos = [p.x, p.y];
    });
    hitSel.attr("d", d => d.path);
    labelSel.attr("transform", d => { const s = d.labelShift || [0, 0]; return `translate(${d.labelPos[0] + s[0]},${d.labelPos[1] - (d.main ? 16 : 8) + s[1]})`; });
    nodeSel.attr("transform", d => `translate(${d.x},${d.y})`);
  });

  size();
  new ResizeObserver(size).observe(wrap);
  // 手機模擬切換（觸控／非觸控）時也重新排版
  window.matchMedia(MOBILE_Q).addEventListener("change", size);

  // ---------- 高亮 ----------
  const sid = x => (typeof x === "object" ? x.id : x);
  function withMembers(set) {
    clusters.forEach(c => { if (set.has(c.id)) c.nodes.forEach(n => set.add(n.id)); });
    return set;
  }
  function neighbors(id) {
    const s = new Set([id]);
    links.forEach(l => { if (sid(l.source) === id) s.add(sid(l.target)); if (sid(l.target) === id) s.add(sid(l.source)); });
    return withMembers(s);
  }
  const visible = n => (n.isCluster ? n.nodes.some(m => !hidden.has(m.group)) : !hidden.has(n.group));
  function focus(id, linkIdx) {
    if (replay) return applyReplay(linkIdx);
    nodeSel.style("display", d => visible(d) ? null : "none");
    drawClusters();
    const lv = d => visible(d.source) && visible(d.target) ? null : "none";
    linkSel.style("display", lv); labelSel.style("display", lv); hitSel.style("display", lv);

    let nodeOn = null, linkOn = null;
    if (linkIdx != null) {
      const l = links[linkIdx];
      nodeOn = withMembers(new Set([sid(l.source), sid(l.target)]));
      linkOn = l => l.i === linkIdx;
    } else if (id) {
      nodeOn = neighbors(id);
      linkOn = l => sid(l.source) === id || sid(l.target) === id;
    }
    const on = d => linkOn && linkOn(d);
    nodeSel.classed("dim", d => nodeOn && !nodeOn.has(d.id)).classed("sel", d => d.id === selected);
    clusterSel.classed("dim", c => nodeOn && !nodeOn.has(c.id));
    linkSel.classed("dim", d => linkOn && !on(d)).classed("hl", on)
      .style("stroke", d => on(d) && !d.main ? HL : lineColor(d))
      .attr("marker-end", d => d.both ? null : markerFor(d, on(d)))
      .attr("marker-start", d => d.twoWay ? markerFor(d, on(d)) : null);
    casingSel.style("display", lv).classed("dim", d => linkOn && !on(d));
    labelSel.classed("dim", d => linkOn && !on(d)).classed("hl", on);
    nodeSel.classed("match", d => query && (d.name + (d.role || "")).toLowerCase().includes(query));
    document.querySelectorAll("#table tbody tr[data-i]").forEach(tr => {
      const i = +tr.dataset.i;
      tr.classList.toggle("hl", linkIdx === i || (!!id && linkIdx == null && on(links[i])));
    });
  }

  // ---------- 事件順序回放 ----------
  // replay = { i }：目前播到 STEPS[i]（-1＝還沒開始，所有箭頭都隱藏）；null＝一般模式
  let replay = null;
  const keyOf = l => (l.bg ? 0 : l.order);
  const STEPS = [...new Set(links.map(keyOf).filter(k => k != null))].sort((a, b) => a - b);
  const stepLinks = k => links.filter(l => keyOf(l) === k).sort((a, b) => (a.sub ?? 1) - (b.sub ?? 1) || a.i - b.i);
  function applyReplay(hov) {
    nodeSel.style("display", null);
    drawClusters();
    const cur = replay.i >= 0 ? STEPS[replay.i] : -Infinity;
    const shown = d => keyOf(d) != null && keyOf(d) <= cur;
    const now = d => keyOf(d) === cur || d.i === hov;
    const disp = d => (shown(d) ? null : "none");
    linkSel.style("display", disp).classed("dim", false).classed("rp-past", d => !now(d)).classed("hl", now)
      .style("stroke", lineColor)
      .attr("marker-end", d => d.both ? null : markerFor(d, false))
      .attr("marker-start", d => d.twoWay ? markerFor(d, false) : null);
    hitSel.style("display", disp);
    casingSel.style("display", disp).classed("dim", false).classed("rp-past", d => !now(d));
    labelSel.style("display", disp).classed("dim", false).classed("rp-past", d => !now(d)).classed("hl", now);
    // 已經出場的人物正常顯示，還沒出場的變暗
    const on = new Set();
    links.filter(shown).forEach(l => { on.add(sid(l.source)); on.add(sid(l.target)); });
    withMembers(on);
    nodeSel.classed("dim", d => !on.has(d.id)).classed("sel", false).classed("match", false);
    clusterSel.classed("dim", c => !on.has(c.id));
  }
  function replayGo(i) {
    replay.i = Math.max(-1, Math.min(STEPS.length - 1, i));
    applyReplay();
    renderPanel();
  }
  function startReplay() {
    replay = { i: -1 };
    openNotes.clear(); drawLabels();
    applyReplay(); renderPanel();
  }
  function exitReplay() {
    replay = null;
    linkSel.classed("rp-past", false); casingSel.classed("rp-past", false); labelSel.classed("rp-past", false);
    focus(selected); renderPanel();
  }
  document.addEventListener("keydown", e => {
    if (!replay || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); replayGo(replay.i + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); replayGo(replay.i - 1); }
  });
  function replayHTML() {
    const total = STEPS.length, i = replay.i;
    const who = n => `${n.isCluster ? `<span class="tl-faces">${(TL_REP[n.id] || n.nodes.slice(0, 2).map(m => m.id)).map(id => avatar(byId.get(id), "av-tl")).join("")}</span>` : avatar(n, "av-tl")}<span class="tl-who">${esc(n.name)}</span>`;
    const row = (l, cur) => {
      const a = byId.get(sid(l.source)), b = byId.get(sid(l.target));
      return `<div class="rp-ev">${who(a)}<span class="tl-arrow">${l.both || l.twoWay ? "↔" : "→"}</span>${who(b)}<b>${esc(l.label)}</b>` +
        (cur && l.desc ? `<div class="rel-note rp-note">${fmt(l.desc)}</div>` : "") + `</div>`;
    };
    return `<button class="back-btn rp-exit" type="button">← 回到人物資訊</button>
      <h3 class="rp-title">事件順序回放</h3>
      <p class="muted rp-hint">按「下一事件」讓箭頭依序出現（鍵盤 ← → 也可以）；點清單中的事件可直接跳到那一步</p>
      <div class="rp-ctrl">
        <button class="rp-prev" type="button"${i < 0 ? " disabled" : ""}>◀ 上一事件</button>
        <span class="rp-count">${i < 0 ? "尚未開始" : STEPS[i] === 0 ? "背景" : `${STEPS[i]} / ${STEPS[total - 1]}`}</span>
        <button class="rp-next" type="button"${i >= total - 1 ? " disabled" : ""}>下一事件 ▶</button>
      </div>
      <div class="rp-list">` + STEPS.map((k, j) =>
        `<div class="rp-step ${j < i ? "past" : j === i ? "cur" : "future"}" data-j="${j}">
          <span class="tl-no${k === 0 ? " bg" : ""}">${k === 0 ? "背景" : k}</span>
          <div class="rp-body">${stepLinks(k).map(l => row(l, j === i)).join("")}</div>
        </div>`).join("") + `</div>`;
  }

  // 瀏覽紀錄：右側欄「上一頁」用（null＝人物列表）
  const navStack = [];
  // fromGraph：從關係圖點的人物／群體 → 右側欄重新開始（清掉上一頁紀錄，上一頁直接回人物列表）
  function select(id, isBack, fromGraph) {
    if (replay) return; // 回放中不切換人物（按「回到人物資訊」離開）
    id = id ?? null;
    if (fromGraph) navStack.length = 0;
    else if (!isBack && id !== selected) {
      if (id === null) navStack.length = 0;      // 回到列表就清空紀錄
      else navStack.push(selected);              // 記下目前畫面再前往
    }
    selected = id;
    focus(id);
    renderPanel();
    renderTable();
    const p = document.getElementById("panel");
    p.scrollTop = 0;
    // 手機：在關係圖點人物後，自動捲到下方的人物資訊
    if (fromGraph && id && isMobile()) p.scrollIntoView({ behavior: "smooth", block: "start" });
    p.classList.remove("panel-enter"); void p.offsetWidth; p.classList.add("panel-enter"); // 重新開啟的淡入效果
  }

  // ---------- 右側資訊欄 ----------
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // 頭貼（沒有頭貼就用分類顏色的圓點）
  const avatar = (n, cls = "av") => n.img
    ? `<img class="${cls}" src="${esc(n.img)}" alt="" style="border-color:${color(n.group)}">`
    : `<span class="${cls} av-dot" style="background:${color(n.group)};${n.ring ? `box-shadow:inset 0 0 0 2px ${n.ring}` : ""}"></span>`;
  const item = n => `<div class="rel item${n.main ? " item-main" : ""}" data-n="${n.id}">${avatar(n)}<span class="item-name">${esc(n.name)}</span> <span class="muted">${esc(n.role)}</span></div>`;
  // AI評價量表：-5（負面）～ +5（正面）
  function aiScale(s) {
    if (s == null) return "";
    const v = Math.max(-5, Math.min(5, s));
    const word = v <= -3 ? "負面" : v < 0 ? "偏負面" : v === 0 ? "正負參半" : v < 3 ? "偏正面" : "正面";
    const col = v < 0 ? "#e0665b" : v > 0 ? "#5fb36f" : "#c9b98f";
    const pos = (v + 5) / 10 * 100;
    const ticks = Array.from({ length: 11 }, (_, i) => `<i style="left:${i * 10}%"></i>`).join("");
    return `<div class="ai-scale">
      <div class="ai-scale-head"><span>評價</span><b style="color:${col}">${word}（${v > 0 ? "+" : ""}${v}）</b></div>
      <div class="ai-track">${ticks}<span class="ai-mark" style="left:${pos}%;border-color:${col}"></span></div>
      <div class="ai-scale-ends"><span>負面 −5</span><span>0</span><span>+5 正面</span></div>
    </div>`;
  }
  // 全程大事記：依 order 排列所有關係（背景關係放最前面）
  const TL_REP = { wenbao: ["logic", "teddy"], duo: ["luogou", "hehe"] }; // 群體的代表頭貼
  function timelineHTML() {
    const groups = new Map();
    links.forEach(l => {
      const k = l.bg ? 0 : l.order;
      if (k == null) return;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(l);
    });
    const keys = [...groups.keys()].sort((a, b) => a - b);
    const line = l => {
      const a = byId.get(sid(l.source)), b = byId.get(sid(l.target));
      const arrow = l.both || l.twoWay ? "↔" : "→";
      return `<div class="tl-item" data-l="${l.i}">${faces(a)}<span class="tl-who">${esc(a.name)}</span>` +
        `<span class="tl-arrow">${arrow}</span>${faces(b)}<span class="tl-who">${esc(b.name)}</span><b>${esc(l.label)}</b></div>`;
    };
    // 頭貼：群體用代表成員（問爆幫＝邏輯思考＋泰迪熊；二人組＝洛狗＋鶴鶴）
    const faces = n => {
      const ids = n.isCluster ? (TL_REP[n.id] || n.nodes.slice(0, 2).map(m => m.id)) : [n.id];
      return `<span class="tl-faces">${ids.map(id => avatar(byId.get(id), "av-tl")).join("")}</span>`;
    };
    return `<h2 class="tl-title">全程大事記</h2>
      <p class="tl-hint">滑鼠移到事件上，關係圖會標出那條線；點一下會回到關係圖並展開該事件的備註</p>
      <div class="timeline">` + keys.map(k =>
      `<div class="tl-step"><span class="tl-no${k === 0 ? " bg" : ""}">${k === 0 ? "背景" : k}</span><div class="tl-body">${groups.get(k).sort((a, b) => (a.sub ?? 1) - (b.sub ?? 1) || a.i - b.i).map(line).join("")}</div></div>`
    ).join("") + `</div>`;
  }
  // 人物列表排序：KK、簡幸甫 → 不禮貌鄉民團 → 有頭貼的 → 其他；同一層關係越多越上面
  const PRIORITY = ["kk", "jian", "rude"];
  const relCount = id => links.filter(l => sid(l.source) === id || sid(l.target) === id).length;
  function sortedPeople() {
    const rank = n => {
      const p = PRIORITY.indexOf(n.id);
      return p >= 0 ? p : n.img ? 10 : 20;
    };
    return [...people].sort((a, b) => rank(a) - rank(b) || relCount(b.id) - relCount(a.id));
  }
  function renderPanel() {
    const p = document.getElementById("panel");
    p.classList.toggle("replaying", !!replay);
    if (replay) {
      p.innerHTML = replayHTML();
      p.querySelector(".rp-exit").onclick = exitReplay;
      p.querySelector(".rp-prev").onclick = () => replayGo(replay.i - 1);
      p.querySelector(".rp-next").onclick = () => replayGo(replay.i + 1);
      p.querySelectorAll(".rp-step").forEach(el => el.onclick = e => {
        if (e.target.closest("a")) return;
        replayGo(+el.dataset.j);
      });
      // 把目前事件捲到右側欄可見的位置（只捲右側欄，不捲整頁）
      const cur = p.querySelector(".rp-step.cur");
      // 電腦版：按鈕區固定不動，只捲下方的事件清單
      const list = p.querySelector(".rp-list");
      if (cur && !isMobile()) list.scrollTop = Math.max(0, cur.offsetTop - list.clientHeight / 3);
      return;
    }
    const replayBtn = `<button class="replay-btn" type="button">▶ 事件順序回放<span>箭頭依事件發生順序一個一個出現</span></button>`;
    if (!selected) {
      p.innerHTML = replayBtn + `<p class="muted">點選一個人物查看資訊</p>
        <h4>人物（${people.length}）</h4>` + sortedPeople().map(item).join("") +
        (clusters.length ? `<h4>群體（${clusters.length}）</h4>` + clusters.map(item).join("") : "");
    } else {
      const n = byId.get(selected);
      // 依事件順序排列：背景關係最前面，接著 ①②③…
      const rels = links.filter(l => sid(l.source) === selected || sid(l.target) === selected)
        .sort((a, b) => (a.bg ? 0 : a.order || 999) - (b.bg ? 0 : b.order || 999) || (a.sub ?? 1) - (b.sub ?? 1));
      p.innerHTML = replayBtn + `<button class="back-btn" type="button">← 上一頁</button>
        <div class="panel-head${n.main ? " head-main" : ""}">${n.isCluster ? "" : avatar(n, "av-big")}<div>
        <h3>${esc(n.name)}</h3>
        <div class="role">${esc(n.isCluster ? "群體" : n.role)}</div>
        <span class="tag" style="background:${color(n.group)}">${esc(n.group)}</span></div></div>
        ${n.aiScore != null ? `<div class="top-score">${aiScale(n.aiScore)}
          <a class="to-ai" href="#" role="button">AI解釋在最底下 ↓</a></div>` : ""}
        ${n.desc || n.tip ? `<div class="panel-note">${fmt(n.desc || n.tip)}</div>` : ""}
        ${n.isCluster ? `<h4>成員（${n.nodes.length}）</h4>` + n.nodes.map(item).join("") : ""}
        <h4>關係（${rels.length}）</h4>` +
        (rels.length ? rels.map(l => {
          const out = sid(l.source) === selected;
          const other = byId.get(out ? sid(l.target) : sid(l.source));
          // 主動：「指控 簡幸甫」；被動：「被 KK女士 指控」；雙向：「與 某某 互相…」
          const name = `${other.isCluster ? "" : avatar(other, "av-sm")}<span class="who">${esc(other.name)}</span>`;
          const text = l.both || l.twoWay ? `與 ${name} <b>${esc(l.label)}</b>`
            : out ? `對 ${name} <b>${esc(l.label)}</b>`
            : `被 ${name} <b>${esc(l.label)}</b>`;
          return `<div class="rel ${out || l.both ? "out" : "in"}" data-n="${other.id}"><div class="rel-head">${text}</div>${l.desc ? `<div class="rel-note">${fmt(l.desc)}</div>` : ""}</div>`;
        }).join("") : `<p class="muted">尚無關係</p>`) +
        (n.ai ? `<h4 class="ai-title">AI評語</h4><div class="ai-note">${fmt(n.ai)}
          <div class="ai-foot">依本關係網整理的資訊產生，僅供參考</div></div>` : "");
    }
    p.querySelectorAll("[data-n]").forEach(el => el.onclick = () => select(el.dataset.n));
    const toAi = p.querySelector(".to-ai"); // 點了捲到最底下的 AI評語
    if (toAi) toAi.onclick = e => { e.preventDefault(); p.querySelector(".ai-title")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
    const back = p.querySelector(".back-btn");
    if (back) back.onclick = () => select(navStack.length ? navStack.pop() : null, true);
    p.querySelector(".replay-btn").onclick = startReplay;
    p.scrollTop = 0;
  }

  // ---------- 關係表 ----------
  function rowData(l) {
    const a = byId.get(sid(l.source)), b = byId.get(sid(l.target));
    return { l, a, b, cols: { a: a.name, label: l.label || "", b: b.name, desc: l.desc || "" } };
  }
  function renderTable() {
    let rows = links.map(rowData).filter(r => visible(r.a) && visible(r.b));
    if (selected) rows = rows.filter(r => r.a.id === selected || r.b.id === selected);
    if (query) rows = rows.filter(r => Object.values(r.cols).join(" ").toLowerCase().includes(query));
    if (sortKey) rows.sort((x, y) => x.cols[sortKey].localeCompare(y.cols[sortKey], "zh-Hant") * sortDir);
    const tb = document.querySelector("#table tbody");
    tb.innerHTML = rows.length ? rows.map(r => `<tr data-i="${r.l.i}">
        <td><span class="dot" style="background:${color(r.a.group)}"></span>${esc(r.a.name)}</td>
        <td>${r.l.both ? "－" : r.l.twoWay ? "↔" : "→"} ${esc(r.l.label)}</td>
        <td><span class="dot" style="background:${color(r.b.group)}"></span>${esc(r.b.name)}</td>
        <td class="desc">${fmt(r.l.desc)}</td></tr>`).join("")
      : `<tr><td class="empty" colspan="4">${links.length ? "沒有符合的關係" : "還沒有關係資料"}</td></tr>`;
    document.getElementById("count").textContent = `${rows.length} / ${links.length}`;
    tb.querySelectorAll("tr[data-i]").forEach(tr => {
      const i = +tr.dataset.i;
      tr.onmouseenter = () => focus(null, i);
      tr.onmouseleave = () => focus(selected);
      tr.onclick = () => select(sid(links[i].source));
    });
  }
  document.querySelectorAll("#table th").forEach(th => th.onclick = () => {
    const k = th.dataset.k;
    sortDir = sortKey === k ? -sortDir : 1; sortKey = k;
    document.querySelectorAll("#table th").forEach(t => t.classList.remove("asc", "desc"));
    th.classList.add(sortDir > 0 ? "asc" : "desc");
    renderTable();
  });

  // ---------- 搜尋 ----------
  document.getElementById("search").oninput = e => {
    query = e.target.value.trim().toLowerCase();
    focus(selected); renderTable();
  };

  // ---------- 圖例（點一下隱藏／顯示分類） ----------
  const used = [...new Set(people.map(n => n.group))];
  const lg = document.getElementById("legend");
  lg.innerHTML = used.map(g => `<div class="lg" data-g="${esc(g)}"><i style="background:${color(g)}"></i>${esc(g)}</div>`).join("");
  lg.querySelectorAll(".lg").forEach(el => el.onclick = () => {
    const g = el.dataset.g;
    hidden.has(g) ? hidden.delete(g) : hidden.add(g);
    el.classList.toggle("off", hidden.has(g));
    if (selected && !visible(byId.get(selected))) selected = null;
    focus(selected); renderPanel(); renderTable();
  });

  // 網頁最底下的「全程大事記」（獨立區塊）
  const tl = document.getElementById("timeline-wrap");
  // 左：全程大事記；右：所有人的 AI 評分（點開看詳細）
  function scoreBoardHTML() {
    const list = nodes.filter(n => n.aiScore != null)
      .sort((a, b) => b.aiScore - a.aiScore || (a.isCluster ? 1 : 0) - (b.isCluster ? 1 : 0));
    const word = v => v <= -3 ? "負面" : v < 0 ? "偏負面" : v === 0 ? "正負參半" : v < 3 ? "偏正面" : "正面";
    const col = v => v < 0 ? "#e0665b" : v > 0 ? "#5fb36f" : "#c9b98f";
    const face = n => n.isCluster
      ? `<span class="tl-faces">${(TL_REP[n.id] || n.nodes.slice(0, 2).map(m => m.id)).map(id => avatar(byId.get(id), "av-tl")).join("")}</span>`
      : avatar(n, "av-tl");
    return `<h2 class="tl-title">AI 評分總覽</h2>
      <p class="tl-hint">分數由高到低排列，點一下展開評分理由（依本關係網整理的資訊產生，僅供參考）</p>
      <div class="scoreboard">` + list.map(n => `
        <details class="sb-item">
          <summary>
            <span class="sb-face">${face(n)}</span>
            <span class="sb-name">${esc(n.name)}</span>
            <span class="sb-bar"><i style="left:${(n.aiScore + 5) * 10}%;border-color:${col(n.aiScore)}"></i></span>
            <span class="sb-score" style="color:${col(n.aiScore)}">${word(n.aiScore)}（${n.aiScore > 0 ? "+" : ""}${n.aiScore}）</span>
          </summary>
          <div class="sb-detail">${fmt(n.ai)}<a href="#" class="sb-open" data-n="${n.id}">在關係圖中查看 →</a></div>
        </details>`).join("") + `</div>`;
  }
  tl.innerHTML = `<div class="bottom-grid"><div class="bottom-left">${timelineHTML()}</div>` +
    `<div class="bottom-right">${scoreBoardHTML()}</div></div>`;
  tl.querySelectorAll(".sb-open").forEach(a => a.onclick = e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    select(a.dataset.n, false, true);
  });
  tl.querySelectorAll(".tl-item").forEach(el => {
    const i = +el.dataset.l;
    el.onmouseenter = () => focus(null, i);
    el.onmouseleave = () => focus(selected);
    el.onclick = () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (links[i].desc && !openNotes.has(i)) toggleNote(links[i]);
      focus(null, i);
    };
  });

  // ---------- 右下角「近期更新」小視窗 ----------
  const UPD = (D.updates || []).map(u => {
    const li = u.link ? links.findIndex(l => sid(l.source) === u.link[0] && sid(l.target) === u.link[1] && l.label === u.link[2]) : -1;
    return { ...u, li, ok: li >= 0 || (u.node && byId.has(u.node)) };
  }).filter(u => u.ok);
  if (UPD.length) {
    const box = document.createElement("div");
    box.id = "updates";
    box.innerHTML = `<div class="up-head"><span>近期更新</span><button class="up-toggle" title="收合／展開">▾</button></div>
      <div class="up-list">${UPD.map((u, k) => `<div class="up-item" data-k="${k}"><span class="up-date">${esc(u.date)}</span>${esc(u.text)}</div>`).join("")}</div>`;
    document.getElementById("graph-wrap").appendChild(box);
    ["wheel", "mousedown", "touchstart", "pointerdown"].forEach(t => box.addEventListener(t, e => e.stopPropagation()));
    box.querySelector(".up-toggle").onclick = () => {
      box.classList.toggle("collapsed");
      box.querySelector(".up-toggle").textContent = box.classList.contains("collapsed") ? "▸" : "▾";
    };
    box.querySelectorAll(".up-item").forEach(el => {
      const u = UPD[+el.dataset.k];
      if (u.li >= 0) {
        el.onmouseenter = () => { if (!replay) focus(null, u.li); };
        el.onmouseleave = () => { if (!replay) focus(selected); };
      }
      el.onclick = () => {
        if (replay) exitReplay();
        if (u.li >= 0) {
          const l = links[u.li];
          if (l.desc && !openNotes.has(u.li)) toggleNote(l);
          focus(null, u.li);
        } else select(u.node);
        if (isMobile()) document.getElementById("graph-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
      };
    });
  }

  renderPanel(); renderTable(); focus(null);
  // 網址加 #人物id 會直接選取該人物（例：index.html#jian）
  const h = decodeURIComponent(location.hash.slice(1));
  if (h && byId.has(h)) select(h);
})();
