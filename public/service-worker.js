// Push notifications have been removed from Etrigan.
// Browsers that installed the old push worker fetch this file on their next visit;
// this version cancels the push subscription and uninstalls itself.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const subscription = await self.registration.pushManager.getSubscription();
        if (subscription) await subscription.unsubscribe();
      } catch (e) { /* nothing to clean up */ }
      await self.registration.unregister();
    })()
  );
});
