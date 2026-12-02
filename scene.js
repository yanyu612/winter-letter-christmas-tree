"use strict";

const ChristmasScene = (() => {
  const TAU = Math.PI * 2;
  const paletteFamilies = [
    [
      {name: "绯红丝绒", caption: "朱红的枝叶，像雪夜里远远亮起的火光。",
        skyHaze: "#5b1524", light: "#ff8175", dust: ["#ca193b", "#fd4653", "#ff8d75", "#ffe0ba"], accents: ["#ffbd72", "#ffa9bd", "#ff9952"], ribbon: "#ffb69a", turns: 3.75, tier: 7, wind: .97},
      {name: "粉霜樱枝", caption: "浅粉和珍珠白，把枝头裹成一层薄霜。",
        skyHaze: "#663958", light: "#ffd4e4", dust: ["#d7558d", "#ee96c0", "#ffc4d9", "#fff0f1"], accents: ["#f5bbff", "#ffd28f", "#c3f8f0"], ribbon: "#ffe1e7", turns: 3.15, tier: 8, wind: .77},
      {name: "酒红星夜", caption: "浆果红落进深紫里，枝梢透出一点石榴光。",
        skyHaze: "#4f1235", light: "#ff9ec5", dust: ["#a52260", "#dc4677", "#ff93bc", "#ffe4ed"], accents: ["#f3a7ff", "#ffb98c", "#c89cf5"], ribbon: "#ffafcd", turns: 4.12, tier: 8, wind: .92},
      {name: "莓红烛光", caption: "红莓藏在枝间，金色光带一圈圈亮起来。",
        skyHaze: "#571b2c", light: "#ffa3a7", dust: ["#ff425f", "#fd798d", "#ffbc8c", "#ffe8c0"], accents: ["#ffc965", "#ff8ec6", "#ff7468"], ribbon: "#ffc98b", turns: 3.1, tier: 7, wind: 1},
    ],
    [
      {name: "香槟落雪", caption: "暖白的枝头落了薄雪，灯带里有淡淡的香槟金。",
        skyHaze: "#574530", light: "#ffe3ac", dust: ["#a98459", "#d6b989", "#f9deaa", "#fffae8"], accents: ["#ffd89c", "#ffc7c6", "#e1f0c5"], ribbon: "#ffebc6", turns: 3.9, tier: 8, wind: .7},
      {name: "蜜糖炉火", caption: "暖金色的枝梢里，橘红和浅粉像炉火一样闪。",
        skyHaze: "#603719", light: "#ffd48e", dust: ["#de762d", "#f1ad53", "#ffce7f", "#fff0bf"], accents: ["#ff8b6f", "#ffb477", "#ffc5dd"], ribbon: "#ffdda2", turns: 2.35, tier: 5, wind: .62},
      {name: "橘子灯", caption: "橘红的枝条一层层亮起来，像一盏剥开的冬橘灯。",
        skyHaze: "#6d2d16", light: "#ffb56b", dust: ["#d54f1c", "#ff7a2a", "#ffad59", "#ffe1a9"], accents: ["#ff9281", "#ffffab", "#ff8cad"], ribbon: "#ffbd75", turns: 3.2, tier: 7, wind: 1.03},
      {name: "古铜星辉", caption: "茶铜色的树冠被琥珀光照亮，枝缝间闪着旧金。",
        skyHaze: "#4d3126", light: "#ffc795", dust: ["#8f492f", "#ba764d", "#e4a370", "#ffe0b9"], accents: ["#ef9470", "#ffc576", "#f5b3ab"], ribbon: "#f5c79b", turns: 3.58, tier: 6, wind: .76},
    ],
    [
      {name: "钴蓝星海", caption: "深钴蓝的整棵树，像把星海卷进了枝间。",
        skyHaze: "#192b68", light: "#a2b6ff", dust: ["#2c50ea", "#4c78ff", "#8faaff", "#e4edff"], accents: ["#be92ff", "#75e2ff", "#eaace9"], ribbon: "#b6cfff", turns: 4.32, tier: 9, wind: 1.48},
      {name: "银蓝极光", caption: "银蓝枝梢上，淡紫和金色的光一闪一闪。",
        skyHaze: "#163d56", light: "#a7e8ff", dust: ["#4a9aff", "#71bbf8", "#b4ecff", "#edf6ff"], accents: ["#eeb2ff", "#ffda92", "#68ebfb"], ribbon: "#c8f7ff", turns: 4.85, tier: 9, wind: 1.5},
      {name: "冰川浅蓝", caption: "一树透明的冰蓝，像有清水从一层层枝条下流过。",
        skyHaze: "#194b59", light: "#aff7fc", dust: ["#29accc", "#65d5e7", "#a8f3f7", "#e7ffff"], accents: ["#85ffe0", "#c7c6ff", "#fddeae"], ribbon: "#cffeff", turns: 4.42, tier: 9, wind: 1.26},
      {name: "月白流星", caption: "银白色的枝尖折出月光，整棵树像一阵亮雪。",
        skyHaze: "#3b496a", light: "#e2ebff", dust: ["#747f9f", "#a4b7db", "#d6e5f8", "#fffdfb"], accents: ["#a6d9ff", "#d9cafa", "#fff2b7"], ribbon: "#f2f5ff", turns: 4.95, tier: 8, wind: 1.1},
    ],
    [
      {name: "青瓷微雨", caption: "青绿里浮着一层灰蓝，像雨后透光的青瓷。",
        skyHaze: "#205352", light: "#99eadb", dust: ["#368c85", "#60b7a8", "#a0ddce", "#e3f9eb"], accents: ["#7bdeff", "#c9bef2", "#ffe3aa"], ribbon: "#c6f5e6", turns: 3.68, tier: 7, wind: .89},
      {name: "薄荷晨霜", caption: "薄荷绿攀上整棵树，枝梢裹着一圈白霜。",
        skyHaze: "#246252", light: "#adffd9", dust: ["#47a773", "#77dda9", "#aff6cf", "#effff4"], accents: ["#abf3e7", "#e5d2ff", "#ffdba5"], ribbon: "#d3ffe7", turns: 4.1, tier: 8, wind: .86},
      {name: "橄榄金", caption: "橄榄绿在暗处舒展开，枝头泛出草木般的金光。",
        skyHaze: "#484f27", light: "#e4eb9c", dust: ["#7e9739", "#aab84d", "#d7de87", "#fff2c6"], accents: ["#ffa684", "#b9ec85", "#ffe18a"], ribbon: "#f4e79e", turns: 3.25, tier: 6, wind: .78},
      {name: "松林微光", caption: "旧金和浅珊瑚红悬在深绿的松枝之间。",
        skyHaze: "#204d34", light: "#c5ecaa", dust: ["#378660", "#63bf89", "#b5e78d", "#ffe3a1"], accents: ["#ffcc87", "#fca3b7", "#80fdd4"], ribbon: "#f3e2a1", turns: 3.75, tier: 6, wind: .82},
    ],
    [
      {name: "紫罗兰雪夜", caption: "一场淡紫色的雪落下来，树梢亮起玫瑰色的星。",
        skyHaze: "#49285c", light: "#e5baff", dust: ["#9163ec", "#cc8cf3", "#ecabda", "#fae9ff"], accents: ["#8edaff", "#fbb789", "#ff88d4"], ribbon: "#ffcdec", turns: 4.1, tier: 8, wind: 1.14},
      {name: "暮紫星河", caption: "深紫色聚在枝叶里，旋开时像一整条星河。",
        skyHaze: "#3e2469", light: "#ceadff", dust: ["#6836c9", "#9f60f1", "#c393fe", "#f2e7ff"], accents: ["#939fff", "#fda1f0", "#73dced"], ribbon: "#e5c4ff", turns: 4.71, tier: 9, wind: 1.26},
      {name: "玫瑰烟霭", caption: "雾粉从树芯慢慢晕开，每层枝条都带一点玫瑰紫。",
        skyHaze: "#632f65", light: "#ffbdea", dust: ["#a14a98", "#d671ba", "#f0add7", "#ffedf7"], accents: ["#f6adff", "#fdd49f", "#adc8ff"], ribbon: "#ffd1f1", turns: 3.7, tier: 7, wind: .91},
      {name: "鸢尾暮光", caption: "蓝紫色枝叶映着淡淡的暖光，像夜幕刚落下。",
        skyHaze: "#313675", light: "#ccccff", dust: ["#5860db", "#7d79f7", "#b6a7ff", "#eeedff"], accents: ["#8bdcff", "#ffade5", "#dcd0ff"], ribbon: "#dadaff", turns: 4.49, tier: 8, wind: 1.05},
    ],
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

  // A sprig is a pair of diverging rows of initials sharing a curved spine.
  function makeLetterBoughs(seed, style) {
    const random = randomSource(seed ^ 0x6f2bd508);
    const glyphs = [];
    const tiers = style.tier + 5;
    for (let tier = 0; tier < tiers; tier++) {
      const root = .022 + .85 * tier / (tiers - 1);
      const fans = 8 + Math.floor(root * 8);
      const twist = random() * TAU;
      for (let fan = 0; fan < fans; fan++) {
        const axis = twist + TAU * (fan + random() * .36) / fans;
        const length = (.045 + root * 1.02) * (.86 + random() * .2);
        const level = root + (random() - .5) * (.01 + root * .021);
        const count = 8 + Math.round(root * 13);
        for (let twig = 0; twig < count; twig++) {
          const stem = (twig + random() * .65) / count;
          for (const side of [-1, 1]) {
            const tip = random();
            const spread = length * (.1 + stem * .88 + tip * .1);
            const angle = axis + stem * .24 + side * tip * (.22 - stem * .10);
            const y = level + (.025 + root * .12) * Math.sin(stem * 1.96)
              - (.009 + root * .028) * tip;
            glyphs.push({
              x: Math.cos(angle) * spread, z: Math.sin(angle) * spread,
              level: y, bend: Math.sin(y * 2.4), symbol: twig + fan + tier,
              tilt: side * (1 + (twig % 2)), size: .65 + random() ** 1.8 * 1.35,
              shade: stem + tip * .45 > 1.12 ? 2 : random() < .5 ? 0 : 1,
              phase: random() * TAU, delay: random() * .31,
            });
          }
        }
      }
    }
    return glyphs;
  }

  function tintPalette(base, seed) {
    const random = randomSource(seed ^ 0xaf3c771b);
    // Rotate chroma around the neutral axis to keep near-white highlights soft.
    const angle = (random() - .5) * .52;
    const warmth = (random() - .5) * .09;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle) / Math.sqrt(3);
    function tint(hex) {
      const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const mean = (rgb[0] + rgb[1] + rgb[2]) / 3;
      return "#" + rgb.map((v, i) => {
        const chroma = cosine * (v - mean) + sine * (rgb[(i + 1) % 3] - rgb[(i + 2) % 3]);
        const c = mean + chroma + warmth * (1 - i) * Math.min(mean, 255 - mean);
        return Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, "0");
      }).join("");
    }
    return {...base, light: tint(base.light), skyHaze: tint(base.skyHaze), ribbon: tint(base.ribbon),
      accents: base.accents.map(tint), dust: base.dust.map(tint)};
  }

  function treeFor(initials) {
    const seed = hash(initials);
    const random = randomSource(seed);
    const family = paletteFamilies[seed % paletteFamilies.length];
    const style = tintPalette(family[(seed >>> 8) % family.length], seed);
    const trim = randomSource(seed ^ 0x595d508c);
    return {
      seed, style,
      boughs: makeLetterBoughs(seed, style),
      width: .9 + random() * .22,
      tilt: (random() - .5) * .16,
      turns: style.turns + random() * .7,
      direction: random() > .5 ? 1 : -1,
      points: Array.from({length: 230}, () => ({
        level: random() ** .83,
        angle: random() * TAU,
        radius: .22 + Math.sqrt(random()) * .81,
        size: .68 + (random() ** 2) * 2.3,
        delay: random(),
        color: Math.floor(random() * style.dust.length),
      })),
      pendants: Array.from({length: 23}, (_, index) => ({
        level: .245 + index * .028 + trim() * .021,
        angle: index * 2.39996 + trim() * .44,
        kind: (index + seed) % 5,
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
      const centerShade = .12 + .88 * Math.min(1, Math.abs(t - .5) * 2.7);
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

    paintCurtain(ctx, width, height, {base: .22, tilt: .18, phase: 3.04, hue: "#a98cff", fringe: "#6f5acb", strength: .43});
    paintCurtain(ctx, width, height, {base: .27, tilt: -.19, phase: .83, hue: "#5bf2bd", fringe: "#666ff4", strength: .49});
    paintCurtain(ctx, width, height, {base: .38, tilt: -.29, phase: 2.34, hue: "#4bdbb8", fringe: "#4f9aee", strength: .23});

    // Distant ridges and their treeline ground the aurora over a frozen lake.
    for (let layer = 0; layer < 3; layer++) {
      const ridge = (t) => height * (.67 + layer * .045 + .055 * Math.cos(t * 7 - 3 + layer) +
        .042 * Math.sin(t * 13 + layer) + .014 * Math.sin(t * 39 + 1.2 * layer) +
        .006 * Math.cos(t * 89 + layer));
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x < width + 3; x += 2) ctx.lineTo(x, ridge(x / width));
      ctx.lineTo(width, height);
      ctx.fillStyle = ["#19263b", "#132135", "#0e1b2a"][layer];
      ctx.fill();
      if (layer === 0) continue;
      for (let x = 0; x < width; x += 2 + random() * 3) {
        const y = ridge(x / width) + 2;
        const h = (2 + random() ** 2 * 13) * height / 610;
        ctx.beginPath();
        ctx.moveTo(x - h * .18, y);
        ctx.lineTo(x, y - h);
        ctx.lineTo(x + h * .18, y);
        ctx.fill();
      }
    }
    const water = ctx.createLinearGradient(0, height * .79, 0, height);
    water.addColorStop(0, "#101c2b00");
    water.addColorStop(.3, "#152137");
    water.addColorStop(1, "#0a1222");
    ctx.fillStyle = water;
    ctx.fillRect(0, height * .79, width, height * .21);
    for (let i = 0; i < 580; i++) {
      const x = random() * width;
      const y = height * (.842 + .158 * random());
      ctx.globalAlpha = .05 + random() * .16;
      ctx.fillStyle = i % 3 ? "#668898" : theme.light;
      ctx.fillRect(x, y, (.002 + random() ** 4 * .034) * width, .55);
    }
    ctx.globalAlpha = 1;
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
    sock.moveTo(-58, -111);
    sock.bezierCurveTo(-53, -38, -64, 16, -65, 64);
    sock.bezierCurveTo(-67, 95, -55, 113, -26, 123);
    sock.bezierCurveTo(13, 137, 63, 160, 99, 137);
    sock.bezierCurveTo(138, 111, 119, 70, 83, 69);
    sock.bezierCurveTo(42, 70, 36, 52, 41, 21);
    sock.lineTo(61, -108);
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
    // Burgundy heel and toe are knitted into the same fabric.
    ctx.fillStyle = "#612038";
    ctx.beginPath();
    ctx.ellipse(-69, 87, 40, 36, -.6, 0, TAU);
    ctx.ellipse(122, 103, 36, 47, .45, 0, TAU);
    ctx.fill();
    ctx.lineCap = "round";
    for (let row = -21; row < 30; row++) {
      for (let col = -14; col < 24; col++) {
        const x = col * 6 + Math.sin(row * .13 + col * .11) * 1.4;
        const y = row * 5.6 + Math.cos(col * .19) * 2;
        const band = row >= -9 && row <= -3;
        const diamond = Math.abs((col + 160) % 8 - 4);
        const ivory = band && (row === -9 || row === -3 || diamond === Math.abs(row + 6));
        ctx.strokeStyle = ivory ? "#f5d7ac" : (col % 3 ? "#f19b86" : "#f3be94");
        ctx.globalAlpha = ivory ? .82 : .13 + random() * .20;
        ctx.lineWidth = ivory ? 1.8 : 1.35;
        ctx.beginPath();
        ctx.moveTo(x - 2, y - 2.3);
        ctx.quadraticCurveTo(x - .8, y, x, y + 1.8);
        ctx.quadraticCurveTo(x + .9, y, x + 2, y - 2.3);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#fae0bb";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(-8, 16);
      ctx.rotate(i * Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, -18);
      ctx.moveTo(-4, -13); ctx.lineTo(0, -8); ctx.lineTo(4, -13);
      ctx.stroke();
      ctx.restore();
    }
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
    for (let x = -58; x < 80; x += 5) {
      ctx.strokeStyle = "#8f70552e";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x + 5, -138);
      ctx.bezierCurveTo(x + 9, -120, x - 4, -101, x - 2, -73);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#48202b";
    ctx.beginPath();
    ctx.ellipse(9, -129, 52, 6, -.029, 0, TAU);
    ctx.fill();
    // A small evergreen sprig and two brass bells pin the cuff.
    ctx.strokeStyle = "#52654b";
    ctx.lineWidth = 2;
    for (let i = 0; i < 13; i++) {
      const x = 41 + i * 1.1;
      const y = -91 - i * 2;
      ctx.beginPath();
      ctx.moveTo(x - 8 + i * .32, y - 5); ctx.lineTo(x, y);
      ctx.lineTo(x + 9 - i * .4, y - 4); ctx.stroke();
    }
    ctx.strokeStyle = "#d4aa65";
    ctx.beginPath(); ctx.moveTo(42,-91); ctx.quadraticCurveTo(41,-80,50,-72);
    ctx.moveTo(42,-91); ctx.quadraticCurveTo(34,-84,33,-67); ctx.stroke();
    for (const [x,y,r] of [[50,-71,6],[32,-65,8]]) {
      const metal = ctx.createRadialGradient(x-2,y-3,0,x,y,r);
      metal.addColorStop(0,"#fff1be"); metal.addColorStop(.5,"#d9ad65"); metal.addColorStop(1,"#7d492e");
      ctx.fillStyle = metal; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill();
      ctx.strokeStyle = "#80583c"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x-r*.74,y+r*.16); ctx.quadraticCurveTo(x,y+r*.66,x+r*.8,y); ctx.stroke();
    }
    return ctx.canvas;
  }

  function polygon(ctx, color, ...points) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function giftBox(ctx, x, y, unit, lid, anticipation, light) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(anticipation * .046);
    ctx.scale(unit * (1 + Math.abs(anticipation) * .038), unit * (1 - Math.abs(anticipation) * .066));
    glow(ctx, 0, 79, 119, 23, "#16090e", .95);
    const front = ctx.createLinearGradient(-78, -30, 56, 66);
    front.addColorStop(0, "#ba3447");
    front.addColorStop(.63, "#8b1531");
    front.addColorStop(1, "#61152c");
    polygon(ctx, front, [-76, -32], [16, -4], [16, 75], [-76, 46]);
    polygon(ctx, "#571225", [16, -4], [75, -39], [75, 35], [16, 75]);
    polygon(ctx, "#1c0e19", [-76, -32], [-13, -63], [75, -39], [16, -4]);
    // Gold-foil stars follow the perspective of the wrapping paper.
    ctx.save();
    ctx.transform(1, .306, 0, 1, -74, -30);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const u = 7 + col * 17 + (row % 2) * 4;
        const v = 8 + row * 18;
        star(ctx, u, v, col % 2 ? 2 : 3.1, "#e6af7780");
      }
    }
    ctx.restore();
    polygon(ctx, "#ecc18b", [-40, -20], [-23, -15], [-23, 63], [-40, 58]);
    polygon(ctx, "#af7961", [43, -20], [55, -27], [55, 49], [43, 58]);
    if (lid > 0) {
      const radiance = Math.sin(Math.PI * Math.min(1, lid));
      glow(ctx, -1, -38, 86, 58 + lid * 60, light, radiance * .94);
      ctx.save();
      ctx.globalAlpha *= radiance;
      polygon(ctx, light + "aa", [-73,-32], [-13,-61], [71,-39], [16,-6]);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(-(lid ** 2) * 96, -Math.sin(lid * 2.07) * 140);
    ctx.rotate(-lid * .56);
    ctx.globalAlpha *= 1 - smooth((lid - .70) / .30);
    const cover = ctx.createLinearGradient(-65, -70, 43, -23);
    cover.addColorStop(0, "#ff7980");
    cover.addColorStop(.62, "#b53a4e");
    cover.addColorStop(1, "#8f2c40");
    polygon(ctx, cover, [-84, -42], [-14, -76], [84, -48], [14, -10]);
    polygon(ctx, "#ab2b45", [-84, -42], [14, -10], [14, 7], [-84, -25]);
    polygon(ctx, "#72162e", [14, -10], [84, -48], [84, -32], [14, 7]);
    polygon(ctx, "#f3c887", [-49, -31], [25, -66], [44, -61], [-28, -24], [-28, -7], [-49, -14]);
    polygon(ctx, "#eeb675", [-57, -55], [-39, -64], [53, -32], [53, -14], [37, -5], [37, -25]);
    const foil = ctx.createLinearGradient(-36,-85,36,-43);
    foil.addColorStop(0,"#a9783c"); foil.addColorStop(.29,"#ffedba");
    foil.addColorStop(.57,"#c29152"); foil.addColorStop(.83,"#ffe9b2"); foil.addColorStop(1,"#a37446");
    polygon(ctx, foil, [-5,-51], [-16,-49], [-38,-35], [-29,-38], [-30,-31], [-9,-45]);
    polygon(ctx, foil, [-2,-50], [7,-52], [39,-42], [30,-41], [33,-35], [9,-44]);
    ctx.strokeStyle = foil;
    ctx.lineCap = "round";
    ctx.lineWidth = 7;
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

    function bauble(color) {
      const ball = hangingGlass();
      const enamel = ball.createRadialGradient(29, 43, 0, 38, 56, 23);
      for (const [stop, tone] of [[0, "#fff9d9"], [.15, steel], [.32, color], [.75, style.skyHaze], [1, color]]) {
        enamel.addColorStop(stop, tone);
      }
      ball.beginPath();
      ball.arc(36, 53, 20, 0, TAU);
      ball.fillStyle = enamel;
      ball.fill();
      ball.save();
      ball.clip();
      ball.strokeStyle = steel + "86";
      ball.lineWidth = 1;
      for (const offset of [-5, 0, 5]) {
        ball.beginPath();
        ball.ellipse(35, 54 + offset, 26, 9, -.36, 0, TAU);
        ball.stroke();
      }
      ball.restore();
      ball.fillStyle = style.ribbon;
      ball.fillRect(31, 29, 10, 5);
      star(ball, 28, 42, 5, "#fff5dc");
      return ball.canvas;
    }
    return [frostStar.canvas, bauble(tint), prism.canvas, bauble(frost), lantern.canvas];
  }

  function buildGlyphs(symbols, style) {
    const masks = symbols.map((symbol) => {
      const mask = surface(108, 112);
      mask.font = '400 87px Georgia, "Songti SC", SimSun, serif';
      mask.textAlign = "center";
      mask.textBaseline = "middle";
      mask.fillText(symbol, 54, 61, 94);
      return mask.getImageData(0, 0, 108, 112).data;
    });
    const glyphSet = (color) => masks.map((mask, index) => {
      const sprite = surface(108, 112);
      const random = randomSource(hash(symbols[index]));
      sprite.fillStyle = color;
      for (let y = 1; y < 111; y += 2) {
        for (let x = 1; x < 107; x += 2) {
          if (mask[(y * 108 + x) * 4 + 3] < 64 || random() < .26) continue;
          const dot = .8 + random() ** 1.6 * 2.7;
          sprite.globalAlpha = .35 + random() * .64;
          sprite.fillRect(x + random() * 1.6, y, dot, dot);
        }
      }
      return sprite.canvas;
    });
    // Solid glyph stamps keep fine branches legible when downsampled.
    const needles = style.dust.map((color) => symbols.map((symbol) =>
      [-2, -1, 0, 1, 2].map((tilt) => {
        const stamp = surface(42, 42);
        stamp.translate(21, 22);
        stamp.rotate(tilt * .17);
        stamp.font = '500 29px Georgia, "Microsoft YaHei", serif';
        stamp.textAlign = "center";
        stamp.textBaseline = "middle";
        stamp.fillStyle = color;
        stamp.fillText(symbol, 0, 0, 32);
        return stamp.canvas;
      })));
    const gleams = [style.dust[3], ...style.accents].map((color) => {
      const sprite = surface(80, 80);
      glow(sprite, 40, 40, 38, 38, color, .29);
      glow(sprite, 40, 40, 36, 3.1, color, .75);
      glow(sprite, 40, 40, 3, 31, color, .78);
      glow(sprite, 40, 40, 10, 10, "#fffaf0", .95);
      sprite.translate(40, 40);
      sprite.rotate(.22);
      star(sprite, 0, 0, 29, color);
      star(sprite, 0, 0, 16, "#fffdfa");
      return sprite.canvas;
    });
    return {needles, body: style.dust.map(glyphSet), accents: style.accents.map(glyphSet), gleams};
  }

  function Scene(canvas, sky, hotspot) {
    const ctx = canvas.getContext("2d");
    const skyContext = sky.getContext("2d", {alpha: false});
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
    let previousSkyOpacity = -1;

    function readyScene() {
      previousSkyOpacity = -1;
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
      for (const layer of [canvas, sky]) {
        layer.width = Math.round(width * ratio);
        layer.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      skyContext.setTransform(ratio, 0, 0, ratio, 0, 0);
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
      glow(ctx, 0, 0, 123, 185, "#c89177", .13);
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

      for (let ring = 0; ring < 2; ring++) {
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
        ctx.globalAlpha = Math.sin(progress * Math.PI) * .76;
        ctx.drawImage(letters.body[3][i % count], x - dot / 2, y - dot / 2, dot, dot);
      }
      ctx.restore();
    }

    function drawFloor(geometry, style, bloom) {
      const {center, radius, size, baseY} = geometry;
      const ground = baseY + size * .075;
      glow(ctx, center, ground, radius * 1.48, size * .132, style.dust[1], bloom * .28);
      ctx.lineWidth = .7;
      ctx.strokeStyle = style.light;
      for (let ring = 0; ring < 2; ring++) {
        const spread = radius * (.68 + ring * .28);
        ctx.globalAlpha = bloom * (.18 - ring * .034);
        ctx.beginPath();
        ctx.ellipse(center, ground, spread, spread * .151, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function drawRibbons(geometry, details, age, rotation, camber, clock) {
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
        const current = (.5 + .5 * Math.cos(progress * TAU * 3.3 + clock * 1.62)) ** 8;
        const front = (depth + 1) * .5;
        ctx.strokeStyle = style.ribbon;
        ctx.globalAlpha = (.045 + front * (.19 + current * .43)) * reveal;
        ctx.lineWidth = 3.8;
        ctx.stroke();
        ctx.strokeStyle = current > .65 ? "#fffaf3" : style.dust[3];
        ctx.globalAlpha = (.11 + front * (.57 + current * .32)) * reveal;
        ctx.lineWidth = .84 + current * .66;
        ctx.stroke();
        if (i % 2 === 0 && depth > -.35) {
          const lamp = size * (.0018 + .0012 * (depth + 1));
          ctx.fillStyle = i % 8 ? style.ribbon : style.accents[1];
          ctx.beginPath();
          ctx.arc(camber(level) + Math.cos(phase) * spread, y, lamp, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    function drawLetterGarland(geometry, details, age, rotation, camber) {
      const {turns, direction} = details;
      const {radius, size, top} = geometry;
      const arrival = smooth((age - .95) / 1.49);
      const count = letters.body[0].length;
      // A few complete signatures sit on forward-facing bends in the garland.
      // Keep reading order even when the tree turns to the other side.
      const groups = count > 4 ? 7 : 13;
      for (let i = 0; i < groups; i++) {
        const level = .20 + i / groups * .75;
        const angle = turns * (level - .03) / .955 * TAU * direction + rotation;
        const depth = Math.sin(angle);
        if (depth <= .12) continue;
        const spread = radius * level ** .88;
        const x = camber(level) + Math.cos(angle) * spread;
        const y = top + level * size + depth * spread * .21;
        const glyph = Math.min(24, size * .037, spread * 1.65 / count);
        ctx.globalAlpha = arrival * smooth((depth - .12) / .62) * .8;
        for (let j = 0; j < count; j++) {
          const offset = (j - (count - 1) / 2) * glyph * .55;
          ctx.drawImage(letters.needles[2][j][2], x + offset - glyph / 2,
            y - glyph / 2 - offset * direction * .19, glyph, glyph);
        }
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
        const twinkle = wave ** 7;
        const glint = jewel.size * Math.min(1.16, size / 345 + .26);
        const tint = i % letters.gleams.length;
        ctx.globalAlpha = visible * (.11 + twinkle * .89) * (.77 + depth * .23);
        const halo = glint * (3.5 + twinkle * 4.7);
        ctx.drawImage(letters.gleams[tint], x - halo / 2, y - halo / 2, halo, halo);
        ctx.globalAlpha = visible * (.21 + depth * .22 + twinkle * .45);
        ctx.fillStyle = tint ? style.accents[tint - 1] : style.dust[3];
        ctx.beginPath();
        ctx.arc(x, y, glint * .29, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawLetterBoughs(geometry, age, rotation, clock) {
      const {center, source, top, size, radius} = geometry;
      const sin = Math.sin(rotation);
      const cos = Math.cos(rotation);
      const count = letters.body[0].length;
      const unit = Math.max(4, Math.min(9.8, size * .016));
      const settled = age >= 2.6;
      const sweep = clock * 1.72;
      const glint = letters.gleams[0];
      const sparkleColor = details.style.dust[3];
      ctx.fillStyle = sparkleColor;
      ctx.save();
      for (const p of details.boughs) {
        const progress = settled ? 1 : smooth((age - .27 - .52 * (1 - p.level) - p.delay) / 1.48);
        if (!progress) continue;
        const depth = p.z * cos + p.x * sin;
        const side = p.x * cos - p.z * sin;
        const face = .5 + .5 * depth / Math.max(.05, p.level);
        const arc = settled ? 0 : Math.sin(progress * Math.PI);
        const x = center + progress * radius * (details.tilt * p.bend + side)
          + arc * Math.cos(p.phase + progress * 4) * radius * .42;
        const y = mix(source, top + size * p.level + radius * depth * .215, progress) - arc * size * .18;
        const scale = unit * p.size * (.68 + .47 * face) * (.82 + .18 * progress);
        // A narrow band of light travels up the branches. Nearby letters
        // catch it together, with a different glint time for each facet.
        const crest = .5 + .5 * Math.cos(p.level * 18 + side * 2.7 + sweep);
        const shine = .5 + .5 * Math.sin(clock * 2.05 + p.phase);
        const reflection = crest ** 5 * shine * Math.max(0, face);
        const bright = p.shade === 2 && (reflection > .34 || shine > .95);
        ctx.globalAlpha = Math.min(1, progress * (.32 + .54 * face + .14 * shine + reflection * .24));
        const stamp = letters.needles[bright ? 3 : p.shade][p.symbol % count][p.tilt + 2];
        ctx.drawImage(stamp, x - scale / 2, y - scale / 2, scale, scale);
        if (p.delay < .07 && face > .3) {
          // White pinpricks remain between sweeps. A few facets bloom into
          // diffraction stars, giving the larger flashes a scale reference.
          const pulse = (.5 + .5 * Math.sin(clock * (1.45 + p.size * .4) + p.phase * 5)) ** 6;
          const flash = Math.min(1, pulse * .77 + reflection * .8);
          const pin = Math.max(.65, size * .0026) * (.72 + flash * .9);
          ctx.globalAlpha = progress * (.33 + flash * .66);
          ctx.fillRect(x - pin / 2, y - pin / 2, pin, pin);
          if (flash > .24) {
            const span = unit * (.62 + flash * (p.phase > 5.8 ? 3.4 : 1.7));
            ctx.globalAlpha = progress * smooth((flash - .24) / .65);
            ctx.drawImage(glint, x - span / 2, y - span / 2, span, span);
          }
        }
      }
      ctx.restore();
    }

    function drawCrowningStar(ctx, center, top, size, style, strength, rotation) {
      if (!strength) return;
      ctx.save();
      ctx.globalAlpha = strength;
      const y = top + size * .005;
      glow(ctx, center, y, size * .163, size * .108, style.light, .61);
      glow(ctx, center, y, size * .061, size * .059, style.dust[3], .32);
      ctx.translate(center, y);
      ctx.rotate(rotation);
      ctx.lineWidth = 1;
      ctx.strokeStyle = style.ribbon;
      for (let i = 0; i < 12; i++) {
        const angle = i * TAU / 12;
        const r = size * (i % 3 === 0 ? .123 : i % 2 === 0 ? .067 : .047);
        const endX = Math.cos(angle) * r;
        const endY = Math.sin(angle) * r;
        const diffraction = ctx.createLinearGradient(0, 0, endX, endY);
        diffraction.addColorStop(0, style.dust[3]);
        diffraction.addColorStop(.44, style.ribbon + "b0");
        diffraction.addColorStop(1, style.ribbon + "00");
        ctx.strokeStyle = diffraction;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(endX, endY);
        ctx.stroke();
      }
      star(ctx, 0, 0, size * .066, style.ribbon, 4);
      star(ctx, 0, 0, size * .041, "#fff9ed", 4);
      ctx.restore();
    }

    function drawTree(age, clock) {
      const {style, points, direction, tilt, width: widthFactor} = details;
      const size = Math.min(height * .625, width * 1.5);
      const radius = Math.min(size * .51 * widthFactor, (width / 2 - 23) / 1.16);
      const center = width * .5;
      const baseY = height * .815;
      const top = baseY - size;
      const source = giftHit.y - giftHit.unit * 32;
      const bloom = arrive((age - .2) / 2);
      const rotation = clock * .14 * direction;
      const geometry = {center, source, size, radius, baseY, top};
      const camber = (level) => center + Math.sin(level * 2.4) * tilt * radius;
      const edge = (level) => radius * level ** .94 * (.83 + .17 * Math.sin(level * TAU * style.tier - .8));

      drawShockwave(age, geometry, style);
      if (!bloom) return;

      glow(ctx, center, baseY - size * .41, radius * 1.61, size * .66, style.dust[0], bloom * .24);
      glow(ctx, center, baseY - size * .25, radius * .91, size * .43, style.dust[2], bloom * .11);
      drawFloor(geometry, style, bloom);
      drawLetterBoughs(geometry, age, rotation, clock);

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
        const accent = i % 6 === 0;
        const colors = accent ? letters.accents : letters.body;
        const shade = point.color % colors.length;
        const symbol = colors[shade][(i + Math.floor(point.angle * 1007)) % symbolCount];
        const brightness = (.16 + depth * .56 + point.delay * .3) * arrive(launch * 4);
        const twinkle = .74 + .31 * Math.cos(clock * (1.72 + point.radius * .58) + point.angle * 7.39);
        ctx.globalAlpha = Math.min(.73, brightness * twinkle * (accent ? 1.06 : .88));
        ctx.drawImage(symbol, x - characterSize / 2, y - characterSize / 2, characterSize, characterSize);
      }
      ctx.restore();

      drawRibbons(geometry, details, age, rotation, camber, clock);
      drawLetterGarland(geometry, details, age, rotation, camber);
      drawPendants(geometry, details, age, clock, rotation, camber, edge);
      drawJewels(geometry, details, age, clock, rotation, camber, edge);
      drawFlyingGlyphs(age, geometry, style, points);

      const ascent = smooth((age - .18) / 1.55);
      const starX = center + Math.sin(ascent * Math.PI) * radius * .12;
      drawCrowningStar(ctx, starX, mix(source, top, ascent), size * (.35 + .65 * ascent),
        style, smooth((age - .18) / .48) * (.94 + .06 * Math.cos(clock * 1.4)), clock * TAU / 18);
    }

    function draw(now) {
      frame = 0;
      const age = (now - started) / 1000;
      const clock = ((paused ? pausedAt : now) - motionEpoch) / 1000;
      const opening = phase === "opening" || phase === "revealed";
      const revealAge = phase === "revealed" || paused ? Math.max(age, 3.75) : age;
      ctx.clearRect(0, 0, width, height);
      const revealBg = opening ? smooth((revealAge - .11) / .88) : 0;
      if (revealBg !== previousSkyOpacity) {
        if (revealBg < 1) skyContext.drawImage(base.canvas, 0, 0, width, height);
        if (revealBg > 0) {
          skyContext.globalAlpha = revealBg;
          skyContext.drawImage(magical.canvas, 0, 0, width, height);
          skyContext.globalAlpha = 1;
        }
        previousSkyOpacity = revealBg;
      }
      flurries(clock, opening && revealBg > .45 ? details.style : waiting, opening ? .75 : 1);
      const unit = Math.min(width, height) / 462;
      if (phase === "entry" || phase === "posting") drawStocking(age, phase === "posting", unit);
      if (phase === "ready" || (phase === "posting" && age > .77) || (phase === "opening" && !paused && age < 1.85)) {
        const appear = phase === "posting" ? arrive((age - .77) / .46) : 1;
        const lid = phase === "opening" ? smooth((age - .36) / 1.12) : 0;
        ctx.globalAlpha = appear * (phase === "opening" ? 1 - smooth((age - 1.20) / .62) : 1);
        giftBox(ctx, giftHit.x, giftHit.y + (1 - appear) * 56, giftHit.unit, lid, phase === "opening" ? Math.sin(age * 19) * (1 - smooth(age / .54)) : 0, details.style.light);
        ctx.globalAlpha = 1;
      }
      if (opening) drawTree(Math.max(0, revealAge - .53), clock);
      if (!paused) requestFrame();
    }

    new ResizeObserver(resize).observe(canvas);
    resize();
    return {gift, setPhase, setPaused};
  }

  return {Scene};
})();
