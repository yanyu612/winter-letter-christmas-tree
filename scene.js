"use strict";

const ChristmasScene = (() => {
  const TAU = Math.PI * 2;
  const palettes = [
    {name: "莓红烛光", caption: "红莓藏在枝间，金色光带一圈圈亮起来。", bg: ["#25080e", "#571b2c", "#1f0913"], light: "#ffa3a7", dust: ["#ff425f", "#fd798d", "#ffbc8c", "#ffe8c0"], accents: ["#ffc965", "#ff8ec6", "#ff7468"], ribbon: "#ffc98b", turns: 3.1, tier: 7, wind: 1},
    {name: "蜜糖炉火", caption: "暖金色的枝梢里，橘红和浅粉像炉火一样闪。", bg: ["#241109", "#603719", "#1d0d0d"], light: "#ffd48e", dust: ["#de762d", "#f1ad53", "#ffce7f", "#fff0bf"], accents: ["#ff8b6f", "#ffb477", "#ffc5dd"], ribbon: "#ffdda2", turns: 2.35, tier: 5, wind: .62},
    {name: "银蓝极光", caption: "银蓝枝梢上，淡紫和金色的光一闪一闪。", bg: ["#080f24", "#163d56", "#0a142a"], light: "#a7e8ff", dust: ["#4a9aff", "#71bbf8", "#b4ecff", "#edf6ff"], accents: ["#eeb2ff", "#ffda92", "#68ebfb"], ribbon: "#c8f7ff", turns: 4.85, tier: 9, wind: 1.5},
    {name: "松林微光", caption: "旧金和浅珊瑚红悬在深绿的松枝之间。", bg: ["#071713", "#204d34", "#061810"], light: "#c5ecaa", dust: ["#378660", "#63bf89", "#b5e78d", "#ffe3a1"], accents: ["#ffcc87", "#fca3b7", "#80fdd4"], ribbon: "#f3e2a1", turns: 3.75, tier: 6, wind: .82},
    {name: "紫罗兰雪夜", caption: "一场淡紫色的雪落下来，树梢亮起玫瑰色的星。", bg: ["#160b29", "#49285c", "#160b23"], light: "#e5baff", dust: ["#9163ec", "#cc8cf3", "#ecabda", "#fae9ff"], accents: ["#8edaff", "#fbb789", "#ff88d4"], ribbon: "#ffcdec", turns: 4.1, tier: 8, wind: 1.14},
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
    const trim = randomSource(seed ^ 0x595d508c);
    return {
      seed, style,
      width: .9 + random() * .22,
      tilt: (random() - .5) * .16,
      turns: style.turns + random() * .7,
      direction: random() > .5 ? 1 : -1,
      points: Array.from({length: 2190}, () => ({
        level: random() ** .83,
        angle: random() * TAU,
        radius: .22 + Math.sqrt(random()) * .81,
        size: .68 + (random() ** 2) * 2.3,
        delay: random(),
        color: Math.floor(random() * style.dust.length),
      })),
      pendants: Array.from({length: 15}, (_, index) => ({
        level: .25 + index * .041 + trim() * .021,
        angle: index * 2.39996 + trim() * .44,
        kind: (index + seed) % 3,
        scale: .9 + trim() * .24,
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

  function paintAurora(ctx, width, height, theme) {
    const span = Math.min(width, height);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let band = 0; band < 4; band++) {
      const rise = height * (.18 + band * .052);
      const ribbon = ctx.createLinearGradient(0, rise - height * .17, 0, rise + height * .23);
      ribbon.addColorStop(0, theme.light + "00");
      ribbon.addColorStop(.45, theme.dust[band] + "13");
      ribbon.addColorStop(.68, theme.dust[2] + "23");
      ribbon.addColorStop(1, theme.light + "00");
      ctx.fillStyle = ribbon;
      ctx.beginPath();
      for (let point = 0; point <= 90; point++) {
        const x = (point / 90) * width;
        const bend = Math.sin(x / width * 6 + band * .47) * height * .097;
        ctx.lineTo(x, rise + bend + Math.cos(point * .45) * span * .019);
      }
      ctx.lineTo(width, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const glitter = randomSource(6812);
    for (let dot = 0; dot < 470; dot++) {
      const y = glitter();
      const x = glitter();
      const size = glitter() ** 4 * 1.4 + .3;
      ctx.globalAlpha = glitter() ** 2 * .55;
      ctx.fillStyle = theme.dust[2 + dot % 2];
      ctx.fillRect(x * width, y * height * .93, size, size);
    }
    ctx.globalAlpha = 1;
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
    if (!frame) {
      paintAurora(ctx, width, height, theme);
      return;
    }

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

  function makePendants(style) {
    const ball = surface(72, 88);
    ball.strokeStyle = style.dust[3] + "b8";
    ball.lineWidth = 1.5;
    ball.beginPath();
    ball.moveTo(36, 2);
    ball.lineTo(36, 21);
    ball.stroke();
    const glass = ball.createRadialGradient(28, 35, 2, 36, 47, 23);
    glass.addColorStop(0, "#fff9ea");
    glass.addColorStop(.22, style.accents[0]);
    glass.addColorStop(.75, style.accents[0] + "d8");
    glass.addColorStop(1, style.bg[0] + "d9");
    ball.fillStyle = glass;
    ball.beginPath();
    ball.arc(36, 47, 19.5, 0, TAU);
    ball.fill();
    ball.strokeStyle = style.accents[0] + "9c";
    ball.stroke();
    ball.fillStyle = style.ribbon;
    ball.fillRect(30, 24, 12, 5);
    ball.strokeStyle = "#fff8e5b8";
    ball.beginPath();
    ball.ellipse(28.5, 39, 7, 4, -.65, Math.PI * 1.05, Math.PI * 1.8);
    ball.stroke();

    const bell = surface(72, 88);
    bell.strokeStyle = style.ribbon + "c4";
    bell.lineWidth = 1.5;
    bell.beginPath();
    bell.moveTo(36, 2);
    bell.lineTo(36, 25);
    bell.stroke();
    const gold = bell.createLinearGradient(14, 0, 59, 0);
    gold.addColorStop(0, "#90582a");
    gold.addColorStop(.26, "#f4bb6c");
    gold.addColorStop(.49, "#fff0bd");
    gold.addColorStop(.77, "#d08d45");
    gold.addColorStop(1, "#875232");
    bell.fillStyle = gold;
    bell.beginPath();
    bell.moveTo(14, 59);
    bell.quadraticCurveTo(22, 50, 22, 40);
    bell.bezierCurveTo(23, 22, 49, 21, 50, 40);
    bell.quadraticCurveTo(50, 50, 58, 59);
    bell.quadraticCurveTo(36, 65, 14, 59);
    bell.fill();
    bell.fillStyle = "#ffdca0";
    bell.beginPath();
    bell.ellipse(36, 60, 22, 3.8, 0, 0, TAU);
    bell.fill();
    bell.fillStyle = "#b57e4a";
    bell.beginPath();
    bell.arc(36, 65, 4.7, 0, TAU);
    bell.fill();

    const bow = surface(72, 88);
    bow.strokeStyle = style.dust[3] + "ab";
    bow.lineWidth = 1.5;
    bow.beginPath();
    bow.moveTo(36, 2);
    bow.lineTo(36, 33);
    bow.stroke();
    const silk = bow.createLinearGradient(12, 29, 57, 67);
    silk.addColorStop(0, style.dust[3]);
    silk.addColorStop(.33, style.accents[1]);
    silk.addColorStop(1, style.dust[0]);
    polygon(bow, style.accents[1] + "c4", [32, 43], [38, 46], [27, 71], [23, 64], [16, 66]);
    polygon(bow, style.accents[1] + "d8", [39, 43], [34, 46], [47, 70], [50, 64], [57, 66]);
    bow.fillStyle = silk;
    bow.beginPath();
    bow.moveTo(36, 41);
    bow.bezierCurveTo(7, 13, 7, 34, 12, 46);
    bow.bezierCurveTo(17, 52, 28, 48, 36, 43);
    bow.bezierCurveTo(47, 53, 59, 49, 62, 42);
    bow.bezierCurveTo(69, 24, 58, 22, 48, 32);
    bow.closePath();
    bow.fill();
    bow.fillStyle = style.dust[3];
    bow.beginPath();
    bow.ellipse(36, 42, 5, 5.6, 0, 0, TAU);
    bow.fill();

    return [ball.canvas, bell.canvas, bow.canvas];
  }

  function buildGlyphs(symbols, style) {
    const glyphSet = (color) => symbols.map((symbol) => {
      const sprite = surface(52, 52);
      sprite.font = '800 41px Consolas, "Microsoft YaHei", monospace';
      sprite.textAlign = "center";
      sprite.textBaseline = "middle";
      sprite.shadowColor = color;
      sprite.shadowBlur = 3.5;
      sprite.fillStyle = color;
      sprite.fillText(symbol, 26, 27, 44);
      return sprite.canvas;
    });
    const gleams = [style.dust[3], ...style.accents].map((color) => {
      const sprite = surface(68, 68);
      glow(sprite, 34, 34, 32, 32, color, .52);
      star(sprite, 34, 34, 23, color);
      star(sprite, 34, 34, 10, "#fffbe9");
      return sprite.canvas;
    });
    return {body: style.dust.map(glyphSet), accents: style.accents.map(glyphSet), gleams};
  }

  function Scene(canvas, hotspot) {
    const ctx = canvas.getContext("2d", {alpha: false});
    const stocking = stockingIllustration();
    const random = randomSource(18251);
    const snow = Array.from({length: 130}, () => ({
      x: random(), y: random(), phase: random() * TAU,
      size: .45 + random() ** 3 * 2.4, speed: .012 + random() * .054,
    }));
    let width, height, ratio, base, magical, giftHit, details, letters, pendants, initials;
    let phase = "entry";
    let started = performance.now();
    let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let motionEpoch = started;
    let pausedAt = paused ? started : 0;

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

    function gift(initialsValue, symbols) {
      initials = initialsValue;
      details = treeFor(initials);
      letters = buildGlyphs(symbols, details.style);
      pendants = makePendants(details.style);
      if (width) readyScene();
      return details.style;
    }

    function setPhase(next) {
      phase = next;
      if (next !== "revealed") started = performance.now();
      requestFrame();
    }

    function setPaused(value) {
      if (value === paused) return;
      const now = performance.now();
      if (value) pausedAt = now;
      else motionEpoch += now - pausedAt;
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

    function drawShockwave(age, geometry, style) {
      if (age < .12 || age > 1.62) return;
      const {center, source, size, radius, baseY} = geometry;
      const release = (age - .12) / 1.5;
      const progress = arrive(release);
      const fade = (1 - release) ** 2;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      glow(ctx, center, source, radius * (.51 + progress * 1.32), size * (.1 + progress * .27), style.dust[1], fade * .51);
      const beam = ctx.createLinearGradient(0, source - size * .75, 0, source + 5);
      beam.addColorStop(0, style.light + "00");
      beam.addColorStop(.68, style.light + "37");
      beam.addColorStop(1, style.dust[3] + "bb");
      ctx.globalAlpha = fade * .68;
      const half = radius * (.1 + .23 * progress);
      polygon(ctx, beam, [center - half, source - size * .72], [center + half, source - size * .72], [center + half * .18, source + 2], [center - half * .13, source + 2]);

      for (let ring = 0; ring < 3; ring++) {
        const advance = arrive(release - ring * .105);
        if (!advance) continue;
        const spread = 2 + radius * advance * 1.53;
        ctx.strokeStyle = style.ribbon;
        ctx.lineWidth = 1.8 - ring * .46;
        ctx.globalAlpha = fade * (.65 - ring * .1);
        ctx.beginPath();
        ctx.ellipse(center, mix(source + 2, baseY, progress), spread, spread * (.12 + ring * .022), 0, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawFlyingGlyphs(age, geometry, style, points) {
      if (age < .13 || age > 1.69) return;
      const {center, source, size, radius} = geometry;
      const count = letters.body[0].length;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 45; i++) {
        const p = points[i];
        const progress = (age - .13 - p.delay * .38) / (.82 + p.radius * .26);
        if (progress <= 0 || progress >= 1) continue;
        const reach = arrive(progress);
        const turn = p.angle + reach * 5.35;
        const travel = Math.sin(reach * Math.PI * .84) * radius * (.4 + p.radius * .71);
        const x = center + Math.cos(turn) * travel;
        const y = source - reach * size * (.31 + .65 * p.level) + Math.sin(turn) * travel * .19;
        const dot = Math.min(27, size * .051) * (.5 + p.delay * .76) * (1 - progress * .23);
        ctx.strokeStyle = style.light;
        ctx.lineWidth = 1.15;
        ctx.globalAlpha = Math.sin(progress * Math.PI) * .34;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(turn) * 4, y + dot * 1.6);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.globalAlpha = Math.sin(progress * Math.PI) * .99;
        ctx.drawImage(letters.body[3][i % count], x - dot / 2, y - dot / 2, dot, dot);
      }
      ctx.restore();
    }

    function drawFloor(geometry, style, bloom) {
      const {center, radius, size, baseY} = geometry;
      const ground = baseY + size * .052;
      glow(ctx, center, ground, radius * 1.48, size * .132, style.dust[1], bloom * .28);
      ctx.lineWidth = .7;
      ctx.strokeStyle = style.light;
      for (let ring = 0; ring < 3; ring++) {
        const spread = radius * (.68 + ring * .28);
        ctx.globalAlpha = bloom * (.18 - ring * .034);
        ctx.beginPath();
        ctx.ellipse(center, ground, spread, spread * .151, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function drawLetterBase(geometry, age, clock, front) {
      const rise = smooth((age - 1.21) / 1.01);
      if (!rise) return;
      const {center, radius, baseY, size} = geometry;
      const ground = baseY + size * .051;
      const count = letters.body[0].length;
      for (let ring = 0; ring < 2; ring++) {
        const spread = radius * (.78 + ring * .38);
        const groups = Math.max(4, Math.min(13, Math.round(spread * TAU / (13 * count + 11))));
        const turn = TAU / groups;
        const step = turn / (count + 1.8);
        const orbit = clock * (ring ? .17 : .23) + ring * .72 + .85;
        const spriteSize = Math.min(24, Math.max(13, size * .057)) * (ring ? 1 : .83);
        for (let group = 0; group < groups; group++) {
          for (let symbol = 0; symbol < count; symbol++) {
            const angle = orbit - group * turn - symbol * step;
            const depth = Math.sin(angle);
            if ((depth >= 0) !== front) continue;
            const x = center + Math.cos(angle) * spread * rise;
            const y = ground + depth * spread * .183 - (1 - rise) * size * .09;
            const pulse = .75 + Math.sin(clock * 1.73 + group * 1.24) * .21;
            const dim = front ? .68 + depth * .31 : .21 + (1 + depth) * .22;
            const colored = (group + ring) % 3 === 0;
            const texture = colored ? letters.accents[(group + symbol) % letters.accents.length] : letters.body[3];
            const glyph = spriteSize * (.75 + (depth + 1) * .15);
            ctx.globalAlpha = rise * dim * pulse;
            ctx.drawImage(texture[symbol], x - glyph / 2, y - glyph / 2, glyph, glyph);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawRibbons(geometry, details, age, rotation, camber) {
      const {style, direction, turns} = details;
      const {radius, size, top} = geometry;
      const reveal = smooth((age - .65) / 1.72);
      if (!reveal) return;
      ctx.lineCap = "round";
      const resolution = 196;
      const count = Math.ceil(resolution * reveal);
      for (let i = 1; i <= count; i++) {
        const progress = i / resolution;
        const earlier = (i - 1) / resolution;
        const level = .03 + progress * .955;
        const prevLevel = .03 + earlier * .955;
        const spread = radius * level ** .88;
        const prevSpread = radius * prevLevel ** .88;
        const phase = turns * TAU * progress * direction + rotation;
        const prior = turns * TAU * earlier * direction + rotation;
        const depth = Math.sin(phase);
        const y = top + level * size + depth * spread * .21;
        ctx.beginPath();
        ctx.moveTo(camber(prevLevel) + Math.cos(prior) * prevSpread, top + prevLevel * size + Math.sin(prior) * prevSpread * .21);
        ctx.lineTo(camber(level) + Math.cos(phase) * spread, y);
        ctx.strokeStyle = style.ribbon;
        ctx.globalAlpha = (.06 + (depth + 1) * .061) * reveal;
        ctx.lineWidth = 3.25;
        ctx.stroke();
        ctx.globalAlpha = (.13 + (depth + 1) * .21) * reveal;
        ctx.lineWidth = .92;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function drawLetterGarland(geometry, details, age, rotation, camber) {
      const {style, turns, direction, points} = details;
      const {radius, size, top} = geometry;
      const arrival = smooth((age - .95) / 1.49);
      const count = letters.body[0].length;
      const length = 44;
      for (let i = 0; i < length * arrival; i++) {
        const level = .14 + i / length * .824;
        const angle = turns * (level - .03) / .955 * TAU * direction + rotation;
        const front = Math.sin(angle);
        if (front < -.22) continue;
        const spread = radius * level ** .88;
        const x = camber(level) + Math.cos(angle) * spread;
        const y = top + level * size + front * spread * .21;
        const sizeAlongRibbon = Math.min(27, size * .059) * (.73 + points[i].delay * .4) * (.73 + front * .3);
        ctx.globalAlpha = arrival * (.5 + front * .45);
        glow(ctx, x, y, sizeAlongRibbon * .58, sizeAlongRibbon * .71, style.dust[2], .45);
        ctx.drawImage(letters.body[3][i % count], x - sizeAlongRibbon / 2, y - sizeAlongRibbon / 2, sizeAlongRibbon, sizeAlongRibbon);
      }
      ctx.globalAlpha = 1;
    }

    function drawPendants(geometry, details, age, clock, rotation, camber, edge) {
      const {size, top} = geometry;
      for (const pendant of details.pendants) {
        const angle = pendant.angle + rotation;
        const depth = Math.sin(angle);
        const appear = smooth((age - 1.51 - pendant.level * .44) / .59) * smooth((depth + .18) / .45);
        if (!appear) continue;
        const spread = edge(pendant.level) * 1.015;
        const x = camber(pendant.level) + Math.cos(angle) * spread;
        const y = top + pendant.level * size + depth * spread * .20;
        const width = Math.min(32, Math.max(19, size * .072)) * pendant.scale * (.85 + depth * .15);
        ctx.save();
        ctx.globalAlpha = appear * (.77 + depth * .22);
        ctx.translate(x, y - width * .14 * (1 - appear));
        ctx.rotate(Math.sin(clock * 2.1 + pendant.angle) * .09);
        ctx.drawImage(pendants[pendant.kind], -width / 2, 0, width, width * 88 / 72);
        ctx.restore();
      }
    }

    function drawJewels(geometry, details, age, clock, rotation, camber, edge) {
      const {style, ornaments} = details;
      const {size, top} = geometry;
      const visible = smooth((age - 1.4) / .7);
      for (let i = 0; i < ornaments.length; i++) {
        const jewel = ornaments[i];
        const angle = jewel.angle + rotation;
        const depth = Math.sin(angle);
        if (depth < -.2) continue;
        const spread = edge(jewel.level) * 1.04;
        const x = camber(jewel.level) + Math.cos(angle) * spread;
        const y = top + jewel.level * size + depth * spread * .2;
        const wave = (1 + Math.cos(clock * (1.04 + i % 4 * .13) + jewel.angle * 4.47)) / 2;
        const twinkle = wave ** 13;
        const glint = jewel.size * Math.min(1.16, size / 345 + .26);
        const tint = i % letters.gleams.length;
        ctx.globalAlpha = visible * (.1 + twinkle * .8) * (.77 + depth * .23);
        const halo = glint * (3.5 + twinkle * 2.5);
        ctx.drawImage(letters.gleams[tint], x - halo / 2, y - halo / 2, halo, halo);
        ctx.globalAlpha = visible * (.21 + depth * .22 + twinkle * .45);
        ctx.fillStyle = tint ? style.accents[tint - 1] : style.dust[3];
        ctx.beginPath();
        ctx.arc(x, y, glint * .29, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawTree(age, clock) {
      const {style, points, direction, tilt, width: widthFactor} = details;
      const size = Math.min(height * .737, width * 1.03);
      const radius = Math.min(size * .48 * widthFactor, (width / 2 - 23) / 1.16);
      const center = width * .5;
      const baseY = height * .824;
      const top = baseY - size;
      const source = giftHit.y - giftHit.unit * 32;
      const bloom = arrive((age - .2) / 2);
      const rotation = clock * .44 * direction;
      const geometry = {center, source, size, radius, baseY, top};
      const camber = (level) => center + Math.sin(level * 2.4) * tilt * radius;
      const edge = (level) => radius * level ** .94 * (.83 + .17 * Math.sin(level * TAU * style.tier - .8));

      drawShockwave(age, geometry, style);
      if (!bloom) return;

      glow(ctx, center, baseY - size * .41, radius * 1.61, size * .66, style.dust[0], bloom * .24);
      glow(ctx, center, baseY - size * .25, radius * .91, size * .43, style.dust[2], bloom * .11);
      drawFloor(geometry, style, bloom);
      drawLetterBase(geometry, age, clock, false);

      const mobile = size < 345;
      const symbolCount = letters.body[0].length;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        if (mobile && point.size < .92 && i % 2) continue;
        const launch = (age - .144 - point.delay * .56) / (1.11 + point.level * .47);
        if (launch <= 0) continue;
        const landing = smooth(launch);
        const spiral = arrive(launch);
        const swing = Math.sin(spiral * Math.PI);
        const angle = point.angle + rotation + (1 - landing) * 9 * direction;
        const depth = (Math.sin(angle) + 1) / 2;
        const spread = edge(point.level) * point.radius;
        const targetX = camber(point.level) + Math.cos(angle) * spread;
        const targetY = top + point.level * size + Math.sin(angle) * spread * .20;
        const x = mix(center, targetX, landing) + swing * Math.cos(point.angle + spiral * 8 * direction) * radius * (.45 + point.radius * .47);
        const y = mix(source, targetY, spiral) - swing * size * (.08 + point.delay * .2);
        const characterSize = (2.35 + point.size * 3.85) * Math.min(1.3, size / 485 + .11) * (.72 + depth * .56) * (.89 + swing * .29);
        const accent = i % 5 === 0;
        const colors = accent ? letters.accents : letters.body;
        const symbol = colors[point.color % colors.length][(i + Math.floor(point.angle * 1007)) % symbolCount];
        const brightness = (.16 + depth * .56 + point.delay * .3) * arrive(launch * 4);
        const twinkle = .74 + .31 * Math.cos(clock * (1.72 + point.radius * .58) + point.angle * 7.39);
        ctx.globalAlpha = Math.min(.95, brightness * twinkle * (accent ? 1.42 : 1));
        ctx.drawImage(symbol, x - characterSize / 2, y - characterSize / 2, characterSize, characterSize);
      }
      ctx.restore();

      drawRibbons(geometry, details, age, rotation, camber);
      drawLetterGarland(geometry, details, age, rotation, camber);
      drawPendants(geometry, details, age, clock, rotation, camber, edge);
      drawJewels(geometry, details, age, clock, rotation, camber, edge);
      drawLetterBase(geometry, age, clock, true);
      drawFlyingGlyphs(age, geometry, style, points);

      ctx.globalAlpha = smooth((age - 1.66) / .67);
      glow(ctx, center, top + 2, size * .19, size * .13, style.light, .82);
      star(ctx, center, top + 2, size * .084, style.ribbon, 4);
      star(ctx, center, top + 2, size * .05, "#fff9ed", 4);
      ctx.globalAlpha = 1;
    }

    function draw(now) {
      frame = 0;
      const age = (now - started) / 1000;
      const clock = ((paused ? pausedAt : now) - motionEpoch) / 1000;
      const opening = phase === "opening" || phase === "revealed";
      const revealAge = phase === "revealed" || paused ? Math.max(age, 3.1) : age;
      ctx.drawImage(base.canvas, 0, 0, width, height);
      const revealBg = opening ? smooth((revealAge - .11) / .88) : 0;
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
        const lid = phase === "opening" ? arrive((age - .08) / .61) : 0;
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
