const CARD_VERSION = "1.0.1";

console.info(
  `%c ANIMATED-COVER-CARD %c v${CARD_VERSION} `,
  "color: white; background: #2e7d32; font-weight: 700; border-radius: 3px 0 0 3px;",
  "color: #2e7d32; background: white; font-weight: 700; border-radius: 0 3px 3px 0;"
);

const DEFAULT_COLORS = {
  closed: "#b71c1c",
  open: "#2e7d32",
  opening: "#ffc107",
  closing: "#f57c00",
};

function colorToRgbTriplet(color) {
  const el = document.createElement("span");
  el.style.color = color;
  document.body.appendChild(el);
  const computed = getComputedStyle(el).color;
  document.body.removeChild(el);
  const m = computed.match(/\d+/g);
  return m ? m.slice(0, 3).join(",") : null;
}

class AnimatedCoverCard extends HTMLElement {
  static getStubConfig(hass) {
    const entity = Object.keys(hass.states).find((e) => e.startsWith("cover."));
    return { entity: entity || "cover.example", name: "" };
  }

  static getConfigElement() {
    return document.createElement("animated-cover-card-editor");
  }

  setConfig(config) {
    if (!config.entity || !config.entity.startsWith("cover.")) {
      throw new Error("animated-cover-card: 'entity' must be a cover.* entity");
    }
    this._config = { ...config };
    this._glowComputed = false;
    this._lastStateObj = null;
    if (!this.shadowRoot) this._buildDom();
  }

  set hass(hass) {
    this._hass = hass;
    const stateObj = hass.states[this._config.entity];
    if (!stateObj || stateObj === this._lastStateObj) return;
    this._lastStateObj = stateObj;
    this._update(stateObj);
  }

  getCardSize() {
    return 1;
  }

  _buildDom() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host { display: block; }
        .btn {
          --font-scale: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          width: 100%;
          height: 100%;
          aspect-ratio: 1 / 1;
          padding: 10px;
          box-sizing: border-box;
          border-radius: 18px;
          background: var(--ha-card-background, var(--card-background-color, #1c1c1e));
          box-shadow: 0 1px 2px rgba(0,0,0,0.3);
          cursor: pointer;
          user-select: none;
          -webkit-user-select: none;
          transition: transform 0.12s ease, box-shadow 0.6s ease;
          --icon-color: #b71c1c;
        }
        .btn:active { transform: scale(0.94); }

        .icon-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .icon-wrap ha-icon {
          --mdc-icon-size: 40px;
          color: var(--icon-color);
          transition: color 0.4s ease;
        }

        .badge {
          display: none;
          position: absolute;
          top: -4px;
          right: -12px;
          width: 18px;
          height: 18px;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--ha-card-background, var(--card-background-color, #1c1c1e));
          box-shadow: 0 0 0 1px rgba(255,255,255,0.08);
        }
        .badge ha-icon {
          --mdc-icon-size: 14px;
        }
        .state-opening .badge, .state-closing .badge {
          display: flex;
        }
        .state-opening .badge ha-icon {
          color: var(--color-opening);
          animation: bounceUp 0.7s ease-in-out infinite;
        }
        .state-closing .badge ha-icon {
          color: var(--color-closing);
          animation: bounceDown 0.7s ease-in-out infinite;
        }

        .position {
          display: none;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 10px;
          font-weight: 700;
          line-height: 1;
          color: #fff;
          background: transparent;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.85);
          pointer-events: none;
          white-space: nowrap;
        }
        .show-position .position {
          display: block;
        }

        .name {
          font-size: calc(var(--name-font-size, 12px) * var(--font-scale, 1));
          font-family: var(--name-font-family, inherit);
          font-weight: 500;
          color: var(--primary-text-color, #e5e5e7);
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
          transition: color 0.3s ease;
        }
        .state-opening .name { color: var(--color-opening); }
        .state-closing .name { color: var(--color-closing); }

        .state-opening .icon-wrap > ha-icon,
        .state-closing .icon-wrap > ha-icon {
          animation: iconPulse 0.85s ease-in-out infinite;
        }

        .state-open {
          animation: cardGlowOpen 4s ease-in-out infinite;
        }

        .state-closed {
          animation: cardGlowClosed 5s ease-in-out infinite;
        }

        .state-open .icon-wrap > ha-icon {
          animation: iconSwayOpen 4s ease-in-out infinite;
        }

        .state-closed .icon-wrap > ha-icon {
          animation: iconBreatheClosed 5s ease-in-out infinite;
        }

        @keyframes iconPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.16); }
        }

