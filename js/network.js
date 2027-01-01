// ALBAB FIRE ZONE v8.0 — Low-Latency Online Multiplayer Transport (MQTT over WSS, Multi-Broker Failover, Live Ping RTT)

const BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt",
];

export function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "ALB";
  for (let i = 0; i < 3; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function generatePlayerId() {
  return "p_" + Math.random().toString(36).slice(2, 9);
}

export class NetworkManager {
  constructor() {
    this.client = null;
    this.connected = false;
    this.roomCode = null;
    this.isHost = false;
    this.playerId = generatePlayerId();
    this.brokerIdx = 0;
    this.onStatus = () => {};
    this.onMessage = () => {};
    this.pingMs = 0;
    this._joinRetryTimer = null;
    this._connectTimeout = null;
    this._pingTimer = null;
  }

  get topicH2C() { return `albabfire26/${this.roomCode}/h2c`; }
  get topicC2H() { return `albabfire26/${this.roomCode}/c2h`; }

  connect(roomCode, isHost, playerInfo) {
    this.disconnect();
    this.roomCode = roomCode.trim().toUpperCase();
    this.isHost = isHost;
    this.playerInfo = playerInfo;
    this.brokerIdx = 0;
    this._tryConnect();
  }

  _tryConnect() {
    if (!window.mqtt) {
      this.onStatus("error", "Library jaringan belum dimuat.");
      return;
    }
    const url = BROKERS[this.brokerIdx % BROKERS.length];
    this.onStatus("connecting", `Menghubungkan server ALBAB (${this.brokerIdx + 1}/${BROKERS.length})...`);

    const clientId = `albab_${this.playerId}_${Math.floor(Math.random() * 9999)}`;
    const client = window.mqtt.connect(url, {
      clientId,
      clean: true,
      connectTimeout: 6000,
      reconnectPeriod: 2500,
      keepalive: 25,
    });
    this.client = client;

    clearTimeout(this._connectTimeout);
    this._connectTimeout = setTimeout(() => {
      if (!this.connected && this.client === client) {
        client.end(true);
        this.brokerIdx++;
        if (this.brokerIdx < BROKERS.length * 2) {
          this._tryConnect();
        } else {
          this.onStatus("error", "Gagal konek server online. Coba lagi atau main Solo.");
        }
      }
    }, 6500);

    client.on("connect", () => {
      if (this.client !== client) return;
      clearTimeout(this._connectTimeout);
      this.connected = true;

      const subTopic = this.isHost ? this.topicC2H : this.topicH2C;
      client.subscribe(subTopic, { qos: 0 }, (err) => {
        if (err) {
          this.onStatus("error", "Gagal subscribe room: " + err.message);
          return;
        }
        this.onStatus("connected", this.isHost ? "Online • Room ALBAB siap menerima teman!" : "Terhubung • Menggabung ke Host...");
        if (!this.isHost) {
          this._sendJoin();
          clearInterval(this._joinRetryTimer);
          this._joinRetryTimer = setInterval(() => this._sendJoin(), 1400);
          clearInterval(this._pingTimer);
          this._pingTimer = setInterval(() => {
            if (this.connected) this.sendToHost({ t: "ping", ts: Date.now() });
          }, 3000);
        }
      });
    });

    client.on("message", (_topic, payload) => {
      try {
        const msg = JSON.parse(payload.toString());
        if (msg.sender === this.playerId) return;
        if (msg.t === "ping" && this.isHost) {
          this.broadcast({ t: "pong", to: msg.sender, ts: msg.ts });
          return;
        }
        if (msg.t === "pong" && msg.to === this.playerId) {
          this.pingMs = Math.max(1, Math.min(999, Date.now() - msg.ts));
          return;
        }
        this.onMessage(msg);
      } catch (_e) {}
    });

    client.on("error", () => {});
    client.on("offline", () => {
      if (this.client === client) {
        this.onStatus("connecting", "Koneksi terputus, menyambung ulang...");
      }
    });
  }

  _sendJoin() {
    if (!this.connected || this.isHost) return;
    this.sendToHost({
      t: "join",
      id: this.playerId,
      name: this.playerInfo.name,
      skin: this.playerInfo.skin,
    });
  }

  stopJoinRetry() {
    clearInterval(this._joinRetryTimer);
    this._joinRetryTimer = null;
  }

  broadcast(msg) {
    if (!this.connected || !this.client || !this.isHost) return;
    msg.sender = this.playerId;
    this.client.publish(this.topicH2C, JSON.stringify(msg), { qos: 0 });
  }

  sendToHost(msg) {
    if (!this.connected || !this.client || this.isHost) return;
    msg.sender = this.playerId;
    this.client.publish(this.topicC2H, JSON.stringify(msg), { qos: 0 });
  }

  disconnect() {
    clearTimeout(this._connectTimeout);
    clearInterval(this._pingTimer);
    this._pingTimer = null;
    this.pingMs = 0;
    this.stopJoinRetry();
    if (this.client) {
      if (this.connected && !this.isHost) {
        try { this.sendToHost({ t: "leave", id: this.playerId }); } catch (_e) {}
      }
      try { this.client.end(true); } catch (_e) {}
      this.client = null;
    }
    this.connected = false;
    this.roomCode = null;
  }
}
