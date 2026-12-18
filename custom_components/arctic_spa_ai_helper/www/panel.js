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
            padding: 24px;
          }

          main {
            margin: 0 auto;
            max-width: 720px;
          }

          .mascot-header {
            align-items: center;
            display: flex;
            gap: 20px;
            margin-bottom: 16px;
          }

          .bear-mascot {
            flex: 0 0 112px;
            height: 112px;
            width: 112px;
          }

          .mascot-header h1 {
            margin-top: 0;
          }

          @media (max-width: 480px) {
            .mascot-header {
              gap: 12px;
            }

            .bear-mascot {
              flex-basis: 88px;
              height: 88px;
              width: 88px;
            }
          }

          .readings {
            display: grid;
            gap: 16px;
            grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
            margin: 24px 0;
          }

          .reading {
            background: var(--card-background-color);
            border: 1px solid var(--divider-color);
            border-radius: var(--ha-card-border-radius, 12px);
            padding: 16px;
          }

          .value {
            font-size: 1.5rem;
            margin: 8px 0 0;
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
            margin-top: 16px;
          }

          .message {
            line-height: 1.5;
            overflow-wrap: anywhere;
            white-space: pre-wrap;
          }

          label {
            display: block;
            font-weight: 500;
            margin: 20px 0 8px;
          }

          textarea {
            background: var(--card-background-color);
            border: 1px solid var(--divider-color);
            border-radius: 8px;
            box-sizing: border-box;
            color: var(--primary-text-color);
            font: inherit;
            min-height: 88px;
            padding: 12px;
            resize: vertical;
            width: 100%;
          }

          #additional-readings {
            min-height: 64px;
          }

          .hint {
            color: var(--secondary-text-color);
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
              <title id="polar-bear-title">Friendly cartoon polar bear</title>
              <circle cx="80" cy="80" r="76" fill="#E8F4F7" />
              <g
                fill="#F9FCFD"
                stroke="#526A72"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="3"
              >
                <ellipse cx="80" cy="124" rx="38" ry="27" />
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
                d="M45 108c21 12 49 12 70 0l-4 13c-20 12-42 12-62 0z"
                fill="#5C9EAE"
                stroke="#526A72"
                stroke-linejoin="round"
                stroke-width="2.5"
              />
              <path
                d="m103 119 8 19 10-17"
                fill="#5C9EAE"
                stroke="#526A72"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.5"
              />
            </svg>
            <div>
              <h1>Arctic Spa water care</h1>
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
          <label for="question">What would you like to know?</label>
          <textarea id="question" required></textarea>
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

    if (!question) {
      status.classList.add("error");
      status.textContent = "Enter a question about your spa water.";
      this.shadowRoot.getElementById("question").focus();
      return;
    }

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
