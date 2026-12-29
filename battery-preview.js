const batteryModels = document.querySelectorAll('.battery-preview model-viewer');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setBatteryRotation(rotate) {
  batteryModels.forEach(model => model.toggleAttribute('auto-rotate', rotate));
}

setBatteryRotation(!reducedMotion.matches);
reducedMotion.addEventListener('change', event => setBatteryRotation(!event.matches));
const previewStatus = document.querySelector('.battery-preview-status');
function updatePreviewStatus() {
  const loaded = [...batteryModels].filter(model => model.loaded).length;
  if (loaded === batteryModels.length) previewStatus.hidden = true;
}
batteryModels.forEach(model => {
  // Ordinary wheel gestures scroll the page; pinch/Ctrl+wheel zoom the model.
  model.addEventListener('wheel', event => {
    if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation();
  }, { capture: true, passive: true });
  let preparing = false;
  const showModel = async () => {
    if (preparing) return;
    preparing = true;
    try {
      await model.updateComplete;
      await model.updateFraming();
      model.jumpCameraToGoal();
      await model.updateComplete;
      // Reveal only after a frame has rendered with the final camera settings.
      await new Promise(resolve => {
        model.addEventListener('pre-render', () => requestAnimationFrame(resolve), {once: true});
      });
      model.closest('.battery-model-slot').classList.remove('has-error');
      model.closest('.battery-model-slot').classList.add('is-loaded');
      updatePreviewStatus();
    } catch {
      model.closest('.battery-model-slot').classList.add('has-error');
      previewStatus.hidden = false;
    } finally {
      preparing = false;
    }
  };
  model.addEventListener('load', showModel);
  model.addEventListener('error', () => {
    model.closest('.battery-model-slot').classList.remove('is-loaded');
    model.closest('.battery-model-slot').classList.add('has-error');
    previewStatus.hidden = false;
  });
  customElements.whenDefined('model-viewer').then(() => {
    if (model.loaded) showModel();
  });
});
