package com.rp.p2pmesh

import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.PrintWriter
import java.net.InetSocketAddress
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.Executors

/**
 * Minimal offline TCP transport running over a Wi-Fi Direct group.
 * The Wi-Fi Direct Group Owner starts [startServer]; the connecting peer calls [connectClient].
 */
class P2pTransport(
    private val onMessage: (String) -> Unit,
    private val onStatus: (String) -> Unit
) {
    private val io = Executors.newCachedThreadPool()
    private var serverSocket: ServerSocket? = null
    private var socket: Socket? = null
    private var writer: PrintWriter? = null

    fun startServer(port: Int = DEFAULT_PORT) {
        io.execute {
            try {
                onStatus("Group Owner: listening on port $port...")
                serverSocket = ServerSocket(port)
                val client = serverSocket!!.accept()
                attachSocket(client)
            } catch (e: Exception) {
                onStatus("Server error: ${e.message}")
            }
        }
    }

    fun connectClient(hostAddress: String, port: Int = DEFAULT_PORT) {
        io.execute {
            try {
                onStatus("Connecting to Group Owner $hostAddress:$port...")
                val client = Socket()
                client.connect(InetSocketAddress(hostAddress, port), 5_000)
                attachSocket(client)
            } catch (e: Exception) {
                onStatus("Client error: ${e.message}")
            }
        }
    }

    private fun attachSocket(s: Socket) {
        socket = s
        writer = PrintWriter(s.getOutputStream(), true)
        onStatus("Connected to peer (${s.inetAddress.hostAddress})")

        val reader = BufferedReader(InputStreamReader(s.getInputStream()))
        while (!s.isClosed) {
            val line = reader.readLine() ?: break
            onMessage(line)
        }
        onStatus("Peer disconnected")
    }

    fun send(text: String) {
        io.execute {
            writer?.println(text)
        }
    }

    fun close() {
        runCatching { socket?.close() }
        runCatching { serverSocket?.close() }
        io.shutdownNow()
    }

    companion object {
        const val DEFAULT_PORT = 8988
    }
}
