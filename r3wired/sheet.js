const frames = [...document.querySelectorAll('.still')];
const viewer = document.createElement('dialog');
viewer.setAttribute('aria-label','Scene viewer');
viewer.innerHTML = '<img alt=""><div><button aria-label="Previous scene">←</button><span></span><button aria-label="Next scene">→</button><button>Close</button></div>';
document.body.append(viewer);
let position = 0;
function showFrame(i) {
  position = (i + frames.length) % frames.length;
  const link = frames[position];
  viewer.querySelector('img').src = link.href;
  viewer.querySelector('img').alt = link.firstElementChild.alt;
  viewer.querySelector('span').textContent = link.nextElementSibling.firstChild.textContent.split(' ·')[0];
}
frames.forEach((link,i) => link.onclick = e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  showFrame(i);
  viewer.showModal();
});
const [prev,next,closeViewer] = viewer.querySelectorAll('button');
prev.onclick = () => showFrame(position-1);
next.onclick = () => showFrame(position+1);
closeViewer.onclick = () => viewer.close();
viewer.onkeydown = e => {
  if (e.key === 'ArrowLeft') prev.click();
  if (e.key === 'ArrowRight') next.click();
};
