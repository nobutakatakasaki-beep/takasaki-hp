/* 髙﨑会計事務所 — 共通スクリプト
   これが動かなくても、内容はすべて読めるようにしてある。 */
(function () {
  "use strict";

  /* ---- 狭い画面のメニュー ---- */
  var open = document.querySelector(".top__open");
  var nav = document.getElementById("menu");
  if (open && nav) {
    var set = function (on) {
      nav.classList.toggle("is-open", on);
      open.setAttribute("aria-expanded", String(on));
      open.querySelector("span").textContent = on ? "閉じる" : "メニュー";
    };
    open.addEventListener("click", function () {
      set(!nav.classList.contains("is-open"));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        set(false);
        open.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".top")) set(false);
    });
  }

  /* ---- レシートの日付（見ている人の今日） ---- */
  document.querySelectorAll("[data-today]").forEach(function (el) {
    var d = new Date();
    var z = function (n) {
      return String(n).padStart(2, "0");
    };
    var a = document.createElement("span");
    var b = document.createElement("span");
    a.textContent =
      d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日(" + "日月火水木金土"[d.getDay()] + ")";
    b.textContent = z(d.getHours()) + ":" + z(d.getMinutes());
    el.append(a, b);
  });

  /* ---- 受付印の日付 ---- */
  document.querySelectorAll("[data-stampday]").forEach(function (el) {
    var d = new Date();
    el.textContent = d.getMonth() + 1 + "." + d.getDate();
  });

  /* ---- 日付印は、見えたところで順に押していく ---- */
  var row = document.querySelector("[data-stamps]");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (row && !calm && "IntersectionObserver" in window) {
    row.classList.add("is-wait");
    var io = new IntersectionObserver(
      function (es) {
        if (!es[0].isIntersecting) return;
        row.classList.remove("is-wait");
        row.classList.add("is-on");
        io.disconnect();
      },
      { threshold: 0.35 }
    );
    io.observe(row);
  }

  /* ---- 写真で歩く：見えているあいだだけ、1枚ずつ進む ---- */
  var walk = document.querySelector("[data-walk]");
  if (walk) {
    var cuts = Array.from(walk.querySelectorAll(".cut"));
    var bars = Array.from(walk.querySelectorAll(".walk__bars li"));
    var stop = walk.querySelector(".walk__stop");
    var at = 0;
    var turn = 0;
    // 写真は、次の1枚だけを先に読む
    var ready = function (i) {
      var im = cuts[i].querySelector("img");
      if (im.dataset.src) {
        im.src = im.dataset.src;
        im.removeAttribute("data-src");
      }
      return im.decode().catch(function () {});
    };
    var go = function (i) {
      var me = ++turn;
      ready(i).then(function () {
        if (me !== turn || i === at) return;
        // すぐ前の1枚に戻るときも、動きは最初から
        cuts[i].classList.remove("is-past");
        void cuts[i].offsetWidth;
        cuts.forEach(function (c, k) {
          c.classList.toggle("is-past", k === at);
          c.classList.toggle("is-on", k === i);
        });
        bars.forEach(function (b, k) {
          b.classList.toggle("is-on", k === i);
          b.classList.toggle("is-done", k < i);
          b.firstElementChild.setAttribute("aria-current", k === i);
        });
        walk.classList.add("is-moving");
        at = i;
        ready((i + 1) % cuts.length);
      });
    };
    bars.forEach(function (b, i) {
      b.addEventListener("animationend", function () {
        go((i + 1) % cuts.length);
      });
      b.querySelector("button").addEventListener("click", function () {
        go(i);
      });
    });
    stop.addEventListener("click", function () {
      var on = walk.classList.toggle("is-stop");
      stop.setAttribute("aria-label", on ? "写真を動かす" : "写真の動きを止める");
    });
    walk.querySelector(".walk__foot").hidden = false;
    if (!calm && "IntersectionObserver" in window) {
      new IntersectionObserver(
        function (es) {
          var see = es[es.length - 1].isIntersecting;
          walk.classList.toggle("is-away", !see);
          if (see && !walk.classList.contains("is-live")) {
            walk.classList.add("is-live");
            ready(1);
          }
        },
        { threshold: 0.3 }
      ).observe(walk);
    }
  }

  /* ---- 今年 ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
