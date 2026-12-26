// Visitor counts for the project's own site (GoatCounter, no cookies). Copies and forks at another address are not counted.
if (location.hostname === 'vishxly.github.io') {
  // clicks that show interest: the install command copied, the repository opened
  for (const [q, name, title] of [
    ['[data-copy="cmd"], [data-copy="cmd2"]', 'copy-install', 'Copied the install command'],
    ['[data-repo]', 'open-github', 'Opened the repository'],
  ])
    for (const el of document.querySelectorAll(q)) {
      el.dataset.goatcounterClick = name;
      el.dataset.goatcounterTitle = title;
    }
  const s = document.createElement('script');
  s.dataset.goatcounter = 'https://vshall.goatcounter.com/count';
  s.src = 'https://gc.zgo.at/count.v4.js';
  s.integrity = 'sha384-nRw6qfbWyJha9LhsOtSb2YJDyZdKvvCFh0fJYlkquSFjUxp9FVNugbfy8q1jdxI+';
  s.crossOrigin = 'anonymous';
  document.head.append(s);
}
