// Visitor counts for the project's own site (GoatCounter, no cookies). Copies and forks at another address are not counted.
if (location.hostname === 'vishxly.github.io') {
  const s = document.createElement('script');
  s.dataset.goatcounter = 'https://vshall.goatcounter.com/count';
  s.src = 'https://gc.zgo.at/count.v4.js';
  s.integrity = 'sha384-nRw6qfbWyJha9LhsOtSb2YJDyZdKvvCFh0fJYlkquSFjUxp9FVNugbfy8q1jdxI+';
  s.crossOrigin = 'anonymous';
  document.head.append(s);
}
