if ("serviceWorker" in navigator) { navigator.serviceWorker.register(new URL("../service-worker.js?v=11", document.currentScript.src)).catch(() => {}); }
