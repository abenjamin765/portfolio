// One script per project. `play(selector, keyframes, options)` runs inside that project's card.
// Entries end on the card's resting design, so every last keyframe can be left out or set to "none".
const SPRING = "linear(0,.24 7.5%,.72 17%,1.03 27%,1.085 34%,1.05 44%,.995 58%,.99 68%,1)";
const OUT = "cubic-bezier(.2,.8,.25,1)", FALL = "cubic-bezier(.5,0,.9,.5)";
// Keyframes written as [time in ms, frame], so a script reads like a storyboard
const beats = (list) => { const a = list[0][0], z = list.at(-1)[0]; return [list.map(([t, f]) => ({ ...f, offset: (t - a) / (z - a) })), { delay: a, duration: z - a }]; };
const GLIDE = "cubic-bezier(.4,0,.12,1)";
const ACTS = {
  // The hat peeks in and watches. The cursor opens the "…" menu and picks Apply markdown. The markdown
  // jumps out past the card's edge, 20% is typed, Apply is clicked, the order updates and the hat pops up.
  "home-depot": {
    enter(play, card) {
      const more = "translate(-24px,-167px)", pick = "translate(-46px,-128px)";
      // Rhythm, in milliseconds. A quick peek, tap-tap, then one big landing and a long hold on the markdown.
      // A fast run of typing, a breath before Apply, and everything after it leads to the hat.
      const T = { peek: 250, enter: 880, open: 1440, aim: 1720, choose: 2080, pop: 2150, type: 3560, apply: 4140, press: 5020, fold: 5110, update: 5290, total: 5620, hat: 5900 };
      play(".hat", ...beats([
        [0, { transform: "translateY(80px)" }],
        [T.peek, { transform: "translateY(80px)", easing: "cubic-bezier(.2,.9,.3,1)" }],
        [T.peek + 300, { transform: "translateY(30px) rotate(-8deg)", easing: "ease-in-out" }],
        [T.enter + 60, { transform: "translateY(32px) rotate(-8deg)", easing: "cubic-bezier(.5,0,.2,1)" }],
        [T.enter + 480, { transform: "translateY(30px) rotate(7deg)", easing: "ease-in-out" }],
        [T.pop + 60, { transform: "translateY(33px) rotate(7deg)", easing: "ease-in" }],
        [T.pop + 210, { transform: "translateY(80px) rotate(7deg)" }], // startled by the markdown
        // One smooth rise that slows into place: no bounce, no stretch
        [T.hat, { transform: "translateY(80px) rotate(-4deg)", easing: "cubic-bezier(.16,.84,.3,1)" }],
        [T.hat + 620, { transform: "none" }]]));
      const tap = (t, at) => [[t - 70, { transform: at, easing: "ease-out" }], [t, { transform: (at === "none" ? "" : at + " ") + "scale(.74)", easing: "ease-out" }], [t + 130, { transform: at }]];
      const SWEEP = "cubic-bezier(.5,0,.1,1)";
      play(".cur", ...beats([
        [T.enter, { transform: "translate(40px,80px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }],
        [T.enter + 120, { opacity: 1 }],
        [T.enter + 460, { transform: more }],
        ...tap(T.open, more),
        [T.aim, { transform: more, easing: SWEEP }],
        [T.aim + 240, { transform: pick }],
        ...tap(T.choose, pick),
        [T.apply, { transform: pick, easing: SWEEP }],
        [T.apply + 520, { transform: "none" }],
        ...tap(T.press, "none").slice(0, 2),
        [T.press + 130, { transform: "none", opacity: 1, easing: "ease-in" }],
        [T.press + 480, { transform: "translate(26px,40px)", opacity: 0 }]]));
      // The menu
      play(".order>.li .more", ...beats([[T.open - 40, { background: "#ffe9dd00" }], [T.open + 100, { background: "#ffe9dd" }], [T.choose + 80, { background: "#ffe9dd" }], [T.choose + 260, { background: "#ffe9dd00" }]]));
      play(".menu", ...beats([[T.open + 20, { transform: "scale(.7)", opacity: 0, easing: OUT }], [T.open + 250, { transform: "none", opacity: 1 }], [T.choose + 50, { transform: "none", opacity: 1, easing: "ease-in" }], [T.choose + 170, { transform: "scale(.96)", opacity: 0 }]]));
      play(".pick", ...beats([[T.aim + 110, { background: "#fde9de00" }], [T.aim + 190, { background: "#fde9de" }], [T.choose - 80, { background: "#fde9de" }], [T.choose, { background: "#ffd0b5" }], [T.choose + 300, { background: "#fde9de" }]]));
      // The markdown comes toward you, out past the edge, then sits back. After Apply it folds into its row.
      play(".md", ...beats([
        [T.pop, { transform: "translate(-34px,-26px) scale(.34)", opacity: 0, easing: "cubic-bezier(.2,.7,.3,1)" }],
        [T.pop + 90, { opacity: 1 }],
        [T.pop + 270, { transform: "translate(18px,-9px) scale(1.12) rotate(2.800deg)", easing: "cubic-bezier(.45,0,.4,1)" }],
        [T.pop + 490, { transform: "translate(-5px,2px) scale(.975) rotate(-.8deg)", easing: "cubic-bezier(.4,0,.4,1)" }],
        [T.pop + 740, { transform: "none" }],
        [T.fold, { transform: "none", opacity: 1, easing: "cubic-bezier(.5,0,.6,1)" }],
        [T.fold + 250, { transform: "translate(-54px,0px) scale(.36)", opacity: 0 }]]));
      play(".face", ...beats([[T.pop, { transform: "none" }], [T.pop + 180, { transform: "scale(.985)" }], [T.pop + 560, { transform: "none" }]]));
      play(".order", ...beats([[T.pop, { opacity: 1 }], [T.pop + 280, { opacity: .45 }], [T.fold + 40, { opacity: .45 }], [T.fold + 260, { opacity: 1 }]]));
      play(".ring", ...beats([[T.type - 160, { opacity: 0 }], [T.type - 60, { opacity: 1 }], [T.apply, { opacity: 1 }], [T.apply + 200, { opacity: 0 }]]));
      play(".md .f", ...beats([[T.press - 60, { transform: "none", background: "#c73e00" }], [T.press + 20, { transform: "scale(.955)", background: "#a53300" }], [T.press + 160, { transform: "none", background: "#c73e00" }]]));
      card.querySelectorAll(".key").forEach((k, i) => (k.dataset.n = i));
      for (let i = 0; i < 2; i++) play(`.key[data-n="${i}"]`, [{ opacity: 0 }, { opacity: 0 }], { duration: T.type + i * 130 });
      const swap = (q, t) => {
        play(`${q} .to`, [{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], { delay: t, duration: 300, easing: OUT });
        play(`${q} .from`, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-9px)" }], { delay: t, duration: 300, easing: OUT });
      };
      swap(".off", T.type + 290); swap(".now", T.type + 410);
      // The order makes room for the markdown, and the total follows
      play(".after", [{ transform: "translateY(-76px)" }, { transform: "none" }], { delay: T.update, duration: 440, easing: "cubic-bezier(.3,0,.1,1)" });
      play(".note", [{ opacity: 0, transform: "translateY(-14px)" }, { opacity: 1, transform: "none" }], { delay: T.update + 110, duration: 330, easing: OUT });
      swap(".qty", T.update + 130); swap(".total", T.total);
    },
    // The hat ducks. Leaving early keeps the order as it was.
    exit(play, card, dir) {
      const o = (q) => +getComputedStyle(card.querySelector(q)).opacity;
      if (o(".note") < .5) {
        const hold = { duration: 900 };
        play(".after", [{ transform: "translateY(-76px)" }, { transform: "translateY(-76px)" }], hold);
        for (const [q, v] of [[".note", 0], [".order .to", 0], [".order .from", 1]]) play(q, [{ opacity: v }, { opacity: v }], hold);
      }
      play(".order", [{ opacity: .45 }, { opacity: 1 }], { duration: 170 });
      play(".cur", [{ transform: "none", opacity: 1 }, { transform: "scale(.7)", opacity: 0 }], { duration: 130 });
      play(".menu", [{ opacity: 1 }, { opacity: 0 }], { duration: 90 });
      play(".md", [{ transform: "none", opacity: 1 }, { transform: "translate(-54px,0px) scale(.36)", opacity: 0 }], { duration: 230, easing: "cubic-bezier(.5,0,.8,.6)" });
      play(".hat", [{ transform: "none" }, { transform: "translateY(80px)" }], { duration: 150, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
    },
  },
  // Three reports crowd the card. The cursor hunts for Elena in each one. They slam together and fold into
  // one list. The assignment opens, the two who haven't started jump out, then take the top.
  renaissance: {
    enter(play) {
      const T = { deal: 200, enter: 820, find: [1300, 1840, 2290], wind: 2800, slam: 2960, hit: 3170, fold: 3480, list: 3880, aim: 4850, open: 5560, pop: 6700, back: 8960, sort: 9140 };
      // After the slam, one thing moves at a time and every new thing gets time to be read:
      // three rows land one by one, a look at the list, open, a look, the big pop and the longest hold, then the settle
      const away = { read: "translate(40px,70px) rotate(-2deg) scale(.8)", less: "translate(128px,70px) rotate(2deg) scale(.8)", math: "translate(84px,90px) scale(.8)" };
      const spot = { read: "translate(-32px,20px) rotate(-7deg)", less: "translate(200px,26px) rotate(6deg)", math: "translate(84px,60px) rotate(0deg)" };
      const seen = { read: "translate(-28px,14px) rotate(-3deg) scale(1.05)", less: "translate(196px,18px) rotate(2.500deg) scale(1.05)", math: "translate(84px,50px) rotate(-1deg) scale(1.05)" };
      const wide = { read: "translate(-46px,24px) rotate(-10deg)", less: "translate(214px,30px) rotate(9deg)", math: "translate(84px,52px) rotate(0deg) scale(1.03)" };
      const heap = { read: "translate(78px,46px) rotate(-3deg)", less: "translate(90px,48px) rotate(3deg)", math: "translate(84px,52px) rotate(0deg) scale(.97)" };
      const slot = { math: "translate(11px,50px)", read: "translate(11px,108px)", less: "translate(11px,166px)" };
      const whole = "inset(-60px -60px -60px -60px round 12px)", bar = "inset(0px 0px 176px 0px round 12px)";
      ["read", "less", "math"].forEach((k, i) => {
        const at = T.deal + i * 95, f = T.find[i], next = T.find[i + 1] || T.wind, fold = T.fold + [130, 260, 0][i];
        play(`.rep-${k}`, ...beats([
          [at, { transform: away[k], opacity: 0, easing: "cubic-bezier(.16,.84,.3,1)" }],
          [at + 100, { opacity: 1 }],
          [at + 460, { transform: spot[k] }],
          [f - 130, { transform: spot[k], easing: "cubic-bezier(.3,.1,.2,1)" }],
          [f + 130, { transform: seen[k] }],
          [next - 90, { transform: seen[k], easing: "cubic-bezier(.4,0,.3,1)" }],
          [Math.min(next + 170, T.wind), { transform: spot[k], easing: "cubic-bezier(.3,0,.4,1)" }],
          [T.slam, { transform: wide[k], easing: "cubic-bezier(.6,0,.9,.5)" }],
          [T.hit, { transform: heap[k] }],
          [fold, { transform: heap[k], opacity: 1, easing: "cubic-bezier(.5,0,.12,1)" }],
          [fold + 330, { transform: slot[k], opacity: 1 }],
          [fold + 540, { transform: slot[k], opacity: 0 }]]));
        play(`.rep-${k}`, ...beats([[0, { clipPath: whole }], [fold, { clipPath: whole, easing: "cubic-bezier(.5,0,.12,1)" }], [fold + 330, { clipPath: bar }], [fold + 540, { clipPath: bar }]]));
        // The report being read comes to the front
        const base = [2, 3, 4][i];
        play(`.rep-${k}`, ...beats([[0, { zIndex: base }], [f - 60, { zIndex: base, easing: "step-end" }], [f - 59, { zIndex: 6 + i }], [fold + 540, { zIndex: 6 + i }]]));
        const tint = { read: "#fdeccf", less: "#d9f1ec", math: "#ddeeff" }[k];
        play(`.rep-${k} .me`, ...beats([[0, { background: tint + "00" }], [f - 20, { background: tint + "00" }], [f + 110, { background: tint }], [fold + 540, { background: tint }]]));
      });
      const SWEEP = "cubic-bezier(.45,0,.15,1)", c = [[88, 137], [296, 104], [214, 245]].map(([x, y]) => `translate(${x}px,${y}px)`), row = "translate(322px,63px)";
      play(".cur", ...beats([
        [T.enter, { transform: "translate(180px,330px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }],
        [T.enter + 120, { opacity: 1 }],
        [T.find[0], { transform: c[0] }],
        [T.find[0] + 210, { transform: c[0], easing: SWEEP }],
        [T.find[1], { transform: c[1] }],
        [T.find[1] + 150, { transform: c[1], easing: SWEEP }],
        [T.find[2], { transform: c[2] }],
        [T.wind, { transform: c[2], opacity: 1, easing: "ease-in" }],
        [T.slam, { transform: "translate(262px,276px)", opacity: 0 }],
        [T.aim, { transform: "translate(262px,276px)", opacity: 0, easing: "cubic-bezier(.3,.3,.15,1)" }],
        [T.aim + 110, { opacity: 1 }],
        [T.aim + 480, { transform: row }],
        [T.open - 70, { transform: row, easing: "ease-out" }], [T.open, { transform: row + " scale(.74)", easing: "ease-out" }], [T.open + 130, { transform: row }],
        [T.open + 260, { transform: row, opacity: 1, easing: "ease-in" }],
        [T.open + 460, { transform: "translate(344px,40px)", opacity: 0 }]]));
      // The hit: the card gives a little, and the list is there
      play(".face", ...beats([[T.hit - 20, { transform: "none", easing: "ease-out" }], [T.hit + 70, { transform: "scale(.982)", easing: "cubic-bezier(.3,0,.2,1)" }], [T.hit + 360, { transform: "none" }]]));
      play(".shot", ...beats([[0, { background: "#f4f4f6" }], [T.fold, { background: "#f4f4f6" }], [T.list, { background: "#fff" }]]));
      play(".asg", ...beats([[T.fold + 180, { opacity: 0 }], [T.list, { opacity: 1 }]]));
      play(".open", ...beats([[T.aim + 250, { background: "#fff" }], [T.aim + 400, { background: "#eef5fc" }], [T.open + 60, { background: "#e0eefb" }], [T.open + 420, { background: "#fff" }]]));
      play(".open .chev", [{ transform: "rotate(180deg)" }, { transform: "none" }], { delay: T.open, duration: 380, easing: GLIDE });
      // It opens on the three who are working, then makes room at the top
      play(".later", ...beats([
        [T.open, { transform: "translateY(-165px)", easing: "cubic-bezier(.3,0,.1,1)" }], [T.open + 480, { transform: "translateY(-66px)" }],
        [T.sort, { transform: "translateY(-66px)", easing: "cubic-bezier(.3,0,.1,1)" }], [T.sort + 580, { transform: "none" }]]));
      play(".rest", ...beats([[T.sort, { transform: "translateY(-66px)", easing: "cubic-bezier(.3,0,.1,1)" }], [T.sort + 580, { transform: "none" }]]));
      play(".late", ...beats([[T.back + 230, { opacity: 0 }], [T.back + 440, { opacity: 1 }]]));
      play(".wait", ...beats([
        [T.pop, { transform: "translate(-30px,-20px) scale(.4)", opacity: 0, easing: "cubic-bezier(.2,.7,.3,1)" }],
        [T.pop + 90, { opacity: 1 }],
        [T.pop + 270, { transform: "translate(12px,-8px) scale(1.12) rotate(2.800deg)", easing: "cubic-bezier(.45,0,.4,1)" }],
        [T.pop + 490, { transform: "translate(-4px,2px) scale(.98) rotate(-.7deg)", easing: "cubic-bezier(.4,0,.4,1)" }],
        [T.pop + 740, { transform: "none" }],
        [T.back, { transform: "none", opacity: 1, easing: "cubic-bezier(.5,0,.5,1)" }],
        [T.back + 260, { opacity: 1 }],
        [T.back + 400, { transform: "translate(-62px,-28px) scale(.72)", opacity: 0 }]]));
      play(".kids", ...beats([[T.pop, { opacity: 1 }], [T.pop + 280, { opacity: .45 }], [T.back, { opacity: .45 }], [T.back + 240, { opacity: 1 }]]));
    },
    // Whatever stands outside the card tucks in; the list stays as it was
    exit(play, card) {
      const css = (q) => getComputedStyle(card.querySelector(q)), stay = { duration: 900 };
      for (const q of [".asg", ".late", ".kids"]) { const o = css(q).opacity; play(q, [{ opacity: o }, { opacity: o }], stay); }
      for (const q of [".later", ".rest", ".open .chev"]) { const t = css(q).transform; play(q, [{ transform: t }, { transform: t }], stay); }
      const spot = css(".cur").transform; play(".cur", [{ transform: spot, opacity: 1 }, { transform: spot, opacity: 0 }], { duration: 110 });
      for (const [k, x] of [["read", 60], ["less", 108], ["math", 84]]) {
        const clip = css(`.rep-${k}`).clipPath;
        play(`.rep-${k}`, [{ transform: "none", opacity: 1, clipPath: clip }, { transform: `translate(${x}px,50px) scale(.8)`, opacity: 0, clipPath: clip }], { duration: 220, easing: "cubic-bezier(.4,0,.7,.8)" });
      }
      play(".wait", [{ transform: "none", opacity: 1 }, { transform: "translate(-62px,-28px) scale(.5)", opacity: 0 }], { duration: 210, easing: "cubic-bezier(.5,0,.8,.6)" });
    },
  },
  // A job seeker's view of one post. The day count turns like an odometer, slow, fast, slow into 41, while the
  // post fades. The employer's side pops out of the card, one click, a short form, and pops back in.
  // Only then does the post change: pay and what's new together, a beat, and last the date.
  indeed: {
    enter(play, card) {
      const T = { count: 600, pop: 3300, enter: 3560, open: 4440, lo: 5560, hi: 5690, note: 6080, aim: 6680, press: 7120, fold: 7200, pay: 7600, extra: 7720, date: 8180 };
      const RISE = "cubic-bezier(.16,.84,.3,1)", SWEEP = "cubic-bezier(.45,0,.12,1)", ROLL = "cubic-bezier(.4,0,.2,1)";
      const row = (i, n) => ({ transform: `translateY(${(-100 * i) / n}%)` });
      // Each day's wait: long at first, a blur in the middle, long again into 41
      const ones = [[0, row(0, 41)]], tens = [[0, row(0, 5)]], wide = [[0, { width: "0em" }]]; let t = T.count, plural = 0;
      for (let i = 1; i < 41; i++) {
        t += 22 + 370 * Math.exp(-i / 2.2) + 260 * Math.exp(-(40 - i) / 1.7);
        const next = 22 + 370 * Math.exp(-(i + 1) / 2.2) + (i < 40 ? 260 * Math.exp(-(39 - i) / 1.7) : 260), d = Math.min(240, next * .86);
        ones.push([t, { ...row(i - 1, 41), easing: ROLL }], [t + d, row(i, 41)]);
        if (i === 1) plural = t;
        if ((i + 1) % 10 === 0) { const k = (i + 1) / 10, e = Math.max(90, d); tens.push([t, { ...row(k - 1, 5), easing: ROLL }], [t + e, row(k, 5)]); if (k === 1) wide.push([t, { width: "0em" }], [t + e, { width: ".572em" }]); }
      }
      const last = t + 250;
      for (const list of [ones, tens, wide]) list.push([last + 10, list.at(-1)[1]]);
      play(".ones .strip", ...beats(ones)); play(".tens .strip", ...beats(tens)); play(".tens", ...beats(wide));
      play(".s", ...beats([[0, { width: "0em" }], [plural, { width: "0em" }], [plural + 160, { width: ".48em" }]]));
      // Once it lands, a still 41 takes over so it sits exactly on the baseline
      play(".wheel", ...beats([[0, { opacity: 1 }], [last, { opacity: 1 }], [last + 1, { opacity: 0 }], [T.date + 400, { opacity: 0 }]]));
      play(".last", [{ opacity: 0 }, { opacity: 0 }], { duration: last });
      play(".zero", ...beats([[0, { opacity: 1 }], [T.count, { opacity: 1 }], [T.count + 1, { opacity: 0 }]]));
      play(".old", ...beats([[T.count + 400, { opacity: 1 }], [last, { opacity: .38 }], [T.pay - 80, { opacity: .38 }], [T.pay + 300, { opacity: 1 }]]));
      play(".then", ...beats([[0, { opacity: 0 }], [T.count, { opacity: 0 }], [T.count + 1, { opacity: 1, transform: "none" }], [T.date, { opacity: 1, transform: "none", easing: "ease-in" }], [T.date + 130, { opacity: 0, transform: "translateY(-7px)" }]]));
      play(".now", ...beats([[T.date + 130, { opacity: 0, transform: "translateY(9px)", easing: RISE }], [T.date + 480, { opacity: 1, transform: "none" }]]));
      // The same pop as the markdown on Order Up
      play(".emp", ...beats([
        [T.pop, { transform: "translate(-54px,-34px) scale(.34)", opacity: 0, easing: "cubic-bezier(.2,.7,.3,1)" }],
        [T.pop + 90, { opacity: 1 }],
        [T.pop + 270, { transform: "translate(16px,-9px) scale(1.1) rotate(2.600deg)", easing: "cubic-bezier(.45,0,.4,1)" }],
        [T.pop + 490, { transform: "translate(-5px,2px) scale(.98) rotate(-.7deg)", easing: "cubic-bezier(.4,0,.4,1)" }],
        [T.pop + 740, { transform: "none" }],
        [T.fold, { transform: "none", opacity: 1, easing: "cubic-bezier(.5,0,.6,1)" }],
        [T.fold + 270, { transform: "translate(-64px,-30px) scale(.36)", opacity: 0 }]]));
      play(".face", ...beats([[T.pop, { transform: "none" }], [T.pop + 180, { transform: "scale(.985)" }], [T.pop + 560, { transform: "none" }]]));
      play(".emp", ...beats([[T.pop, { height: "156px" }], [T.open + 80, { height: "156px", easing: "cubic-bezier(.3,0,.1,1)" }], [T.open + 460, { height: "274px" }]]));
      play(".emp .ask", ...beats([[0, { opacity: 1 }], [T.open + 70, { opacity: 1 }], [T.open + 200, { opacity: 0 }]]));
      play(".ask .b", ...beats([[T.open - 60, { transform: "none", background: "#2d2d2d" }], [T.open + 10, { transform: "scale(.965)", background: "#000" }], [T.open + 150, { transform: "none", background: "#2d2d2d" }]]));
      play(".form", ...beats([[0, { opacity: 0, transform: "translateY(10px)" }], [T.open + 190, { opacity: 0, transform: "translateY(10px)", easing: RISE }], [T.open + 560, { opacity: 1, transform: "none" }]]));
      const ask = "translate(364px,341px)", lo = "translate(250px,327px)", note = "translate(404px,402px)", go = "translate(384px,459px)";
      const tap = (t, p) => [[t - 70, { transform: p, easing: "ease-out" }], [t, { transform: p + " scale(.74)", easing: "ease-out" }], [t + 130, { transform: p }]];
      play(".cur", ...beats([
        [T.enter, { transform: "translate(440px,520px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }],
        [T.enter + 120, { opacity: 1 }],
        [T.enter + 600, { transform: ask }],
        ...tap(T.open, ask),
        [T.lo - 480, { transform: ask, easing: SWEEP }],
        [T.lo - 110, { transform: lo }],
        [T.note - 310, { transform: lo, easing: SWEEP }],
        [T.note - 40, { transform: note }],
        [T.aim, { transform: note, easing: SWEEP }],
        [T.aim + 330, { transform: go }],
        ...tap(T.press, go).slice(0, 2),
        [T.press + 110, { transform: go, opacity: 1, easing: "ease-in" }],
        [T.press + 340, { transform: "translate(420px,540px)", opacity: 0 }]]));
      play(".form .f", ...beats([[T.press - 60, { transform: "none", background: "#2557a7" }], [T.press + 20, { transform: "scale(.97)", background: "#164081" }], [T.press + 160, { transform: "none", background: "#2557a7" }]]));
      const swap = (q, t) => {
        play(`${q} .to`, [{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], { delay: t, duration: 300, easing: OUT });
        play(`${q} .from`, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-9px)" }], { delay: t, duration: 220, easing: OUT });
      };
      const ring = (q, a, z) => play(`${q} .ring`, ...beats([[a, { opacity: 0 }], [a + 90, { opacity: 1 }], [z, { opacity: 1 }], [z + 90, { opacity: 0 }]]));
      swap(".f-lo", T.lo); swap(".f-hi", T.hi); ring(".f-lo", T.lo - 110, T.hi - 60); ring(".f-hi", T.hi - 60, T.note - 90); ring(".f-new", T.note - 90, T.aim + 140);
      const keys = [...card.querySelectorAll(".form .key")]; let w = 0;
      const typed = keys.map((k, i) => { k.dataset.n = i; if (k.textContent === " ") w++; return T.note + 40 + i * 26 + w * 60; });
      keys.forEach((k, i) => {
        play(`.form .key[data-n="${i}"]`, [{ opacity: 0 }, { opacity: 0 }], { duration: typed[i] });
        play(`.form .key[data-n="${i}"]`, [{ boxShadow: "1.500px 0 #2557a7" }, { boxShadow: "1.500px 0 #2557a7" }], { delay: typed[i], duration: (typed[i + 1] ?? T.aim + 120) - typed[i], fill: "none" });
      });
      play(".ghost", [{ opacity: 1 }, { opacity: 1 }], { duration: typed[0] });
      swap(".pay", T.pay);
      play(".chips .pay", ...beats([[T.pay, { background: "#f3f2f1", color: "#4b4b4b" }], [T.pay + 260, { background: "#e6f3ea", color: "#16652f" }], [T.date + 260, { background: "#e6f3ea", color: "#16652f" }], [T.date + 480, { background: "#f3f2f1", color: "#4b4b4b" }]]));
      play(".chips .new", ...beats([[T.extra, { opacity: 0, transform: "translateX(-10px)", easing: RISE }], [T.extra + 400, { opacity: 1, transform: "none" }]]));
    },
    exit(play, card) {
      const css = (q) => getComputedStyle(card.querySelector(q)), stay = { duration: 900 };
      for (const q of [".pay .to", ".pay .from", ".chips .new", ".then", ".zero", ".now", ".wheel", ".last"]) { const o = css(q).opacity; play(q, [{ opacity: o }, { opacity: o }], stay); }
      const o = css(".old").opacity; play(".old", [{ opacity: o }, { opacity: o }], stay);
      for (const q of [".ones .strip", ".tens .strip", ".now", ".then"]) { const y = css(q).transform; play(q, [{ transform: y }, { transform: y }], stay); }
      const c = css(".cur").transform; play(".cur", [{ transform: c, opacity: 1 }, { transform: c, opacity: 0 }], { duration: 110 });
      const h = css(".emp").height, a = css(".emp .ask").opacity, f = css(".form").opacity;
      play(".emp", [{ height: h }, { height: h }], stay);
      for (const q of [".tens", ".s"]) { const v = css(q).width; play(q, [{ width: v }, { width: v }], stay); }
      play(".emp .ask", [{ opacity: a }, { opacity: a }], stay); play(".form", [{ opacity: f }, { opacity: f }], stay);
      play(".emp", [{ transform: "none", opacity: 1 }, { transform: "translate(-64px,-30px) scale(.36)", opacity: 0 }], { duration: 230, easing: "cubic-bezier(.5,0,.8,.6)" });
    },
  },
  // Three alarms land with a thud. The cursor tries them and gets nothing. The card is shaken like an Etch A Sketch:
  // the red turns to grey powder and faint traces stay behind. Then each one is redrawn in its own spot, as help.
  amazon: {
    enter(play, card) {
      const T = { hit: [620, 1280, 1880], enter: 2240, tap: [2960, 3620, 3800], shake: 4280, clear: 6000, draw: [6260, 7560, 8720] };
      const RISE = "cubic-bezier(.16,.84,.3,1)", SWEEP = "cubic-bezier(.45,0,.12,1)", k = (n) => `[data-k="${n}"]`;
      // The shake: a slow lean, four hard throws, and it runs out. [ms, sideways]
      const swing = [[0, 0], [260, -15], [400, 27], [525, -28], [650, 27], [775, -24], [895, 15], [1010, -6], [1140, 0]];
      const pose = (x) => ({ transform: `translate(${x}px,${-Math.abs(x) * .22}px) rotate(${x * .14}deg)`, easing: "cubic-bezier(.45,0,.55,1)" });
      const jolt = (t, d, r) => [[t, { transform: "none", easing: "ease-out" }], [t + 55, { transform: `translate(0px,${d}px) rotate(${r}deg) scale(${1 - d * .003})`, easing: "cubic-bezier(.3,0,.2,1)" }], [t + 300, { transform: "none" }]];
      play(".face", ...beats([[0, { transform: "none" }], ...jolt(T.hit[0], 3, -.5), ...jolt(T.hit[1], 5, .8), ...jolt(T.hit[2], 9, -1.300), ...swing.map(([t, x]) => [T.shake + t, pose(x)])]));
      play(".shot", ...beats([[0, { background: "#fff" }], [T.hit[2], { background: "#fff" }], [T.hit[2] + 60, { background: "#fff6f6" }], [T.shake + 300, { background: "#fff6f6" }], [T.shake + 900, { background: "#fff" }]]));
      T.hit.forEach((t, i) => {
        // A tap on an alarm presses it in a little, and that's all it does
        const taps = T.tap.filter((_, n) => (n ? 2 : 1) === i).flatMap((a) => [[a - 20, { transform: "none" }], [a + 40, { transform: "scale(.982)" }], [a + 150, { transform: "none" }]]);
        play(k("x" + i), ...beats([[t - 130, { opacity: 0, transform: `scale(1.340) rotate(${[-4, 3, -5][i]}deg)`, easing: "cubic-bezier(.5,0,.9,.6)" }], [t - 60, { opacity: 1 }], [t, { opacity: 1, transform: "scale(.975)", easing: "ease-out" }], [t + 150, { transform: "none" }], ...taps, [T.shake + 300, { opacity: 1, transform: "none" }], [T.shake + 420, { opacity: 0, transform: "none" }]]));
        const d = T.draw[i];
        play(k("g" + i), ...beats([[0, { opacity: 0 }], [T.shake + 620, { opacity: 0 }], [T.shake + 1000, { opacity: 1 }], [d + 60, { opacity: 1 }], [d + 330, { opacity: 0 }]]));
        // Redrawn: the outline is traced in one stroke, the mark lands, the words are written left to right
        play(k("l" + i), ...beats([[0, { strokeDashoffset: 1, opacity: 0 }], [d, { strokeDashoffset: 1, opacity: 0 }], [d + 10, { strokeDashoffset: .99, opacity: 1, easing: "cubic-bezier(.5,0,.15,1)" }], [d + 620, { strokeDashoffset: 0, opacity: 1 }]]));
        play(k("i" + i), ...beats([[d + 150, { opacity: 0, transform: "scale(.7)", easing: RISE }], [d + 250, { opacity: 1 }], [d + 520, { opacity: 1, transform: "none" }]]));
        play(k("t" + i), ...beats([[d + 240, { clipPath: "inset(-4px 100% -4px 0px)", easing: "cubic-bezier(.4,0,.3,1)" }], [d + 760, { clipPath: "inset(-4px -4px -4px 0px)" }]]));
      });
      const a = "translate(292px,180px)", b = "translate(302px,264px)";
      const tap = (t, p) => [[t - 70, { transform: p, easing: "ease-out" }], [t, { transform: p + " scale(.74)", easing: "ease-out" }], [t + 100, { transform: p }]];
      play(".cur", ...beats([
        [T.enter, { transform: "translate(350px,350px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }],
        [T.enter + 120, { opacity: 1 }],
        [T.enter + 560, { transform: a }],
        ...tap(T.tap[0], a),
        [T.tap[0] + 240, { transform: a, easing: SWEEP }],
        [T.tap[1] - 90, { transform: b }],
        ...tap(T.tap[1], b), ...tap(T.tap[2], b),
        [T.shake - 60, { transform: b, opacity: 1, easing: "ease-in" }],
        [T.shake + 180, { transform: "translate(352px,340px)", opacity: 0 }]]));
      play(k("sand"), ...beats([[0, { opacity: 0 }], [T.shake + 299, { opacity: 0 }], [T.shake + 300, { opacity: 1 }], [T.clear, { opacity: 1, easing: "ease-in" }], [T.clear + 480, { opacity: 0 }]]));
      sand(card, T, swing);
    },
    exit(play, card) {
      card.querySelectorAll("[data-k]").forEach((el) => {
        const { opacity, transform, clipPath, strokeDashoffset } = getComputedStyle(el), now = { opacity, transform, clipPath, strokeDashoffset }, gone = el.closest(".out") || el.matches(".sand");
        play(`[data-k="${el.dataset.k}"]`, [now, gone ? { ...now, opacity: 0 } : now], gone ? { duration: 160, fill: "forwards" } : { duration: 900 });
      });
      const c = getComputedStyle(card.querySelector(".cur")).transform; play(".cur", [{ transform: c, opacity: 1 }, { transform: c, opacity: 0 }], { duration: 110 });
      play(".face", [{ transform: "none" }, { transform: "none" }], { duration: 200, easing: "ease-out" });
    },
  },
  // The shop looks simple: a photo, a price, a button. Two taps and the order is in, and the back room jumps out of it.
  // Each job there is one tap. The shopper's side keeps up underneath, and says one thing at a time.
  // Six dusty ideas. A mentor blows one clean and lifts it off the shelf; an intern takes it from sketch to prototype
  // to code to product, tap by tap; a customer tries it and it works. It goes back finished, and the other five get teams.
  mentoring: {
    enter(play, card) {
      const T = { enter: 420, blow: 1130, lift: 1330, open: 2720, intern: 2860, draw: 3080, proto: 4160, code: 4640, real: 5120, buyer: 5660, tap: 6420, sheet: 6540, home: 8280, clean: 8640, hat: 9480 };
      const RISE = "cubic-bezier(.16,.84,.3,1)", SWEEP = "cubic-bezier(.45,0,.12,1)", u = (n) => `[data-u="${n}"]`;
      const tap = (t, p) => [[t - 70, { transform: p, easing: "ease-out" }], [t, { transform: p + " scale(.74)", easing: "ease-out" }], [t + 130, { transform: p }]];
      const gone = (q, until) => play(q, [{ opacity: 0 }, { opacity: 0 }], { duration: until });
      // Dust: it leaves the chosen idea first and the others at the end, in shelf order
      const order = [0, 2, 3, 4, 5], when = (n) => (n === 1 ? T.blow + 20 : T.clean + order.indexOf(n) * 110);
      for (let n = 0; n < 6; n++) {
        play(u("dust" + n), ...beats([[0, { opacity: 1 }], [when(n), { opacity: 1, easing: "ease-out" }], [when(n) + 300, { opacity: 0 }]]));
        const t = when(n) + (n === 1 ? T.clean - T.blow - 120 : 50);
        play(u("team" + n), ...beats([[0, { opacity: 0, transform: "scale(.3)" }], [t, { opacity: 0, transform: "scale(.3)", easing: RISE }], [t + 280, { opacity: 1, transform: "none" }]]));
        if (n !== 1) play(u("slot" + n), ...beats([[when(n) - 20, { transform: "none" }], [when(n) + 90, { transform: "translateY(-5px)", easing: "ease-in" }], [when(n) + 230, { transform: "none" }]]));
      }
      card.querySelectorAll(".um-puff i").forEach((m, i) => {
        const a = -2.900 + (i * .618 % 1) * 2.700, far = 34 + (i * 37 % 53), big = i % 5 === 0;
        m.style.setProperty("--s", (big ? 40 + i % 3 * 9 : 3.500 + i % 4 * 1.300) + "px");
        const x = Math.cos(a) * far * 1.250, y = Math.sin(a) * far, o = big ? .5 : .95, x0 = (i * 29 % 76) - 38, y0 = (i * 17 % 60) - 26;
        play(u("mote" + i), ...beats([[T.blow, { opacity: 0, transform: `translate(${x0}px,${y0}px) scale(.5)`, easing: "cubic-bezier(.1,.8,.3,1)" }], [T.blow + 110, { opacity: o }], [T.blow + 520, { opacity: o * .7 }], [T.blow + 1000 + i % 5 * 90, { opacity: 0, transform: `translate(${x0 + x}px,${y0 + y + 12}px) scale(${big ? 1.700 : 1})` }]]));
      });
      // Off the shelf and out of the card, then back into the same place as a finished thing
      play(u("src"), [{ opacity: 1 }, { opacity: 1 }], { duration: T.lift + 30 });
      gone(u("fin"), T.home + 330);
      const slot = "translate(-76px,95px) scale(.5854)", put = "translate(-56px,79px) scale(.3415)";
      play(u("big"), ...beats([
        [T.lift - 1, { transform: slot, opacity: 0 }],
        [T.lift, { transform: slot, opacity: 1, easing: "cubic-bezier(.2,.7,.3,1)" }],
        [T.lift + 300, { transform: "translate(2px,-14px) scale(1.090) rotate(2.600deg)", easing: "cubic-bezier(.45,0,.4,1)" }],
        [T.lift + 520, { transform: "translate(-1px,2px) scale(.985) rotate(-.7deg)", easing: "cubic-bezier(.4,0,.4,1)" }],
        [T.lift + 760, { transform: "none", easing: "linear" }],
        ...[T.proto, T.code, T.real].flatMap((t) => [[t - 30, { transform: "none", easing: "ease-out" }], [t + 60, { transform: "translate(2.500px,5px) scale(.97)", easing: OUT }], [t + 300, { transform: "none" }]]),
        [T.home, { transform: "none", easing: "cubic-bezier(.5,0,.2,1)" }],
        [T.home + 340, { transform: put, opacity: 1 }]]));
      play(".face", ...beats([[T.lift, { transform: "none" }], [T.lift + 180, { transform: "scale(.985)" }], [T.lift + 560, { transform: "none" }]]));
      // The note unfolds, the words step aside, and the pencil lines draw themselves
      play(u("low"), ...beats([[0, { transform: "rotateX(-92deg)", opacity: 0 }], [T.open, { transform: "rotateX(-92deg)", opacity: 0 }], [T.open + 10, { transform: "rotateX(-88deg)", opacity: 1, easing: "cubic-bezier(.3,.6,.3,1)" }], [T.open + 340, { transform: "none", opacity: 1 }]]));
      play(u("shade"), [{ opacity: .4 }, { opacity: 0 }], { delay: T.open, duration: 340 });
      play(u("idea"), ...beats([[0, { opacity: 1, transform: "none" }], [T.open + 60, { opacity: 1, transform: "none", easing: "ease-in" }], [T.open + 260, { opacity: 0, transform: "translateY(-34px) scale(.7)" }], [T.home + 400, { opacity: 0, transform: "translateY(-34px) scale(.7)" }]]));
      play(u("title"), ...beats([[0, { opacity: 0, transform: "translateY(16px)" }], [T.open + 200, { opacity: 0, transform: "translateY(16px)", easing: RISE }], [T.open + 440, { opacity: 1, transform: "none" }]]));
      [[0, 380], [330, 120], [440, 200], [600, 110], [680, 230]].forEach(([d, l], i) => play(u("sk" + i), ...beats([[0, { strokeDashoffset: 1, opacity: 0 }], [T.draw + d, { strokeDashoffset: 1, opacity: 0 }], [T.draw + d + 5, { strokeDashoffset: .99, opacity: 1, easing: "cubic-bezier(.4,0,.3,1)" }], [T.draw + d + l, { strokeDashoffset: 0, opacity: 1 }]])));
      // Each tap spreads the next version out from under the finger
      const spot = "at 152px 238px";
      [["proto", T.proto], ["code", T.code], ["real", T.real]].forEach(([k, t]) => play(u(k), ...beats([[0, { clipPath: `circle(0px ${spot})` }], [t, { clipPath: `circle(0px ${spot})`, easing: "cubic-bezier(.3,.1,.2,1)" }], [t + 330, { clipPath: `circle(290px ${spot})` }]])));
      play(u("paper"), ...beats([[0, { opacity: 1 }], [T.proto + 220, { opacity: 1 }], [T.proto + 330, { opacity: 0 }], [T.home + 400, { opacity: 0 }]]));
      play(u("proto"), ...beats([[0, { opacity: 1 }], [T.code + 330, { opacity: 1 }], [T.code + 331, { opacity: 0 }], [T.home + 400, { opacity: 0 }]]));
      play(u("code"), ...beats([[0, { opacity: 1 }], [T.real + 330, { opacity: 1 }], [T.real + 331, { opacity: 0 }], [T.home + 400, { opacity: 0 }]]));
      // The customer taps the vase and the paint comes up, just where the sketch said it would
      play(u("dot"), ...beats([[0, { opacity: 0, transform: "scale(.2)" }], [T.tap + 10, { opacity: 0, transform: "scale(.2)", easing: RISE }], [T.tap + 330, { opacity: 1, transform: "none" }]]));
      play(u("sheet"), ...beats([[0, { transform: "translateY(130px)" }], [T.sheet, { transform: "translateY(130px)", easing: RISE }], [T.sheet + 480, { transform: "none" }]]));
      play(u("pic"), ...beats([[0, { transform: "none" }], [T.sheet, { transform: "none", easing: RISE }], [T.sheet + 480, { transform: "translateY(-46px)" }]]));
      // Three people. The mentor starts it, then stands back and lets the intern lead
      const at = "translate(222px,116px)", stand = "translate(168px,176px)", work = "translate(352px,182px)", vase = "translate(280px,159px)";
      play(u("mentor"), ...beats([
        [T.enter, { transform: "translate(120px,300px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }], [T.enter + 120, { opacity: 1 }], [T.enter + 540, { transform: at }],
        ...tap(T.blow, at), [T.lift, { transform: at, easing: SWEEP }], [T.lift + 420, { transform: stand }],
        [T.real + 420, { transform: stand, opacity: 1, easing: "ease-in" }], [T.real + 660, { transform: "translate(136px,206px)", opacity: 0 }]]));
      play(u("intern"), ...beats([
        [T.intern, { transform: "translate(372px,330px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }], [T.intern + 120, { opacity: 1 }], [T.intern + 560, { transform: work }],
        ...tap(T.proto, work), ...tap(T.code, work), ...tap(T.real, work),
        [T.real + 340, { transform: work, opacity: 1, easing: "ease-in" }], [T.real + 580, { transform: "translate(376px,232px)", opacity: 0 }]]));
      play(u("buyer"), ...beats([
        [T.buyer, { transform: "translate(236px,330px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }], [T.buyer + 120, { opacity: 1 }], [T.buyer + 560, { transform: vase }],
        ...tap(T.tap, vase), [T.tap + 260, { transform: vase, opacity: 1, easing: "ease-in" }], [T.tap + 500, { transform: "translate(224px,214px)", opacity: 0 }]]));
      play(".hat", ...beats([[0, { transform: "translateY(80px) rotate(-4deg)" }], [T.hat, { transform: "translateY(80px) rotate(-4deg)", easing: RISE }], [T.hat + 620, { transform: "none" }]]));
    },
    // Leaving early, the shelf stays as it was and whatever is in the air folds back into its place
    exit(play, card) {
      card.querySelectorAll(".um [data-u]").forEach((el) => { const { opacity, transform } = getComputedStyle(el), now = { opacity, transform }; play(`.um [data-u="${el.dataset.u}"]`, [now, now], { duration: 900 }); });
      card.querySelectorAll(".um-big [data-u]").forEach((el) => { const { opacity, transform, clipPath, strokeDashoffset } = getComputedStyle(el), now = { opacity, transform, clipPath, strokeDashoffset }; play(`.um-big [data-u="${el.dataset.u}"]`, [now, now], { duration: 300 }); });
      for (const k of ["mentor", "intern", "buyer"]) { const { transform, opacity } = getComputedStyle(card.querySelector(`[data-u="${k}"]`)); play(`[data-u="${k}"]`, [{ transform, opacity }, { transform, opacity: 0 }], { duration: 110 }); }
      const big = getComputedStyle(card.querySelector(".um-big"));
      play(".um-big", [{ transform: big.transform, opacity: big.opacity }, { transform: "translate(-56px,79px) scale(.34)", opacity: 0 }], { duration: 230, easing: "cubic-bezier(.5,0,.8,.6)" });
      play(".hat", [{ transform: "none" }, { transform: "translateY(80px)" }], { duration: 150, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
    },
  },
  "green-loom": {
    enter(play, card) {
      const T = { enter: 520, add: 1260, order: 2060, pop: 2620, pack: 4300, id: 5560, pay: 6060, hand: 7040, fold: 7140, done: 7320 };
      const RISE = "cubic-bezier(.16,.84,.3,1)", SWEEP = "cubic-bezier(.45,0,.12,1)", g = (n) => `[data-g="${n}"]`;
      // One label at a time in the bar: the old one lifts out as the new one comes up
      const label = (name, from, to) => play(g(name), ...beats([
        ...(from ? [[0, { opacity: 0, transform: "translateY(10px)" }], [from, { opacity: 0, transform: "translateY(10px)", easing: RISE }], [from + 300, { opacity: 1, transform: "none" }]] : [[0, { opacity: 1, transform: "none" }]]),
        ...(to ? [[to, { opacity: 1, transform: "none", easing: "ease-in" }], [to + 130, { opacity: 0, transform: "translateY(-10px)" }]] : [])]));
      label("say0", 0, T.add + 30); label("say1", T.add + 110, T.order + 30); label("say2", T.order + 110, T.pack + 150); label("say3", T.pack + 230, T.done); label("say4", T.done + 80);
      label("do0", 0, T.pack + 30); label("do1", T.pack + 110, T.id + 30); label("do2", T.id + 110, T.pay + 30); label("do3", T.pay + 110);
      const hit = (t, on, off) => [[t - 60, { transform: "none", background: on }], [t + 20, { transform: "scale(.968)", background: off }], [t + 170, { transform: "none", background: on }]];
      const green = "#165f47", deep = "#0f4635", pale = "#e1f0df", lime = "#c9ecb0", dim = "#aedb90";
      play(g("bar"), ...beats([[0, { transform: "none", background: green }], ...hit(T.add, green, deep), ...hit(T.order, green, deep).slice(0, 2), [T.order + 330, { transform: "none", background: pale }]]));
      play(g("go"), ...beats([[0, { transform: "none", background: lime }], ...[T.pack, T.id, T.pay, T.hand].flatMap((t) => hit(t, lime, dim))]));
      play(g("count"), ...beats([[0, { opacity: 0, transform: "scale(.3)" }], [T.add + 90, { opacity: 0, transform: "scale(.3)", easing: RISE }], [T.add + 380, { opacity: 1, transform: "none" }], [T.order + 100, { opacity: 1, transform: "none", easing: "ease-in" }], [T.order + 280, { opacity: 0, transform: "scale(.3)" }]]));
      play(".say path", ...beats([[0, { strokeDashoffset: 1, opacity: 0 }], [T.done + 200, { strokeDashoffset: 1, opacity: 0 }], [T.done + 210, { strokeDashoffset: .99, opacity: 1, easing: "cubic-bezier(.4,0,.2,1)" }], [T.done + 520, { strokeDashoffset: 0, opacity: 1 }]]));
      // The same pop as the markdown on Order Up, out of the bar it came from
      play(".gm-back", ...beats([
        [T.pop, { transform: "translate(-34px,54px) scale(.34)", opacity: 0, easing: "cubic-bezier(.2,.7,.3,1)" }],
        [T.pop + 90, { opacity: 1 }],
        [T.pop + 270, { transform: "translate(16px,-9px) scale(1.1) rotate(2.600deg)", easing: "cubic-bezier(.45,0,.4,1)" }],
        [T.pop + 490, { transform: "translate(-5px,2px) scale(.98) rotate(-.7deg)", easing: "cubic-bezier(.4,0,.4,1)" }],
        [T.pop + 740, { transform: "none" }],
        [T.fold, { transform: "none", opacity: 1, easing: "cubic-bezier(.5,0,.6,1)" }],
        [T.fold + 270, { transform: "translate(-44px,56px) scale(.36)", opacity: 0 }]]));
      play(".face", ...beats([[T.pop, { transform: "none" }], [T.pop + 180, { transform: "scale(.985)" }], [T.pop + 560, { transform: "none" }]]));
      [T.pack, T.id, T.pay].forEach((t, i) => {
        const row = `.gm-row:nth-of-type(${i + 1})`;
        play(g("dot" + i), ...beats([[0, { background: "#c9ecb000", boxShadow: "inset 0 0 0 1.500px #ffffff6b", transform: "none" }], [t + 50, { background: "#c9ecb000", boxShadow: "inset 0 0 0 1.500px #ffffff6b", transform: "scale(.8)", easing: RISE }], [t + 300, { background: lime, boxShadow: "inset 0 0 0 1.500px #c9ecb0", transform: "none" }]]));
        play(`${row} path`, ...beats([[0, { strokeDashoffset: 1, opacity: 0 }], [t + 120, { strokeDashoffset: 1, opacity: 0 }], [t + 130, { strokeDashoffset: .99, opacity: 1, easing: "ease-out" }], [t + 340, { strokeDashoffset: 0, opacity: 1 }]]));
        play(`${row} .to`, [{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], { delay: t + 90, duration: 300, easing: OUT });
        play(`${row} .from`, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-9px)" }], { delay: t + 60, duration: 220, easing: OUT });
      });
      // The cursor belongs to the shopper first, then to the shop
      const x = card.querySelector(".gm-back").offsetLeft, buy = "translate(262px,270px)", job = `translate(${x + 212}px,144px)`;
      const tap = (t, p) => [[t - 70, { transform: p, easing: "ease-out" }], [t, { transform: p + " scale(.74)", easing: "ease-out" }], [t + 130, { transform: p }]];
      play(".cur", ...beats([
        [T.enter, { transform: "translate(352px,392px)", opacity: 0, easing: "cubic-bezier(.15,.7,.15,1)" }],
        [T.enter + 120, { opacity: 1 }],
        [T.enter + 580, { transform: buy }],
        ...tap(T.add, buy), ...tap(T.order, buy),
        [T.pack - 640, { transform: buy, easing: SWEEP }],
        [T.pack - 200, { transform: job }],
        ...tap(T.pack, job), ...tap(T.id, job), ...tap(T.pay, job), ...tap(T.hand, job).slice(0, 2),
        [T.hand + 110, { transform: job, opacity: 1, easing: "ease-in" }],
        [T.hand + 360, { transform: `translate(${x + 276}px,226px)`, opacity: 0 }]]));
    },
    // Leaving early, the shop keeps whatever it said last and the back room folds away
    exit(play, card) {
      card.querySelectorAll(".gm [data-g], .gm-back [data-g]").forEach((el) => {
        const { opacity, transform, backgroundColor } = getComputedStyle(el), now = { opacity, transform, backgroundColor };
        play(`[data-g="${el.dataset.g}"]`, [now, now], { duration: 900 });
      });
      for (const q of [".gm-row:nth-of-type(1)", ".gm-row:nth-of-type(2)", ".gm-row:nth-of-type(3)"]) for (const r of [".to", ".from", "path"]) { const { opacity } = getComputedStyle(card.querySelector(`${q} ${r}`)); play(`${q} ${r}`, [{ opacity }, { opacity }], { duration: 900 }); }
      const c = getComputedStyle(card.querySelector(".cur")).transform; play(".cur", [{ transform: c, opacity: 1 }, { transform: c, opacity: 0 }], { duration: 110 });
      play(".gm-back", [{ transform: "none", opacity: 1 }, { transform: "translate(-44px,56px) scale(.36)", opacity: 0 }], { duration: 230, easing: "cubic-bezier(.5,0,.8,.6)" });
    },
  },
  // A sentence turns into an app. "Play" drops as a button, "that song" unfolds into what a song is, the pieces
  // are laid out in grey, one sweep of light makes them real and the song fills the card. Two more sentences go
  // by fast. Dimming the lights dims the card itself, and the camera pulls back to the whole family.
  shapes: {
    enter(play) {
      const T = { play: 1100, song: 1740, forms: 3560, sweep: 4160, full: 5040, press: 5740, ask: 6880, task: 7240, dim: 8460, pair: 8760, drag: 9260, flip: 9640, back: 10240, tick: 11060 };
      const RISE = "cubic-bezier(.16,.84,.3,1)", MOVE = "cubic-bezier(.5,0,.12,1)", s = (n) => `[data-s="${n}"]`, no = { opacity: 0 }, yes = { opacity: 1 };
      const say = (n, frames) => play(s(n), ...beats(frames));
      const ink = "#161617", grey = "#c4c4ca", tone = "#5a35c9";
      // Page colour: white, until the lights go down
      say("paper", [[0, { opacity: 1, background: "#fff" }], [T.drag, { opacity: 1, background: "#fff", easing: "cubic-bezier(.45,0,.2,1)" }], [T.flip + 60, { opacity: 1, background: "#17151d" }], [T.back + 300, { opacity: 1, background: "#17151d" }]]);
      play(".shot", ...beats([[0, { background: "#fff" }], [T.drag, { background: "#fff", easing: "cubic-bezier(.45,0,.2,1)" }], [T.flip + 60, { background: "#17151d" }], [T.back + 300, { background: "#17151d" }]]));
      // Words arrive one after another, wait, then give way
      const word = (n, at, from, ...rest) => say(n, [[at, { opacity: 0, transform: "translateY(16px)", color: from, easing: RISE }], [at + 380, { opacity: 1, transform: "none", color: from }], ...rest]);
      const up = "translateY(-92px)";
      word("aw0", 60, ink, [T.play - 20, { opacity: 1, transform: "none", color: ink }], [T.play - 19, { opacity: 0, transform: "none", color: ink }]);
      word("aw1", 150, ink, [T.play, { opacity: 1, transform: "none", color: ink, easing: MOVE }], [T.play + 420, { opacity: 1, transform: up, color: grey }], [T.song - 30, { opacity: 1, transform: up, color: grey }], [T.song + 90, { opacity: 1, transform: up + " scale(1.06)", color: tone, easing: MOVE }], [T.song + 260, { opacity: 0, transform: "translateY(-60px) scale(.9)", color: tone }]);
      word("aw3", 260, ink, [T.play, { opacity: 1, transform: "none", color: ink, easing: MOVE }], [T.play + 420, { opacity: 1, transform: up, color: grey }], [T.forms - 60, { opacity: 1, transform: up, color: grey }], [T.forms + 100, { opacity: 0, transform: up, color: grey }]);
      word("aw4", 340, ink, [T.play, { opacity: 1, transform: "none", color: ink, easing: MOVE }], [T.play + 420, { opacity: 1, transform: up, color: grey }], [T.forms - 90, { opacity: 1, transform: up, color: grey, easing: MOVE }], [T.forms + 60, { opacity: 1, transform: up, color: tone, easing: MOVE }], [T.forms + 230, { opacity: 0, transform: "translate(18px,-128px) scale(.74)", color: tone }]);
      // "Play" is a verb: it grows a body and drops out of the line
      const at = (x, y, z = 1) => `translate(${x}px,${y}px) scale(${z})`;
      say("chip", [[T.play - 20, { opacity: 0, transform: at(66, 134), easing: "step-start" }], [T.play - 19, { opacity: 1, transform: at(66, 134) }], [T.play + 130, { opacity: 1, transform: at(66, 126, 1.05), easing: "cubic-bezier(.5,0,.6,1)" }], [T.play + 370, { opacity: 1, transform: at(74, 248, .96), easing: "cubic-bezier(.3,0,.4,1)" }], [T.play + 520, { opacity: 1, transform: at(74, 240) }],
        [T.forms + 40, { opacity: 1, transform: at(74, 240), easing: MOVE }], [T.forms + 380, { opacity: 1, transform: at(84, 257) }],
        [T.full + 60, { opacity: 1, transform: at(84, 257), easing: MOVE }], [T.full + 560, { opacity: 1, transform: at(289, 231) }],
        [T.press - 80, { opacity: 1, transform: at(289, 231), easing: "ease-out" }], [T.press, { opacity: 1, transform: at(289, 231, .84), easing: "ease-out" }], [T.press + 190, { opacity: 1, transform: at(289, 231) }],
        [T.ask, { opacity: 1, transform: at(289, 231), easing: "ease-in" }], [T.ask + 170, { opacity: 0, transform: at(278, 222, .8) }]]);
      const wide = { width: "92px", height: "52px" }, round = { width: "46px", height: "46px" }, line = "0 0 0 1.500px #161617, 0 8px 20px #0000001a", soft = "0 0 0 1.500px #dcdce1, 0 0 0 #0000", glass = "0 0 0 0px #ffffff00, 0 5px 18px #00000040";
      say("chipBg", [[T.play - 20, { opacity: 0, transform: "scale(.7)", boxShadow: line, ...wide }], [T.play, { opacity: 0, transform: "scale(.7)", boxShadow: line, ...wide, easing: RISE }], [T.play + 200, { opacity: 1, transform: "none", boxShadow: line, ...wide }], [T.forms, { opacity: 1, transform: "none", boxShadow: line, ...wide }], [T.forms + 300, { opacity: 1, transform: "none", boxShadow: soft, ...wide }], [T.sweep + 130, { opacity: 1, transform: "none", boxShadow: soft, ...wide }], [T.sweep + 330, { opacity: 1, transform: "none", boxShadow: glass, ...wide }], [T.full + 60, { opacity: 1, transform: "none", boxShadow: glass, ...wide, easing: MOVE }], [T.full + 460, { opacity: 1, transform: "none", boxShadow: glass, ...round }], [T.ask + 170, { opacity: 1, transform: "none", boxShadow: glass, ...round }]]);
      say("chipW", [[0, yes], [T.play + 160, { opacity: 1, transform: "none", easing: "ease-in" }], [T.play + 300, { opacity: 0, transform: "scale(.6)" }], [T.ask + 170, no]]);
      say("chipI", [[0, no], [T.play + 230, { opacity: 0, transform: "scale(.4)", easing: RISE }], [T.play + 500, { opacity: 1, transform: "none" }], [T.full + 60, { opacity: 1, transform: "none" }], [T.full + 460, { opacity: 1, transform: "scale(.86)" }], [T.ask + 170, { opacity: 1, transform: "scale(.86)" }]]);
      play(s("chip") + " .go", ...beats([[0, yes], [T.press + 20, yes], [T.press + 90, no], [T.ask + 170, no]])); play(s("chip") + " .stop", ...beats([[0, no], [T.press + 20, no], [T.press + 90, yes], [T.ask + 170, yes]]));
      // "That song" is a thing: it unfolds past the card's edge into everything a song is
      const pop = (n, t, from, to, z, out, away) => say(n, [[t, { opacity: 0, transform: `${from} scale(${z * .34})`, easing: "cubic-bezier(.2,.7,.3,1)" }], [t + 90, { opacity: 1 }], [t + 260, { transform: `${to} translate(13px,-9px) scale(${z * 1.07}) rotate(2.200deg)`, easing: "cubic-bezier(.45,0,.4,1)" }], [t + 470, { transform: `${to} translate(-4px,2px) scale(${z * .985}) rotate(-.6deg)`, easing: "cubic-bezier(.4,0,.4,1)" }], [t + 700, { opacity: 1, transform: `${to} scale(${z})` }], [out, { opacity: 1, transform: `${to} scale(${z})`, easing: MOVE }], ...away]);
      pop("obj", T.song + 130, "translate(-6px,-58px)", "translate(0px,0px)", 1, T.forms, [[T.forms + 300, { opacity: 0, transform: "translate(-70px,-30px) scale(.5)" }]]);
      for (let i = 0; i < 4; i++) say("row" + i, [[T.song + 130, { opacity: 0, transform: "translateY(-14px)" }], [T.song + 380 + i * 95, { opacity: 0, transform: "translateY(-14px)", easing: RISE }], [T.song + 720 + i * 95, { opacity: 1, transform: "none" }]]);
      // Its forms land in grey
      say("wire", [[0, no], [T.forms, { opacity: 0 }], [T.forms + 200, yes], [T.full + 500, yes], [T.full + 501, no], [T.back, no]]);
      [["wireCov", "translate(90px,90px)"], ["wireR0", "translate(-70px,60px)"], ["wireR1", "translate(-60px,10px)"], ["wireR2", "translate(-70px,-50px)"]].forEach(([n, p], i) => say(n, [[0, { opacity: 0, transform: p + " scale(.5)" }], [T.forms + 60 + i * 60, { opacity: 0, transform: p + " scale(.5)", easing: "cubic-bezier(.2,.9,.3,1.120)" }], [T.forms + 420 + i * 60, { opacity: 1, transform: "none" }]]));
      say("wireH", [[0, { opacity: 0, transform: "translate(-22px,30px) scale(1.500)" }], [T.forms + 90, { opacity: 0, transform: "translate(-22px,30px) scale(1.500)", easing: MOVE }], [T.forms + 380, { opacity: 1, transform: "none" }]]);
      // One sweep of light makes them real
      const edge = (x) => ({ clipPath: `polygon(0% 0%, ${x + 22}% 0%, ${x}% 100%, 0% 100%)` });
      say("real", [[0, { ...no, ...edge(-22) }], [T.sweep, { ...no, ...edge(-22), easing: "step-start" }], [T.sweep + 1, { ...yes, ...edge(-22), easing: "cubic-bezier(.45,0,.3,1)" }], [T.sweep + 520, { ...yes, ...edge(100) }], [T.full + 420, { ...yes, ...edge(100) }], [T.full + 540, { ...no, ...edge(100) }], [T.back, { ...no, ...edge(100) }]]);
      say("beam", [[0, { opacity: 0, transform: "translateX(98px) skewX(-14deg)" }], [T.sweep, { opacity: 0, transform: "translateX(98px) skewX(-14deg)", easing: "step-start" }], [T.sweep + 1, { opacity: 1, transform: "translateX(98px) skewX(-14deg)", easing: "cubic-bezier(.45,0,.3,1)" }], [T.sweep + 520, { opacity: 1, transform: "translateX(548px) skewX(-14deg)" }], [T.sweep + 580, { opacity: 0, transform: "translateX(600px) skewX(-14deg)" }]]);
      [0, 1, 2].forEach((i) => say("realR" + i, [[T.sweep + 330, { transform: "none", easing: "ease-out" }], [T.sweep + 430, { transform: "scale(1.035)", easing: "ease-in-out" }], [T.sweep + 640, { transform: "none" }]]));
      // The cover opens until the song is the whole card, and its light gets out
      const small = { clipPath: "inset(20px 220px 174px 20px round 14px)" }, full = { clipPath: "inset(0px 0px 0px 0px round 0px)" };
      say("art", [[0, { ...no, ...small }], [T.full - 1, { ...no, ...small }], [T.full, { ...yes, ...small, easing: "cubic-bezier(.6,0,.1,1)" }], [T.full + 600, { ...yes, ...full }], [T.ask, { ...yes, ...full, easing: MOVE }], [T.ask + 300, { ...yes, clipPath: "inset(25px 197px 182px 23px round 12px)" }], [T.ask + 400, { ...no, clipPath: "inset(25px 197px 182px 23px round 12px)" }]]);
      say("pic", [[0, { transform: "translate(-100px,-77px) scale(.3975)" }], [T.full, { transform: "translate(-100px,-77px) scale(.3975)", easing: "cubic-bezier(.6,0,.1,1)" }], [T.full + 600, { transform: "none", easing: "linear" }], [T.ask, { transform: "scale(1.035)" , easing: MOVE }], [T.ask + 300, { transform: "translate(-87px,-78px) scale(.43)" }]]);
      say("deck", [[0, { opacity: 0, transform: "translateY(60px)" }], [T.full + 240, { opacity: 0, transform: "translateY(60px)", easing: RISE }], [T.full + 640, { opacity: 1, transform: "none" }], [T.ask, { opacity: 1, transform: "none", easing: "ease-in" }], [T.ask + 160, { opacity: 0, transform: "translateY(24px)" }]]);
      const gone = (p) => ({ clipPath: `inset(0% ${100 - p}% 0% 0% round 9px)` });
      say("deckfill", [[0, gone(30)], [T.press + 60, { ...gone(30), easing: "linear" }], [T.ask, gone(38)]]); say("deckknob", [[0, { left: "30%" }], [T.press + 60, { left: "30%", easing: "linear" }], [T.ask, { left: "38%" }]]);
      say("glow", [[0, { opacity: 0, transform: "scale(.7)" }], [T.full + 200, { opacity: 0, transform: "scale(.7)", easing: RISE }], [T.full + 900, { opacity: 1, transform: "none", easing: "ease-in-out" }], [T.ask - 200, { opacity: .85, transform: "scale(1.040)", easing: "ease-in" }], [T.ask + 300, { opacity: 0, transform: "scale(.9)" }]]);
      // Same trick, quicker: a person and a task
      const quick = (n, t, out, c) => word(n, t, ink, [t + 440, { opacity: 1, transform: "none", color: ink }], [t + 560, { opacity: 1, transform: "none", color: c }], [out, { opacity: 1, transform: "none", color: c, easing: "ease-in" }], [out + 130, { opacity: 0, transform: "translateY(-14px)", color: c }]);
      [["bw0", 0, ink], ["bw1", 50, tone], ["bw2", 100, ink], ["bw4", 150, tone]].forEach(([n, d, c]) => quick(n, T.ask + 180 + d, T.dim + d / 3, c));
      pop("popT", T.task, "translate(60px,20px)", "translate(122px,158px)", 1.62, T.dim, [[T.dim + 240, { opacity: 0, transform: "translate(60px,60px) scale(.5)" }]]);
      // Quicker still: the lights are a slider, at ten is a switch. Dragging it takes the card down with it
      [["cw0", 0, ink], ["cw1", 50, tone], ["cw3", 110, tone]].forEach(([n, d, c]) => { const t = T.dim + 110 + d, lit = c === ink ? "#fff" : "#b9a3ff"; word(n, t, ink, [t + 390, { opacity: 1, transform: "none", color: ink }], [T.drag, { opacity: 1, transform: "none", color: c }], [T.flip, { opacity: 1, transform: "none", color: lit }], [T.back, { opacity: 1, transform: "none", color: lit, easing: "ease-in" }], [T.back + 140, { opacity: 0, transform: "translateY(-14px)", color: lit }]); });
      pop("popL", T.pair, "translate(120px,60px)", "translate(66px,146px)", 1.28, T.back, [[T.back + 640, { opacity: 1, transform: "translate(14px,227px) scale(1)" }], [T.back + 860, { opacity: 0, transform: "translate(14px,227px) scale(1)" }]]);
      say("pfill", [[0, gone(92)], [T.drag, { ...gone(92), easing: "cubic-bezier(.45,0,.2,1)" }], [T.flip, gone(24)]]); say("pknob", [[0, { left: "92%" }], [T.drag, { left: "92%", easing: "cubic-bezier(.45,0,.2,1)" }], [T.flip, { left: "24%" }]]);
      say("pDot", [[0, { transform: "translateX(-30px)" }], [T.flip, { transform: "translateX(-30px)", easing: "cubic-bezier(.3,1.300,.5,1)" }], [T.flip + 300, { transform: "none" }]]);
      play(".sx-pop .sx-sw", ...beats([[0, { background: "#16162080" }], [T.flip, { background: "#16162080" }], [T.flip + 220, { background: "#ffffffe0" }]]));
      // The camera pulls back. The pair lands in its own two tiles and the rest of the family is already there
      say("grid", [[0, no], [T.back, { opacity: 0 }], [T.back + 1, yes]]);
      for (const n of ["gSw", "gLi"]) say(n, [[0, no], [T.back + 560, { opacity: 0 }], [T.back + 650, yes]]);
      say("mesh", [[0, { opacity: 0, transform: "scale(1.500)" }], [T.back, { opacity: 0, transform: "scale(1.500)", easing: RISE }], [T.back + 900, { opacity: 1, transform: "none" }]]);
      say("pTen", [[0, { color: ink }], [T.drag + 120, { color: ink }], [T.flip, { color: "#fff" }]]);
      [["task", 0, "translate(70px,-50px)"], ["tCk", 40, "translate(90px,30px)"], ["tPl", 80, "translate(-60px,-90px)"], ["tPb", 130, "translate(50px,-110px)"], ["tAv", 100, "translate(110px,-90px)"], ["tSg", 60, "translate(100px,-20px)"]].forEach(([n, d, p]) => say(n, [[0, { opacity: 0, transform: p + " scale(1.340)" }], [T.back + 40 + d, { opacity: 0, transform: p + " scale(1.340)", easing: RISE }], [T.back + 170 + d, { opacity: 1 }], [T.back + 700 + d, { opacity: 1, transform: "none" }]]));
      // Last beat: Priya's done
      say("taskTick", [[0, { opacity: 0, transform: "scale(.5)" }], [T.tick, { opacity: 0, transform: "scale(.5)", easing: "cubic-bezier(.3,1.600,.5,1)" }], [T.tick + 240, { opacity: 1, transform: "none" }]]);
      play(s("taskTick") + " path", ...beats([[0, { strokeDasharray: 1, strokeDashoffset: 1 }], [T.tick + 60, { strokeDasharray: 1, strokeDashoffset: 1, easing: "ease-out" }], [T.tick + 300, { strokeDasharray: 1, strokeDashoffset: 0 }]]));
    },
    // Leaving early, the card keeps whatever it was showing and anything outside it folds in
    exit(play, card) {
      card.querySelectorAll(".sx [data-s]").forEach((el) => {
        const { opacity, transform, clipPath, backgroundColor, color, boxShadow, width, height, left } = getComputedStyle(el), now = { opacity, transform, clipPath, color, backgroundColor };
        if (el.dataset.s === "chipBg") Object.assign(now, { boxShadow, width, height }); if (/knob/.test(el.dataset.s)) now.left = left;
        play(`.sx [data-s="${el.dataset.s}"]`, [now, now], { duration: 900 });
      });
      for (const q of [".go", ".stop"]) { const { opacity } = getComputedStyle(card.querySelector(".chip " + q)); play(".chip " + q, [{ opacity }, { opacity }], { duration: 900 }); }
      for (const n of ["obj", "popT", "popL"]) { const t = getComputedStyle(card.querySelector(`[data-s="${n}"]`)).transform; play(`[data-s="${n}"]`, [{ transform: t, opacity: 1 }, { transform: (t === "none" ? "" : t) + " translate(-40px,20px) scale(.4)", opacity: 0 }], { duration: 230, easing: "cubic-bezier(.5,0,.8,.6)" }); }
      play(".sx-glow", [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
    },
  },
};

// The powder. Every grain starts on the red ink it came from, lets go on one of the throws, loses its colour as it
// falls and settles along the bottom. Each frame is worked out from the animation's own clock, so it can be
// paused, slowed or replayed like everything else.
function sand(card, T, swing) {
  const cv = card.querySelector(".sand"), g = cv.getContext("2d"), W = 368, H = 322, token = (cv.token = {});
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const ink = () => {
    const c = Object.assign(document.createElement("canvas"), { width: W * 2, height: H * 2 }), x = c.getContext("2d", { willReadFrequently: true });
    x.scale(2, 2); x.lineJoin = x.lineCap = "round"; x.textBaseline = "alphabetic";
    AZ_OLD.forEach(([b, s], n) => {
      const y = 72 + 82 * n;
      x.lineWidth = 1.5; x.beginPath(); x.roundRect(16.75, y + .75, 334.5, 72.5, 5.5); x.stroke();
      x.save(); x.translate(32, y + 18); x.scale(38 / 32, 38 / 32); x.lineWidth = 2.4; x.beginPath(); x.moveTo(16, 5); x.lineTo(29, 27); x.lineTo(3, 27); x.closePath(); x.fill(); x.stroke();
      x.globalCompositeOperation = "destination-out"; x.lineWidth = 3; x.beginPath(); x.moveTo(16, 13); x.lineTo(16, 19); x.moveTo(16, 23); x.lineTo(16, 23.1); x.stroke(); x.restore();
      x.letterSpacing = "-.228px"; x.font = "700 19px Noto,Arial"; x.fillText(b, 84, y + 35.5); x.letterSpacing = "0px"; x.font = "400 13px Noto,Arial"; x.fillText(s, 84, y + 55);
    });
    const d = x.getImageData(0, 0, W * 2, H * 2).data, list = [];
    for (let y = 0; y < H * 2; y += 2) for (let q = 0; q < W * 2; q += 2) if (d[(y * W * 2 + q) * 4 + 3] > 90) {
      const side = rnd() < .5 ? -1 : 1, throwAt = [330, 400, 525, 650, 775][Math.floor(rnd() * 5)];
      list.push({ x: q / 2, y: y / 2, go: throwAt + rnd() * 110, vx: side * (30 + rnd() * 150), vy: -40 * rnd(), floor: H - 1 - rnd() * rnd() * (19 + 5 * Math.sin(q / 60) + 3 * Math.sin(q / 23)), r: .35 + rnd() * .5, tone: Math.floor(rnd() * 6) / 5 });
    }
    return list;
  };
  let grains;
  const side = (t) => { let i = swing.findIndex(([s]) => s > t); if (i < 0) return 0; if (!i) return 0; const [a, x] = swing[i - 1], [b, z] = swing[i], p = (t - a) / (b - a); return x + (z - x) * (.5 - Math.cos(p * Math.PI) / 2); };
  const RED = [196, 15, 43], shades = Array.from({ length: 6 }, (_, n) => Array.from({ length: 11 }, (_, m) => `rgb(${RED.map((v) => Math.round(v + (95 + n * 15 - v) * m / 10)).join()})`)), draw = () => {
    if (cv.token !== token) return;
    const a = cv.getAnimations().find((n) => n.id === "act");
    if (!a) return;
    requestAnimationFrame(draw);
    const t = (a.currentTime ?? 0) - a.effect.getTiming().delay - T.shake;
    if (t < 250 || t > T.clear + 520 - T.shake) return;
    grains ??= ink();
    g.setTransform(3, 0, 0, 3, 0, 0); g.clearRect(0, 0, W, H);
    const slosh = -side(t - 40) * .5;
    for (const n of grains) {
      const s = Math.max(0, t - n.go) / 1000, loose = Math.min(1, Math.max(0, (t - 250) / 250));
      let x = n.x + slosh * loose * (s ? .3 + n.tone * .5 : .06 + n.tone * .1), y = n.y + (s ? 0 : Math.sin(t / 17 + n.tone * 40) * loose * .5);
      if (s) { x += (n.vx * (1 - Math.exp(-3.200 * s))) / 3.200; y = Math.min(n.floor, n.y + n.vy * s + 720 * s * s); }
      if (x < 2) x = 4 - x; if (x > W - 2) x = 2 * W - 4 - x;
      const m = Math.min(1, s / .3), r = n.r + (.62 - n.r) * (1 - loose);
      g.fillStyle = shades[Math.round(n.tone * 5)][Math.round(m * 10)];
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  };
  requestAnimationFrame(draw);
}
