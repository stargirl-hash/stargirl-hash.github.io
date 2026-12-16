const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('.nav-links');
const resumeDialog = document.querySelector('#resume-dialog');

document.querySelector('#year').textContent = new Date().getFullYear();

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 16);
}, { passive: true });

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menu.classList.toggle('open', !open);
});

menu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

document.querySelectorAll('[data-open-resume]').forEach((button) => {
  button.addEventListener('click', () => {
    if (typeof resumeDialog.showModal === 'function') {
      resumeDialog.showModal();
    } else {
      window.open('assets/resume.pdf?v=20261202-133636', '_blank', 'noopener');
    }
  });
});

document.querySelector('[data-close-resume]').addEventListener('click', () => resumeDialog.close());
resumeDialog.addEventListener('click', (event) => {
  if (event.target === resumeDialog) resumeDialog.close();
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 3, 2) * 90}ms`;
  revealObserver.observe(element);
});

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];

const activeSectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-35% 0px -55% 0px' });

sections.forEach((section) => activeSectionObserver.observe(section));

const certificateCarousel = document.querySelector('.certificate-carousel');

if (certificateCarousel) {
  const certificateSlides = [...certificateCarousel.querySelectorAll('.certificate-slide')];
  const certificateCurrent = document.querySelector('.certificate-current');
  const previousButton = certificateCarousel.querySelector('.certificate-arrow-prev');
  const nextButton = certificateCarousel.querySelector('.certificate-arrow-next');
  let activeCertificate = 0;
  let touchStartX = 0;

  const showCertificate = (nextIndex) => {
    const slideCount = certificateSlides.length;
    activeCertificate = (nextIndex + slideCount) % slideCount;
    const previousIndex = (activeCertificate - 1 + slideCount) % slideCount;
    const nextSlideIndex = (activeCertificate + 1) % slideCount;

    certificateSlides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === activeCertificate);
      slide.classList.toggle('is-prev', index === previousIndex);
      slide.classList.toggle('is-next', index === nextSlideIndex);
      slide.setAttribute('aria-hidden', String(index !== activeCertificate));
    });

    certificateCurrent.textContent = String(activeCertificate + 1);
  };

  previousButton.addEventListener('click', () => showCertificate(activeCertificate - 1));
  nextButton.addEventListener('click', () => showCertificate(activeCertificate + 1));

  certificateSlides.forEach((slide, index) => {
    slide.addEventListener('click', () => {
      if (index !== activeCertificate) showCertificate(index);
    });
  });

  certificateCarousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showCertificate(activeCertificate - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showCertificate(activeCertificate + 1);
    }
  });

  certificateCarousel.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  certificateCarousel.addEventListener('touchend', (event) => {
    const swipeDistance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(swipeDistance) < 45) return;
    showCertificate(activeCertificate + (swipeDistance < 0 ? 1 : -1));
  }, { passive: true });

  showCertificate(0);
}

window.addEventListener('load', () => {
  if (!window.location.hash) return;
  const target = document.querySelector(window.location.hash);
  if (!target) return;
  window.setTimeout(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, Math.max(target.offsetTop - 76, 0));
    document.documentElement.style.removeProperty('scroll-behavior');
  }, 120);
});
