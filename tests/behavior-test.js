/*
 * Behavioural regression checks for animated-cover-card.
 * Verifies that the responsive work did not disturb entity handling, service
 * calls, state rendering or the hass update path. Development only.
 *
 *   runBehaviorTests()  ->  {passed, failed, results}
 */

window.runBehaviorTests = function runBehaviorTests() {
  const results = [];
  const check = (name, cond, detail) =>
    results.push({ name, pass: !!cond, detail: detail === undefined ? "" : String(detail) });

  const mount = document.createElement("div");
  mount.style.cssText = "position:fixed;left:-9999px;top:0;width:120px;";
  document.body.appendChild(mount);

  const build = (config, state, attrs) => {
    const card = document.createElement("animated-cover-card");
    card.setConfig({ entity: "cover.test_cover_1", ...config });
    mount.appendChild(card);
    if (state !== null) {
      card.hass = window.HaStub.makeHass([
        { entity_id: "cover.test_cover_1", state, attributes: attrs || {} },
      ]);
    } else {
      card.hass = window.HaStub.makeHass([]); // entity absent
    }
    return card;
  };
  const sr = (card, sel) => card.shadowRoot.querySelector(sel);
  const press = (card, opts = {}) => {
    const btn = sr(card, ".btn");
    const ev = (t) => btn.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true }));
    ev("pointerdown");
    if (opts.cancel) ev("pointercancel");
    if (opts.leave) ev("pointerleave");
    ev("pointerup");
  };

  try {
    /* --- config validation ------------------------------------------- */
    let threw = false;
    try { document.createElement("animated-cover-card").setConfig({}); } catch (e) { threw = true; }
    check("setConfig rejects a missing entity", threw);

    threw = false;
    try { document.createElement("animated-cover-card").setConfig({ entity: "light.x" }); } catch (e) { threw = true; }
    check("setConfig rejects a non-cover entity", threw);

    /* --- state rendering --------------------------------------------- */
    const cases = [
      ["closed", "mdi:curtains-closed", "state-closed", "#b71c1c"],
      ["open", "mdi:curtains", "state-open", "#2e7d32"],
      ["opening", "mdi:curtains", "state-opening", "#ffc107"],
      ["closing", "mdi:curtains", "state-closing", "#f57c00"],
    ];
    for (const [state, icon, cls, color] of cases) {
      const c = build({}, state, { friendly_name: "Cover 1", current_position: 50 });
      check(`${state}: icon`, sr(c, ".icon-wrap > ha-icon").getAttribute("icon") === icon,
        sr(c, ".icon-wrap > ha-icon").getAttribute("icon"));
      check(`${state}: state class`, sr(c, ".btn").classList.contains(cls));
      check(`${state}: icon colour`, sr(c, ".btn").style.getPropertyValue("--icon-color") === color,
        sr(c, ".btn").style.getPropertyValue("--icon-color"));
    }

    for (const state of ["unknown", "unavailable"]) {
      const c = build({}, state, { friendly_name: "Cover 1" });
      check(`${state}: neutral colour`, sr(c, ".btn").style.getPropertyValue("--icon-color") === "#9e9e9e");
      check(`${state}: no state class`,
        !["state-open", "state-closed", "state-opening", "state-closing"]
          .some((k) => sr(c, ".btn").classList.contains(k)));
      check(`${state}: name still shown`, sr(c, ".name").textContent === "Cover 1",
        sr(c, ".name").textContent);
    }

    /* --- missing entity (was a blank tile before) --------------------- */
    const missing = build({ name: "Cover 9" }, null);
    check("missing entity: renders the configured name",
      sr(missing, ".name").textContent === "Cover 9", sr(missing, ".name").textContent);
    check("missing entity: neutral colour",
      sr(missing, ".btn").style.getPropertyValue("--icon-color") === "#9e9e9e");

    const missingNoName = build({}, null);
    check("missing entity without a name: falls back to the entity id",
      sr(missingNoName, ".name").textContent === "cover.test_cover_1",
      sr(missingNoName, ".name").textContent);

    /* --- position readout --------------------------------------------- */
    const partial = build({}, "open", { current_position: 42 });
    check("partial position: shown", sr(partial, ".position").textContent === "42%",
      sr(partial, ".position").textContent);
    check("partial position: class set", sr(partial, ".icon-wrap").classList.contains("show-position"));

    const full = build({}, "open", { current_position: 100 });
    check("fully open: position hidden", !sr(full, ".icon-wrap").classList.contains("show-position"));

    const movingPos = build({}, "closing", { current_position: 100 });
    check("moving at 100%: position still shown",
      sr(movingPos, ".icon-wrap").classList.contains("show-position"));

    const noPos = build({}, "open", {});
    check("no position attribute: nothing shown",
      !sr(noPos, ".icon-wrap").classList.contains("show-position"));

    /* --- state text --------------------------------------------------- */
    const openingText = build({ name: "Cover 1" }, "opening", { current_position: 20 });
    check("opening: default state text", sr(openingText, ".name").textContent === "Opening…",
      sr(openingText, ".name").textContent);

    const noStateText = build({ name: "Cover 1", show_state_text: false }, "opening", {});
    check("show_state_text false: name kept", sr(noStateText, ".name").textContent === "Cover 1",
      sr(noStateText, ".name").textContent);

    const customText = build({ name: "Cover 1", opening_text: "Up" }, "opening", {});
    check("custom opening_text honoured", sr(customText, ".name").textContent === "Up",
      sr(customText, ".name").textContent);

    /* --- colour overrides ---------------------------------------------- */
    const custom = build({ color_open: "#123456" }, "open", {});
    check("color_open override applied",
      sr(custom, ".btn").style.getPropertyValue("--icon-color") === "#123456");

    /* --- font config ---------------------------------------------------- */
    const bigFont = build({ font_size: 24 }, "closed", {});
    check("font_size 24 -> --name-scale 2",
      sr(bigFont, ".btn").style.getPropertyValue("--name-scale") === "2",
      sr(bigFont, ".btn").style.getPropertyValue("--name-scale"));
    const defFont = build({}, "closed", {});
    check("default font -> --name-scale 1",
      sr(defFont, ".btn").style.getPropertyValue("--name-scale") === "1");
    const fam = build({ font_family: "Georgia, serif" }, "closed", {});
    check("font_family applied",
      sr(fam, ".btn").style.getPropertyValue("--name-font-family") === "Georgia, serif");

    /* --- service calls --------------------------------------------------- */
    window.HaStub.clearServiceLog();
    const tap = build({}, "closed", {});
    press(tap);
    let log = window.HaStub.getServiceLog();
    check("tap calls cover.toggle",
      log.length === 1 && log[0].domain === "cover" && log[0].service === "toggle",
      JSON.stringify(log));
    check("tap targets the configured entity",
      log[0] && log[0].data.entity_id === "cover.test_cover_1");

    window.HaStub.clearServiceLog();
    const cancelled = build({}, "closed", {});
    press(cancelled, { cancel: true });
    check("pointercancel (scroll) does not toggle",
      window.HaStub.getServiceLog().length === 0,
      JSON.stringify(window.HaStub.getServiceLog()));

    window.HaStub.clearServiceLog();
    const left = build({}, "closed", {});
    press(left, { leave: true });
    check("pointer leaving the card does not toggle",
      window.HaStub.getServiceLog().length === 0,
      JSON.stringify(window.HaStub.getServiceLog()));

    /* --- more-info ------------------------------------------------------- */
    const info = build({}, "closed", {});
    let gotInfo = null;
    document.addEventListener("hass-more-info", (e) => (gotInfo = e), { once: true });
    info._showMoreInfo();
    check("long press dispatches hass-more-info", !!gotInfo);
    check("more-info carries the entity id",
      gotInfo && gotInfo.detail && gotInfo.detail.entityId === "cover.test_cover_1");

    /* --- hass update path -------------------------------------------------- */
    const live = build({}, "closed", { friendly_name: "Cover 1" });
    check("initial render is closed", sr(live, ".btn").classList.contains("state-closed"));
    live.hass = window.HaStub.makeHass([
      { entity_id: "cover.test_cover_1", state: "open", attributes: { friendly_name: "Cover 1", current_position: 100 } },
    ]);
    check("set hass switches to open", sr(live, ".btn").classList.contains("state-open"));
    check("set hass clears the old state class", !sr(live, ".btn").classList.contains("state-closed"));
    live.hass = window.HaStub.makeHass([
      { entity_id: "cover.test_cover_1", state: "closing", attributes: { friendly_name: "Cover 1", current_position: 60 } },
    ]);
    check("set hass switches to closing", sr(live, ".btn").classList.contains("state-closing"));
    check("closing shows the position", sr(live, ".position").textContent === "60%",
      sr(live, ".position").textContent);
    check("closing shows the down badge",
      sr(live, ".badge ha-icon").getAttribute("icon") === "mdi:arrow-down-bold");

    /* --- card sizing API ---------------------------------------------------- */
    const api = build({}, "closed", {});
    check("getCardSize returns 2", api.getCardSize() === 2, api.getCardSize());
    const go = api.getGridOptions && api.getGridOptions();
    check("getGridOptions present", !!go, JSON.stringify(go));
    check("getGridOptions is four-across", go && go.columns === 3 && go.rows === 2, JSON.stringify(go));
    check("getLayoutOptions present (older HA)", !!(api.getLayoutOptions && api.getLayoutOptions()));

    /* --- editor ------------------------------------------------------------- */
    check("editor element is registered", !!customElements.get("animated-cover-card-editor"));
    check("getConfigElement returns the editor",
      customElements.get("animated-cover-card").getConfigElement().tagName.toLowerCase()
        === "animated-cover-card-editor");
  } finally {
    mount.remove();
  }

  const failed = results.filter((r) => !r.pass);
  return { passed: results.length - failed.length, failed: failed.length, failures: failed, results };
};
