"use strict";

const ChristmasScene = (() => {
  const TAU = Math.PI * 2;
  const palettes = [
    {name: "莓红烛光", caption: "红莓藏在枝间，金色光带一圈圈亮起来。", skyHaze: "#571b2c", light: "#ffa3a7", dust: ["#ff425f", "#fd798d", "#ffbc8c", "#ffe8c0"], accents: ["#ffc965", "#ff8ec6", "#ff7468"], ribbon: "#ffc98b", turns: 3.1, tier: 7, wind: 1},
    {name: "蜜糖炉火", caption: "暖金色的枝梢里，橘红和浅粉像炉火一样闪。", skyHaze: "#603719", light: "#ffd48e", dust: ["#de762d", "#f1ad53", "#ffce7f", "#fff0bf"], accents: ["#ff8b6f", "#ffb477", "#ffc5dd"], ribbon: "#ffdda2", turns: 2.35, tier: 5, wind: .62},
    {name: "银蓝极光", caption: "银蓝枝梢上，淡紫和金色的光一闪一闪。", skyHaze: "#163d56", light: "#a7e8ff", dust: ["#4a9aff", "#71bbf8", "#b4ecff", "#edf6ff"], accents: ["#eeb2ff", "#ffda92", "#68ebfb"], ribbon: "#c8f7ff", turns: 4.85, tier: 9, wind: 1.5},
    {name: "松林微光", caption: "旧金和浅珊瑚红悬在深绿的松枝之间。", skyHaze: "#204d34", light: "#c5ecaa", dust: ["#378660", "#63bf89", "#b5e78d", "#ffe3a1"], accents: ["#ffcc87", "#fca3b7", "#80fdd4"], ribbon: "#f3e2a1", turns: 3.75, tier: 6, wind: .82},
    {name: "紫罗兰雪夜", caption: "一场淡紫色的雪落下来，树梢亮起玫瑰色的星。", skyHaze: "#49285c", light: "#e5baff", dust: ["#9163ec", "#cc8cf3", "#ecabda", "#fae9ff"], accents: ["#8edaff", "#fbb789", "#ff88d4"], ribbon: "#ffcdec", turns: 4.1, tier: 8, wind: 1.14},
  ];
  const waiting = {
    skyHaze: "#352e4e",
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

  function makeBoughDust(seed, style) {
    const random = randomSource(seed ^ 0x6f2bd508);
    return Array.from({length: 4}, (_, brightness) => Array.from({length: 3400}, (_, index) => {
      const branch = index % 13;
      const tip = random() ** .56;
      const fan = Math.floor(random() * 9);
      const angle = fan * TAU / 9 + branch * .54 + (random() - .5) * .97;
      const level = .048 + branch * .0685 + tip ** 1.23 * .083 + (random() - .5) * (.052 - tip * .023);
      const tierDepth = .94 + .097 * Math.sin(level * TAU * style.tier - .8);
      const irregularity = .96 + .17 * Math.sin(angle * 5 + level * 19);
      return {
        level,
        angle,
        sine: Math.sin(angle),
        cosine: Math.cos(angle),
        driftX: Math.sin(level * 2.4),
        spread: level ** .94 * tierDepth * irregularity * (.13 + tip * .92),
        size: .54 + random() ** 2.35 * (1.22 + brightness * .14),
        drift: random(),
      };
    }));
  }

  function treeFor(initials) {
    const seed = hash(initials);
    const random = randomSource(seed);
    const style = palettes[seed % palettes.length];
    const trim = randomSource(seed ^ 0x595d508c);
    return {
      seed, style,
      boughDust: makeBoughDust(seed, style),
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
      pendants: Array.from({length: 16}, (_, index) => ({
        level: .245 + index * .039 + trim() * .021,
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

  function paintCurtain(ctx, width, height, config) {
    const {base, tilt, phase, hue, fringe, strength} = config;
    const columns = Math.max(180, Math.min(360, Math.round(width * .64)));
    const random = randomSource(67112 + Math.round(phase * 100));
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < columns; i++) {
      const t = i / (columns - 1);
      const x = width * (t * 1.16 - .08);
      const fold = t * 13.8 + phase;
      const sway = .097 * Math.sin(t * 7.9 + phase) + .044 * Math.sin(fold + Math.sin(t * 8.4));
      const hem = height * (base + tilt * (t - .5) + sway);
      const rise = height * (.16 + .11 * (1 + Math.sin(fold * .68 + phase)) + .045 * random());
      const slant = width * (.009 + .022 * Math.cos(fold));
      const stripe = width * 1.16 / columns * (1.28 + random() * .78);
      const centerShade = .41 + .59 * Math.min(1, Math.abs(t - .5) * 2.7);
      const texture = .28 + (Math.sin(fold * 1.9) + 1) * .16 + random() * .48;

      const emission = ctx.createLinearGradient(x, hem - rise, x, hem + height * .022);
      emission.addColorStop(0, fringe + "00");
      emission.addColorStop(.30, fringe + "12");
      emission.addColorStop(.54, fringe + "4f");
      emission.addColorStop(.72, hue + "57");
      emission.addColorStop(.84, hue + "aa");
      emission.addColorStop(.943, hue + "56");
      emission.addColorStop(1, hue + "00");
      ctx.fillStyle = emission;
      ctx.globalAlpha = strength * centerShade * texture;
      ctx.beginPath();
      ctx.moveTo(x + slant, hem - rise);
      ctx.lineTo(x + slant + stripe, hem - rise);
      ctx.lineTo(x + stripe, hem + height * .022);
      ctx.lineTo(x, hem + height * .022);
      ctx.fill();
    }
    ctx.restore();
  }

  function paintBackground(ctx, width, height, theme) {
    const night = ctx.createLinearGradient(0, 0, width * .12, height);
    night.addColorStop(0, "#020510");
    night.addColorStop(.51, "#070d22");
    night.addColorStop(1, "#030611");
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, width, height);
    glow(ctx, width * .22, height * .16, width * .65, height * .46, "#29346d", .36);
    glow(ctx, width * .79, height * .29, width * .40, height * .43, "#123d57", .45);
    glow(ctx, width * .51, height * .75, width * .48, height * .31, theme.skyHaze, .33);

    const random = randomSource(602153);
    const area = width * height;
    for (let i = 0; i < Math.max(225, Math.min(840, area / 650)); i++) {
      const x = random() * width;
      const y = random() * height;
      const radius = (.4 + random() ** 4 * 1.42) * (width < 450 ? .85 : 1);
      const tint = i % 7 === 0 ? "#fbedff" : "#dfeaff";
      ctx.globalAlpha = (.19 + random() ** 2 * .67) * (1 - y / height * .48);
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fill();
      if (radius > 1.45 && i % 3 === 0) {
        glow(ctx, x, y, radius * 5.1, radius * 5.1, "#8aabff", .25);
        star(ctx, x, y, radius * 2.1, tint);
      }
    }
    ctx.globalAlpha = 1;

    paintCurtain(ctx, width, height, {base: .34, tilt: .18, phase: 3.04, hue: "#a98cff", fringe: "#6f5acb", strength: .57});
    paintCurtain(ctx, width, height, {base: .35, tilt: -.19, phase: .83, hue: "#5bf2bd", fringe: "#666ff4", strength: .61});
    paintCurtain(ctx, width, height, {base: .545, tilt: -.29, phase: 2.34, hue: "#4bdbb8", fringe: "#4f9aee", strength: .23});

    const shadow = ctx.createLinearGradient(0, height * .54, 0, height);
    shadow.addColorStop(0, "#02051000");
    shadow.addColorStop(1, "#02051076");
    ctx.fillStyle = shadow;
    ctx.fillRect(0, height * .54, width, height * .46);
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
    const steel = style.dust[3];
    const tint = style.accents[1];
    const frost = style.accents[0];

    function hangingGlass() {
      const sprite = surface(72, 88);
      sprite.strokeStyle = steel + "78";
      sprite.lineWidth = 1.14;
      sprite.beginPath();
      sprite.moveTo(36, 1);
      sprite.lineTo(36, 26);
      sprite.stroke();
      sprite.beginPath();
      sprite.ellipse(36, 27, 3.1, 2.3, 0, 0, TAU);
      sprite.stroke();
      return sprite;
    }

    const frostStar = hangingGlass();
    frostStar.strokeStyle = steel + "ec";
    frostStar.lineCap = "round";
    const origin = {x: 36, y: 51};
    for (let i = 0; i < 6; i++) {
      const angle = i * TAU / 6 - Math.PI / 2;
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      frostStar.lineWidth = 2.2;
      frostStar.beginPath();
      frostStar.moveTo(origin.x, origin.y);
      frostStar.lineTo(origin.x + ux * 21, origin.y + uy * 21);
      for (const length of [9, 14]) {
        const x = origin.x + ux * length;
        const y = origin.y + uy * length;
        frostStar.moveTo(x + ux * 4 - uy * 4.7, y + uy * 4 + ux * 4.7);
        frostStar.lineTo(x, y);
        frostStar.lineTo(x + ux * 4 + uy * 4.7, y + uy * 4 - ux * 4.7);
      }
      frostStar.stroke();
    }
    star(frostStar, 36, 51, 5, frost);

    const prism = hangingGlass();
    const refraction = prism.createLinearGradient(18, 41, 51, 62);
    refraction.addColorStop(0, steel + "ef");
    refraction.addColorStop(.31, tint + "9f");
    refraction.addColorStop(.57, "#ffffff29");
    refraction.addColorStop(1, frost + "e2");
    polygon(prism, refraction, [36, 31], [51, 48], [45, 64], [36, 80], [27, 64], [21, 48]);
    polygon(prism, steel + "68", [36, 32], [31, 49], [35, 77], [27, 65], [21, 48]);
    polygon(prism, tint + "86", [36, 32], [51, 48], [36, 77], [41, 50]);
    prism.strokeStyle = steel + "d9";
    prism.lineWidth = 1.54;
    prism.beginPath();
    prism.moveTo(36, 31);
    prism.lineTo(51, 48);
    prism.lineTo(45, 64);
    prism.lineTo(36, 80);
    prism.lineTo(27, 64);
    prism.lineTo(21, 48);
    prism.closePath();
    prism.moveTo(21, 48);
    prism.lineTo(35, 54);
    prism.lineTo(51, 48);
    prism.moveTo(36, 32);
    prism.lineTo(35, 54);
    prism.lineTo(36, 79);
    prism.stroke();

    const lantern = hangingGlass();
    lantern.strokeStyle = steel + "e8";
    lantern.lineWidth = 1.85;
    lantern.lineCap = "round";
    lantern.beginPath();
    lantern.ellipse(36, 66, 17, 5, 0, 0, TAU);
    for (let i = -2; i <= 2; i++) {
      lantern.moveTo(36, 32);
      lantern.bezierCurveTo(36 + i * 5, 42, 36 + i * 7.5, 56, 36 + i * 8.2, 65);
    }
    lantern.moveTo(25, 47);
    lantern.quadraticCurveTo(36, 50.5, 47, 47);
    lantern.stroke();
    glow(lantern, 36, 53, 23, 21, tint, .30);
    star(lantern, 36, 57, 7, steel);

    return [frostStar.canvas, prism.canvas, lantern.canvas];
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
      paintBackground(base, width, height, waiting);
      if (details) {
        magical = surface(Math.round(width), Math.round(height));
        paintBackground(magical, width, height, details.style);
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
        ctx.globalAlpha = (.065 + (depth + 1) * .084) * reveal;
        ctx.lineWidth = 3.8;
        ctx.stroke();
        ctx.globalAlpha = (.18 + (depth + 1) * .33) * reveal;
        ctx.lineWidth = 1.04;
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
        const width = Math.min(37, Math.max(24, size * .087)) * pendant.scale * (.85 + depth * .15);
        ctx.save();
        ctx.globalAlpha = appear * (.77 + depth * .22);
        ctx.translate(x, y - width * .14 * (1 - appear));
        ctx.rotate(Math.sin(clock * 1.48 + pendant.angle) * .065);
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

    function drawStardust(geometry, details, age, rotation) {
      const {center, source, top, size, radius} = geometry;
      const fullyOpen = age >= 2.29;
      const sin = Math.sin(rotation);
      const cos = Math.cos(rotation);
      const stride = size < 330 ? 2 : 1;
      const canvasScale = Math.min(1.26, Math.max(.86, size / 445));
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let shade = 0; shade < details.boughDust.length; shade++) {
        const particles = details.boughDust[shade];
        ctx.beginPath();
        for (let i = 0; i < particles.length; i += stride) {
          const p = particles[i];
          const rise = fullyOpen ? 1 : arrive((age - .27 - p.drift * .53) / (1.14 + p.level * .34));
          if (!rise) continue;
          const cosine = fullyOpen ? p.cosine * cos - p.sine * sin : Math.cos(p.angle + rotation + (1 - rise) * 7);
          const sine = fullyOpen ? p.sine * cos + p.cosine * sin : Math.sin(p.angle + rotation + (1 - rise) * 7);
          const spread = p.spread * radius;
          const x = mix(center, center + radius * details.tilt * p.driftX + spread * cosine, rise);
          const y = mix(source, top + size * p.level + sine * spread * .215, rise) - (1 - rise) * rise * size * .22;
          const dot = p.size * canvasScale * rise * (.81 + sine * .17);
          ctx.rect(x, y, dot, dot);
        }
        ctx.fillStyle = details.style.dust[shade];
        ctx.globalAlpha = [.43, .56, .72, .84][shade] * arrive((age - .14) / 1.35);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawCrowningStar(ctx, center, top, size, style, strength) {
      if (!strength) return;
      ctx.save();
      ctx.globalAlpha = strength;
      const y = top + size * .005;
      glow(ctx, center, y, size * .163, size * .108, style.light, .61);
      glow(ctx, center, y, size * .061, size * .059, style.dust[3], .32);
      ctx.lineWidth = 1;
      ctx.strokeStyle = style.ribbon;
      for (let i = 0; i < 12; i++) {
        const angle = i * TAU / 12;
        const r = size * (i % 3 === 0 ? .123 : i % 2 === 0 ? .067 : .047);
        const endX = center + Math.cos(angle) * r;
        const endY = y + Math.sin(angle) * r;
        const diffraction = ctx.createLinearGradient(center, y, endX, endY);
        diffraction.addColorStop(0, style.dust[3]);
        diffraction.addColorStop(.44, style.ribbon + "b0");
        diffraction.addColorStop(1, style.ribbon + "00");
        ctx.strokeStyle = diffraction;
        ctx.beginPath();
        ctx.moveTo(center, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      star(ctx, center, y, size * .066, style.ribbon, 4);
      star(ctx, center, y, size * .041, "#fff9ed", 4);
      ctx.restore();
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
      drawStardust(geometry, details, age, rotation);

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

      drawCrowningStar(ctx, center, top, size, style, smooth((age - 1.66) / .67));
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
