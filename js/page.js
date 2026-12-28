// Inner pages: type the title and any paragraph marked with class "type". Escape goes home.
const page = document.querySelector('.page');
typeOut(page, [
  [page.querySelector('h1'), 30],
  ...[...page.querySelectorAll('.type')].map(p => [p, 12]),
]);

addEventListener('keydown', e => {
  if (e.key === 'Escape') location.href = 'index.html';
});
