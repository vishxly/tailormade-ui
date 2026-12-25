function el(id) { return document.getElementById(id); }

// next running day
var days = ['2027-04-04', '2027-04-18', '2027-05-02', '2027-05-16', '2027-05-30', '2027-06-13', '2027-06-27',
  '2027-07-11', '2027-07-25', '2027-09-05', '2027-09-19', '2027-10-03', '2027-10-17', '2027-10-31'];
var nextDay = 'that is all for 2027, see you in the spring';
for (var i = 0; i < days.length; i++) {
  if (new Date(days[i]) > new Date()) {
    nextDay = new Date(days[i]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(',', '');
    break;
  }
}
el('next').textContent = nextDay;

// month list
el('month').onchange = function () {
  var items = document.querySelectorAll('#daylist li');
  var shown = 0;
  for (var i = 0; i < items.length; i++) {
    var ok = this.value == '' || items[i].getAttribute('data-month') == this.value;
    items[i].style.display = ok ? '' : 'none';
    if (ok) shown++;
  }
  if (shown == 0) el('none').style.display = 'block';
};

// fares
function count(id) { return parseInt(el(id).value, 10) || 0; }
el('work').onclick = function () {
  var a = count('adults'), c = count('children'), d = count('dogs');
  var sum = a * 4.5 + c * 3 + d * 1;
  if (a + c > 10) sum = sum * 0.9;
  el('total').textContent = 'Adults ' + a + ', children ' + c + ', dogs ' + d + ': £' + sum.toFixed(2);
};
el('again').onclick = function () {
  el('adults').value = el('children').value = el('dogs').value = '';
  el('total').textContent = '';
  return false;
};

// engines
var picks = document.querySelectorAll('.pick');
var engines = document.querySelectorAll('.engine');
picks.forEach(function (p, n) {
  p.onclick = function () {
    for (var i = 0; i < picks.length; i++) {
      picks[i].className = i == n ? 'pick on' : 'pick';
      engines[i].hidden = i != n;
    }
  };
});

// birthday form
function say(text, kind) {
  el('answer').className = kind;
  el('answer').innerHTML = text;
}
function today() {
  var t = new Date();
  return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
}
el('party').onsubmit = function () {
  var name = el('name').value.trim(), phone = el('phone').value.trim(), date = el('date').value;
  if (name == '') {
    say('Please tell us your name.', 'bad');
  } else if (!/^\d{11}$/.test(phone)) {
    say('Please check your telephone number.', 'bad');
  } else if (date == '' || date < today()) {
    say('Please choose a day that is still to come.', 'bad');
  } else {
    var p = date.split('-');
    var when = new Date(p[0], p[1], p[2]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    say('Thank you, ' + name + '. Maureen will ring you about ' + when + '.', 'good');
  }
  this.reset();
  return false;
};
