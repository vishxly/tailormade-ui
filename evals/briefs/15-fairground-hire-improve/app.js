function el(id) { return document.getElementById(id); }

// rides and stalls
var filterButtons = document.querySelectorAll("#filters button");
var things = document.querySelectorAll(".thing");
filterButtons.forEach(function (b) {
  b.onclick = function () {
    var n = 0;
    filterButtons.forEach(function (x) { x.className = ""; });
    b.className = "on";
    things.forEach(function (t) {
      var yes = b.dataset.show == "all" || t.dataset.kind.indexOf(b.dataset.show) >= 0;
      t.style.display = yes ? "" : "none";
      if (yes) n++;
    });
    el("count").textContent = "Showing " + n + " of " + things.length;
  };
});

// cost
var extras = 0;
document.querySelectorAll(".extra").forEach(function (c) {
  c.onchange = function () { if (c.checked) extras = extras + Number(c.value); };
});
el("c-go").onclick = function () {
  var miles = el("c-miles").value;
  if (miles === "" || miles < 0 || miles > 80) {
    el("c-answer").textContent = "Please put in the miles, from 0 to 80.";
    return;
  }
  var price = Number(el("c-item").value);
  var total = price + (el("c-days").value - 1) * price / 2;
  total = total + (miles - 20) * 1.5 + extras;
  el("c-answer").textContent = "That comes to £" + total.toFixed(2) + ". The deposit is £" + (total / 4).toFixed(2) + ".";
};

// calendar
var booked = ["2026-12-31", "2027-01-01", "2027-03-27", "2027-03-29", "2027-05-01", "2027-05-03", "2027-06-12", "2027-06-19",
  "2027-06-20", "2027-07-03", "2027-07-10", "2027-08-14", "2027-08-30", "2027-09-11", "2027-10-30", "2027-12-31"];
var names = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var now = new Date(), year = now.getFullYear(), month = now.getMonth();
function two(n) { return n < 10 ? "0" + n : "" + n; }
function draw() {
  var first = new Date(year, month, 1).getDay();
  var last = new Date(year, month + 1, 0).getDate();
  var html = "<tr>", col = 0, i;
  for (i = 1; i < first; i++) { html += "<td></td>"; col++; }
  for (i = 1; i <= last; i++) {
    if (col == 7) { html += "</tr><tr>"; col = 0; }
    var b = booked.indexOf(year + "-" + two(month + 1) + "-" + two(i)) >= 0;
    html += b ? "<td class='booked'>" + i + "<br>booked</td>" : "<td>" + i + "</td>";
    col++;
  }
  while (col < 7) { html += "<td></td>"; col++; }
  el("days").innerHTML = html + "</tr>";
  el("month").textContent = names[month] + " " + year;
}
el("next").onclick = function () { month = (month + 1) % 12; draw(); };
el("prev").onclick = function () { month = (month + 11) % 12; draw(); };
draw();

// questions
document.querySelectorAll(".q").forEach(function (q) {
  q.onclick = function () {
    var a = q.nextElementSibling;
    a.style.display = a.style.display == "block" ? "none" : "block";
  };
});

// ask us
var enq = el("enq");
function wrong(text) { enq.reset(); el("e-answer").textContent = text; }
enq.onsubmit = function (e) {
  e.preventDefault();
  var f = enq.elements, who = f.name.value.trim(), date = f.date.value;
  var today = now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate());
  if (who == "") return wrong("Please put in your name.");
  if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) return wrong("That email does not look right.");
  if (date && date < today) return wrong("That date has already gone.");
  el("e-answer").innerHTML = "Thank you, " + who + ". Colin will write back within two days about the " + f.item.value + ".";
};
