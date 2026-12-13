// Etrigan no longer uses push notifications. Earlier versions registered a push service
// worker on every visit; remove it (and its push subscription) from browsers that still have it.
const removeOldServiceWorkers = async () => {
    if (!('serviceWorker' in navigator)) return;
    try {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of registrations) {
            try {
                const subscription = await registration.pushManager?.getSubscription();
                if (subscription) await subscription.unsubscribe();
            } catch (e) { /* ignore */ }
            await registration.unregister();
        }
    } catch (e) {
        // Not fatal: the replacement service-worker.js also uninstalls itself
    }
}

export { removeOldServiceWorkers }
