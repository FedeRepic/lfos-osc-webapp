# LFO Cluster — Web OSC Controller

A web-based Low Frequency Oscillator (LFO) cluster with real-time visual feedback and OSC (Open Sound Control) output capabilities. This project provides an intuitive interface for generating and controlling up to 8 independent LFOs with various waveforms, sending their values to any OSC-compatible application or hardware.

## Overview

LFO Cluster is a single-page web application that runs in any modern browser, featuring:
- **8 independent LFOs** with customizable parameters
- **Real-time visual feedback** with animated circular display and waveform previews
- **Interactive physics-based rotation** - drag to spin the control circle
- **WebSocket-to-OSC gateway** for seamless integration with OSC-compatible software
- **Multiple waveform types**: sine, triangle, saw, ramp, square
- **Self-modulation capabilities** for complex LFO behaviors
- **Global controls** for rate, bias, and offset adjustments

## Features

### Visual Interface
- **Circular Control Display**: Visual representation of all 8 LFOs positioned on rotating rings
- **Waveform Preview**: Real-time display of active LFO waveforms
- **Interactive Physics**: Drag the circle to impart rotation velocity
- **Color-coded LFOs**: Each LFO has a distinct color for easy identification

### LFO Parameters
- **Waveform Selection**: Choose from sine, triangle, saw, ramp, or square waves
- **Rate Control**: 0.01 Hz to 8 Hz frequency range per LFO
- **Depth Control**: 0% to 100% amplitude modulation
- **Bias & Offset**: Fine-tune the output range and center point
- **Self-Modulation**: LFOs can modulate their own rate for complex patterns
- **Enable/Disable**: Toggle individual LFOs on/off

### OSC Integration
- **Real-time OSC Output**: Values sent at 60fps when enabled
- **Flexible Addressing**: Configurable OSC address patterns
- **WebSocket Gateway**: Bridge between web interface and UDP OSC
- **Dynamic Target Configuration**: Change OSC destination without restart

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn package manager

### Setup

1. **Clone or download** this repository
2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the WebSocket OSC Gateway**:
   ```bash
   node ws-osc-gateway.js [port]
   ```
   Default port is 8081 if not specified.

4. **Open the web interface**:
   - Simply open `index.html` in any modern web browser
   - Or serve via HTTP server for network access

## Usage

### Starting the System

1. **Launch the Gateway**:
   ```bash
   node ws-osc-gateway.js 8081
   ```
   The gateway will listen on `ws://localhost:8081`

2. **Open the Web Interface**:
   - Open `index.html` in your browser
   - The interface will load with 8 default LFOs (only LFO 1 enabled)

3. **Connect to Gateway**:
   - Enter the gateway WebSocket URL (default: `ws://localhost:8081`)
   - Enter your OSC target (default: `127.0.0.1:9000`)
   - Click "Connect"

### Controlling LFOs

#### Individual LFO Controls
Each LFO has the following controls:
- **Enable Checkbox**: Toggle LFO on/off
- **Waveform Dropdown**: Select waveform type
- **Rate Slider**: Adjust frequency (0.01-8 Hz)
- **Depth Slider**: Adjust amplitude (0-100%)
- **Bias Slider**: Adjust waveform bias (-1 to 1)
- **Offset Slider**: Adjust output offset (-1 to 1)
- **Self-Mod Slider**: Amount of self-rate modulation (-1 to 1)
- **Reset Button**: Reset phase and self-modulation to zero

#### Global Controls
- **Play/Pause**: Start/stop all LFOs
- **Global Rate**: Multiplier for all LFO rates (0.01-4x)
- **Global Bias**: Offset applied to all LFO outputs
- **Global Offset**: Additional offset for all outputs
- **Send Values**: Toggle OSC output on/off
- **Send Format**: Choose OSC message format

### OSC Message Format

#### Simple Format (Default)
```
/lfo/N/value [float]
```
Where N is 0-7 (LFO index) and float is -1.0 to 1.0

#### Full Format
```
/lfo/N [rate, depth, bias, offset, value]
```
Sends all parameters for the specified LFO

### OSC Target Configuration

The OSC target can be any application or device that accepts OSC over UDP. Common targets include:

- **Pure Data**: `[netreceive 9000]`
- **Max/MSP**: `[udpreceive 9000]`
- **SuperCollider**: `OSCdef(\lfo, {|msg| ...}, '/lfo/*')`
- **Ableton Live**: With Max for Live OSC devices
- **TouchDesigner**: OSC In CHOP
- **Resolume**: OSC input for VJ software

## Technical Architecture

### Components

1. **Frontend (`index.html`)**
   - Single-page application with embedded JavaScript
   - Canvas-based visualization
   - WebSocket client for OSC communication
   - Runs entirely in the browser

2. **Gateway (`ws-osc-gateway.js`)**
   - Node.js WebSocket server
   - OSC client using `osc.js` library
   - Bridges WebSocket messages to UDP OSC
   - Handles multiple client connections

### Message Flow

```
Browser (LFO Cluster)
        ↕ WebSocket (JSON)
Gateway Server (ws-osc-gateway.js)
        ↕ UDP OSC
Target Application (Pure Data, Max, etc.)
```

### JSON Message Format (WebSocket)

#### Configuration Message
```json
{"type": "config", "target": "127.0.0.1:9000"}
```

#### OSC Message
```json
{"type": "osc", "address": "/lfo/0/value", "args": [0.75]}
```

## Development

### Project Structure
```
lfos-osc-webapp/
├── index.html          # Main web interface
├── ws-osc-gateway.js   # WebSocket-to-OSC gateway
├── package.json        # Node.js dependencies
└── README.md          # This file
```

### Dependencies
- **Frontend**: No external dependencies (pure HTML/CSS/JS)
- **Gateway**:
  - `ws`: WebSocket library for Node.js
  - `osc`: OSC library for Node.js

### Customization

#### Adding New Waveforms
Edit the `sampleWave()` function in `index.html` to add new waveform types.

#### Changing OSC Address Patterns
Modify the `sendOsc()` function calls in the animation loop to change OSC addressing.

#### Visual Styling
All styling is contained in the `<style>` section of `index.html`. Colors and layout can be easily customized.

## Troubleshooting

### Connection Issues
- **Gateway not starting**: Ensure port 8081 is available or specify a different port
- **WebSocket connection failed**: Check gateway is running and firewall allows connections
- **OSC not received**: Verify target IP/port and ensure OSC receiver is listening

### Performance
- **High CPU usage**: Reduce number of enabled LFOs or lower browser refresh rate
- **Stuttering animation**: Check for other CPU-intensive applications

### Browser Compatibility
- **Chrome/Chromium**: Full support
- **Firefox**: Full support
- **Safari**: Full support
- **Edge**: Full support

## Examples

### Pure Data Patch
```
[netreceive 9000]
|
[route /lfo/0/value]
|
[unpack f]
|
[* 127]  // Scale to MIDI range
|
[int]
|
[ctlout 1]  // Send to MIDI CC 1
```

### SuperCollider Example
```supercollider
OSCdef(\lfo0, {|msg|
    msg[1].postln;  // Print LFO 0 value
    ~lfo0 = msg[1]; // Store in variable
}, '/lfo/0/value');
```

## License

ISC License - Feel free to use, modify, and distribute.

## Contributing

This is a standalone project designed for simplicity. For contributions or issues, please refer to the project repository.