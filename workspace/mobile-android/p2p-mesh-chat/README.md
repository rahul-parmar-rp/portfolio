# Offline P2P Mesh Chat Skeleton (Kotlin + Android Wi-Fi Direct)

A minimal, zero-internet peer-to-peer communication skeleton for Android devices using **Wi-Fi Direct (`WifiP2pManager`)** and **TCP sockets**.

## Architecture

- **`WifiDirectBroadcastReceiver.kt`**: Listens for `WIFI_P2P_PEERS_CHANGED_ACTION` and `WIFI_P2P_CONNECTION_CHANGED_ACTION`.
- **`P2pTransport.kt`**: Opens a `ServerSocket` on the Wi-Fi Direct Group Owner (port `8988`) and connects a client `Socket` from the joining peer for bidirectional line-based messaging (easy to upgrade to JSON packets for games, file transfer, or local social discovery).
- **`MainActivity.kt`**: Minimal 3-step flow: **Discover Peers → Connect → Send Message**.

## How to Test

1. Open `workspace/mobile-android/p2p-mesh-chat` in Android Studio.
2. Install on **two physical Android devices** (Wi-Fi Direct is not supported on standard emulators).
3. Tap **Discover Nearby Peers** on both devices, then **Connect** on one device and exchange offline messages.
