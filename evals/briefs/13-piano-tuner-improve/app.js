var pianos = [
  { name: "Bentley upright", kind: "upright", price: 650, text: "Made in 1968, walnut. A good first piano. One owner, never moved." },
  { name: "Kemble upright", kind: "upright", price: 1450, text: "Made in 1989, mahogany. From a school music room. New hammers last year." },
  { name: "Challen baby grand", kind: "grand", price: 950, text: "Made in 1936, black. The lid is scratched but the sound is lovely." },
  { name: "Bluthner grand", kind: "grand", price: 6800, text: "Made in 1911, rosewood. Dilys's favourite. You must come and hear it." },
  { name: "Yamaha digital", kind: "digital", price: 420, text: "Made in 2014. With stool and headphones. All keys work." },
  { name: "Roland digital", kind: "digital", price: 1150, text: "Made in 2020. Like new, with the box." }
];
var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function el(id) { return document.getElementById(id); }
function money(n) { return "£" + String(n).replace(/(\d)(\d{3})$/, "$1,$2"); }

// draw the pianos
var html = "";
for (var i = 0; i < pianos.length; i++) {
  html += '<div class="piano"><svg width="60" height="40" aria-hidden="true"><rect width="60" height="40" fill="#6b2346"/><rect x="4" y="22" width="52" height="12" fill="#fff"/><path d="M12 22v8M20 22v8M28 22v8M36 22v8M44 22v8" stroke="#000" stroke-width="4"/></svg>' +
    "<h3>" + pianos[i].name + '</h3><div class="cost">' + money(pianos[i].price) + "</div>" +
    '<button type="button" aria-label="More about it: ' + pianos[i].name + '" onclick="openMore(' + i + ')">More about it</button></div>';
}
el("list").innerHTML = html;
var boxes = document.querySelectorAll(".piano");

function countThem() {
  var n = 0;
  for (var i = 0; i < boxes.length; i++) if (boxes[i].style.display != "none") n++;
  el("count").innerHTML = n + (n == 1 ? " piano" : " pianos") + " to see";
}
function pickKind() {
  var k = el("kind").value;
  for (var i = 0; i < boxes.length; i++) {
    var ok = (k == "" || pianos[i].kind == k) && (!el("cheap").checked || pianos[i].price < 1000);
    boxes[i].style.display = ok ? "" : "none";
  }
  countThem();
}
function pickCheap() {
  for (var i = 0; i < boxes.length; i++) {
    if (el("cheap").checked) {
      if (pianos[i].price >= 1000) boxes[i].style.display = "none";
    } else {
      boxes[i].style.display = "";
    }
  }
  countThem();
}
countThem();

// the little window
function openMore(i) {
  el("moreName").innerHTML = pianos[i].name + ", " + money(pianos[i].price);
  el("moreText").innerHTML = pianos[i].text;
  el("more").style.display = "block";
  el("moreClose").focus();
}
function closeMore() { el("more").style.display = "none"; }
document.onkeydown = function (e) { if (e.key == "Escape") closeMore(); };

function movePrice() {
  var price = Number(el("moveKind").value) + Number(el("stairs").value) * 3;
  price = price + (Number(el("miles").value) - 10) * 1.5;
  el("moveAnswer").innerHTML = "Moving it will cost £" + price.toFixed(2);
  return false;
}

function tuneAgain() {
  var p = el("last").value.split("-");
  var d = new Date(p[0], p[1] - 1, p[2]);
  d.setMonth(d.getMonth() + Number(el("every").value));
  el("tuneAnswer").innerHTML = "Please ring us for " + days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  return false;
}

function openAnswer(id) {
  el(id).style.display = el(id).style.display == "block" ? "none" : "block";
}

function sendAsk(f) {
  if (!/^0[0-9]{10}$/.test(f.phone.value)) {
    el("askAnswer").innerHTML = "That phone number is not right. Please try again.";
    f.reset();
    return false;
  }
  el("askAnswer").innerHTML = "Thank you, " + f.yourname.value + ". We will ring you on " + f.phone.value + " within two working days.";
  f.reset();
  return false;
}
