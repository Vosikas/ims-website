/**
 * The first time a browser draws something of a new kind, the screen stands still for a moment while
 * it prepares. This draws one of each kind the logo's scene needs (see lighthouse-scene.ts), so that
 * it happens while the video is still on its way, and not when the lantern lights up. The size, the
 * colours and the place don't matter; that the numbers are no whole pixels does.
 *
 * It runs inside the intro's inline script, where `intro` is the overlay.
 */
export const warmUpScript = `(function () {
  var canvas = intro.querySelector("canvas");
  var c = canvas.getContext("2d");
  if (!c) return;
  var w = canvas.width = innerWidth, h = canvas.height = innerHeight;
  canvas.style.opacity = 0.01;
  function colored(gradient, colors) {
    colors.forEach(function (color, i) { gradient.addColorStop(i / (colors.length - 1), color); });
    return gradient;
  }
  var fading = ["rgba(255,215,105,.95)", "rgba(252,183,20,.5)", "rgba(252,183,20,0)"];
  var day = ["#fffdf6", "#fff0c4", "#fdcb4d", "#fcb714"];
  var book = new Path2D("M100 100l200 10l-5 60l-190 -20zM120 115l80 4l0 8l-80 -5z");
  function night() {
    c.fillStyle = "#1a2553";
    c.fillRect(-9.3, -9.3, w + 20, h + 20);
    c.globalAlpha = 0.7;
    c.fillStyle = colored(c.createLinearGradient(0, 0, w, 0), fading);
    c.beginPath(); c.moveTo(9, 90); c.lineTo(w, 5); c.lineTo(w, 300); c.lineTo(9, 110); c.fill();
    c.fillStyle = colored(c.createRadialGradient(90, 90, 0, 90, 90, 80), fading);
    c.fillRect(10.3, 10.3, 159.4, 159.4);
    c.strokeStyle = "#fcb714";
    c.lineWidth = 7.3;
    c.beginPath(); c.arc(200.2, 200.2, 99.3, 0, 2 * Math.PI); c.stroke();
    c.save(); c.rotate(0.3); c.fillStyle = "#fff"; c.fillRect(150.2, 20.2, 40, 5); c.restore();
    c.globalAlpha = 1;
    c.fill(book, "evenodd");
    c.save(); c.beginPath(); c.rect(110.4, 0, w, h); c.clip(); c.fill(book, "evenodd"); c.restore();
  }
  night();
  [0.5, 1].forEach(function (alpha) {
    c.globalAlpha = alpha;
    c.fillStyle = colored(c.createRadialGradient(90, 90, 0, 90, 90, w), day);
    c.fillRect(0, 0, w, h);
  });
  c.beginPath();
  c.rect(-w, -h, 3 * w, 3 * h);
  c.moveTo(200, 200); c.lineTo(w, 100); c.lineTo(w, 900); c.closePath();
  c.clip("evenodd");
  night();
})();`;
