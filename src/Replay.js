// Wait for the message from the extension to replay.
// You can also provide static content via the HTML page
// or have a different workflow around the events.
/* eslint-disable no-undef */

import {
  ENVIRONMENTS,
  DEFAULT_ENVIRONMENT,
  DEFAULT_DEVICE_TYPE_ID,
  submitScriptedTest,
  firstNavigateUrl,
} from "./catchpointApi.js";
import { ENABLE_ENV_SWITCH } from "./buildConfig.js";

const API_KEY_DOCS_URL = "https://docs.webpagetest.org/api/keys/";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (typeof request !== "string") {
    return;
  }
  localStorage.setItem("recording", request);
  main();
});

function showAlert(message) {
  document.querySelector(".alertText").textContent = message;
  document.querySelector(".alertBox").style.display = "block";
}

function hideAlert() {
  document.querySelector(".alertBox").style.display = "none";
}

function currentEnvironment() {
  if (!ENABLE_ENV_SWITCH) {
    return DEFAULT_ENVIRONMENT;
  }
  const saved = localStorage.getItem("environment");
  return ENVIRONMENTS[saved] ? saved : DEFAULT_ENVIRONMENT;
}

const initHTML = document.body.innerHTML;

async function main() {
  const recording = localStorage.getItem("recording");
  const testId = localStorage.getItem("testId");

  if (!testId) {
    document.body.innerHTML = `
    <head>
    <title>webpagetest Recorder UI</title>
    <style>
    html {
      height: auto;
      width: auto;
      background: rgb(27, 42, 74);
      background: linear-gradient(
        90deg,
        rgba(27, 42, 74, 1) 0%,
        rgba(58, 2, 81, 1) 35%,
        rgba(137, 11, 143, 1) 100%
      );
    }
    body {
      margin: 0;
      padding: 0;
      font-family: "Open Sans", sans-serif;
    }
    .main {
      background: rgb(27, 42, 74);
      background: linear-gradient(
        90deg,
        rgba(27, 42, 74, 1) 0%,
        rgba(58, 2, 81, 1) 35%,
        rgba(137, 11, 143, 1) 100%
      );
      display: flex;
      justify-content: flex-start;
      align-items: center;
      flex-direction: column;
      margin-top: 20px;
    }

    .heading {
      color: white;
      margin-bottom: 30px;
    }

    .wptheader_logo {
      width: 20vw;
    }

    .subhead {
      color: white;
      font-size: 15px;
    }

    .subhead a {
      color: rgb(7, 253, 80);
      text-decoration: none;
    }

    form {
      width: 50vw;
      position: relative;
      align-items: center;
    }

    .input_api {
      width: 100%;
      max-width: 100%;
      border: 0px;
      box-sizing: border-box;
      border-radius: 2rem;
      margin-top: 0;
      font-size: 1.4em;
      padding: 20px 30px;
      box-shadow: inset 0 0 5px #000;
    }

    .alertBox {
      display: none;
      margin-top: -15px;
    }

    .alert {
      position: relative;
      top: 10;
      left: 0;
      width: auto;
      height: auto;
      padding: 10px;
      margin: 10px;
      line-height: 1.8;
      border-radius: 5px;
      cursor: hand;
      cursor: pointer;
      font-family: sans-serif;
      font-weight: 400;
    }

    .alertCheckbox {
      display: none;
    }

    .alertText {
      display: table;
      margin: 0 auto;
      text-align: center;
      font-size: 16px;
    }

    .error {
      background-color: #fee;
      border: 1px solid #edd;
      color: #a66;
    }

    input[type="submit"].start_test,
    button.start_test,
    a.btn-primary {
      cursor: pointer;
      justify-self: flex-end;
      position: relative;
      border: 0;
      border-radius: 4px;
      padding: 0.6875em 1em;
      background: #f9d856;
      font-size: 1.2em;
      cursor: pointer;
      color: #111;
      text-decoration: none;
      margin-top: 10px;
    }

    .fieldRow {
      margin: 10px 0;
      display: flex;
      justify-content: space-between;
    }
    .fieldRow-btn {
      display: flex;
      justify-content: flex-end;
    }

    select,
    input[type="text"],
    input[type="number"] {
      font-size: 1em;
      padding: 0.6875em 1.3125em;
      border-radius: 4px;
      border: 0px;
      width: 80%;
      max-width: 90%;
    }

    .advanced_settings-container {
      background: rgb(27, 42, 74);
      border-radius: 10px;
      margin-top: 1rem;
      padding: 1rem 0.5rem;
    }

    @media (max-width: 900px) {
      form {
        width: 90vw;
      }
    }

    #loading {
      display: inline-block;
      position: absolute;
      right: 5%;
      top: 25%;
      width: 15px;
      height: 15px;
      border: 3px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: #000000;
      animation: spin 1s ease-in-out infinite;
      -webkit-animation: spin 1s ease-in-out infinite;
    }

    @keyframes spin {
      to {
        -webkit-transform: rotate(360deg);
      }
    }
    @-webkit-keyframes spin {
      to {
        -webkit-transform: rotate(360deg);
      }
    }

    .hide {
      display: none !important;
    }
  </style>
  </head>
  <body>
  <div class="main">
  <div class="heading">
    <a class="wptheader" href="https://www.webpagetest.org" target="_blank">
      <img
        class="wptheader_logo"
        src="/assets/wpt-logo.svg"
        alt="WebPageTest by Catchpoint: Recorder UI"
      />
    </a>
  </div>
  <form>
    <div class="fieldRow ${ENABLE_ENV_SWITCH ? "" : "hide"}">
      <label for="environment" style="color: #fff">Environment: </label>
      <select name="environment" id="environment"></select>
    </div>
    <input
      class="input_api"
      type="password"
      name="apiKey"
      id="apiKey"
      placeholder="Enter Catchpoint API key..."
      required="true"
    />
    <label class="alertBox">
      <input type="checkbox" class="alertCheckbox" autocomplete="off" />
      <div class="alert error">
        <span class="alertText"></span>
      </div>
    </label>
    <div class="subhead">
      <p>
        Don't have one? Get it from
        <a href="${API_KEY_DOCS_URL}" target="_blank">here</a>
      </p>
    </div>

    <div class="advanced_settings-container">
      <div class="fieldRow">
        <label for="lang" style="color: #fff">Runs: </label>
        <select name="runs" id="runs" class="connectivitySelect">
          <option value="1" selected>1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
          <option value="7">7</option>
          <option value="8">8</option>
          <option value="9">9</option>
        </select>
      </div>

      <div class="fieldRow">
        <label for="rv" style="color: #fff"
          ><input type="checkbox" name="repeatView" id="repeatView" class="checkbox" />
          Include Repeat View
          <small>(Loads the page, closes the browser and then loads the page again)</small></label
        >
      </div>

      <div class="fieldRow fieldRow-btn">
        <button type="submit" class="start_test">Start Test →</button>
        <!-- <input type="submit" value="Start Test →" class="start_test" /> -->
      </div>
    </div>
  </form>
</div>
  </body>
        `;

    const environmentSelect = document.getElementById("environment");
    const apiKeyInput = document.getElementById("apiKey");

    Object.entries(ENVIRONMENTS).forEach(([key, env]) => {
      environmentSelect.appendChild(new Option(env.label, key));
    });
    environmentSelect.value = currentEnvironment();

    environmentSelect.addEventListener("change", () => {
      localStorage.setItem("environment", environmentSelect.value);
    });

    document.querySelector("form").onsubmit = (event) => {
      event.preventDefault();

      const apiKey = apiKeyInput.value.trim();
      const url = firstNavigateUrl(recording);

      hideAlert();
      if (!url) {
        showAlert("The recording has no navigate step, so there is no URL to test.");
        return;
      }

      const test = {
        url,
        deviceType: DEFAULT_DEVICE_TYPE_ID,
        runs: Number(document.getElementById("runs").value),
        firstViewOnly: !document.getElementById("repeatView").checked,
        notes: "Submitted from the WebPageTest Recorder Extension",
        script: { body: recording },
      };

      showSpinner();

      (async () => {
        try {
          const id = await submitScriptedTest(currentEnvironment(), apiKey, test);
          localStorage.setItem("testId", String(id));
          main();
        } catch (err) {
          hideSpinner();
          showAlert(err.message || "Could not reach the Catchpoint API.");
        }
      })();
    };
    return;
  }

  document.body.innerHTML = initHTML;
  document.getElementById("testId").textContent = testId;

  document.getElementById("copyTestId").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(testId);
    } catch {
      // The Recorder view is an iframe in DevTools, where the async clipboard API can be blocked.
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("testId"));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      document.execCommand("copy");
    }
    document.getElementById("copyTestId").textContent = "Copied";
  });

  document.getElementById("newTest").addEventListener("click", () => {
    localStorage.removeItem("testId");
    main();
  });

  function showSpinner() {
    document.querySelector(".start_test").innerHTML = `Start Test &nbsp;&nbsp;&nbsp;
          <div id="loading"></div>`;
  }
  function hideSpinner() {
    document.querySelector(".start_test").innerHTML = `Start Test →`;
  }
}
