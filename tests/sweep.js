/*
 * Viewport sweep driver. Loads the harness in a same-origin iframe sized to
 * each device width, so viewport media queries and layout resolve exactly as
 * they would on a device that size, and collects harness.audit() for each
 * combination. Development only.
 *
 * Usage from the console / automation:
 *   runSweep({version: "fixed"}).then(r => console.log(r))
 */
window.SWEEP_SIZES = [
  ["phone", 320, 568], ["phone", 360, 640], ["phone", 375, 667],
  ["phone", 390, 844], ["phone", 412, 915], ["phone", 430, 932],
  ["tablet", 600, 960], ["tablet", 768, 1024], ["tablet", 800, 1280],
  ["tablet", 1024, 1366], ["tablet-landscape", 1024, 768], ["tablet-landscape", 1366, 1024],
  ["desktop", 1280, 720], ["desktop", 1366, 768], ["desktop", 1440, 900],
  ["desktop", 1920, 1080], ["desktop", 2560, 1440],
];

window.SWEEP_CASES = [
  { scenario: "grid", names: "short", state: "mixed" },
  { scenario: "grid", names: "long", state: "closed" },
  { scenario: "columns", names: "short", state: "mixed" },
  { scenario: "narrow", names: "mixed", state: "mixed" },
  { scenario: "stacks", names: "long", state: "mixed" },
  { scenario: "sections", names: "long", state: "mixed" },
  { scenario: "states", names: "mixed", state: "mixed" },
];

// Deliberately not requestAnimationFrame: a headless or hidden browser pane
// stops compositing, and rAF callbacks then never run.
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

window.runSweep = async function runSweep({ version = "fixed", theme = "dark" } = {}) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;left:-99999px;top:0;border:0;";
  document.body.appendChild(frame);

  const results = [];
  try {
    for (const [klass, w, h] of window.SWEEP_SIZES) {
      frame.style.width = w + "px";
      frame.style.height = h + "px";
      for (const c of window.SWEEP_CASES) {
        await new Promise((res, rej) => {
          frame.onload = res;
          frame.onerror = rej;
          frame.src = `./harness.html?v=${version}&_=${w}x${h}-${c.scenario}`;
        });
        const win = frame.contentWindow;
        // The card element is defined by a script the harness appends, so wait
        // for the custom element rather than assuming it is ready on load.
        for (let i = 0; i < 100 && !win.harness; i++) await delay(20);
        win.harness.set({ ...c, theme, hideBar: true });
        // Force a synchronous layout, then let styles settle.
        void win.document.body.offsetHeight;
        await delay(20);
        const audit = win.harness.audit();
        results.push({
          klass, size: `${w}x${h}`, ...c,
          cards: audit.cards,
          docOverflow: audit.docOverflow,
          problems: audit.problems,
        });
      }
    }
  } finally {
    frame.remove();
  }

  const failing = results.filter((r) => r.problems.length || r.docOverflow > 0);
  return {
    version,
    combinations: results.length,
    clean: results.length - failing.length,
    failing: failing.map((r) => ({
      size: r.size, scenario: r.scenario, names: r.names,
      docOverflow: r.docOverflow,
      problems: r.problems.slice(0, 6),
      more: Math.max(0, r.problems.length - 6),
    })),
  };
};
