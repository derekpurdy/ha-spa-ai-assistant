const DOMAIN = "spa_ai_assistant";
const POLAR_BEAR_IMAGE_URL = new URL("./polar-bear.svg", import.meta.url).href;
// Arctic Spas target ranges (ORP covers Spa Boy low-to-high operating targets).
const READING_THRESHOLDS = {
  ph: {
    idealMin: 7.2,
    idealMax: 7.6,
    warningMin: 7.0,
    warningMax: 7.8,
    label: "pH",
    unit: "",
  },
  orp: {
    idealMin: 545,
    idealMax: 755,
    warningMin: 450,
    warningMax: 850,
    label: "ORP",
    unit: "mV",
  },
};

class SpaAIAssistantPanel extends HTMLElement {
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

  disconnectedCallback() {
    if (this._copyResetTimer) {
      clearTimeout(this._copyResetTimer);
      this._copyResetTimer = undefined;
    }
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
            box-sizing: border-box;
            color: var(--primary-text-color);
            display: block;
            min-height: 100%;
            padding: clamp(16px, 3vw, 32px);
          }

          * {
            box-sizing: border-box;
          }

          main {
            display: grid;
            gap: 20px;
            margin: 0 auto;
            max-width: 960px;
          }

          .hero,
          .surface {
            background: var(--ha-card-background, var(--card-background-color));
            border: 1px solid var(--divider-color);
            border-radius: var(--ha-card-border-radius, 20px);
            box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.12));
          }

          .hero {
            align-items: center;
            background:
              linear-gradient(
                120deg,
                var(--ha-card-background, var(--card-background-color)),
                var(--secondary-background-color)
              );
            display: grid;
            gap: 24px;
            grid-template-columns: minmax(0, 1fr) auto;
            overflow: hidden;
            padding: clamp(20px, 4vw, 34px);
          }

          .hero-copy {
            min-width: 0;
          }

          h1 {
            font-size: clamp(1.65rem, 3.4vw, 2.25rem);
            letter-spacing: -0.035em;
            line-height: 1.12;
            margin: 0;
          }

          .hero-description {
            color: var(--secondary-text-color);
            font-size: 1rem;
            line-height: 1.55;
            margin: 12px 0 0;
            max-width: 600px;
          }

          .settings-link {
            color: var(--primary-color);
            display: inline-flex;
            font-weight: 650;
            margin-top: 12px;
            text-underline-offset: 3px;
          }

          .settings-link:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 3px;
          }

          .bear-mascot {
            display: block;
            height: clamp(92px, 14vw, 144px);
            object-fit: contain;
            width: clamp(92px, 14vw, 144px);
          }

          .disclaimer {
            color: var(--secondary-text-color);
            font-size: 0.84rem;
            line-height: 1.45;
            margin: -8px 4px 0;
          }

          .surface {
            padding: clamp(18px, 3vw, 24px);
          }

          .section-heading {
            align-items: flex-start;
            display: flex;
            gap: 16px;
            justify-content: space-between;
            margin-bottom: 16px;
          }

          h2 {
            font-size: 1.18rem;
            letter-spacing: -0.015em;
            line-height: 1.3;
            margin: 0;
          }

          .section-description {
            color: var(--secondary-text-color);
            font-size: 0.92rem;
            line-height: 1.45;
            margin: 4px 0 0;
          }

          .live-pill,
          .advice-pill {
            align-items: center;
            background: var(--secondary-background-color);
            border: 1px solid var(--divider-color);
            border-radius: 999px;
            color: var(--secondary-text-color);
            display: inline-flex;
            flex: 0 0 auto;
            font-size: 0.78rem;
            font-weight: 600;
            gap: 7px;
            padding: 6px 10px;
          }

          .live-dot {
            background: var(--success-color, var(--primary-color));
            border-radius: 50%;
            height: 7px;
            width: 7px;
          }

          .live-pill[data-state="warning"] {
            border-color: var(--warning-color, #ffa600);
            color: var(--warning-color, #ffa600);
          }

          .live-pill[data-state="warning"] .live-dot {
            background: var(--warning-color, #ffa600);
          }

          .live-pill[data-state="error"] {
            border-color: var(--error-color, #db4437);
            color: var(--error-color, #db4437);
          }

          .live-pill[data-state="error"] .live-dot {
            background: var(--error-color, #db4437);
          }

          .reading-grid {
            display: grid;
            gap: 12px;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr));
          }

          .reading-card {
            background: var(--secondary-background-color);
            border: 1px solid var(--divider-color);
            border-radius: 16px;
            min-width: 0;
            padding: 16px 18px;
            transition: border-color 120ms ease;
          }

          .reading-card[data-status="ideal"] {
            border-color: var(--success-color, #4caf50);
          }

          .reading-card[data-status="ideal"] .reading-value {
            color: var(--success-color, #4caf50);
          }

          .reading-card[data-status="warning"] {
            border-color: var(--warning-color, #ffa600);
          }

          .reading-card[data-status="warning"] .reading-value {
            color: var(--warning-color, #ffa600);
          }

          .reading-card[data-status="critical"] {
            border-color: var(--error-color, #db4437);
          }

          .reading-card[data-status="critical"] .reading-value {
            color: var(--error-color, #db4437);
          }

          .reading-label {
            color: var(--secondary-text-color);
            font-size: 0.82rem;
            font-weight: 600;
            letter-spacing: 0.035em;
            margin: 0;
          }

          .reading-value {
            font-size: clamp(1.45rem, 3vw, 1.8rem);
            font-variant-numeric: tabular-nums;
            font-weight: 650;
            letter-spacing: -0.025em;
            line-height: 1.25;
            margin: 8px 0 0;
            overflow-wrap: anywhere;
          }

          .temperature-values {
            display: grid;
            gap: 12px;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            margin-top: 10px;
          }

          .temperature-values > :only-child {
            grid-column: 1 / -1;
          }

          .temperature-reading-label {
            color: var(--secondary-text-color);
            font-size: 0.76rem;
            font-weight: 600;
            margin: 0;
          }

          .temperature-reading-value {
            font-size: clamp(1.05rem, 2.4vw, 1.35rem);
            font-variant-numeric: tabular-nums;
            font-weight: 650;
            letter-spacing: -0.02em;
            line-height: 1.3;
            margin: 4px 0 0;
            overflow-wrap: anywhere;
          }

          .reading-hint {
            color: var(--secondary-text-color);
            font-size: 0.78rem;
            line-height: 1.35;
            margin: 6px 0 0;
          }

          .reading-card[data-status="ideal"] .reading-hint {
            color: var(--success-color, #4caf50);
          }

          .reading-card[data-status="warning"] .reading-hint {
            color: var(--warning-color, #ffa600);
          }

          .reading-card[data-status="critical"] .reading-hint {
            color: var(--error-color, #db4437);
          }

          .additional-sensors {
            margin-top: 20px;
          }

          .additional-sensors h3 {
            color: var(--secondary-text-color);
            font-size: 0.86rem;
            font-weight: 600;
            margin: 0 0 10px;
          }

          .field-grid {
            display: grid;
            gap: 16px;
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .field {
            min-width: 0;
          }

          label {
            display: block;
            font-size: 0.94rem;
            font-weight: 650;
            margin: 0 0 7px;
          }

          textarea,
          select {
            appearance: none;
            background: var(--secondary-background-color);
            border: 1px solid var(--divider-color);
            border-radius: 12px;
            color: var(--primary-text-color);
            display: block;
            font: inherit;
            line-height: 1.5;
            padding: 12px 14px;
            transition: border-color 120ms ease;
            width: 100%;
          }

          textarea {
            min-height: 118px;
            resize: vertical;
          }

          select {
            cursor: pointer;
            padding-inline-end: 36px;
            background-image: linear-gradient(45deg, transparent 50%, var(--secondary-text-color) 50%),
              linear-gradient(135deg, var(--secondary-text-color) 50%, transparent 50%);
            background-position: calc(100% - 18px) 50%, calc(100% - 13px) 50%;
            background-repeat: no-repeat;
            background-size: 5px 5px, 5px 5px;
          }

          .history-field {
            margin-top: 16px;
            max-width: 360px;
          }

          textarea::placeholder {
            color: var(--secondary-text-color);
            opacity: 0.8;
          }

          textarea:focus-visible,
          select:focus-visible {
            border-color: var(--primary-color);
            outline: 2px solid var(--primary-color);
            outline-offset: 2px;
          }

          .field-hint {
            color: var(--secondary-text-color);
            font-size: 0.84rem;
            line-height: 1.45;
            margin: 7px 0 0;
          }

          .form-footer {
            align-items: center;
            border-top: 1px solid var(--divider-color);
            display: flex;
            gap: 16px;
            justify-content: space-between;
            margin-top: 20px;
            padding-top: 18px;
          }

          .form-note {
            color: var(--secondary-text-color);
            font-size: 0.88rem;
            line-height: 1.45;
            margin: 0;
          }

          button {
            border: 0;
            border-radius: 12px;
            cursor: pointer;
            font: inherit;
            font-weight: 650;
            min-height: 46px;
            padding: 10px 18px;
            transition:
              filter 120ms ease,
              transform 120ms ease;
          }

          button:hover:not(:disabled) {
            filter: brightness(0.96);
          }

          button:active:not(:disabled) {
            transform: translateY(1px);
          }

          button:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 3px;
          }

          button:disabled {
            cursor: progress;
            opacity: 0.65;
          }

          .primary-button {
            background: var(--primary-color);
            color: var(--text-primary-color, #fff);
            flex: 0 0 auto;
          }

          .secondary-button {
            background: var(--secondary-background-color);
            border: 1px solid var(--divider-color);
            color: var(--primary-text-color);
          }

          .status {
            border-radius: 12px;
            font-size: 0.92rem;
            line-height: 1.45;
            margin: 0;
            padding: 12px 14px;
          }

          .status[data-state="loading"] {
            background: var(--secondary-background-color);
            color: var(--secondary-text-color);
          }

          .status[data-state="success"] {
            clip-path: inset(50%);
            height: 1px;
            margin: -1px;
            overflow: hidden;
            padding: 0;
            position: absolute;
            white-space: nowrap;
            width: 1px;
          }

          .status[data-state="error"] {
            background: var(--secondary-background-color);
            color: var(--error-color);
          }

          .advice-header {
            align-items: center;
            border-bottom: 1px solid var(--divider-color);
            display: flex;
            flex-wrap: wrap;
            gap: 14px;
            justify-content: space-between;
            margin-bottom: 18px;
            padding-bottom: 16px;
          }

          .advice-actions {
            align-items: center;
            display: flex;
            flex: 0 0 auto;
            gap: 8px;
          }

          .copy-button {
            font-size: 0.82rem;
            min-height: 34px;
            padding: 6px 12px;
          }

          .advice-subtitle {
            color: var(--secondary-text-color);
            font-size: 0.86rem;
            line-height: 1.4;
            margin: 4px 0 0;
          }

          .advice-content {
            font-size: 0.97rem;
            line-height: 1.65;
            overflow-wrap: anywhere;
          }

          .advice-content > :first-child {
            margin-top: 0;
          }

          .advice-content > :last-child {
            margin-bottom: 0;
          }

          .advice-content h2,
          .advice-content h3,
          .advice-content h4 {
            letter-spacing: -0.012em;
            line-height: 1.35;
            margin: 1.4em 0 0.55em;
          }

          .advice-content h2 {
            font-size: 1.15rem;
          }

          .advice-content h3 {
            font-size: 1.04rem;
          }

          .advice-content h4 {
            font-size: 0.98rem;
          }

          .advice-content p {
            margin: 0.7em 0;
          }

          .advice-content ul,
          .advice-content ol {
            margin: 0.65em 0 1em;
            padding-inline-start: 1.5em;
          }

          .advice-content li {
            margin: 0.35em 0;
            padding-inline-start: 0.2em;
          }

          .advice-content strong {
            font-weight: 700;
          }

          .advice-content a {
            color: var(--primary-color);
            text-decoration-thickness: 1px;
            text-underline-offset: 2px;
          }

          .advice-content code {
            background: var(--secondary-background-color);
            border-radius: 5px;
            font-size: 0.9em;
            padding: 0.12em 0.35em;
          }

          .advice-content pre {
            background: var(--secondary-background-color);
            border: 1px solid var(--divider-color);
            border-radius: 12px;
            overflow-x: auto;
            padding: 14px;
          }

          .advice-content pre code {
            background: transparent;
            padding: 0;
          }

          .advice-content blockquote {
            border-inline-start: 3px solid var(--primary-color);
            color: var(--secondary-text-color);
            margin: 1em 0;
            padding-inline-start: 14px;
          }

          .privacy {
            align-items: center;
            display: flex;
            gap: 20px;
            justify-content: space-between;
          }

          .privacy-copy {
            color: var(--secondary-text-color);
            font-size: 0.86rem;
            line-height: 1.5;
            margin: 0;
            max-width: 650px;
          }

          .danger-button {
            background: var(--error-color, #db4437);
            color: var(--text-primary-color, #fff);
          }

          .privacy-actions {
            align-items: center;
            display: flex;
            flex: 0 0 auto;
            gap: 10px;
          }

          [hidden] {
            display: none !important;
          }

          @media (max-width: 620px) {
            .hero {
              gap: 10px;
              grid-template-columns: minmax(0, 1fr) 78px;
              padding: 20px;
            }

            .bear-mascot {
              height: 78px;
              width: 78px;
            }

            .field-grid {
              grid-template-columns: 1fr;
            }

            .form-footer,
            .privacy,
            .privacy-actions {
              align-items: stretch;
              flex-direction: column;
            }

            .primary-button,
            .secondary-button:not(.copy-button),
            .danger-button {
              width: 100%;
            }
          }

          @media (max-width: 380px) {
            .hero {
              grid-template-columns: minmax(0, 1fr);
            }

            .bear-mascot {
              display: none;
            }

            .live-pill,
            .advice-pill {
              font-size: 0.72rem;
              padding: 5px 8px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            *,
            *::before,
            *::after {
              scroll-behavior: auto !important;
              transition-duration: 0.01ms !important;
            }
          }
        </style>
        <main>
          <header class="hero">
            <div class="hero-copy">
              <h1>Spa AI Assistant</h1>
              <p class="hero-description">
                Understand your readings and find a clear next step for your
                spa's water.
              </p>
              <a
                class="settings-link"
                href="/config/integrations/integration/${DOMAIN}"
              >
                Integration settings
              </a>
            </div>
            <img
              class="bear-mascot"
              src="${POLAR_BEAR_IMAGE_URL}"
              alt="Cartoon polar bear relaxing in a hot tub"
            />
          </header>

          <p class="disclaimer">
            Independent community project; not affiliated with or endorsed by
            Arctic Spas. Advice is limited to Arctic Spas products.
          </p>

          <section class="surface" aria-labelledby="readings-title">
            <header class="section-heading">
              <div>
                <h2 id="readings-title">Current water readings</h2>
                <p class="section-description">
                  Live values from your selected Home Assistant sensors.
                </p>
              </div>
              <span class="live-pill" id="live-pill" data-state="live">
                <span class="live-dot" aria-hidden="true"></span>
                <span id="live-label">Sensor data</span>
              </span>
            </header>
            <div class="reading-grid" aria-label="Selected spa readings">
              <article class="reading-card" id="ph-card">
                <p class="reading-label">pH balance</p>
                <p class="reading-value" id="ph-value">Unavailable</p>
                <p class="reading-hint" id="ph-hint"></p>
              </article>
              <article class="reading-card" id="orp-card">
                <p class="reading-label">ORP</p>
                <p class="reading-value" id="orp-value">Unavailable</p>
                <p class="reading-hint" id="orp-hint"></p>
              </article>
              <article class="reading-card" id="temperature-card" hidden>
                <p class="reading-label">Spa temperature</p>
                <div class="temperature-values">
                  <div id="water-temperature-reading" hidden>
                    <p class="temperature-reading-label">Current</p>
                    <p
                      class="temperature-reading-value"
                      id="water-temperature-value"
                    >
                      Unavailable
                    </p>
                  </div>
                  <div id="temperature-setpoint-reading" hidden>
                    <p class="temperature-reading-label">Setpoint</p>
                    <p
                      class="temperature-reading-value"
                      id="temperature-setpoint-value"
                    >
                      Unavailable
                    </p>
                  </div>
                </div>
              </article>
              <article class="reading-card" id="pumps-card" hidden>
                <p class="reading-label">Pumps</p>
                <p class="reading-value" id="pump-count">0</p>
                <p class="reading-hint">Configured</p>
              </article>
              <article class="reading-card" id="heaters-card" hidden>
                <p class="reading-label">Heaters</p>
                <p class="reading-value" id="heater-count">0</p>
                <p class="reading-hint">Configured</p>
              </article>
            </div>
            <section class="additional-sensors" id="additional-sensors" hidden>
              <h3>Other configured readings</h3>
              <div
                class="reading-grid"
                id="additional-sensor-values"
                aria-label="Additional water readings"
              ></div>
            </section>
          </section>

          <section class="surface" aria-labelledby="assessment-title">
            <header class="section-heading">
              <div>
                <h2 id="assessment-title">Get a water care assessment</h2>
                <p class="section-description">
                  Ask a question or let the assistant assess what is known.
                </p>
              </div>
            </header>
            <form id="advice-form">
              <div class="field-grid">
                <div class="field">
                  <label for="question">What would you like to know?</label>
                  <textarea
                    id="question"
                    aria-describedby="question-hint"
                    placeholder="For example: What should I check based on these readings?"
                  ></textarea>
                  <p class="field-hint" id="question-hint">
                    You can leave this blank for an assessment of your current
                    readings.
                  </p>
                </div>
                <div class="field">
                  <label for="additional-readings">
                    Other water test readings <span>(optional)</span>
                  </label>
                  <textarea
                    id="additional-readings"
                    aria-describedby="readings-hint"
                    placeholder="Alkalinity: 80 ppm&#10;Combined chlorine: 0.5 ppm"
                  ></textarea>
                  <p class="field-hint" id="readings-hint">
                    Add measurements that do not have a configured sensor.
                  </p>
                </div>
              </div>
              <div class="field history-field">
                <label for="history-window">
                  Include recent sensor history <span>(optional)</span>
                </label>
                <select id="history-window" aria-describedby="history-hint">
                  <option value="none" selected>None (current readings only)</option>
                  <option value="30m">Last 30 minutes</option>
                  <option value="6h">Last 6 hours</option>
                  <option value="24h">Last 24 hours (recommended for trends)</option>
                  <option value="72h">Last 3 days</option>
                  <option value="7d">Last 7 days</option>
                </select>
                <p class="field-hint" id="history-hint">
                  Summarized sensor trends (start, latest, min, max, average, and
                  sampled points) are sent to the AI provider. 24 hours is usually
                  more informative than 30 minutes for slow pH/ORP changes.
                </p>
              </div>
              <div class="form-footer">
                <p class="form-note">
                  Official Arctic Spas references are fetched for each analysis;
                  Home Assistant needs internet access. Advice is general
                  guidance; verify readings with a suitable test kit.
                </p>
                <button class="primary-button" id="generate-advice" type="submit">
                  Analyze water readings
                </button>
              </div>
            </form>
          </section>

          <p class="status" id="status" role="status" aria-live="polite" hidden></p>

          <section
            class="surface advice-card"
            id="advice-card"
            aria-labelledby="advice-title"
            hidden
          >
            <header class="advice-header">
              <div>
                <h2 id="advice-title">Your water care assessment</h2>
                <p class="advice-subtitle" id="advice-subtitle">
                  Review the guidance and confirm readings before making changes.
                </p>
              </div>
              <div class="advice-actions">
                <span class="advice-pill">AI guidance</span>
                <button
                  class="secondary-button copy-button"
                  id="copy-advice"
                  type="button"
                  aria-label="Copy assessment to clipboard"
                >
                  Copy
                </button>
              </div>
            </header>
            <div class="advice-content" id="advice-content"></div>
          </section>

          <footer class="surface privacy">
            <p class="privacy-copy">
              Recent questions, readings, and advice are stored locally for this
              spa and shared across Home Assistant users. Official Arctic Spas
              references are fetched online; your readings and questions are
              not sent to those websites. Retrieved excerpts, current readings,
              questions, and up to 20 saved exchanges are sent to the selected
              AI provider.
            </p>
            <div class="privacy-actions">
              <button class="secondary-button" id="clear-memory" type="button">
                Clear saved memory
              </button>
              <button
                class="secondary-button"
                id="cancel-clear-memory"
                type="button"
                hidden
              >
                Cancel
              </button>
              <button
                class="danger-button"
                id="confirm-clear-memory"
                type="button"
                hidden
              >
                Confirm clear
              </button>
            </div>
          </footer>
        </main>
      `;

      this.shadowRoot
        .getElementById("advice-form")
        .addEventListener("submit", (event) => {
          event.preventDefault();
          this._generateAdvice();
        });
      this.shadowRoot
        .getElementById("copy-advice")
        .addEventListener("click", () => this._copyAdvice());
      this.shadowRoot
        .getElementById("clear-memory")
        .addEventListener("click", () => this._setClearConfirmation(true));
      this.shadowRoot
        .getElementById("cancel-clear-memory")
        .addEventListener("click", () => this._setClearConfirmation(false));
      this.shadowRoot
        .getElementById("confirm-clear-memory")
        .addEventListener("click", () => this._clearMemory());
    }

    if (!this._loadedLatestAdvice) {
      this._loadedLatestAdvice = true;
      this._loadLatestAdvice();
    }

    const config = this._panel.config || {};
    const snapshot = this._buildReadingsSnapshot(config);
    if (snapshot === this._lastReadingsSnapshot) {
      return;
    }
    this._lastReadingsSnapshot = snapshot;

    const phOk = this._setPrimarySensor(
      "ph-value",
      "ph-card",
      "ph-hint",
      config.ph_entity_id,
      READING_THRESHOLDS.ph,
    );
    const orpOk = this._setPrimarySensor(
      "orp-value",
      "orp-card",
      "orp-hint",
      config.orp_entity_id,
      READING_THRESHOLDS.orp,
    );
    this._updateLivePill(phOk, orpOk);
    this._setTemperatureReadings(
      config.water_temperature_entity_id,
      config.temperature_setpoint_entity_id,
      config.temperature_unit,
    );
    const pumps = config.pumps || [];
    const heaters = config.heaters || [];
    const dedicatedSensorIds = new Set(
      [
        config.water_temperature_entity_id,
        config.temperature_setpoint_entity_id,
        ...pumps.map((pump) => pump && pump.entity_id),
        ...heaters.map((heater) => heater && heater.entity_id),
      ].filter(Boolean),
    );
    this._renderAdditionalSensors(
      config.additional_sensor_ids || [],
      dedicatedSensorIds,
    );
    this._renderPumps(pumps);
    this._renderHeaters(heaters);
  }

  _isEntityAvailable(entity) {
    return (
      Boolean(entity) &&
      entity.state !== "unavailable" &&
      entity.state !== "unknown" &&
      entity.state !== null &&
      entity.state !== undefined &&
      String(entity.state).trim() !== ""
    );
  }

  _buildReadingsSnapshot(config) {
    const pumpEntityIds = (config.pumps || [])
      .map((pump) => pump && pump.entity_id)
      .filter(Boolean);
    const heaterEntityIds = (config.heaters || [])
      .map((heater) => heater && heater.entity_id)
      .filter(Boolean);
    const entityIds = [
      config.ph_entity_id,
      config.orp_entity_id,
      config.water_temperature_entity_id,
      config.temperature_setpoint_entity_id,
      ...(config.additional_sensor_ids || []),
    ].filter(Boolean);
    const states = entityIds.map((entityId) => {
      const entity = this._hass.states[entityId];
      if (!entity) {
        return [entityId, null, null, null];
      }
      return [
        entityId,
        entity.state,
        entity.attributes.unit_of_measurement ?? null,
        entity.attributes.friendly_name ?? null,
      ];
    });
    return JSON.stringify([
      config.temperature_unit ?? null,
      states,
      pumpEntityIds,
      heaterEntityIds,
    ]);
  }

  _updateLivePill(phAvailable, orpAvailable) {
    const pill = this.shadowRoot.getElementById("live-pill");
    const label = this.shadowRoot.getElementById("live-label");
    if (phAvailable && orpAvailable) {
      pill.dataset.state = "live";
      label.textContent = "Sensor data";
      return;
    }
    if (!phAvailable && !orpAvailable) {
      pill.dataset.state = "error";
      label.textContent = "Sensors unavailable";
      return;
    }
    pill.dataset.state = "warning";
    label.textContent = "Sensor unavailable";
  }

  _getSensorValue(entityId) {
    const entity = entityId ? this._hass.states[entityId] : undefined;
    if (!this._isEntityAvailable(entity)) {
      return "Unavailable";
    }

    const unit = entity.attributes.unit_of_measurement;
    return `${entity.state}${unit ? ` ${unit}` : ""}`;
  }

  _evaluateReadingStatus(entityId, thresholds) {
    const entity = entityId ? this._hass.states[entityId] : undefined;
    if (!this._isEntityAvailable(entity) || !thresholds) {
      return undefined;
    }

    const rawUnit = entity.attributes.unit_of_measurement;
    if (
      thresholds.unit &&
      typeof rawUnit === "string" &&
      rawUnit.trim() !== "" &&
      rawUnit.trim().toLowerCase() !== thresholds.unit.toLowerCase()
    ) {
      return undefined;
    }

    const rawState =
      typeof entity.state === "string" ? entity.state.trim() : entity.state;
    const value = Number(rawState);
    if (!Number.isFinite(value)) {
      return undefined;
    }

    const unitSuffix = thresholds.unit ? ` ${thresholds.unit}` : "";
    const rangeText = `${thresholds.idealMin}–${thresholds.idealMax}${unitSuffix}`;

    if (value >= thresholds.idealMin && value <= thresholds.idealMax) {
      return {
        status: "ideal",
        hint: `Ideal (${rangeText})`,
        description: `${thresholds.label} is within the ideal range (${rangeText}).`,
      };
    }

    const direction = value < thresholds.idealMin ? "below" : "above";
    const shortDirection = value < thresholds.idealMin ? "low" : "high";
    if (value >= thresholds.warningMin && value <= thresholds.warningMax) {
      return {
        status: "warning",
        hint: `Slightly ${shortDirection} · Ideal ${rangeText}`,
        description: `${thresholds.label} is slightly ${direction} the ideal range (${rangeText}).`,
      };
    }

    return {
      status: "critical",
      hint: `Well ${shortDirection} · Ideal ${rangeText}`,
      description: `${thresholds.label} is well ${direction} the ideal range (${rangeText}).`,
    };
  }

  _normalizeTemperatureUnit(unit) {
    if (unit === "°C" || unit === "C") {
      return "°C";
    }
    if (unit === "°F" || unit === "F") {
      return "°F";
    }
    if (unit === "K") {
      return "K";
    }
    return undefined;
  }

  _getTemperatureValue(entityId, displayUnit) {
    const entity = entityId ? this._hass.states[entityId] : undefined;
    if (!this._isEntityAvailable(entity)) {
      return "Unavailable";
    }

    const sourceUnit = this._normalizeTemperatureUnit(
      entity.attributes.unit_of_measurement,
    );
    const targetUnit = this._normalizeTemperatureUnit(displayUnit);
    const rawState =
      typeof entity.state === "string" ? entity.state.trim() : entity.state;
    const sourceValue =
      rawState === "" || rawState === null || rawState === undefined
        ? NaN
        : Number(rawState);
    if (
      !sourceUnit ||
      !targetUnit ||
      targetUnit === "K" ||
      !Number.isFinite(sourceValue)
    ) {
      return this._getSensorValue(entityId);
    }
    if (sourceUnit === targetUnit) {
      return `${entity.state} ${targetUnit}`;
    }

    const celsiusValue =
      sourceUnit === "°C"
        ? sourceValue
        : sourceUnit === "°F"
          ? ((sourceValue - 32) * 5) / 9
          : sourceValue - 273.15;
    const convertedValue =
      targetUnit === "°C"
        ? celsiusValue
        : (celsiusValue * 9) / 5 + 32;
    const roundedValue = Number(convertedValue.toFixed(1));
    const formattedValue = Number.isInteger(roundedValue)
      ? String(roundedValue)
      : roundedValue.toFixed(1);
    return `${formattedValue} ${targetUnit}`;
  }

  _renderAdditionalSensors(entityIds, excludedEntityIds) {
    const section = this.shadowRoot.getElementById("additional-sensors");
    const grid = this.shadowRoot.getElementById("additional-sensor-values");
    const visibleEntityIds = [...new Set(entityIds)].filter(
      (entityId) => !excludedEntityIds.has(entityId),
    );
    grid.replaceChildren();

    section.hidden = visibleEntityIds.length === 0;
    for (const entityId of visibleEntityIds) {
      const entity = this._hass.states[entityId];
      const card = document.createElement("article");
      card.className = "reading-card";

      const label = document.createElement("p");
      label.className = "reading-label";
      label.textContent =
        (entity && entity.attributes.friendly_name) || entityId;

      const value = document.createElement("p");
      value.className = "reading-value";
      value.textContent = this._getSensorValue(entityId);

      card.append(label, value);
      grid.appendChild(card);
    }
  }

  _renderConfiguredCount(cardId, countId, items) {
    const seen = new Set();
    for (const item of items) {
      if (!item || !item.entity_id || seen.has(item.entity_id)) {
        continue;
      }
      seen.add(item.entity_id);
    }

    this.shadowRoot.getElementById(cardId).hidden = seen.size === 0;
    this.shadowRoot.getElementById(countId).textContent = String(seen.size);
  }

  _renderPumps(pumps) {
    this._renderConfiguredCount("pumps-card", "pump-count", pumps);
  }

  _renderHeaters(heaters) {
    this._renderConfiguredCount("heaters-card", "heater-count", heaters);
  }

  _setPrimarySensor(
    valueElementId,
    cardElementId,
    hintElementId,
    entityId,
    thresholds,
  ) {
    const entity = entityId ? this._hass.states[entityId] : undefined;
    const available = this._isEntityAvailable(entity);
    this.shadowRoot.getElementById(valueElementId).textContent =
      this._getSensorValue(entityId);
    const card = this.shadowRoot.getElementById(cardElementId);
    const hint = this.shadowRoot.getElementById(hintElementId);
    const evaluation = this._evaluateReadingStatus(entityId, thresholds);
    if (!evaluation) {
      delete card.dataset.status;
      card.removeAttribute("title");
      hint.textContent = thresholds
        ? `Ideal ${thresholds.idealMin}–${thresholds.idealMax}${thresholds.unit ? ` ${thresholds.unit}` : ""}`
        : "";
      return available;
    }
    card.dataset.status = evaluation.status;
    card.title = evaluation.description;
    hint.textContent = evaluation.hint;
    return available;
  }

  _setTemperatureReadings(
    waterTemperatureEntityId,
    temperatureSetpointEntityId,
    temperatureUnit,
  ) {
    this.shadowRoot.getElementById("temperature-card").hidden =
      !waterTemperatureEntityId && !temperatureSetpointEntityId;
    this.shadowRoot.getElementById("water-temperature-reading").hidden =
      !waterTemperatureEntityId;
    this.shadowRoot.getElementById("temperature-setpoint-reading").hidden =
      !temperatureSetpointEntityId;
    this.shadowRoot.getElementById("water-temperature-value").textContent =
      this._getTemperatureValue(waterTemperatureEntityId, temperatureUnit);
    this.shadowRoot.getElementById("temperature-setpoint-value").textContent =
      this._getTemperatureValue(temperatureSetpointEntityId, temperatureUnit);
  }

  _setStatus(message, state) {
    const status = this.shadowRoot.getElementById("status");
    status.textContent = message;
    status.dataset.state = state;
    status.hidden = !message;
  }

  _renderInline(parent, text) {
    const tokenPattern =
      /\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^)]+\)/g;
    let cursor = 0;

    for (const match of text.matchAll(tokenPattern)) {
      const token = match[0];
      const start = match.index;
      if (start > cursor) {
        parent.appendChild(
          document.createTextNode(text.slice(cursor, start)),
        );
      }

      let element;
      if (token.startsWith("**") || token.startsWith("__")) {
        element = document.createElement("strong");
        element.textContent = token.slice(2, -2);
      } else if (token.startsWith("`")) {
        element = document.createElement("code");
        element.textContent = token.slice(1, -1);
      } else if (token.startsWith("*") || token.startsWith("_")) {
        element = document.createElement("em");
        element.textContent = token.slice(1, -1);
      } else {
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        const link = linkMatch && linkMatch[2];
        let safeUrl;
        if (link) {
          try {
            const parsedUrl = new URL(link);
            if (["http:", "https:", "mailto:"].includes(parsedUrl.protocol)) {
              safeUrl = parsedUrl.href;
            }
          } catch {
            safeUrl = undefined;
          }
        }

        if (linkMatch && safeUrl) {
          element = document.createElement("a");
          element.href = safeUrl;
          element.target = "_blank";
          element.rel = "noopener noreferrer";
          element.textContent = linkMatch[1];
        } else {
          element = document.createTextNode(token);
        }
      }

      parent.appendChild(element);
      cursor = start + token.length;
    }

    if (cursor < text.length) {
      parent.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  _renderMarkdown(container, markdown) {
    container.replaceChildren();
    const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
    let paragraphLines = [];
    let listElement;
    let listType;
    let codeLines;

    const flushParagraph = () => {
      if (!paragraphLines.length) {
        return;
      }
      const paragraph = document.createElement("p");
      this._renderInline(paragraph, paragraphLines.join(" "));
      container.appendChild(paragraph);
      paragraphLines = [];
    };

    const flushList = () => {
      listElement = undefined;
      listType = undefined;
    };

    const flushCode = () => {
      const pre = document.createElement("pre");
      const code = document.createElement("code");
      code.textContent = codeLines.join("\n");
      pre.appendChild(code);
      container.appendChild(pre);
      codeLines = undefined;
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();

      if (codeLines) {
        if (line.startsWith("```")) {
          flushCode();
        } else {
          codeLines.push(rawLine);
        }
        continue;
      }

      if (line.startsWith("```")) {
        flushParagraph();
        flushList();
        codeLines = [];
        continue;
      }

      if (!line) {
        flushParagraph();
        flushList();
        continue;
      }

      const heading = line.match(/^(#{1,3})\s+(.+)$/);
      const boldHeading = line.match(/^\*\*(.+?)\*\*:?\s*$/);
      const bullet = line.match(/^[-*+]\s+(.+)$/);
      const orderedItem = line.match(/^\d+[.)]\s+(.+)$/);
      const quote = line.match(/^>\s?(.*)$/);

      if (heading || boldHeading) {
        flushParagraph();
        flushList();
        const level = heading ? heading[1].length : 2;
        const tag = level === 1 ? "h2" : level === 2 ? "h3" : "h4";
        const title = heading
          ? heading[2]
          : boldHeading[1].replace(/:$/, "");
        const element = document.createElement(tag);
        this._renderInline(element, title);
        container.appendChild(element);
        continue;
      }

      if (bullet || orderedItem) {
        flushParagraph();
        const nextType = bullet ? "ul" : "ol";
        if (listType !== nextType) {
          flushList();
          listElement = document.createElement(nextType);
          listType = nextType;
          container.appendChild(listElement);
        }
        const item = document.createElement("li");
        this._renderInline(item, (bullet || orderedItem)[1]);
        listElement.appendChild(item);
        continue;
      }

      if (quote) {
        flushParagraph();
        flushList();
        const blockquote = document.createElement("blockquote");
        const paragraph = document.createElement("p");
        this._renderInline(paragraph, quote[1]);
        blockquote.appendChild(paragraph);
        container.appendChild(blockquote);
        continue;
      }

      flushList();
      paragraphLines.push(line);
    }

    flushParagraph();
    flushList();
    if (codeLines) {
      flushCode();
    }
  }

  _formatAdviceSubtitle(timestamp, isSaved) {
    const base = isSaved
      ? "Most recent saved assessment. Confirm current readings before making changes."
      : "Review the guidance and confirm readings before making changes.";
    if (!timestamp) {
      return base;
    }
    const parsed = new Date(timestamp);
    if (Number.isNaN(parsed.getTime())) {
      return base;
    }
    const formatted = parsed.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
    return isSaved ? `Saved ${formatted}. ${base}` : `Generated ${formatted}. ${base}`;
  }

  _resetCopyButton() {
    if (this._copyResetTimer) {
      clearTimeout(this._copyResetTimer);
      this._copyResetTimer = undefined;
    }
    const button = this.shadowRoot.getElementById("copy-advice");
    button.textContent = "Copy";
  }

  _displayAdvice(advice, timestamp, isSaved) {
    const adviceCard = this.shadowRoot.getElementById("advice-card");
    const adviceContent = this.shadowRoot.getElementById("advice-content");
    const adviceSubtitle = this.shadowRoot.getElementById("advice-subtitle");
    this._currentAdvice = advice;
    this._resetCopyButton();
    this._renderMarkdown(adviceContent, advice);
    adviceSubtitle.textContent = this._formatAdviceSubtitle(timestamp, isSaved);
    adviceCard.hidden = false;
  }

  async _copyAdvice() {
    if (!this._currentAdvice) {
      return;
    }
    const button = this.shadowRoot.getElementById("copy-advice");
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(this._currentAdvice);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const helper = document.createElement("textarea");
      helper.value = this._currentAdvice;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      const previousFocus = this.shadowRoot.activeElement;
      document.body.appendChild(helper);
      helper.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      } finally {
        helper.remove();
        if (previousFocus && typeof previousFocus.focus === "function") {
          previousFocus.focus();
        }
      }
    }

    if (!copied) {
      this._setStatus("Unable to copy assessment to clipboard.", "error");
      return;
    }

    if (this._copyResetTimer) {
      clearTimeout(this._copyResetTimer);
    }
    button.textContent = "Copied!";
    this._copyResetTimer = setTimeout(() => {
      button.textContent = "Copy";
      this._copyResetTimer = undefined;
    }, 2000);
  }

  async _loadLatestAdvice() {
    if (!this._hass) {
      return;
    }
    try {
      const result = await this._hass.callService(
        DOMAIN,
        "get_latest_advice",
        {},
        undefined,
        false,
        true,
      );
      if (this._userInteractedWithAdvice) {
        return;
      }
      const response = result && result.response;
      if (
        response &&
        typeof response.advice === "string" &&
        response.advice.trim()
      ) {
        this._displayAdvice(response.advice, response.timestamp, true);
      }
    } catch {
      // Ignore startup lookup errors so the panel remains usable.
    }
  }

  _setClearConfirmation(confirming) {
    this.shadowRoot.getElementById("clear-memory").hidden = confirming;
    this.shadowRoot.getElementById("cancel-clear-memory").hidden = !confirming;
    this.shadowRoot.getElementById("confirm-clear-memory").hidden = !confirming;
  }

  async _generateAdvice() {
    const button = this.shadowRoot.getElementById("generate-advice");
    const adviceCard = this.shadowRoot.getElementById("advice-card");
    const question = this.shadowRoot.getElementById("question").value.trim();
    const additionalReadings = this.shadowRoot
      .getElementById("additional-readings")
      .value.trim();
    const historyWindow = this.shadowRoot.getElementById("history-window").value;

    this._userInteractedWithAdvice = true;
    button.disabled = true;
    adviceCard.hidden = true;
    this._setStatus(
      "Fetching official guidance and reviewing your readings...",
      "loading",
    );

    try {
      const result = await this._hass.callService(
        DOMAIN,
        "generate_advice",
        {
          question,
          additional_readings: additionalReadings,
          history_window: historyWindow,
        },
        undefined,
        false,
        true,
      );
      const responseAdvice = result.response && result.response.advice;
      if (typeof responseAdvice !== "string" || !responseAdvice.trim()) {
        throw new Error("The AI Task entity returned no advice.");
      }
      this._displayAdvice(
        responseAdvice,
        result.response && result.response.timestamp,
        false,
      );
      this._setStatus("Your water care assessment is ready.", "success");
    } catch (error) {
      this._setStatus(
        error instanceof Error ? error.message : "Unable to generate advice.",
        "error",
      );
    } finally {
      button.disabled = false;
    }
  }

  async _clearMemory() {
    const confirmButton = this.shadowRoot.getElementById("confirm-clear-memory");
    const cancelButton = this.shadowRoot.getElementById("cancel-clear-memory");
    this._userInteractedWithAdvice = true;
    confirmButton.disabled = true;
    cancelButton.disabled = true;
    this._setStatus("Clearing saved memory...", "loading");

    try {
      await this._hass.callService(
        DOMAIN,
        "clear_memory",
        {},
        undefined,
        false,
      );
      this._currentAdvice = undefined;
      this._resetCopyButton();
      this.shadowRoot.getElementById("advice-card").hidden = true;
      this.shadowRoot.getElementById("advice-content").replaceChildren();
      this._setStatus("Saved conversation memory cleared.", "success");
    } catch (error) {
      this._setStatus(
        error instanceof Error ? error.message : "Unable to clear memory.",
        "error",
      );
    } finally {
      confirmButton.disabled = false;
      cancelButton.disabled = false;
      this._setClearConfirmation(false);
    }
  }
}

customElements.define("spa-ai-assistant-panel", SpaAIAssistantPanel);
