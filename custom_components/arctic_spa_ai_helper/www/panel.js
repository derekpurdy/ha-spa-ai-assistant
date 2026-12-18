const DOMAIN = "arctic_spa_ai_helper";

class ArcticSpaAIHelperPanel extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  set panel(panel) {
    this._panel = panel;
    this._render();
  }

  connectedCallback() {
    this._render();
  }

  _render() {
    if (!this._hass || !this._panel) {
      return;
    }

    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `
        <style>
          :host {
            color: var(--primary-text-color);
            display: block;
            padding: clamp(16px, 2.5vw, 20px);
          }

          main {
            margin: 0 auto;
            max-width: 720px;
          }

          .mascot-header {
            align-items: center;
            display: flex;
            gap: 16px;
            margin-bottom: 12px;
          }

          .bear-mascot {
            flex: 0 0 88px;
            height: 88px;
            width: 88px;
          }

          .mascot-header h1 {
            font-size: 1.5rem;
            line-height: 1.2;
            margin: 0 0 4px;
          }

          .mascot-header p {
            margin: 0;
          }

          p {
            line-height: 1.45;
            margin: 8px 0;
          }

          @media (max-width: 480px) {
            .mascot-header {
              gap: 12px;
            }

            .bear-mascot {
              flex-basis: 72px;
              height: 72px;
              width: 72px;
            }
          }

          .readings {
            display: grid;
            gap: 12px;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            margin: 16px 0;
          }

          .reading {
            background: var(--card-background-color);
            border: 1px solid var(--divider-color);
            border-radius: var(--ha-card-border-radius, 12px);
            padding: 14px;
          }

          .reading h2 {
            font-size: 1.05rem;
            margin: 0;
          }

          .value {
            font-size: 1.4rem;
            margin: 6px 0 0;
          }

          button {
            background: var(--primary-color);
            border: 0;
            border-radius: 8px;
            color: var(--text-primary-color, white);
            cursor: pointer;
            font: inherit;
            min-height: 44px;
            padding: 10px 16px;
          }

          button:disabled {
            cursor: wait;
            opacity: 0.7;
          }

          button.secondary {
            background: var(--secondary-background-color);
            border: 1px solid var(--divider-color);
            color: var(--primary-text-color);
            margin-top: 12px;
          }

          .message {
            line-height: 1.5;
            overflow-wrap: anywhere;
            white-space: pre-wrap;
          }

          label {
            display: block;
            font-weight: 600;
            margin: 16px 0 6px;
          }

          textarea {
            background: var(--card-background-color);
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            box-sizing: border-box;
            color: var(--primary-text-color);
            font: inherit;
            min-height: 80px;
            padding: 10px 12px;
            resize: vertical;
            width: 100%;
          }

          #additional-readings {
            min-height: 60px;
          }

          .hint {
            color: var(--secondary-text-color);
            font-size: 0.9rem;
          }

          #additional-sensors h2 {
            font-size: 1.05rem;
            margin: 16px 0 8px;
          }

          #additional-sensor-values {
            margin: 0;
            padding-left: 20px;
          }

          .error {
            color: var(--error-color);
          }
        </style>
        <main>
          <header class="mascot-header">
            <svg
              class="bear-mascot"
              viewBox="0 0 160 160"
              role="img"
              aria-labelledby="polar-bear-title"
            >
              <title id="polar-bear-title">
                Friendly polar bear relaxing in a hot tub
              </title>
              <circle cx="80" cy="80" r="76" fill="#E8F4F7" />
              <path
                d="M59 31c-5-5 5-7 0-13m21 13c-5-5 5-7 0-13m21 13c-5-5 5-7 0-13"
                fill="none"
                stroke="#8CBCC8"
                stroke-linecap="round"
                stroke-width="3"
              />
              <g
                fill="#F9FCFD"
                stroke="#526A72"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="3"
              >
                <circle cx="50" cy="48" r="18" />
                <circle cx="110" cy="48" r="18" />
                <ellipse cx="80" cy="75" rx="43" ry="40" />
              </g>
              <circle cx="50" cy="48" r="8" fill="#D6E9EE" />
              <circle cx="110" cy="48" r="8" fill="#D6E9EE" />
              <ellipse cx="65" cy="72" rx="3.5" ry="4.5" fill="#344A52" />
              <ellipse cx="95" cy="72" rx="3.5" ry="4.5" fill="#344A52" />
              <ellipse cx="80" cy="91" rx="19" ry="14" fill="#E5F0F3" />
              <ellipse cx="80" cy="86" rx="6" ry="4.5" fill="#344A52" />
              <path
                d="M80 90v5m0 0c-4 5-9 5-12 1m12-1c4 5 9 5 12 1"
                fill="none"
                stroke="#526A72"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
              />
              <path
                d="M25 113c15-10 95-10 110 0l-8 33c-26 13-68 13-94 0z"
                fill="#5C9EAE"
                stroke="#526A72"
                stroke-linejoin="round"
                stroke-width="3"
              />
              <path
                d="M39 132c23 8 59 8 82 0"
                fill="none"
                stroke="#8CC5D0"
                stroke-linecap="round"
                stroke-width="2.5"
              />
              <ellipse
                cx="80"
                cy="113"
                rx="55"
                ry="15"
                fill="#D6E9EE"
                stroke="#526A72"
                stroke-width="3"
              />
              <ellipse cx="80" cy="112" rx="46" ry="8" fill="#9ED9E5" />
              <path
                d="M48 112c7-4 13 4 20 0s13 4 20 0 13 4 24 0"
                fill="none"
                stroke="#5C9EAE"
                stroke-linecap="round"
                stroke-width="2"
              />
              <g
                fill="#F9FCFD"
                stroke="#526A72"
                stroke-linejoin="round"
                stroke-width="2.5"
              >
                <ellipse cx="38" cy="112" rx="10" ry="6" />
                <ellipse cx="122" cy="112" rx="10" ry="6" />
              </g>
            </svg>
            <div>
              <h1>Arctic Spa Water Care Assistant</h1>
              <p>Hi! I'm your friendly spa-water helper.</p>
            </div>
          </header>
          <p class="hint">
            Independent community project; not affiliated with, endorsed by, or
            sponsored by Arctic Spas.
          </p>
          <p class="hint">Product advice is limited to Arctic Spas products.</p>
          <p>Current readings from your selected Arctic Spa sensors.</p>
          <section class="readings" aria-label="Current water readings">
            <article class="reading">
              <h2>pH</h2>
              <p class="value" id="ph-value">Unavailable</p>
            </article>
            <article class="reading">
              <h2>ORP</h2>
              <p class="value" id="orp-value">Unavailable</p>
            </article>
          </section>
          <section id="additional-sensors" hidden>
            <h2>Other configured sensor readings</h2>
            <ul id="additional-sensor-values"></ul>
          </section>
          <label for="question">Question (optional)</label>
          <textarea
            id="question"
            placeholder="Leave blank to analyze current readings and available information."
          ></textarea>
          <p class="hint">
            Ask something specific, or leave this blank for an assessment based
            on what is currently known.
          </p>
          <label for="additional-readings">Other water test readings (optional)</label>
          <textarea
            id="additional-readings"
            placeholder="Alkalinity: 80 ppm&#10;Combined chlorine: 0.5 ppm"
          ></textarea>
          <p class="hint">
            Add any results you measured that do not have a configured sensor.
          </p>
          <button type="button">Get water care advice</button>
          <p class="message" id="status" role="status" aria-live="polite"></p>
          <p class="message" id="advice"></p>
          <p class="hint">
            Recent questions, readings, and advice are stored locally for this
            spa and used as context for later requests. The memory is shared
            across Home Assistant users and keeps up to 20 exchanges.
          </p>
          <button class="secondary" id="clear-memory" type="button">
            Clear saved memory
          </button>
        </main>
      `;
      this.shadowRoot
        .querySelector("button")
        .addEventListener("click", () => this._generateAdvice());
      this.shadowRoot
        .getElementById("clear-memory")
        .addEventListener("click", () => this._clearMemory());
    }

    const config = this._panel.config || {};
    this._setSensorValue("ph-value", config.ph_entity_id);
    this._setSensorValue("orp-value", config.orp_entity_id);
    this._renderAdditionalSensors(config.additional_sensor_ids || []);
  }

  _renderAdditionalSensors(entityIds) {
    const section = this.shadowRoot.getElementById("additional-sensors");
    const list = this.shadowRoot.getElementById("additional-sensor-values");
    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }

    section.hidden = entityIds.length === 0;
    for (const entityId of entityIds) {
      const entity = this._hass.states[entityId];
      const name =
        (entity && entity.attributes.friendly_name) || entityId;
      const value = entity
        ? `${entity.state}${
            entity.attributes.unit_of_measurement
              ? ` ${entity.attributes.unit_of_measurement}`
              : ""
          }`
        : "Unavailable";
      const item = document.createElement("li");
      item.textContent = `${name}: ${value}`;
      list.appendChild(item);
    }
  }

  _setSensorValue(elementId, entityId) {
    const entity = entityId ? this._hass.states[entityId] : undefined;
    const value = entity
      ? `${entity.state}${
          entity.attributes.unit_of_measurement
            ? ` ${entity.attributes.unit_of_measurement}`
            : ""
        }`
      : "Unavailable";
    this.shadowRoot.getElementById(elementId).textContent = value;
  }

  async _generateAdvice() {
    const button = this.shadowRoot.querySelector("button");
    const status = this.shadowRoot.getElementById("status");
    const advice = this.shadowRoot.getElementById("advice");
    const question = this.shadowRoot.getElementById("question").value.trim();
    const additionalReadings = this.shadowRoot
      .getElementById("additional-readings")
      .value.trim();

    button.disabled = true;
    status.classList.remove("error");
    status.textContent = "Generating advice...";
    advice.textContent = "";

    try {
      const result = await this._hass.callService(
        DOMAIN,
        "generate_advice",
        {
          question,
          additional_readings: additionalReadings,
        },
        undefined,
        false,
        true,
      );
      const responseAdvice = result.response && result.response.advice;
      if (typeof responseAdvice !== "string" || !responseAdvice.trim()) {
        throw new Error("The AI Task entity returned no advice.");
      }
      advice.textContent = responseAdvice;
      status.textContent = "Advice generated.";
    } catch (error) {
      status.classList.add("error");
      status.textContent =
        error instanceof Error ? error.message : "Unable to generate advice.";
    } finally {
      button.disabled = false;
    }
  }

  async _clearMemory() {
    if (
      !window.confirm(
        "Clear the saved spa conversation memory? This cannot be undone.",
      )
    ) {
      return;
    }

    const button = this.shadowRoot.getElementById("clear-memory");
    const status = this.shadowRoot.getElementById("status");
    const advice = this.shadowRoot.getElementById("advice");
    button.disabled = true;
    status.classList.remove("error");
    status.textContent = "Clearing saved memory...";

    try {
      await this._hass.callService(
        DOMAIN,
        "clear_memory",
        {},
        undefined,
        false,
      );
      advice.textContent = "";
      status.textContent = "Saved conversation memory cleared.";
    } catch (error) {
      status.classList.add("error");
      status.textContent =
        error instanceof Error ? error.message : "Unable to clear memory.";
    } finally {
      button.disabled = false;
    }
  }
}

customElements.define("arctic-spa-ai-helper-panel", ArcticSpaAIHelperPanel);
