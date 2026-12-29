/* Home, About us, FAQ and Sign up: the opening of Home, rows that slide in, and squares that show their name */

/* ---------- First screen of Home ----------
   1. The museum name rises and fills the screen.
   2. It moves to its place and stays there.
   3. The pictures come out from behind it and keep floating. The letters are always in front. */
(function () {
  var box = document.getElementById("title-hero");
  if (!box) return;
  var stage = box.querySelector(".title-stage"), name = box.querySelector(".title-name");
  var letters = box.querySelectorAll(".letter i"), text = box.querySelector(".title-text");
  var header = document.querySelector(".site-header");
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pics = [].map.call(box.querySelectorAll(".title-pic"), function (node) {
    var img = node.firstElementChild;
    return { node: node, shape: img.getAttribute("height") / img.getAttribute("width") };
  });
  var letter, fromY, fromScale;

  function measure() {
    var width = stage.clientWidth, height = stage.clientHeight, phone = innerWidth <= 760;
    letter = parseFloat(getComputedStyle(name).fontSize);
    name.style.left = (width - name.offsetWidth) / 2 + "px";
    name.style.top = (height - name.offsetHeight) / 2 + "px";
    /* The name starts in the middle of the whole screen, a little larger */
    fromY = innerHeight / 2 - (stage.getBoundingClientRect().top + scrollY + height / 2);
    fromScale = Math.min(1.45, innerWidth * 0.94 / name.offsetWidth);
    pics.forEach(function (p) {
      var place = (phone ? p.node.dataset.phone : p.node.dataset.place).split(" ").map(Number);
      var w = place[0] * letter, h = w * p.shape;
      p.node.style.width = w + "px";
      p.node.style.height = h + "px";
      p.fromMiddleX = place[1] * letter;
      p.fromMiddleY = place[2] * letter;
      p.x = width / 2 + p.fromMiddleX - w / 2;
      p.y = height / 2 + p.fromMiddleY - h / 2;
    });
  }
  /* How far a step has come, from 0 to 1. t is the time in seconds. */
  function step(t, start, long) { return Math.max(0, Math.min(1, (t - start) / long)); }
  function slowEnd(x) { return 1 - Math.pow(1 - x, 4); }
  function slowBoth(x) { return x < 0.5 ? 8 * Math.pow(x, 4) : 1 - Math.pow(2 - 2 * x, 4) / 2; }

  function draw(t) {
    if (t < 4) {
      letters.forEach(function (l, i) { l.style.transform = "translateY(" + (1 - slowEnd(step(t, 0.1 + i * 0.09, 0.9))) * 115 + "%)"; });
      var go = slowBoth(step(t, 1.15, 1.25));
      name.style.transform = "translateY(" + fromY * (1 - go) + "px) scale(" + (fromScale + (1 - fromScale) * go) + ")";
      var rest = slowEnd(step(t, 2.2, 1));
      header.style.opacity = text.style.opacity = rest;
      text.style.transform = "translateY(" + (1 - rest) * 30 + "px)";
    }
    pics.forEach(function (p, i) {
      var open = slowEnd(step(t, 1.8 + i * 0.1, 1.6)), float = calm ? 0 : step(t, 2.6, 2) * letter;
      /* Every picture floats at its own speed, so they never move together */
      var x = p.x - p.fromMiddleX * 0.7 * (1 - open) + Math.sin(t * (0.42 + i * 0.05) + i * 1.7) * 0.035 * float;
      var y = p.y - p.fromMiddleY * 0.9 * (1 - open) + Math.sin(t * (0.6 + i * 0.06) + i * 1.1) * 0.05 * float;
      var tilt = calm ? 0 : Math.sin(t * 0.4 + i * 2) * 1.6 * open;
      p.node.style.opacity = Math.min(1, open * 3);
      p.node.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) rotate(" + tilt.toFixed(2) + "deg) scale(" + (0.4 + 0.6 * open).toFixed(3) + ")";
    });
  }
  function settle() {
    letters.forEach(function (l) { l.style.transform = ""; });
    name.style.transform = text.style.transform = text.style.opacity = header.style.opacity = "";
  }

  var seen = true, time = 0, last = null, settled = false;
  new IntersectionObserver(function (entries) { seen = entries[0].isIntersecting; }).observe(box);
  function frame(now) {
    if (last !== null && seen && !document.body.classList.contains("menu-open")) time += Math.min(0.05, (now - last) / 1000);
    last = now;
    /* The menu can be opened early, and the opening then waits for it */
    draw(time);
    if (time >= 4 && !settled) { settled = true; settle(); }
    requestAnimationFrame(frame);
  }
  addEventListener("resize", function () { measure(); if (calm) draw(9); });
  /* The clicked picture grows into its own page */
  box.addEventListener("click", function (e) {
    var link = e.target.closest(".title-pic");
    if (link) link.querySelector("img").style.viewTransitionName = "artwork";
  });
  addEventListener("pageshow", function () { pics.forEach(function (p) { p.node.firstElementChild.style.viewTransitionName = ""; }); });

  /* Wait for the font, but never longer than a second */
  Promise.race([document.fonts.load("800 100px 'Schibsted Grotesk'", "Arté"), new Promise(function (go) { setTimeout(go, 1000); })]).catch(function () {}).then(function () {
    measure();
    draw(calm ? 9 : 0);
    document.documentElement.classList.remove("is-opening");
    if (!calm) requestAnimationFrame(frame);
  });
  document.fonts.ready.then(measure);
})();

/* ---------- Rows and columns slide in when you reach them ---------- */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".lane, .find, .pillars, .faq-group").forEach(function (lane) {
    lane.classList.add("is-waiting");
    new IntersectionObserver(function (entries, watcher) {
      if (!entries[0].isIntersecting) return;
      watcher.disconnect();
      lane.classList.remove("is-waiting");
    }, { rootMargin: "0px 0px -18% 0px" }).observe(lane);
  });
})();

/* ---------- Squares: names play when you reach them ---------- */
(function () {
  var squares = document.querySelector(".visit-squares");
  if (!squares || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  [].forEach.call(squares.children, function (item) {
    item.classList.add("will-play");
    var watcher = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      watcher.disconnect();
      item.classList.add("is-playing");
      item.addEventListener("animationend", function end(e) {
        if (e.animationName !== "cover-away") return;
        item.classList.remove("will-play", "is-playing");
        item.classList.add("is-done");
        item.removeEventListener("animationend", end);
      });
    }, { threshold: 0.35 });
    watcher.observe(item);
  });
})();