        @keyframes bounceUp {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        @keyframes bounceDown {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(4px); }
        }

        @keyframes cardGlowOpen {
          0%, 100% { box-shadow: 0 1px 2px rgba(0,0,0,0.3), 0 0 0 rgba(var(--glow-open-rgb, 46,125,50),0); }
          50% { box-shadow: 0 1px 2px rgba(0,0,0,0.3), 0 0 10px rgba(var(--glow-open-rgb, 46,125,50),0.45); }
        }

        @keyframes cardGlowClosed {
          0%, 100% { box-shadow: 0 1px 2px rgba(0,0,0,0.3), 0 0 0 rgba(var(--glow-closed-rgb, 183,28,28),0); }
          50% { box-shadow: 0 1px 2px rgba(0,0,0,0.3), 0 0 8px rgba(var(--glow-closed-rgb, 183,28,28),0.35); }
        }

        @keyframes iconSwayOpen {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-6deg); }
          75% { transform: rotate(6deg); }
        }

        @keyframes iconBreatheClosed {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.06); }
        }

        @media (max-width: 600px) {
          .btn { --font-scale: 0.82; }
        }
      </style>
      <div class="btn">
        <div class="icon-wrap">
          <ha-icon></ha-icon>
          <div class="badge"><ha-icon></ha-icon></div>
          <div class="position"></div>
        </div>
        <div class="name"></div>
      </div>
    `;

    this._els = {
      btn: root.querySelector(".btn"),
      iconWrap: root.querySelector(".icon-wrap"),
      position: root.querySelector(".position"),
      icon: root.querySelector(".icon-wrap > ha-icon"),
      badgeIcon: root.querySelector(".badge ha-icon"),
      name: root.querySelector(".name"),
    };

    this._pressTimer = null;
    this._longPressed = false;

    const startPress = (ev) => {
      ev.preventDefault();
      this._longPressed = false;
      this._pressTimer = setTimeout(() => {
        this._longPressed = true;
        this._showMoreInfo();
      }, 500);
    };
    const endPress = () => {
      clearTimeout(this._pressTimer);
      if (!this._longPressed) this._callService("toggle");
    };
    const cancelPress = () => clearTimeout(this._pressTimer);

    this._els.btn.addEventListener("pointerdown", startPress);
    this._els.btn.addEventListener("pointerup", endPress);
    this._els.btn.addEventListener("pointerleave", cancelPress);
    this._els.btn.addEventListener("pointercancel", cancelPress);
  }

  _callService(service) {
    if (!this._hass) return;
    this._hass.callService("cover", service, { entity_id: this._config.entity });
  }

  _showMoreInfo() {
    const event = new Event("hass-more-info", { bubbles: true, composed: true });
    event.detail = { entityId: this._config.entity };
    this.dispatchEvent(event);
  }

  _update(stateObj) {
    const attrs = stateObj.attributes || {};
    const name = this._config.name || attrs.friendly_name || this._config.entity;
    const state = stateObj.state;

    const showStateText = this._config.show_state_text !== false;
    const labels = showStateText
      ? {
          opening: this._config.opening_text || "Openingâ€¦",
          closing: this._config.closing_text || "Closingâ€¦",
        }
      : {};
    this._els.name.textContent = labels[state] || name;

    this._els.icon.setAttribute(
      "icon",
      state === "closed" ? "mdi:curtains-closed" : "mdi:curtains"
    );
    this._els.badgeIcon.setAttribute(
      "icon",
      state === "opening" ? "mdi:arrow-up-bold" : state === "closing" ? "mdi:arrow-down-bold" : ""
    );

    const position = attrs.current_position;
    const isMoving = state === "opening" || state === "closing";
    const showPosition =
      typeof position === "number" && (isMoving || (position > 0 && position < 100));
    this._els.iconWrap.classList.toggle("show-position", showPosition);
    this._els.position.textContent = showPosition ? `${Math.round(position)}%` : "";

    this._els.btn.classList.remove("state-open", "state-closed", "state-opening", "state-closing");
    if (["open", "closed", "opening", "closing"].includes(state)) {
      this._els.btn.classList.add(`state-${state}`);
    }

    const colors = {
      closed: this._config.color_closed || DEFAULT_COLORS.closed,
      open: this._config.color_open || DEFAULT_COLORS.open,
      opening: this._config.color_opening || DEFAULT_COLORS.opening,
      closing: this._config.color_closing || DEFAULT_COLORS.closing,
    };

    this._els.btn.style.setProperty("--icon-color", colors[state] || "#9e9e9e");
    this._els.btn.style.setProperty("--color-opening", colors.opening);
    this._els.btn.style.setProperty("--color-closing", colors.closing);
    this._els.btn.style.setProperty("--name-font-family", this._config.font_family || "inherit");
    this._els.btn.style.setProperty(
      "--name-font-size",
      (this._config.font_size || 12) + "px"
    );

    if (!this._glowComputed) {
      this._glowComputed = true;
      const openRgb = colorToRgbTriplet(colors.open);
      const closedRgb = colorToRgbTriplet(colors.closed);
      if (openRgb) this._els.btn.style.setProperty("--glow-open-rgb", openRgb);
      if (closedRgb) this._els.btn.style.setProperty("--glow-closed-rgb", closedRgb);
    }
  }
}

customElements.define("animated-cover-card", AnimatedCoverCard);

const BASE_SCHEMA = [
  { name: "entity", selector: { entity: { domain: "cover" } } },
  { name: "name", selector: { text: {} } },
];

const BOOL_SCHEMA = [{ name: "show_state_text", selector: { boolean: {} } }];

const FONT_FAMILY_OPTIONS = [
  { value: "inherit", label: "Default (theme font)" },
  { value: "system-ui, sans-serif", label: "System UI" },
  { value: "Roboto, sans-serif", label: "Roboto" },
  { value: "Arial, sans-serif", label: "Arial" },
  { value: "Verdana, sans-serif", label: "Verdana" },
  { value: "'Trebuchet MS', sans-serif", label: "Trebuchet MS" },
  { value: "Georgia, serif", label: "Georgia" },
  { value: "'Times New Roman', serif", label: "Times New Roman" },
  { value: "'Courier New', monospace", label: "Courier New" },
  { value: "'Comic Sans MS', cursive", label: "Comic Sans MS" },
];

const FONT_SCHEMA = [
  { name: "font_family", selector: { select: { mode: "dropdown", options: FONT_FAMILY_OPTIONS } } },
  {
    name: "font_size",
    selector: { number: { min: 8, max: 22, step: 1, unit_of_measurement: "px", mode: "slider" } },
  },
];

const FIELD_LABELS = {
  entity: "Cover entity",
  name: "Name (optional)",
  show_state_text: "Show state text while moving",
  font_family: "Font",
  font_size: "Font size",
};

const COLOR_FIELDS = [
  { key: "color_open", label: "Open color", fallback: "open" },
  { key: "color_closed", label: "Closed color", fallback: "closed" },
  { key: "color_opening", label: "Opening color", fallback: "opening" },
  { key: "color_closing", label: "Closing color", fallback: "closing" },
];

class AnimatedCoverCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
  }

  _emitChange(patch) {
    this._config = { ...this._config, ...patch };
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      })
    );
  }

  _render() {
    if (!this._built) {
      this._built = true;
      this.innerHTML = `
        <style>
          .appearance {
            margin-top: 8px;
            border-top: 1px solid var(--divider-color, #333);
            padding-top: 4px;
          }
          .appearance summary {
            cursor: pointer;
            font-weight: 500;
            padding: 8px 0;
            color: var(--primary-text-color);
          }
          .row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 2px;
          }
          .row span {
            color: var(--primary-text-color);
            font-size: 0.9rem;
          }
          .row input[type="text"] {
            width: 140px;
            padding: 6px 8px;
            border-radius: 6px;
            border: 1px solid var(--divider-color, #444);
            background: var(--card-background-color, transparent);
            color: var(--primary-text-color);
          }
          .row input[type="color"] {
            width: 44px;
            height: 32px;
            border: none;
            border-radius: 6px;
            padding: 0;
            background: none;
            cursor: pointer;
          }
        </style>
      `;

      this._form = document.createElement("ha-form");
      this._form.schema = BASE_SCHEMA;
      this._form.computeLabel = (schema) => FIELD_LABELS[schema.name] || schema.name;
      this._form.addEventListener("value-changed", (ev) => {
        this._emitChange(ev.detail.value);
      });
      this.appendChild(this._form);

      const details = document.createElement("details");
      details.className = "appearance";
      details.open = true;
      details.innerHTML = `
        <summary>Appearance</summary>
        <div class="bool-slot"></div>
        <div class="row">
          <span>Opening text</span>
          <input type="text" id="opening-text" placeholder="Openingâ€¦">
        </div>
        <div class="row">
          <span>Closing text</span>
          <input type="text" id="closing-text" placeholder="Closingâ€¦">
        </div>
        <div class="font-slot"></div>
        ${COLOR_FIELDS.map(
          (f) => `<div class="row"><span>${f.label}</span><input type="color" data-key="${f.key}"></div>`
        ).join("")}
      `;
      this.appendChild(details);

      this._boolForm = document.createElement("ha-form");
      this._boolForm.schema = BOOL_SCHEMA;
      this._boolForm.computeLabel = (schema) => FIELD_LABELS[schema.name] || schema.name;
      this._boolForm.addEventListener("value-changed", (ev) => {
        this._emitChange(ev.detail.value);
      });
      details.querySelector(".bool-slot").replaceWith(this._boolForm);

      this._fontForm = document.createElement("ha-form");
      this._fontForm.schema = FONT_SCHEMA;
      this._fontForm.computeLabel = (schema) => FIELD_LABELS[schema.name] || schema.name;
      this._fontForm.addEventListener("value-changed", (ev) => {
        this._emitChange(ev.detail.value);
      });
      details.querySelector(".font-slot").replaceWith(this._fontForm);

      this._openingInput = details.querySelector("#opening-text");
      this._openingInput.addEventListener("change", () => {
        this._emitChange({ opening_text: this._openingInput.value });
      });

      this._closingInput = details.querySelector("#closing-text");
      this._closingInput.addEventListener("change", () => {
        this._emitChange({ closing_text: this._closingInput.value });
      });

      this._colorInputs = Array.from(details.querySelectorAll("input[type=color]"));
      this._colorInputs.forEach((input) => {
        input.addEventListener("input", () => {
          this._emitChange({ [input.dataset.key]: input.value });
        });
      });
    }

    this._form.hass = this._hass;
    this._form.data = this._config;

    this._boolForm.hass = this._hass;
    this._boolForm.data = { show_state_text: this._config.show_state_text !== false };

    this._fontForm.hass = this._hass;
    this._fontForm.data = {
      font_family: this._config.font_family || "inherit",
      font_size: this._config.font_size || 12,
    };

    this._openingInput.value = this._config.opening_text || "";
    this._closingInput.value = this._config.closing_text || "";
    this._colorInputs.forEach((input) => {
      const field = COLOR_FIELDS.find((f) => f.key === input.dataset.key);
      input.value = this._config[field.key] || DEFAULT_COLORS[field.fallback];
    });
  }
}

customElements.define("animated-cover-card-editor", AnimatedCoverCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "animated-cover-card",
  name: "Animated Cover Card",
  description: `A compact cover button with state color, motion animation while moving, and idle glow when open. (v${CARD_VERSION})`,
});
