// A deterministic point cloud, rendered only on resize or a theme change.
(() => {
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { sin, cos, PI } = Math;
  function render() {
    const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    if (!size) return;
    canvas.width = size;
    canvas.height = Math.round(size / 1.22);
    const light = document.documentElement.dataset.theme === "light";
    const scale = size / 720;
    ctx.setTransform(scale, 0, 0, scale, size / 2, canvas.height / 2);
    let seed = 41;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const dot = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, PI * 2);
      ctx.fill();
    };
    function glow(x, y, r, hue, strength) {
      const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
      fill.addColorStop(0, 'hsla(' + hue + ',100%,58%,' + strength + ')');
      fill.addColorStop(1, 'hsla(' + hue + ',100%,52%,0)');
      ctx.fillStyle = fill;
      dot(x, y, r);
    }
    glow(-57,-42,227,220,.19);
    glow(77,48,215,252,.19);
    ctx.fillStyle = light ? "#3852db" : "#9ebdff";
    for (let n=0; n<1500; n++) {
      const x = (random()-.5)*710, y = (random()-.5)*572;
      ctx.globalAlpha = random() * Math.max(0, 1 - Math.hypot(x/360,y/290));
      dot(x,y,random()*.95+.23);
    }
    ctx.globalAlpha = 1;
    function orbit(rx, ry, angle, phase) {
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0,0,rx,ry,0,0,PI*2);
      ctx.lineWidth = .8;
      ctx.strokeStyle = light ? "#587fde66" : "#88acff61";
      ctx.stroke();
      for (const a of phase) {
        const x=cos(a)*rx, y=sin(a)*ry;
        glow(x,y,14,220,.65);
        ctx.fillStyle = light ? "#3059e0" : "#c3dbff";
        dot(x,y,2.8);
      }
      ctx.restore();
    }
    orbit(309,113,-.42,[.2,2.8,5.73]);
    orbit(273,157,.78,[.53,3.26]);
    ctx.rotate(-.36);
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    // Project rippling latitude rings. Depth controls particle brightness.
    const palette = Array.from({length:65}, (_,i) =>
      'hsl(' + (207+i*.8) + ',100%,' + (light ? 45 : 65) + '%)');
    for (let row=0; row<=140; row++) {
      const t = (row/140-.5)*PI;
      const count = Math.ceil(275*cos(t));
      for (let i=0; i<count; i++) {
        const u = i/count*PI*2 + row*.001;
        const lat = t + cos(t)*(.28*sin(2*u+3*t) + .12*sin(4*u-5*t));
        const r = 193 + 20*cos(t)*sin(3*u+4*t) + 11*cos(6*t-2*u)*cos(t);
        const x = r*cos(lat)*cos(u);
        const z = r*cos(lat)*sin(u);
        const y = r*sin(lat);
        const screenY = y*.91 - z*.415;
        const depth = (y*.415+z*.91)/215;
        const dust = random() < .055 ? random()*22 : .45;
        const weight = .52 + .48*sin(3*u+5*t);
        const brightness = (.45+.32*depth+.18*weight) * (.48 + .65*random());
        ctx.globalAlpha = Math.min(1,brightness);
        const band = Math.min(64,Math.max(0,Math.floor(32 + x*.108 + screenY*.063 + 7*sin(3*t))));
        ctx.fillStyle = palette[band];
        dot(x+(random()-.5)*dust, screenY+(random()-.5)*dust, .63+.43*weight+.35*depth+random()*.36);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
  let frame;
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  }
  new ResizeObserver(schedule).observe(canvas.parentElement);
  new MutationObserver(schedule).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(pointer: fine)").matches) {
    const hero = canvas.closest(".hero");
    hero.addEventListener("pointermove", event => {
      const bounds = hero.getBoundingClientRect();
      canvas.style.translate = ((event.clientX/bounds.width-.5)*18) + "px " +
        (((event.clientY-bounds.top)/bounds.height-.5)*15) + "px";
    });
    hero.addEventListener("pointerleave", () => canvas.style.translate = "0 0");
  }
})();
