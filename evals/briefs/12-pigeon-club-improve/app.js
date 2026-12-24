// race calendar
var picks = document.querySelectorAll('.pick');
var rows = document.querySelectorAll('#racetable tbody tr');
for (var i = 0; i < picks.length; i++) {
  picks[i].onclick = function () {
    var show = this.getAttribute('data-show'), n = 0;
    for (var p = 0; p < picks.length; p++) picks[p].className = 'pick';
    this.className = 'pick on';
    for (var r = 0; r < rows.length; r++) {
      var ok = show == 'all' || rows[r].getAttribute('data-birds') == show;
      rows[r].style.display = ok ? '' : 'none';
      if (ok) n++;
    }
    document.getElementById('count').innerHTML = 'Showing ' + n + ' races.';
  };
}

// speed sum
function mins(t) { return t.split(':')[0] * 60 + t.split(':')[1] * 1; }
function nice(n) { return n.toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
document.getElementById('speedform').onsubmit = function (e) {
  e.preventDefault();
  var miles = this.miles.value * 1, yards = this.yards.value * 1;
  var answer = document.getElementById('answer');
  if (!(miles > 0) || yards < 0 || !this.up.value || !this.home.value) {
    answer.innerHTML = 'Please fill in the miles and both times.';
    return;
  }
  var speed = (miles * 1760 + yards) / (mins(this.home.value) - mins(this.up.value));
  answer.innerHTML = 'She flew ' + nice(speed) + ' yards a minute. That is ' + nice(speed * 60 / 1760) + ' miles an hour.';
};

// join form
document.getElementById('joinform').onsubmit = function (e) {
  e.preventDefault();
  var name = this.fullname.value.trim(), reply = document.getElementById('reply');
  var badName = !name, badEmail = !this.email.value || !this.email.checkValidity();
  this.fullname.className = badName ? 'bad' : '';
  this.email.className = badEmail ? 'bad' : '';
  reply.innerHTML = '';
  if (!badName && !badEmail) {
    reply.innerHTML = 'Thank you, ' + name + '. Brian will ring you before the next club night.';
  }
  this.reset();
};
