
  function openCurtain() {
    const scene = document.getElementById('scene');
    scene.classList.add('fade-out');
    setTimeout(() => { scene.style.display = 'none'; }, 1400);
  }

  const blocks = document.querySelectorAll('.block');

  const observer = new IntersectionObserver((entrees) => {
    entrees.forEach(entree => {
      if (entree.isIntersecting) {
        entree.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15 });

  blocks.forEach(bloc => observer.observe(bloc));

  setTimeout(() => {
    blocks.forEach(bloc => {
      const rect = bloc.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        bloc.classList.add('visible');
      }
    });
  }, 1600);