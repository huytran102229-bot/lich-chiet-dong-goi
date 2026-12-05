/* Service Worker vật lý cho Lịch Làm Việc P. Chiết – Đóng Gói (Hỗ trợ Web Push nền trên iOS & Android) */
"use strict";

const DEFAULT_ICON_SVG =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">' +
        '<rect width="512" height="512" rx="112" fill="#1e3a8a"/>' +
        '<text x="256" y="255" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="900" font-size="148">CĐG</text>' +
        '<text x="256" y="345" text-anchor="middle" fill="#93c5fd" font-family="Arial,sans-serif" font-weight="700" font-size="48">LỊCH CA KÍP</text>' +
        '</svg>'
    );

self.addEventListener("install", function(event) {
    self.skipWaiting();
});

self.addEventListener("activate", function(event) {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("push", function(event) {
    var payload = {
        title: "P. Chiết – Đóng Gói",
        body: "Có cập nhật mới về lịch làm việc.",
        url: "./",
        tag: "pcdg_schedule_push"
    };

    if (event.data) {
        try {
            var parsed = event.data.json();
            if (parsed && typeof parsed === "object") {
                payload = Object.assign(payload, parsed);
            }
        } catch (err) {
            payload.body = event.data.text();
        }
    }

    event.waitUntil(
        self.registration.showNotification(payload.title, {
            body: payload.body,
            icon: DEFAULT_ICON_SVG,
            badge: DEFAULT_ICON_SVG,
            tag: payload.tag || "pcdg_schedule_push",
            renotify: true,
            vibrate: [200, 100, 200],
            data: { url: payload.url || self.registration.scope || "./" }
        })
    );
});

self.addEventListener("notificationclick", function(event) {
    var targetUrl =
        event.notification && event.notification.data && event.notification.data.url
            ? event.notification.data.url
            : (self.registration && self.registration.scope ? self.registration.scope : "./");
    event.notification.close();

    event.waitUntil(
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(clientList) {
            for (var i = 0; i < clientList.length; i++) {
                var client = clientList[i];
                if ("focus" in client) {
                    return client.focus();
                }
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow(targetUrl);
            }
        })
    );
});