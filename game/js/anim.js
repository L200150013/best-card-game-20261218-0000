// anim.js — card motion: slide in, flip over, snap, float damage numbers.
// All motion is transform/opacity so it stays smooth on any machine.

const EASE_OUT = 'cubic-bezier(.2,.9,.25,1.15)';

export function slideIn(el, fromY, delay = 0) {
  el.animate(
    [
      { transform: `translateY(${fromY}px) rotate(${fromY > 0 ? 4 : -4}deg)`, opacity: 0 },
      { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
    ],
    { duration: 420, delay, easing: EASE_OUT, fill: 'backwards' },
  );
}

export function flipIn(el, delay = 0) {
  el.animate(
    [
      { transform: 'perspective(700px) rotateY(90deg) scale(.92)' },
      { transform: 'perspective(700px) rotateY(0deg) scale(1)' },
    ],
    { duration: 380, delay, easing: EASE_OUT, fill: 'backwards' },
  );
}

export function snapPop(el, delay = 0) {
  el.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.14)' },
      { transform: 'scale(1)' },
    ],
    { duration: 320, delay, easing: 'ease-out' },
  );
}

export function shake(el) {
  el.animate(
    [
      { transform: 'translateX(0)' },
      { transform: 'translateX(-9px)' },
      { transform: 'translateX(8px)' },
      { transform: 'translateX(-5px)' },
      { transform: 'translateX(0)' },
    ],
    { duration: 380, easing: 'ease-out' },
  );
}

// A floating "-7" that rises off the hurt side's life total.
export function floatDamage(host, text) {
  const el = document.createElement('div');
  el.className = 'damage-float';
  el.textContent = text;
  host.appendChild(el);
  const anim = el.animate(
    [
      { transform: 'translateY(6px) scale(.8)', opacity: 0 },
      { transform: 'translateY(-14px) scale(1.15)', opacity: 1, offset: 0.3 },
      { transform: 'translateY(-52px) scale(1)', opacity: 0 },
    ],
    { duration: 1100, easing: 'ease-out', fill: 'forwards' },
  );
  anim.onfinish = () => el.remove();
}

export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
