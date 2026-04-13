# companion-module-macinnesevents-eventstimer

Bitfocus Companion module for **EventsTimer** — a Raspberry Pi-based network timer. Connects via WebSocket and exposes full timer control as Companion actions, feedbacks, variables, and button presets.

---

## Requirements

- [Bitfocus Companion](https://bitfocus.io/companion) v3.0 or later
- EventsTimer running and reachable on the network (default: `timer.local:80`)

---

## Installation

### From Companion (recommended)

Search for **EventsTimer** in the Companion module store and install directly.

### From source

```bash
git clone https://github.com/NinjaDurdle/companion-module-macinnesevents-eventstimer.git
cd companion-module-macinnesevents-eventstimer
npm install
npm run build
```

Then add the `dist/` output as a local module in Companion.

---

## Configuration

| Field | Default       | Description                          |
|-------|---------------|--------------------------------------|
| Host  | `timer.local` | Hostname or IP address of the server |
| Port  | `80`          | WebSocket/HTTP port                  |

The module connects to `ws://<host>:<port>/` and reconnects automatically with exponential backoff if the connection drops.

---

## Actions

| Action             | Options                                      | Notes                                        |
|--------------------|----------------------------------------------|----------------------------------------------|
| Start              | —                                            | No-op if already running                     |
| Pause              | —                                            | Stops tick, keeps current time               |
| Stop               | —                                            | Zeroes display, clears flash state           |
| Reset              | —                                            | Returns to target time, stops                |
| Set Time           | Time (HH:MM:SS, supports variables)          | Sets both current and target time            |
| Add Time           | Seconds (1–86400)                            | Adds to the running timer                    |
| Subtract Time      | Seconds (1–86400)                            | Subtracts from the running timer             |
| Set Mode           | Countdown / Count Up / Clock / External      |                                              |
| Set End Behavior   | Hold / Flash / Next Preset                   |                                              |
| Load Preset        | Dropdown populated from server presets       |                                              |
| Set Message        | Text (supports variables)                    | Displayed on the timer screen                |
| Clear Message      | —                                            |                                              |

---

## Feedbacks

| Feedback                    | Type    | Description                                              |
|-----------------------------|---------|----------------------------------------------------------|
| Timer is running            | Boolean | Active while the timer is running                        |
| Current mode                | Boolean | Active when the timer is in the selected mode            |
| Time remaining ≤ threshold  | Boolean | Active when `currentMs` is at or below the threshold     |
| End reached                 | Boolean | Active when countdown has finished and flash is active   |
| Message active              | Boolean | Active when a message text is set                        |

---

## Variables

| Variable                        | Description                        |
|---------------------------------|------------------------------------|
| `$(eventstimer:time)`           | Current time as `HH:MM:SS`         |
| `$(eventstimer:ms)`             | Current time in milliseconds       |
| `$(eventstimer:mode)`           | Current mode string                |
| `$(eventstimer:running)`        | `true` or `false`                  |
| `$(eventstimer:end_reached)`    | `true` or `false`                  |
| `$(eventstimer:message)`        | Active message text                |

Variables update every 100 ms while the timer is running.

---

## Button Presets

Ready-made buttons are available under **Transport** and **Time Adjust** categories:

- **GO** — starts the timer, turns brighter green when running
- **PAUSE** — pauses the timer
- **STOP** — stops and zeroes the timer
- **RESET** — resets to target time
- **+1:00** — adds one minute
- **-1:00** — subtracts one minute

---

## Mode notes

- **Countdown** — counts down from `targetMs` to 0. End behavior triggers at 0.
- **Count Up** — counts up from 0.
- **Clock** — always running; `currentMs` is time of day in ms since midnight.
- **External** — driven by a hardware bridge (Irisdown, LTC, etc.). `running` is `true` automatically.

---

## License

MIT — see [LICENSE](LICENSE)
