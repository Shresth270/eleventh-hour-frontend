import { useEffect, useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { useTheme } from "@/context/ThemeContext.jsx";

// The animated background: a faint grid with small pulses of light running along its lines,
// like mails moving through the system. A dot lights up each time a pulse passes a crossing,
// and dots near the mouse glow.
//
//   quiet      true = fewer pulses, no mouse glow, about 30 frames a second (used inside the app)
//   className  where and how big (for example "fixed inset-0 -z-10")
//
// Cheap to run: the grid is drawn once into a hidden canvas and copied each frame;
// only the pulses and lit dots are drawn live. The browser pauses it when the tab is hidden.
// With reduced motion, only the still grid is drawn.

var CELL = 56; // grid spacing in CSS pixels
var MOUSE_RADIUS = 150;

function readPalette() {
  var styles = getComputedStyle(document.documentElement);
  function read(name, fallback) {
    var value = styles.getPropertyValue(name).trim();
    return value || fallback;
  }
  return {
    grid: read("--live-grid", "148, 160, 190"),
    gridAlpha: parseFloat(read("--live-grid-alpha", "0.07")),
    signal: read("--live-signal", "120, 145, 255"),
    amber: read("--live-amber", "255, 181, 71"),
    strength: parseFloat(read("--live-strength", "1")),
  };
}

function rgba(rgb, alpha) {
  return "rgba(" + rgb + ", " + alpha + ")";
}

// A pulse runs along one grid line. startAnywhere = place it mid-screen (used at start-up).
function makePulse(width, height, startAnywhere) {
  var horizontal = Math.random() < 0.55;
  var direction = Math.random() < 0.5 ? 1 : -1;
  var pulse = {
    horizontal: horizontal,
    direction: direction,
    speed: 60 + Math.random() * 120,
    length: 80 + Math.random() * 120,
    amber: Math.random() < 0.18,
    x: 0,
    y: 0,
  };

  if (horizontal) {
    pulse.y = Math.floor(Math.random() * (Math.floor(height / CELL) + 1)) * CELL;
    if (startAnywhere) {
      pulse.x = Math.random() * width;
    } else if (direction > 0) {
      pulse.x = -Math.random() * 300;
    } else {
      pulse.x = width + Math.random() * 300;
    }
  } else {
    pulse.x = Math.floor(Math.random() * (Math.floor(width / CELL) + 1)) * CELL;
    if (startAnywhere) {
      pulse.y = Math.random() * height;
    } else if (direction > 0) {
      pulse.y = -Math.random() * 300;
    } else {
      pulse.y = height + Math.random() * 300;
    }
  }
  return pulse;
}

function isGone(pulse, width, height) {
  if (pulse.horizontal) {
    if (pulse.direction > 0) {
      return pulse.x - pulse.length > width;
    }
    return pulse.x + pulse.length < 0;
  }
  if (pulse.direction > 0) {
    return pulse.y - pulse.length > height;
  }
  return pulse.y + pulse.length < 0;
}

export default function LiveBackground(props) {
  var canvasRef = useRef(null);
  var controlsRef = useRef(null);
  var reduce = useReducedMotion();
  var themeInfo = useTheme();
  var quiet = props.quiet === true;

  useEffect(
    function () {
      var canvas = canvasRef.current;
      if (!canvas) {
        return undefined;
      }
      var ctx = canvas.getContext("2d");
      var still = document.createElement("canvas");
      var stillCtx = still.getContext("2d");

      var palette = readPalette();
      var width = 0;
      var height = 0;
      var dpr = 1;
      var cols = 0;
      var rows = 0;
      var flashes = new Float32Array(0);
      var flashIsAmber = new Uint8Array(0);
      var pulses = [];
      var mouse = { x: 0, y: 0, active: false };
      var frameId = 0;
      var lastTime = 0;
      var sinceDraw = 0;

      function drawStill() {
        stillCtx.setTransform(1, 0, 0, 1, 0, 0);
        stillCtx.clearRect(0, 0, still.width, still.height);
        stillCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

        stillCtx.strokeStyle = rgba(palette.grid, palette.gridAlpha);
        stillCtx.lineWidth = 1 / dpr;
        stillCtx.beginPath();
        for (var c = 0; c <= cols; c++) {
          stillCtx.moveTo(c * CELL + 0.5 / dpr, 0);
          stillCtx.lineTo(c * CELL + 0.5 / dpr, height);
        }
        for (var r = 0; r <= rows; r++) {
          stillCtx.moveTo(0, r * CELL + 0.5 / dpr);
          stillCtx.lineTo(width, r * CELL + 0.5 / dpr);
        }
        stillCtx.stroke();

        stillCtx.fillStyle = rgba(palette.grid, palette.gridAlpha * 2.2);
        for (var cx = 0; cx <= cols; cx++) {
          for (var cy = 0; cy <= rows; cy++) {
            stillCtx.fillRect(cx * CELL - 1, cy * CELL - 1, 2, 2);
          }
        }
      }

      function setup() {
        var rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
          return;
        }
        width = rect.width;
        height = rect.height;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        still.width = canvas.width;
        still.height = canvas.height;

        cols = Math.ceil(width / CELL);
        rows = Math.ceil(height / CELL);
        flashes = new Float32Array((cols + 1) * (rows + 1));
        flashIsAmber = new Uint8Array((cols + 1) * (rows + 1));

        var count = Math.round((width * height) / (quiet ? 230000 : 110000));
        count = Math.max(3, Math.min(count, quiet ? 6 : 14));
        pulses = [];
        for (var i = 0; i < count; i++) {
          pulses.push(makePulse(width, height, true));
        }

        drawStill();
        drawFrame(0);
      }

      function lightNode(col, row, amber) {
        if (col < 0 || row < 0 || col > cols || row > rows) {
          return;
        }
        var index = row * (cols + 1) + col;
        flashes[index] = 1;
        flashIsAmber[index] = amber ? 1 : 0;
      }

      function movePulse(pulse, dt) {
        var step = pulse.direction * pulse.speed * dt;
        var before;
        var after;
        if (pulse.horizontal) {
          before = pulse.x;
          pulse.x = pulse.x + step;
          after = pulse.x;
        } else {
          before = pulse.y;
          pulse.y = pulse.y + step;
          after = pulse.y;
        }

        // Did the head pass a grid crossing this frame?
        var cellBefore = Math.floor(before / CELL);
        var cellAfter = Math.floor(after / CELL);
        if (cellBefore !== cellAfter) {
          var crossed = pulse.direction > 0 ? cellAfter : cellBefore;
          if (pulse.horizontal) {
            lightNode(crossed, Math.round(pulse.y / CELL), pulse.amber);
          } else {
            lightNode(Math.round(pulse.x / CELL), crossed, pulse.amber);
          }
        }
      }

      function drawPulse(pulse) {
        var colour = pulse.amber ? palette.amber : palette.signal;
        var alpha = 0.85 * palette.strength;
        var tailX = pulse.x;
        var tailY = pulse.y;
        if (pulse.horizontal) {
          tailX = pulse.x - pulse.direction * pulse.length;
        } else {
          tailY = pulse.y - pulse.direction * pulse.length;
        }

        var trail = ctx.createLinearGradient(tailX, tailY, pulse.x, pulse.y);
        trail.addColorStop(0, rgba(colour, 0));
        trail.addColorStop(1, rgba(colour, alpha));
        ctx.strokeStyle = trail;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(pulse.x, pulse.y);
        ctx.stroke();

        var glow = ctx.createRadialGradient(pulse.x, pulse.y, 0, pulse.x, pulse.y, 10);
        glow.addColorStop(0, rgba(colour, alpha * 0.55));
        glow.addColorStop(1, rgba(colour, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(pulse.x - 10, pulse.y - 10, 20, 20);

        ctx.fillStyle = rgba(colour, alpha);
        ctx.beginPath();
        ctx.arc(pulse.x, pulse.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      function drawFlashes(dt) {
        var fade = Math.exp(-dt * 2.2);
        for (var row = 0; row <= rows; row++) {
          for (var col = 0; col <= cols; col++) {
            var index = row * (cols + 1) + col;
            var value = flashes[index];
            if (value < 0.02) {
              continue;
            }
            var colour = flashIsAmber[index] ? palette.amber : palette.signal;
            ctx.fillStyle = rgba(colour, value * 0.9 * palette.strength);
            ctx.beginPath();
            ctx.arc(col * CELL, row * CELL, 1.4 + value * 1.6, 0, Math.PI * 2);
            ctx.fill();
            flashes[index] = value * fade;
          }
        }
      }

      function drawMouseGlow() {
        if (!mouse.active || quiet) {
          return;
        }
        var firstCol = Math.max(0, Math.floor((mouse.x - MOUSE_RADIUS) / CELL));
        var lastCol = Math.min(cols, Math.ceil((mouse.x + MOUSE_RADIUS) / CELL));
        var firstRow = Math.max(0, Math.floor((mouse.y - MOUSE_RADIUS) / CELL));
        var lastRow = Math.min(rows, Math.ceil((mouse.y + MOUSE_RADIUS) / CELL));
        for (var col = firstCol; col <= lastCol; col++) {
          for (var row = firstRow; row <= lastRow; row++) {
            var dx = col * CELL - mouse.x;
            var dy = row * CELL - mouse.y;
            var distance = Math.sqrt(dx * dx + dy * dy);
            if (distance >= MOUSE_RADIUS) {
              continue;
            }
            var t = 1 - distance / MOUSE_RADIUS;
            ctx.fillStyle = rgba(palette.signal, t * t * 0.6 * palette.strength);
            ctx.beginPath();
            ctx.arc(col * CELL, row * CELL, 1.2 + t * 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      function drawFrame(dt) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(still, 0, 0);
        if (reduce) {
          return;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        for (var i = 0; i < pulses.length; i++) {
          movePulse(pulses[i], dt);
          if (isGone(pulses[i], width, height)) {
            pulses[i] = makePulse(width, height, false);
          }
        }
        drawFlashes(dt);
        drawMouseGlow();
        for (var j = 0; j < pulses.length; j++) {
          drawPulse(pulses[j]);
        }
      }

      function loop(time) {
        if (lastTime === 0) {
          lastTime = time;
        }
        var dt = Math.min((time - lastTime) / 1000, 0.05);
        lastTime = time;
        sinceDraw = sinceDraw + dt;

        // Quiet mode draws about 30 times a second instead of 60
        if (!quiet || sinceDraw >= 1 / 30) {
          drawFrame(Math.min(sinceDraw, 0.05));
          sinceDraw = 0;
        }
        frameId = requestAnimationFrame(loop);
      }

      function onPointerMove(event) {
        if (event.pointerType !== "mouse") {
          return;
        }
        var rect = canvas.getBoundingClientRect();
        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;
        mouse.active = true;
      }

      function onPointerLeave() {
        mouse.active = false;
      }

      // Lets the theme switch repaint the grid in the new colours straight away
      controlsRef.current = {
        refreshColours: function () {
          palette = readPalette();
          drawStill();
          drawFrame(0);
        },
      };

      var observer = new ResizeObserver(function () {
        setup();
      });
      observer.observe(canvas);

      if (!reduce) {
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onPointerLeave);
        frameId = requestAnimationFrame(loop);
      }

      return function () {
        cancelAnimationFrame(frameId);
        observer.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        document.documentElement.removeEventListener("pointerleave", onPointerLeave);
        controlsRef.current = null;
      };
    },
    [quiet, reduce]
  );

  // Runs during the theme switch itself, before the switch animation takes its picture
  useLayoutEffect(
    function () {
      if (controlsRef.current) {
        controlsRef.current.refreshColours();
      }
    },
    [themeInfo.theme]
  );

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={"pointer-events-none " + (props.className || "")}
      style={{
        WebkitMaskImage: "radial-gradient(ellipse 85% 80% at 50% 40%, #000 35%, transparent 100%)",
        maskImage: "radial-gradient(ellipse 85% 80% at 50% 40%, #000 35%, transparent 100%)",
      }}
    />
  );
}
