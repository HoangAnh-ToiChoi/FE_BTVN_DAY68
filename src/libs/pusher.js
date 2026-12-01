import PusherJS from "pusher-js";

const client = new PusherJS(import.meta.env.VITE_SOKETI_KEY, {
    wsHost: import.meta.env.VITE_SOKETI_HOST,
    wsPort: import.meta.env.VITE_SOKETI_PORT,
    cluster: "",
    forceTLS: false,
    disableStats: true,
    enabledTransports: ["ws", "wss"],
});

export default client;
