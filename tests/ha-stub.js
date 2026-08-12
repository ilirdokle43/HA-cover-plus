/*
 * Minimal stand-ins for the Home Assistant frontend pieces the card touches.
 * Development harness only -- never shipped in the card bundle.
 */

/* ---------------------------------------------------------------- ha-icon */

// Real Material Design Icons path data (from @mdi/js), so screenshots taken
// through this harness match what Home Assistant actually renders.
const ICON_SHAPES = {
  "mdi:curtains":
    "M23 3H1V1H23V3M2 22H6C6 19 4 17 4 17C10 13 11 4 11 4H2V22M22 4H13C13 4 14 13 20 17C20 17 18 19 18 22H22V4Z",
  "mdi:curtains-closed":
    "M23 3H1V1H23V3M2 22H11V4H2V22M22 4H13V22H22V4Z",
  "mdi:arrow-up-bold":
    "M15,20H9V12H4.16L12,4.16L19.84,12H15V20Z",
  "mdi:arrow-down-bold":
    "M9,4H15V12H19.84L12,19.84L4.16,12H9V4Z",
  "mdi:help-circle-outline":
    "M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z",
};

class HaIconStub extends HTMLElement {
  static get observedAttributes() {
    return ["icon"];
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `
        <style>
          :host {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: var(--mdc-icon-size, 24px);
            height: var(--mdc-icon-size, 24px);
            flex-shrink: 0;
          }
          svg { width: 100%; height: 100%; fill: currentColor; display: block; }
        </style>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>`;
      this._svg = root.querySelector("svg");
      this._path = root.querySelector("path");
    }
    this._paint();
  }

  attributeChangedCallback() {
    if (this._svg) this._paint();
  }

  _paint() {
    const name = this.getAttribute("icon") || "";
    const d = ICON_SHAPES[name];
    this._path.setAttribute("d", d || "");
    this._svg.style.visibility = d ? "visible" : "hidden";
  }
}

customElements.define("ha-icon", HaIconStub);

/* ------------------------------------------------------------------- hass */

let serviceLog = [];

function makeState(entityId, state, attrs) {
  return {
    entity_id: entityId,
    state,
    attributes: { friendly_name: entityId, ...attrs },
    last_changed: "2026-01-01T00:00:00Z",
  };
}

/**
 * Builds a fresh hass object. Every call produces new state objects so the
 * card's `stateObj === this._lastStateObj` short-circuit does not swallow it.
 */
function makeHass(entities) {
  const states = {};
  for (const e of entities) {
    states[e.entity_id] = makeState(e.entity_id, e.state, e.attributes || {});
  }
  return {
    states,
    themes: { darkMode: document.documentElement.dataset.theme === "dark" },
    callService(domain, service, data) {
      serviceLog.push({ domain, service, data });
      window.dispatchEvent(
        new CustomEvent("stub-service-call", { detail: { domain, service, data } })
      );
      return Promise.resolve();
    },
  };
}

window.HaStub = { makeHass, makeState, getServiceLog: () => serviceLog, clearServiceLog: () => (serviceLog = []) };
