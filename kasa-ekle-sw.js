// Hızlı ekle (kasa-ekle.html) için servis çalışanı: sadece uygulama olarak yüklenebilsin diye.
// Önbellek tutmaz, her şey ağdan gelir.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => { /* ağdan normal şekilde gelir */ });
