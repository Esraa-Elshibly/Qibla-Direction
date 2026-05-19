# Qibla Compass

Expo (React Native) app — Qibla direction UI. Sensor integration comes in a later step.

## Run on your phone (no Android Studio / emulator)

### 1. Install Expo Go on your phone

- **Android:** [Expo Go on Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
- **iPhone:** [Expo Go on App Store](https://apps.apple.com/app/expo-go/id982107779)

### 2. Start the dev server on your laptop

Open PowerShell:

```powershell
cd D:\qibla-compass
npm run start:tunnel
```

Wait until you see **Tunnel ready** and a **QR code** (first time can take 1–2 minutes).

> If you see `failed to download remote update` on Android, you **must** use tunnel mode (`start:tunnel`), not plain `npm start`.

### 3. Scan the QR code

- **Android:** Open Expo Go → **Scan QR code** → scan the code in the terminal (or browser page).
- **iPhone:** Open the **Camera** app → point at the QR code → tap the Expo link.

**On Android:** turn off mobile data temporarily so the phone uses Wi‑Fi only.

### Fix: `java.io.IOException: failed to download remote update`

This means the phone cannot reach your laptop. Do these in order:

1. **Use tunnel** (works even on different networks):
   ```powershell
   cd D:\qibla-compass
   npm run start:tunnel
   ```
2. **Update Expo Go** on your phone (Play Store → latest version; needs SDK 54 support).
3. **Clear Expo Go cache:** Expo Go → profile icon → **Clear cache** → scan again.
4. **Allow Windows Firewall** (run PowerShell **as Administrator** once):
   ```powershell
   netsh advfirewall firewall add rule name="Expo Metro 8081" dir=in action=allow protocol=TCP localport=8081
   netsh advfirewall firewall add rule name="Expo Metro 19000" dir=in action=allow protocol=TCP localport=19000-19006
   ```
   Also allow **Node.js** when Windows asks while Metro is running.
5. **Same Wi‑Fi** (if using LAN instead of tunnel): laptop IP is often `192.168.x.x` — phone must be on the same router, not guest Wi‑Fi.
6. **Manual URL in Expo Go:** tap **Enter URL manually** and paste the `exp://...` link shown in the terminal after tunnel starts.

### Other useful keys (in the terminal)

| Key | Action |
|-----|--------|
| `r` | Reload app |
| `m` | Toggle menu |
| `s` | Switch connection (LAN / Tunnel) |

## Project location

```
D:\qibla-compass
```

## What’s implemented now

- Dark Qibla compass screen matching the design mockup
- Header with Back + degree display (static `176°`)
- Teal compass ring, needle, Kaaba marker on the ring
- Cardinal labels (N / S / E / W)
- “Mosques near you” button (UI only)

## Next step (sensors)

- Magnetometer / device orientation for live compass rotation
- GPS + location to compute real Qibla bearing
