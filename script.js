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
  const certificateImageButtons = certificateSlides.map((slide) => slide.querySelector('.certificate-image-wrap'));
  const certificateCurrent = document.querySelector('.certificate-current');
  const previousButton = certificateCarousel.querySelector('.certificate-arrow-prev');
  const nextButton = certificateCarousel.querySelector('.certificate-arrow-next');
  const certificatePreview = document.querySelector('#certificate-preview');
  const previewTitle = certificatePreview.querySelector('#certificate-preview-title');
  const previewImage = certificatePreview.querySelector('.certificate-preview-image');
  let activeCertificate = 0;
  let swipeStart;

  const showCertificate = (nextIndex) => {
    const slideCount = certificateSlides.length;
    activeCertificate = (nextIndex + slideCount) % slideCount;
    const previousIndex = (activeCertificate - 1 + slideCount) % slideCount;
    const nextSlideIndex = (activeCertificate + 1) % slideCount;
    const moveImageFocus = certificateImageButtons.includes(document.activeElement);

    certificateSlides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === activeCertificate);
      slide.classList.toggle('is-prev', index === previousIndex);
      slide.classList.toggle('is-next', index === nextSlideIndex);
      certificateImageButtons[index].tabIndex = index === activeCertificate ? 0 : -1;
    });

    certificateSlides[activeCertificate].setAttribute('aria-hidden', 'false');
    if (moveImageFocus) certificateImageButtons[activeCertificate].focus({ preventScroll: true });
    certificateSlides.forEach((slide, index) => {
      slide.setAttribute('aria-hidden', String(index !== activeCertificate));
    });

    certificateCurrent.textContent = String(activeCertificate + 1);
  };

  previousButton.addEventListener('click', () => showCertificate(activeCertificate - 1));
  nextButton.addEventListener('click', () => showCertificate(activeCertificate + 1));

  certificateSlides.forEach((slide, index) => {
    slide.addEventListener('click', (event) => {
      if (index !== activeCertificate) showCertificate(index);
      const imageButton = certificateImageButtons[index];
      if (!imageButton.contains(event.target)) return;

      const image = imageButton.querySelector('img');
      previewTitle.textContent = slide.querySelector('figcaption strong').textContent;
      previewImage.src = image.currentSrc || image.src;
      previewImage.alt = image.alt;
      certificatePreview.showModal();
    });
  });

  certificatePreview.addEventListener('click', (event) => {
    if (event.target === certificatePreview) certificatePreview.close();
  });

  certificatePreview.addEventListener('close', () => {
    certificateImageButtons[activeCertificate].focus({ preventScroll: true });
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
    swipeStart = event.touches.length === 1 ? event.changedTouches[0] : null;
  }, { passive: true });

  certificateCarousel.addEventListener('touchend', (event) => {
    if (!swipeStart) return;
    const touch = event.changedTouches[0];
    const distanceX = touch.clientX - swipeStart.clientX;
    const distanceY = touch.clientY - swipeStart.clientY;
    swipeStart = null;
    if (Math.abs(distanceX) < 45 || Math.abs(distanceX) <= Math.abs(distanceY)) return;
    if (event.cancelable) event.preventDefault();
    showCertificate(activeCertificate + (distanceX < 0 ? 1 : -1));
  });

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
