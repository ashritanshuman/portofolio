const WEB_HAPTICS_CDN = "https://cdn.jsdelivr.net/npm/web-haptics@0.0.6/dist/index.mjs";

let haptic = window.WebHaptics ? new window.WebHaptics() : { trigger: () => {} };

import(/* @vite-ignore */ WEB_HAPTICS_CDN)
  .then((mod) => {
    if (mod?.WebHaptics) {
      haptic = new mod.WebHaptics();
    }
  })
  .catch(() => {});

export const triggerHaptic = (type) => {
  haptic.trigger(type);
};
