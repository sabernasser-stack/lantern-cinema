/* Lantern Picture House — booking demo logic. Author: Eng Saber. */
(function () {
  "use strict";
  var FILMS = [
    { id: "f1", title: "The Salt Road", meta: "Drama · 118 min · 12A", times: ["14:30", "18:00", "21:15"], price: 9.5, color: "linear-gradient(135deg,#e8b04b,#c8556b)", mark: "SR" },
    { id: "f2", title: "Night Cartography", meta: "Thriller · 104 min · 15", times: ["16:45", "20:30"], price: 9.5, color: "linear-gradient(135deg,#7b8cff,#3b2f63)", mark: "NC" },
    { id: "f3", title: "Small Hours", meta: "Documentary · 92 min · PG", times: ["13:00", "17:15"], price: 7.0, color: "linear-gradient(135deg,#6ee7a8,#2c7a5b)", mark: "SH" },
    { id: "f4", title: "Paper Lanterns", meta: "Animation · 88 min · U", times: ["11:30", "15:00"], price: 7.0, color: "linear-gradient(135deg,#ffb3c1,#c8556b)", mark: "PL" },
    { id: "f5", title: "The Long Take", meta: "Drama · 131 min · 15", times: ["19:45"], price: 9.5, color: "linear-gradient(135deg,#f0d9b5,#8a6a3f)", mark: "LT" },
    { id: "f6", title: "Static", meta: "Horror · 96 min · 18", times: ["21:45"], price: 6.5, color: "linear-gradient(135deg,#9ca3af,#111827)", mark: "ST" }
  ];
  var ROWS = 6, COLS = 10, MAX_SEATS = 6, FEE = 0.5;
  var state = { film: null, time: null, seats: [] };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var filmGrid = $("#film-grid"), seatMap = $("#seat-map"), hint = $("#booking-hint");
  var seatList = $("#seat-list"), ticketTotal = $("#ticket-total"), grandTotal = $("#grand-total");
  var confirmBtn = $("#confirm"), filmLine = $("#film-line"), ticket = $("#ticket"), cartCount = $("#cart-count");
  var year = $("#year"); if (year) year.textContent = new Date().getFullYear();

  /* deterministic "taken" seats so the map is stable per film+time */
  function seedTaken(key) {
    var h = 0, i;
    for (i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 9973;
    var taken = {};
    for (i = 0; i < 14; i++) {
      h = (h * 1103515245 + 12345) % 2147483648;
      var idx = h % (ROWS * COLS);
      taken[idx] = true;
    }
    return taken;
  }

  function renderFilms() {
    filmGrid.innerHTML = "";
    FILMS.forEach(function (film) {
      var el = document.createElement("article");
      el.className = "film" + (state.film && state.film.id === film.id ? " active" : "");
      el.innerHTML =
        '<div class="poster" style="background:' + film.color + '">' + film.mark + "</div>" +
        "<h3>" + film.title + "</h3>" +
        '<p class="meta">' + film.meta + "</p>" +
        '<div class="times">' + film.times.map(function (t) {
          var on = state.time === t && state.film && state.film.id === film.id;
          return '<button type="button" class="time' + (on ? " on" : "") + '" data-film="' + film.id + '" data-time="' + t + '">' + t + "</button>";
        }).join("") + "</div>";
      filmGrid.appendChild(el);
    });
  }

  function renderSeats() {
    if (!state.film || !state.time) {
      seatMap.innerHTML = "";
      hint.textContent = "Choose a film and a showtime above to start.";
      return;
    }
    var taken = seedTaken(state.film.id + state.time);
    hint.textContent = state.film.title + " · " + state.time + " · " + state.film.price.toFixed(2) + " per seat";
    seatMap.innerHTML = "";
    for (var i = 0; i < ROWS * COLS; i++) {
      var b = document.createElement("button");
      var mine = state.seats.indexOf(i) !== -1;
      b.type = "button";
      b.className = "seat" + (taken[i] ? " taken" : "") + (mine ? " mine" : "");
      b.dataset.idx = String(i);
      b.disabled = Boolean(taken[i]);
      b.setAttribute("aria-label", "Row " + (Math.floor(i / COLS) + 1) + ", seat " + (i % COLS + 1) + (taken[i] ? ", taken" : ""));
      seatMap.appendChild(b);
    }
  }

  function renderSummary() {
    var price = state.film ? state.film.price : 0;
    var seats = state.seats.slice().sort(function (a, b) { return a - b; });
    if (!seats.length) {
      seatList.innerHTML = '<li class="empty">No seats yet</li>';
    } else {
      seatList.innerHTML = seats.map(function (i) {
        return "<li>R" + (Math.floor(i / COLS) + 1) + " S" + (i % COLS + 1) + "</li>";
      }).join("");
    }
    var sub = price * seats.length;
    var total = sub + (seats.length ? FEE : 0);
    ticketTotal.textContent = sub.toFixed(2);
    grandTotal.textContent = total.toFixed(2);
    confirmBtn.disabled = seats.length === 0;
    filmLine.textContent = state.film && state.time ? state.film.title + " · " + state.time : "No film selected";
    cartCount.textContent = seats.length + (seats.length === 1 ? " seat" : " seats");
  }

  filmGrid.addEventListener("click", function (event) {
    var btn = event.target.closest(".time");
    if (!btn) return;
    var film = FILMS.filter(function (f) { return f.id === btn.dataset.film; })[0];
    if (!film) return;
    var changed = !state.film || state.film.id !== film.id || state.time !== btn.dataset.time;
    state.film = film; state.time = btn.dataset.time;
    if (changed) state.seats = [];
    ticket.hidden = true;
    renderFilms(); renderSeats(); renderSummary();
  });

  seatMap.addEventListener("click", function (event) {
    var btn = event.target.closest(".seat");
    if (!btn || btn.disabled) return;
    var idx = Number(btn.dataset.idx);
    var pos = state.seats.indexOf(idx);
    if (pos === -1) {
      if (state.seats.length >= MAX_SEATS) { hint.textContent = "Six seats per booking is the limit."; return; }
      state.seats.push(idx);
    } else {
      state.seats.splice(pos, 1);
    }
    ticket.hidden = true;
    renderSeats(); renderSummary();
  });

  confirmBtn.addEventListener("click", function () {
    if (!state.seats.length) return;
    var ref = "LN-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    $("#ticket-text").textContent = state.film.title + " · " + state.time + " · " + state.seats.length + " seat(s) · ref " + ref;
    ticket.hidden = false;
    confirmBtn.disabled = true;
  });

  /* preselect the first film and its first showtime so the seat map is ready */
  state.film = FILMS[0];
  state.time = FILMS[0].times[0];
  renderFilms(); renderSeats(); renderSummary();
})();
