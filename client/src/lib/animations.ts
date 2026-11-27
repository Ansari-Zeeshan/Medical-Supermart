import { gsap } from 'gsap';

/**
 * Animate elements on view mount with smooth Wharf-style stagger
 */
export const animateCardsEntrance = (containerSelector: string | HTMLElement, itemSelector = '.wharf-card') => {
  if (typeof window === 'undefined') return;
  
  const ctx = gsap.context(() => {
    gsap.fromTo(
      itemSelector,
      {
        opacity: 0,
        y: 18,
        scale: 0.985
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.45,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform'
      }
    );
  }, containerSelector);

  return () => ctx.revert();
};

/**
 * Animate table rows with clean cascade
 */
export const animateTableRows = (containerSelector: string | HTMLElement, rowSelector = 'tbody tr') => {
  if (typeof window === 'undefined') return;

  const ctx = gsap.context(() => {
    gsap.fromTo(
      rowSelector,
      {
        opacity: 0,
        x: -10
      },
      {
        opacity: 1,
        x: 0,
        duration: 0.35,
        stagger: 0.03,
        ease: 'power1.out',
        clearProps: 'transform'
      }
    );
  }, containerSelector);

  return () => ctx.revert();
};

/**
 * Animate horizontal progress bars (like top customers or sellers)
 */
export const animateProgressBars = (containerSelector: string | HTMLElement, barSelector = '.wharf-bar-fill') => {
  if (typeof window === 'undefined') return;

  const ctx = gsap.context(() => {
    gsap.fromTo(
      barSelector,
      {
        width: '0%'
      },
      {
        width: (index, target) => target.dataset.targetWidth || '100%',
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out'
      }
    );
  }, containerSelector);

  return () => ctx.revert();
};
