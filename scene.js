"use strict";

const ChristmasScene = (() => {
  const TAU = Math.PI * 2;
  const palettes = [
    {name: "莓红烛光", caption: "红莓藏在枝间，金色光带一圈圈亮起来。", bg: ["#25080e", "#571b2c", "#1f0913"], light: "#ffa3a7", dust: ["#ff425f", "#fd798d", "#ffbc8c", "#ffe8c0"], ribbon: "#ffc98b", turns: 3.1, tier: 7, wind: 1, ornament: "diamond"},
    {name: "蜜糖炉火", caption: "像冬夜的炉火，暖金色的星屑慢慢落下。", bg: ["#241109", "#603719", "#1d0d0d"], light: "#ffd48e", dust: ["#de762d", "#f1ad53", "#ffce7f", "#fff0bf"], ribbon: "#ffdda2", turns: 2.35, tier: 5, wind: .62, ornament: "globe"},
    {name: "银蓝极光", caption: "一条银蓝色的光带绕过枝头，像极光落进冬夜。", bg: ["#080f24", "#163d56", "#0a142a"], light: "#a7e8ff", dust: ["#4a9aff", "#71bbf8", "#b4ecff", "#edf6ff"], ribbon: "#c8f7ff", turns: 4.85, tier: 9, wind: 1.5, ornament: "star"},
    {name: "松林微光", caption: "一点旧金色，悬在深绿的松枝之间。", bg: ["#071713", "#204d34", "#061810"], light: "#c5ecaa", dust: ["#378660", "#63bf89", "#b5e78d", "#ffe3a1"], ribbon: "#f3e2a1", turns: 3.75, tier: 6, wind: .82, ornament: "diamond"},
    {name: "紫罗兰雪夜", caption: "一场淡紫色的雪落下来，树梢亮起玫瑰色的星。", bg: ["#160b29", "#49285c", "#160b23"], light: "#e5baff", dust: ["#9163ec", "#cc8cf3", "#ecabda", "#fae9ff"], ribbon: "#ffcdec", turns: 4.1, tier: 8, wind: 1.14, ornament: "star"},
  ];
  const waiting = {
    bg: ["#230b17", "#602735", "#1b0a15"],
    light: "#f6bd91",
    dust: ["#c56a68", "#df9f85", "#ffc4a0", "#ffe1b8"],
    wind: .72,
  };

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const mix = (from, to, progress) => from + (to - from) * progress;
  const arrive = (x) => 1 - (1 - clamp(x)) ** 3;
  const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

  function hash(text) {
    let value = 2166136261;
    for (const char of text) {
      value = Math.imul(value ^ char.codePointAt(0), 16777619);
    }
    value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
    value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
    return (value ^ (value >>> 16)) >>> 0;
  }

  function randomSource(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let value = Math.imul(seed ^ (seed >>> 15), seed | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function treeFor(initials) {
    const seed = hash(initials);
    const random = randomSource(seed);
    const style = palettes[seed % palettes.length];
    return {
      seed, style,
      width: .9 + random() * .22,
      tilt: (random() - .5) * .16,
      turns: style.turns + random() * .7,
      direction: random() > .5 ? 1 : -1,
      points: Array.from({length: 2340}, () => ({
        level: random() ** .83,
        angle: random() * TAU,
        radius: .22 + Math.sqrt(random()) * .81,
        size: .55 + (random() ** 3) * 2.3,
        delay: random(),
        color: Math.floor(random() * style.dust.length),
      })),
      ornaments: Array.from({length: 38}, () => ({
        level: .16 + random() * .79,
        angle: random() * TAU,
        size: 1.5 + random() * 4.8,
      })),
    };
  }

  function surface(width, height) {
    const picture = document.createElement("canvas");
    picture.width = width;
    picture.height = height;
    return picture.getContext("2d");
  }

  function glow(ctx, x, y, rx, ry, hue, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, hue);
    gradient.addColorStop(1, hue + "00");
    ctx.globalAlpha *= opacity;
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function star(ctx, x, y, radius, color, spokes = 4) {
    ctx.beginPath();
    for (let i = 0; i < spokes * 2; i++) {
      const angle = i * Math.PI / spokes - Math.PI / 2;
      const r = i % 2 ? radius * .17 : radius * (spokes === 4 && i % 4 === 2 ? .72 : 1);
      ctx.lineTo(x + r * Math.cos(angle), y + r * Math.sin(angle));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function pineTip(ctx, x, y, length, direction, random) {
    const dx = Math.cos(direction);
    const dy = Math.sin(direction);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx * length, y + dy * length);
    ctx.strokeStyle = "#a86754";
    ctx.lineWidth = Math.max(1, length / 130);
    ctx.stroke();
    for (let i = 3; i < 56; i++) {
      const side = i % 2 ? 1 : -1;
      const t = i / 56;
      const originX = x + dx * length * t;
      const originY = y + dy * length * t;
      const angle = direction + side * (.36 + random() * .88);
      const distance = length * (.29 - .23 * t) * (.4 + random() * .65);
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.quadraticCurveTo(
        originX + distance * .6 * Math.cos(angle + side * .24),
        originY + distance * .6 * Math.sin(angle + side * .24),
        originX + distance * Math.cos(angle), originY + distance * Math.sin(angle),
      );
      ctx.strokeStyle = i % 3 ? "#af705e" : "#e7a17a";
      ctx.lineWidth = .7 + random() * 1.6;
      ctx.stroke();
    }
  }

  function paintBackground(ctx, width, height, theme, frame) {
    const shade = ctx.createLinearGradient(0, 0, width * .3, height);
    [theme.bg[0], theme.bg[1], theme.bg[2]].forEach((color, i) => shade.addColorStop([0, .58, 1][i], color));
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
    glow(ctx, width * .51, height * .52, width * .49, height * .49, theme.light, frame ? .16 : .18);
    glow(ctx, width * .7, height * .16, width * .44, height * .28, theme.dust[0], frame ? .12 : .24);
    glow(ctx, width * .5, height * .79, width * .33, height * .085, theme.dust[2], .1);

    const random = randomSource(602153);
    for (let i = 0; i < Math.min(width * height / 28, 19000); i++) {
      const x = random() * width;
      const y = random() * height;
      ctx.globalAlpha = .015 + random() * .1;
      ctx.fillStyle = i % 3 ? theme.light : "#070406";
      ctx.fillRect(x, y, 1, 1);
    }
    for (let i = 0; i < 66; i++) {
      ctx.globalAlpha = .14 + random() * .37;
      ctx.fillStyle = theme.dust[3];
      const size = .55 + random() ** 3 * 1.8;
      ctx.fillRect(width * (.04 + random() * .92), height * (.04 + random() * .91), size, size);
    }
    ctx.globalAlpha = 1;
    if (!frame) return;

    const span = Math.min(width, height);
    ctx.save();
    ctx.globalAlpha = .28;
    pineTip(ctx, -span * .03, span * .07, span * .39, .46, random);
    pineTip(ctx, -span * .02, span * .1, span * .27, .93, random);
    pineTip(ctx, width + span * .045, height - span * .095, span * .36, -2.56, random);
    pineTip(ctx, width + span * .06, height - span * .13, span * .28, -2.01, random);
    ctx.restore();

    ctx.strokeStyle = theme.dust[2] + "50";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(width / 2, height * .515, span * .36, span * .413, 0, -Math.PI / 2 + .11, Math.PI * 1.5 - .11);
    ctx.stroke();
    ctx.setLineDash([2, 6]);
    ctx.strokeStyle = theme.dust[2] + "48";
    ctx.beginPath();
    ctx.ellipse(width / 2, height * .515, span * .381, span * .436, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    star(ctx, width * .5, height * .515 - span * .414, span * .015, theme.dust[3]);
    star(ctx, width * .5 - span * .36, height * .515, span * .017, theme.dust[2]);
    star(ctx, width * .5 + span * .36, height * .515, span * .017, theme.dust[2]);
  }

  function stockingIllustration() {
    const ctx = surface(410, 418);
    const random = randomSource(17863);
    ctx.translate(205, 193);
    const sock = new Path2D();
    sock.moveTo(-43, -110);
    sock.bezierCurveTo(-52, -61, -19, -10, -35, 54);
    sock.bezierCurveTo(-36, 81, -60, 84, -65, 111);
    sock.bezierCurveTo(-82, 166, -0, 182, 62, 141);
    sock.bezierCurveTo(102, 113, 113, 87, 103, 62);
    sock.bezierCurveTo(97, 45, 65, 55, 55, 35);
    sock.bezierCurveTo(40, 3, 56, -49, 66, -104);
    sock.closePath();
    const velvet = ctx.createLinearGradient(-70, -15, 99, 28);
    for (const [stop, color] of [[0, "#41091b"], [.31, "#9d2c3c"], [.48, "#c3444b"], [.75, "#8b112e"], [1, "#551020"]]) velvet.addColorStop(stop, color);
    ctx.fillStyle = velvet;
    ctx.shadowBlur = 23;
    ctx.shadowOffsetY = 12;
    ctx.shadowColor = "#190711bc";
    ctx.fill(sock);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.save();
    ctx.clip(sock);
    glow(ctx, 9, 54, 49, 127, "#f68477", .29);
    for (let i = 0; i < 10000; i++) {
      const x = random() * 192 - 84;
      const y = random() * 284 - 113;
      ctx.globalAlpha = random() * .31;
      ctx.fillStyle = i % 3 ? "#f0807a" : "#2b0812";
      ctx.fillRect(x, y, .6 + random(), .55 + random() * 3.3);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#ffb694a5";
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(58, -72);
    ctx.bezierCurveTo(22, 63, 54, 84, 111, 74);
    ctx.moveTo(-61, 116);
    ctx.quadraticCurveTo(4, 162, 76, 113);
    ctx.stroke();
    ctx.setLineDash([]);
    const motif = "#ffcf9d";
    star(ctx, 8, -3, 24, motif, 8);
    star(ctx, 8, -3, 12, "#a83640", 4);
    star(ctx, 9, -5, 7, "#fff1d6", 4);
    star(ctx, 5, 48, 6, motif);
    star(ctx, -6, 72, 5, motif);
    star(ctx, 38, 92, 7, motif);
    ctx.restore();

    ctx.strokeStyle = "#eeb07b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-38, -122);
    ctx.bezierCurveTo(-82, -151, -69, -181, -57, -181);
    ctx.bezierCurveTo(-40, -180, -34, -148, -38, -122);
    ctx.stroke();

    const cuff = new Path2D();
    cuff.moveTo(-60, -127);
    cuff.bezierCurveTo(-29, -147, 53, -142, 79, -131);
    cuff.quadraticCurveTo(75, -105, 67, -81);
    cuff.bezierCurveTo(27, -69, -24, -70, -51, -79);
    cuff.quadraticCurveTo(-63, -99, -60, -127);
    ctx.closePath();
    const wool = ctx.createLinearGradient(0, -139, 0, -75);
    wool.addColorStop(0, "#eac39d");
    wool.addColorStop(.33, "#fff0ce");
    wool.addColorStop(.77, "#e3bb95");
    wool.addColorStop(1, "#ab735e");
    ctx.fillStyle = wool;
    ctx.fill(cuff);
    ctx.save();
    ctx.clip(cuff);
    for (let i = 0; i < 6400; i++) {
      const x = random() * 151 - 64;
      const y = random() * 76 - 144;
      ctx.globalAlpha = random() * .32;
      ctx.strokeStyle = i % 4 ? "#fff9e4" : "#ac6f55";
      ctx.lineWidth = .5 + random() * .7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 3, y - 2, x + 1 + random() * 5, y + random() * 5);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#48202b";
    ctx.beginPath();
    ctx.ellipse(9, -129, 52, 6, -.029, 0, TAU);
    ctx.fill();
    return ctx.canvas;
  }

  function polygon(ctx, color, ...points) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function giftBox(ctx, x, y, unit, lid) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit, unit);
    glow(ctx, 0, 79, 119, 23, "#16090e", .95);
    const front = ctx.createLinearGradient(-78, -30, 56, 66);
    front.addColorStop(0, "#ba3447");
    front.addColorStop(.63, "#8b1531");
    front.addColorStop(1, "#61152c");
    polygon(ctx, front, [-76, -32], [16, -4], [16, 75], [-76, 46]);
    polygon(ctx, "#571225", [16, -4], [75, -39], [75, 35], [16, 75]);
    polygon(ctx, "#1c0e19", [-76, -32], [-13, -63], [75, -39], [16, -4]);
    polygon(ctx, "#ecc18b", [-40, -20], [-23, -15], [-23, 63], [-40, 58]);
    polygon(ctx, "#af7961", [43, -20], [55, -27], [55, 49], [43, 58]);
    if (lid > 0) {
      glow(ctx, -1, -26, 83, 65 + lid * 24, "#ffb777", (1 - lid) * .48);
    }

    ctx.save();
    ctx.translate(-lid * 134, -lid * 182);
    ctx.rotate(-lid * .63);
    ctx.globalAlpha *= 1 - smooth((lid - .45) * 2);
    const cover = ctx.createLinearGradient(-65, -70, 43, -23);
    cover.addColorStop(0, "#ff7980");
    cover.addColorStop(.62, "#b53a4e");
    cover.addColorStop(1, "#8f2c40");
    polygon(ctx, cover, [-84, -42], [-14, -76], [84, -48], [14, -10]);
    polygon(ctx, "#ab2b45", [-84, -42], [14, -10], [14, 7], [-84, -25]);
    polygon(ctx, "#72162e", [14, -10], [84, -48], [84, -32], [14, 7]);
    polygon(ctx, "#f3c887", [-49, -31], [25, -66], [44, -61], [-28, -24], [-28, -7], [-49, -14]);
    polygon(ctx, "#eeb675", [-57, -55], [-39, -64], [53, -32], [53, -14], [37, -5], [37, -25]);
    ctx.strokeStyle = "#ffe1a1";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-4, -50);
    ctx.bezierCurveTo(-83, -64, -57, -103, -31, -78);
    ctx.bezierCurveTo(-20, -69, -16, -61, -4, -50);
    ctx.bezierCurveTo(16, -104, 48, -92, 37, -71);
    ctx.bezierCurveTo(30, -58, 13, -57, -4, -50);
    ctx.quadraticCurveTo(16, -53, 31, -45);
    ctx.moveTo(-4, -50);
    ctx.quadraticCurveTo(-20, -42, -35, -44);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function signatureDots(initials) {
    const ctx = surface(700, 135);
    ctx.font = '700 100px Georgia, "Microsoft YaHei", serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, 350, 75, 620);
    const {data} = ctx.getImageData(0, 0, 700, 135);
    const random = randomSource(hash(initials));
    const dots = [];
    for (let y = 2; y < 135; y += 4) {
      for (let x = 2; x < 700; x += 4) {
        const opacity = data[(y * 700 + x) * 4 + 3] / 255;
        if (opacity > .47) dots.push([x - 350 + random() * 1.4, y - 68 + random() * 1.4, opacity]);
      }
    }
    return dots;
  }

  function Scene(canvas, hotspot) {
    const ctx = canvas.getContext("2d", {alpha: false});
    const stocking = stockingIllustration();
    const random = randomSource(18251);
    const snow = Array.from({length: 130}, () => ({
      x: random(), y: random(), phase: random() * TAU,
      size: .45 + random() ** 3 * 2.4, speed: .012 + random() * .054,
    }));
    let width, height, ratio, base, magical, giftHit, details, letters, initials;
    let phase = "entry";
    let started = performance.now();
    let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    function readyScene() {
      base = surface(Math.round(width), Math.round(height));
      paintBackground(base, width, height, waiting, true);
      if (details) {
        magical = surface(Math.round(width), Math.round(height));
        paintBackground(magical, width, height, details.style, false);
      }
      const unit = Math.min(width, height) / 438;
      giftHit = {x: width * .5, y: height * .55, unit};
      Object.assign(hotspot.style, {
        left: giftHit.x + "px",
        top: (giftHit.y - giftHit.unit * 9) + "px",
        width: (182 * unit) + "px",
        height: (200 * unit) + "px",
      });
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      width = bounds.width;
      height = bounds.height;
      ratio = Math.min(devicePixelRatio || 1, 1.65);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      readyScene();
      requestFrame();
    }

    function gift(initialsValue) {
      initials = initialsValue;
      details = treeFor(initials);
      letters = signatureDots(initials);
      if (width) readyScene();
      return details.style;
    }

    function setPhase(next) {
      phase = next;
      if (next !== "revealed") started = performance.now();
      requestFrame();
    }

    function setPaused(value) {
      paused = value;
      requestFrame();
    }

    function requestFrame() {
      if (!frame && width) frame = requestAnimationFrame(draw);
    }

    function drawStocking(age, posting, unit) {
      const angle = posting ? Math.sin(age * 13) * .12 * (1 - smooth((age - .42) / .8)) : 0;
      const fade = posting ? 1 - smooth((age - .8) / .38) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(width * .495, height * .529);
      ctx.rotate(-.21 + angle);
      ctx.scale(unit, unit);
      ctx.drawImage(stocking, -205, -193);
      if (posting && age < .75) {
        const travel = smooth(age / .66);
        const x = mix(-146, 6, travel);
        const y = mix(-202, -106, travel) - Math.sin(travel * Math.PI) * 55;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(mix(-.22, .1, travel));
        ctx.globalAlpha *= 1 - smooth((travel - .81) / .19);
        ctx.fillStyle = "#ffe1b2";
        ctx.fillRect(-41, -19, 82, 38);
        ctx.strokeStyle = "#bd7658";
        ctx.strokeRect(-37, -15, 74, 30);
        ctx.fillStyle = "#63293a";
        ctx.font = "bold 17px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(initials, 0, 1, 64);
        ctx.restore();
      }
      ctx.restore();
    }

    function flurries(clock, theme, intensity) {
      const size = Math.min(1.38, height / 480 + .19);
      ctx.fillStyle = theme.dust[3];
      for (const point of snow) {
        const x = ((point.x + Math.sin(clock * .485 + point.phase) * (.025 + .02 * theme.wind) + 1) % 1) * width;
        const y = ((point.y + clock * point.speed * theme.wind) % 1) * height;
        ctx.globalAlpha = (.18 + point.size * .13) * intensity;
        if (point.size > 2.12) star(ctx, x, y, point.size * 1.8 * size, theme.dust[3]);
        else ctx.fillRect(x, y, point.size * size, point.size * size);
      }
      ctx.globalAlpha = 1;
    }

    function drawTree(age, clock) {
      const {style, points, ornaments, direction, turns, tilt, width: widthFactor} = details;
      const size = Math.min(height * .65, width * .98);
      const radius = size * .448 * widthFactor;
      const xCenter = width * .5;
      const baseY = height * .766;
      const top = baseY - size;
      const speed = clock * .38 * direction;
      const bloom = arrive((age - .23) / 1.9);
      const sourceY = height * .513;
      const camber = (level) => xCenter + Math.sin(level * 2.6) * tilt * radius;
      const edge = (level) => radius * level ** .94 * (1 - .11 * (1 + Math.sin(level * TAU * style.tier)));
      if (!bloom) return;

      glow(ctx, xCenter, baseY - size * .36, radius * 1.6, size * .58, style.dust[0], bloom * .19);
      glow(ctx, xCenter, baseY + 4, radius * 1.25, size * .13, style.light, bloom * .34);
      ctx.lineWidth = 1;
      for (let ring = 1; ring <= 4; ring++) {
        const r = radius * (.64 + ring * .19);
        ctx.globalAlpha = bloom * (.25 - ring * .043);
        ctx.strokeStyle = style.light;
        ctx.beginPath();
        ctx.ellipse(xCenter, baseY + 9, r, r * .155, -.02, 0, TAU);
        ctx.stroke();
      }

      let fill = -1;
      for (const p of points) {
        const t = arrive((age - .26 - p.delay * .53) / (1.06 + p.level * .48));
        if (!t) continue;
        const angle = p.angle + speed + (1 - t) * 4.6 * direction;
        const depth = (Math.sin(angle) + 1) * .5;
        const spread = edge(p.level) * p.radius;
        const x = mix(xCenter, camber(p.level) + Math.cos(angle) * spread, t);
        const y = mix(sourceY, top + p.level * size + Math.sin(angle) * spread * .19, t);
        const dot = p.size * (.72 + depth * .42) * Math.min(1.27, size / 370 + .14);
        if (fill !== p.color) {
          ctx.fillStyle = style.dust[p.color];
          fill = p.color;
        }
        ctx.globalAlpha = Math.min(.99, (.19 + depth * .55 + p.delay * .29) * t);
        ctx.fillRect(x - dot / 2, y - dot / 2, dot, dot);
      }

      const ribbonProgress = smooth((age - .66) / 1.45);
      if (ribbonProgress > 0) {
        const segments = Math.ceil(172 * ribbonProgress);
        ctx.lineCap = "round";
        for (let i = 1; i <= segments; i++) {
          const ratio = i / 172;
          const level = .045 + ratio * .95;
          const previous = level - .95 / 172;
          const phase = (turns * ratio * TAU + speed) * direction;
          const prior = phase - turns * TAU / 172 * direction;
          const spread = radius * (level ** .92) * 1.02;
          const prevSpread = radius * (previous ** .92) * 1.02;
          const intensity = (Math.sin(phase) + 1) / 2;
          ctx.beginPath();
          ctx.moveTo(camber(previous) + Math.cos(prior) * prevSpread, top + previous * size + Math.sin(prior) * prevSpread * .22);
          ctx.lineTo(camber(level) + Math.cos(phase) * spread, top + level * size + Math.sin(phase) * spread * .22);
          ctx.strokeStyle = style.ribbon;
          ctx.globalAlpha = (.13 + intensity * .45) * bloom;
          ctx.lineWidth = 2.35;
          ctx.stroke();
          ctx.globalAlpha = (.24 + intensity * .73) * bloom;
          ctx.lineWidth = .83;
          ctx.stroke();
        }
      }

      for (const ornament of ornaments) {
        const a = ornament.angle + speed;
        if (Math.sin(a) < -.32) continue;
        const spread = edge(ornament.level) * 1.02;
        const x = camber(ornament.level) + Math.cos(a) * spread;
        const y = top + ornament.level * size + Math.sin(a) * spread * .19;
        const r = ornament.size * Math.min(1.15, size / 380 + .12);
        ctx.globalAlpha = smooth((age - 1.2) / .5) * (.59 + Math.sin(a) * .36);
        glow(ctx, x, y, r * 3, r * 3, style.light, .48);
        if (style.ornament === "globe") {
          ctx.fillStyle = style.dust[3];
          ctx.beginPath();
          ctx.arc(x, y, r * .6, 0, TAU);
          ctx.fill();
          ctx.fillStyle = style.ribbon;
          ctx.fillRect(x - .65, y - r, 1.3, r * .53);
        } else {
          star(ctx, x, y, r, style.dust[3], style.ornament === "star" ? 4 : 2);
        }
      }
      ctx.globalAlpha = smooth((age - 1.24) / .6);
      glow(ctx, xCenter, top + 2, size * .195, size * .15, style.light, .68);
      star(ctx, xCenter, top + 2, size * .082, style.ribbon, 4);
      star(ctx, xCenter, top + 2, size * .044, "#fff9eb", 4);

      const inscription = smooth((age - 1.54) / .68);
      const glyphScale = Math.min(width * .74 / 700, height / 730);
      const yCenter = height * .895;
      ctx.fillStyle = style.dust[3];
      for (const [x, y, opacity] of letters) {
        const t = inscription - (1 - inscription) * opacity * .3;
        if (t <= 0) continue;
        ctx.globalAlpha = t * opacity;
        const fade = 1 - t;
        const dot = Math.max(1.05, 3.65 * glyphScale);
        ctx.fillRect(xCenter + x * glyphScale * mix(.65, 1, t), yCenter + y * glyphScale - fade * (28 + Math.abs(x) * .02), dot, dot);
      }
      ctx.globalAlpha = 1;
    }

    function draw(now) {
      frame = 0;
      const age = (now - started) / 1000;
      const clock = paused ? 0 : (now / 1000) % 1200;
      const opening = phase === "opening" || phase === "revealed";
      const revealAge = phase === "revealed" || paused ? Math.max(age, 3.1) : age;
      ctx.drawImage(base.canvas, 0, 0, width, height);
      const revealBg = opening ? smooth((revealAge - .2) / 1.22) : 0;
      if (revealBg > 0) {
        ctx.globalAlpha = revealBg;
        ctx.drawImage(magical.canvas, 0, 0, width, height);
        ctx.globalAlpha = 1;
      }
      flurries(clock, opening && revealBg > .45 ? details.style : waiting, opening ? .75 : 1);
      const unit = Math.min(width, height) / 394;
      if (phase === "entry" || phase === "posting") drawStocking(age, phase === "posting", unit);
      if (phase === "ready" || (phase === "posting" && age > .77) || (phase === "opening" && !paused && age < 1.15)) {
        const appear = phase === "posting" ? arrive((age - .77) / .46) : 1;
        const lid = phase === "opening" ? arrive((age - .12) / .67) : 0;
        ctx.globalAlpha = appear * (phase === "opening" ? 1 - smooth((age - .64) / .5) : 1);
        giftBox(ctx, giftHit.x, giftHit.y + (1 - appear) * 56, giftHit.unit, lid);
        ctx.globalAlpha = 1;
      }
      if (opening) drawTree(revealAge, clock);
      if (!paused) requestFrame();
    }

    new ResizeObserver(resize).observe(canvas);
    resize();
    return {gift, setPhase, setPaused};
  }

  return {Scene};
})();
