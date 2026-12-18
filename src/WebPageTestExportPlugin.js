import { WPTStringifyChromeRecording } from "webpagetest-chrome-recorder";

let view;
let latestRecording;

/* eslint-disable no-undef */
const pluginName = chrome.runtime.getManifest().name.endsWith("(Internal)")
  ? "WebPageTest (Internal)"
  : "WebPageTest";

if (chrome.devtools) {
  (async () => {
    view = await chrome.devtools.recorder.createView(
      /* name= */ pluginName,
      /* pagePath= */ "Replay.html"
    );

    view.onShown.addListener(() => {
      // Recorder has shown the view. Send additional data to the view if needed.
      if (latestRecording) {
        chrome.runtime.sendMessage(latestRecording);
      }
    });

    view.onHidden.addListener(() => {
      // Recorder has hidden the view.
    });
  })();
}
export class RecorderPlugin {
  async stringify(recording) {
    return await WPTStringifyChromeRecording(recording);
  }
  async stringifyStep(step) {
    return await WPTStringifyChromeRecording(step);
  }

  replay(recording) {
    // show() only works while Recorder is handling the Replay click, so it can't wait for the conversion.
    latestRecording = null;
    WPTStringifyChromeRecording(recording).then((script) => {
      latestRecording = script;
      chrome.runtime.sendMessage(script);
    });
    view.show();
  }
}

/* eslint-disable no-undef */
if (chrome.devtools) {
  chrome.devtools.recorder.registerRecorderExtensionPlugin(
    new RecorderPlugin(),
    /* name=*/ pluginName,
    /* mediaType=*/ "text/plain"
  );
}
