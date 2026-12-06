/* Service Worker vật lý cho Lịch Làm Việc P. Chiết – Đóng Gói (Hỗ trợ Web Push nền & Badge số thông báo) */
"use strict";

self.addEventListener("install", function(event) {
    self.skipWaiting();
});

self.addEventListener("activate", function(event) {
    event.waitUntil(self.clients.claim());
});

async function updateAppBadge(count) {
    try {
        if (self.registration && typeof self.registration.setAppBadge === "function") {
            if (count > 0) {
                await self.registration.setAppBadge(count);
            } else if (typeof self.registration.clearAppBadge === "function") {
                await self.registration.clearAppBadge();
            }
        } else if (typeof navigator !== "undefined" && typeof navigator.setAppBadge === "function") {
            if (count > 0) {
                await navigator.setAppBadge(count);
            } else if (typeof navigator.clearAppBadge === "function") {
                await navigator.clearAppBadge();
            }
        }
    } catch (e) {}
}

self.addEventListener("push", function(event) {
    var payload = {
        title: "P. Chiết – Đóng Gói",
        body: "Có cập nhật mới về lịch làm việc.",
        url: "./",
        tag: "pcdg_schedule_push",
        badgeCount: 1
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

    var nextBadge = typeof payload.badgeCount === "number" && payload.badgeCount > 0 ? payload.badgeCount : 1;

    event.waitUntil(
        Promise.all([
            self.registration.showNotification(payload.title || "P. Chiết – Đóng Gói", {
                body: payload.body || "Có cập nhật mới về lịch làm việc.",
                tag: payload.tag || "pcdg_schedule_push",
                renotify: true,
                badge: "./",
                data: { url: payload.url || self.registration.scope || "./" }
            }),
            updateAppBadge(nextBadge)
        ])
    );
});

self.addEventListener("message", function(event) {
    var msg = event && event.data ? event.data : {};
    if (msg.type === "CLEAR_BADGE") {
        event.waitUntil(updateAppBadge(0));
    } else if (msg.type === "SET_BADGE") {
        event.waitUntil(updateAppBadge(Number(msg.count) || 0));
    }
});

self.addEventListener("notificationclick", function(event) {
    var targetUrl =
        event.notification && event.notification.data && event.notification.data.url
            ? event.notification.data.url
            : (self.registration && self.registration.scope ? self.registration.scope : "./");
    event.notification.close();

    event.waitUntil(
        Promise.all([
            updateAppBadge(0),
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
        ])
    );
});