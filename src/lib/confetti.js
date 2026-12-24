// Confetti for an offer. The small library that draws it is loaded only when it is needed for the first time.
//   celebrate(place, canvas)
//   place    { left, top, width } of the thing it should come from, or nothing for the middle
//   canvas   where to draw. A pop-up needs its own, because it stands in front of everything else.
export async function celebrate(place, canvas) {
  var origin = { x: 0.5, y: 0.5 };
  if (place) {
    origin.x = (place.left + place.width / 2) / window.innerWidth;
    origin.y = Math.min(0.85, (place.top + 60) / window.innerHeight);
  }

  try {
    var library = await import("canvas-confetti");
    var confetti = library.default;
    if (canvas) {
      confetti = library.default.create(canvas, { resize: true });
    }
    var look = {
      origin: origin,
      colors: ["#4a66f0", "#8299ff", "#ffb547", "#4ade9c", "#ffffff"],
      disableForReducedMotion: true, // people who asked for less motion get none
      zIndex: 60,
    };
    confetti(Object.assign({}, look, { particleCount: 90, spread: 75, startVelocity: 42 }));
    confetti(Object.assign({}, look, { particleCount: 50, spread: 120, startVelocity: 28, scalar: 0.8 }));
  } catch (err) {
    // No confetti, no problem
  }
}
