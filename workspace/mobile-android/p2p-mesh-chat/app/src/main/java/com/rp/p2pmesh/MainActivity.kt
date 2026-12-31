package com.rp.p2pmesh

import android.Manifest
import android.annotation.SuppressLint
import android.content.IntentFilter
import android.net.wifi.WpsInfo
import android.net.wifi.p2p.WifiP2pConfig
import android.net.wifi.p2p.WifiP2pDevice
import android.net.wifi.p2p.WifiP2pManager
import android.os.Build
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : AppCompatActivity() {

    private lateinit var manager: WifiP2pManager
    private lateinit var channel: WifiP2pManager.Channel
    private lateinit var receiver: WifiDirectBroadcastReceiver
    private lateinit var transport: P2pTransport

    private lateinit var statusView: TextView
    private lateinit var logView: TextView
    private var discoveredPeers: List<WifiP2pDevice> = emptyList()

    private val intentFilter = IntentFilter().apply {
        addAction(WifiP2pManager.WIFI_P2P_STATE_CHANGED_ACTION)
        addAction(WifiP2pManager.WIFI_P2P_PEERS_CHANGED_ACTION)
        addAction(WifiP2pManager.WIFI_P2P_CONNECTION_CHANGED_ACTION)
    }

    @SuppressLint("MissingPermission")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestP2pPermissions()

        manager = getSystemService(WIFI_P2P_SERVICE) as WifiP2pManager
        channel = manager.initialize(this, mainLooper, null)

        transport = P2pTransport(
            onMessage = { msg -> runOnUiThread { appendLog("Peer: $msg") } },
            onStatus = { st -> runOnUiThread { statusView.text = st } }
        )

        receiver = WifiDirectBroadcastReceiver(
            manager = manager,
            channel = channel,
            onPeersChanged = { peers ->
                discoveredPeers = peers
                runOnUiThread {
                    val names = peers.joinToString(", ") { "${it.deviceName} (${it.deviceAddress})" }
                    statusView.text = if (peers.isEmpty()) "No peers found yet." else "Peers: $names"
                }
            },
            onConnected = { info ->
                val host = info.groupOwnerAddress?.hostAddress ?: return@WifiDirectBroadcastReceiver
                if (info.isGroupOwner) transport.startServer()
                else transport.connectClient(host)
            }
        )

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(40, 40, 40, 40)
        }

        val title = TextView(this).apply {
            text = "Offline P2P Wi-Fi Direct Skeleton"
            textSize = 20f
        }

        statusView = TextView(this).apply {
            text = "Tap Discover Peers on both Android devices."
            setPadding(0, 12, 0, 12)
        }

        val discoverBtn = Button(this).apply {
            text = "1. Discover Nearby Peers"
            setOnClickListener {
                manager.discoverPeers(channel, object : WifiP2pManager.ActionListener {
                    override fun onSuccess() { statusView.text = "Scanning for Wi-Fi Direct peers..." }
                    override fun onFailure(reason: Int) { statusView.text = "Discovery failed (code $reason)" }
                })
            }
        }

        val connectBtn = Button(this).apply {
            text = "2. Connect to First Discovered Peer"
            setOnClickListener {
                val peer = discoveredPeers.firstOrNull() ?: run {
                    statusView.text = "No peer discovered yet."
                    return@setOnClickListener
                }
                val config = WifiP2pConfig().apply {
                    deviceAddress = peer.deviceAddress
                    wps.setup = WpsInfo.PBC
                }
                manager.connect(channel, config, object : WifiP2pManager.ActionListener {
                    override fun onSuccess() { statusView.text = "Connecting to ${peer.deviceName}..." }
                    override fun onFailure(reason: Int) { statusView.text = "Connect failed (code $reason)" }
                })
            }
        }

        val msgInput = EditText(this).apply {
            hint = "Type offline P2P message..."
        }

        val sendBtn = Button(this).apply {
            text = "3. Send Message"
            setOnClickListener {
                val text = msgInput.text.toString().trim()
                if (text.isNotEmpty()) {
                    transport.send(text)
                    appendLog("Me: $text")
                    msgInput.setText("")
                }
            }
        }

        logView = TextView(this).apply {
            text = "Chat log:\n"
            setPadding(0, 20, 0, 0)
        }

        listOf(title, statusView, discoverBtn, connectBtn, msgInput, sendBtn, logView)
            .forEach(root::addView)

        val scroll = ScrollView(this).apply {
            clipToPadding = false
            addView(root)
        }
        ViewCompat.setOnApplyWindowInsetsListener(scroll) { view, windowInsets ->
            val bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            windowInsets
        }
        setContentView(scroll)
    }

    private fun requestP2pPermissions() {
        val perms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            arrayOf(Manifest.permission.NEARBY_WIFI_DEVICES)
        } else {
            arrayOf(Manifest.permission.ACCESS_FINE_LOCATION)
        }
        ActivityCompat.requestPermissions(this, perms, 200)
    }

    private fun appendLog(line: String) {
        logView.append("$line\n")
    }

    override fun onResume() {
        super.onResume()
        ContextCompat.registerReceiver(this, receiver, intentFilter, ContextCompat.RECEIVER_EXPORTED)
    }

    override fun onPause() {
        super.onPause()
        unregisterReceiver(receiver)
    }

    override fun onDestroy() {
        transport.close()
        super.onDestroy()
    }
}
