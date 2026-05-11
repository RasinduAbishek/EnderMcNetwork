const particles = document.getElementById("particles");

function createParticle() {
  const p = document.createElement("div");

  p.style.position = "absolute";
  p.style.width = "5px";
  p.style.height = "5px";
  p.style.background = "#b300ff";
  p.style.borderRadius = "50%";
  p.style.opacity = Math.random();

  p.style.left = Math.random() * window.innerWidth + "px";
  p.style.top = window.innerHeight + "px";

  particles.appendChild(p);

  let move = setInterval(() => {
    let top = parseFloat(p.style.top);
    p.style.top = top - 1 + "px";

    if (top < 0) {
      p.remove();
      clearInterval(move);
    }
  }, 10);
}

setInterval(createParticle, 80);