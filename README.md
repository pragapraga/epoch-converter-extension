# Epoch Timestamp Converter - Chrome Extension

A simple Chrome extension that converts selected epoch timestamps to human-readable dates.

## Features

- **Auto-detection**: Automatically detects if selected text is an epoch timestamp
- **Multiple formats**: Supports seconds, milliseconds, microseconds, and nanoseconds
- **Rich display**: Shows Local time, UTC, ISO 8601, and relative time
- **Non-intrusive**: Tooltip appears near your selection and disappears when you click elsewhere

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in the top right corner)
3. Click **Load unpacked**
4. Select the `epoch-converter-extension` folder
5. The extension is now installed!

## Usage

1. Visit any webpage
2. Select (highlight) an epoch timestamp value (e.g., `1706457600` or `1706457600000`)
3. A tooltip will appear showing:
   - **LOCAL**: Your local timezone
   - **UTC**: Universal Coordinated Time
   - **ISO**: ISO 8601 format
   - **REL**: Relative time (e.g., "2 days ago")

## Supported Formats

| Format | Range Example | Description |
|--------|--------------|-------------|
| Seconds | `1706457600` | Unix timestamp (10 digits) |
| Milliseconds | `1706457600000` | JavaScript Date (13 digits) |
| Microseconds | `1706457600000000` | High precision (16 digits) |
| Nanoseconds | `1706457600000000000` | Nanosecond precision (19 digits) |

## Examples

Try selecting these values on any webpage:

- `1706457600` → Mon, Jan 29, 2024
- `1609459200000` → Fri, Jan 01, 2021 (milliseconds)
- `0` → Thu, Jan 01, 1970 (Unix epoch start)

## Troubleshooting

- **Tooltip doesn't appear**: Make sure the selected text is a valid number within epoch range
- **Wrong time shown**: The extension detects the unit automatically; very small numbers might be interpreted as seconds

## License

MIT License - Feel free to modify and distribute!
