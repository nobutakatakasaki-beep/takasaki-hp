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

  /* ---- 今年 ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
