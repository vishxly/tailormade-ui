function el(id) { return document.getElementById(id); }

// price calculator
var chimneys = 1;

function workOut() {
  var each = Number(document.querySelector('input[name=kind]:checked').value);
  var total = chimneys * each;
  if (chimneys > 3) total = total - (chimneys - 2) * 10;
  if (el('nest').checked) total = total + 35;
  if (el('camera').checked) total = total + 45;
  total = total + Number(el('miles').value);
  el('count').textContent = chimneys;
  el('total').textContent = 'Your price: £' + total;
}

el('fewer').onclick = function () { if (chimneys > 1) chimneys--; workOut(); };
el('more').onclick = function () { if (chimneys < 9) chimneys++; workOut(); };
el('sum').onchange = workOut;
workOut();

// questions open and close
document.querySelectorAll('.q').forEach(function (q) {
  q.onclick = function () { q.nextElementSibling.classList.toggle('open'); };
});

// enquiry form
el('ask').onsubmit = function (e) {
  e.preventDefault();
  var form = el('ask');
  var name = form.elements['name'].value.trim();
  var phone = form.elements['phone'].value.trim();
  var answer = '';
  if (name === '') answer = 'Please write your name.';
  else if (phone === '') answer = 'Please write your telephone number.';
  else answer = 'Thank you, ' + name + '. We will ring you on ' + phone + ' this evening.';
  el('answer').textContent = answer;
  form.reset();
};
