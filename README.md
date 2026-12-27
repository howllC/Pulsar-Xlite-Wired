**English** · [Türkçe](README.tr.md)

![XLite](docs/xlite.svg)

# Pulsar Xlite Wired (2021) mouse software for Windows

**XLite** is an independent settings app for the wired PAW3370 mouse. Adjust DPI, polling rate and debounce, remap buttons and save a profile for each game.

**Looking for the official Pulsar Xlite driver?** Go to [Pulsar Downloads](https://www.pulsar.gg/pages/download) and find **Xlite Wired Mice Software**. XLite uses Windows HID support. It does not install a driver or update firmware.

**Check your mouse first.** Only USB `2EA8:2203` is supported. Wireless models and other generations are unsupported.

## Download XLite · Windows 10 / 11 x64

| Package | Choose this for |
| --- | --- |
| **[Installer · MSI](https://github.com/howllC/Pulsar-Xlite-Wired/releases/download/v1.5.6/XLite-1.5.6-Setup-x64.msi)** | Start menu shortcut and local profiles |
| **[Portable · ZIP](https://github.com/howllC/Pulsar-Xlite-Wired/releases/download/v1.5.6/XLite-1.5.6-Portable-x64.zip)** | No installation. Extract the whole folder and keep `portable.flag` beside the app. |

Unsigned builds. Requires .NET Framework 4.8 and Microsoft Edge WebView2 Runtime. [SHA-256](https://github.com/howllC/Pulsar-Xlite-Wired/releases/download/v1.5.6/XLite-1.5.6-SHA256.txt) · [All releases](https://github.com/howllC/Pulsar-Xlite-Wired/releases) · [Report a bug](https://github.com/howllC/XLite-Support/issues/new?template=bug.yml)

![XLite settings with sample data](docs/screens/ui-en.png)

## First use

1. Connect one supported mouse, close the original Pulsar utility and start XLite.
2. Wait for **Connected**. Check the DPI stages or right-click a number on the mouse to assign a button.
3. Use **Save profile** to store settings on the PC. **Apply to mouse** writes immediately without another prompt. Keep the mouse connected until verification finishes.


## Help

<details>
<summary><strong>My game is missing or the profile stays the same</strong></summary>

In **Profiles**, use **Browse** to select the game’s actual executable. Custom installations may go undetected. Icons work offline.

Enable automatic profile selection and keep XLite open. Bringing the game to the foreground selects its profile. Unsaved edits, recording or an active macro can block the switch. Applying settings to the mouse is always manual.

</details>

<details>
<summary><strong>Restore mouse settings</strong></summary>

**Revert** discards pending edits. To restore an earlier configuration, open **Backups**, choose a file, review it and apply it. Primary clicks and unrecognized custom assignments are protected.

Before writing, XLite compares two device packets with the last read and saves a backup. It checks the result by reading it back. If interrupted, read the mouse again and review the backup. Recovery is manual. Backups exclude custom macro memory.

</details>

<details>
<summary><strong>Record, test and stop a macro</strong></summary>

Each profile holds 8 macros of up to 32 steps each. Record inside the capture area using A–Z, digits, Space, arrows, Tab, Enter or three mouse buttons. Holds and key combinations are unsupported. Delays range from 50 to 2,000 ms with 1–3 repetitions.

Preview sends no input. One active shortcut (F6–F10) can send keystrokes to the foreground app and clicks at the pointer. Test in a blank document. Hold Esc or switch focus to stop. Follow each game’s rules.

</details>

<details>
<summary><strong>Local data and privacy</strong></summary>

Save before closing. Profiles and macros are stored as plain text in `%LOCALAPPDATA%\XLITE Studio` (Setup) or `Data` (Portable). Keep sensitive information out of macros.

</details>

<details>
<summary><strong>Build and test</strong></summary>

Run in PowerShell from the source folder. The first build downloads the WebView2 SDK from NuGet, verifies SHA-256 and copies dependencies to `dist`. Visual Studio is optional.

```powershell
.\build.ps1
.\check.ps1
```

The default check uses synthetic packets. For a read-only device check, run `.\check.ps1 -Device`. With the mouse connected and XLite closed, run `& ".\dist\XLite.exe" --preview`. The preview simulates writes and shortcuts. Check that `failed` in checks.json and `issues` in layout-*.json are empty under `qa`. [Test coverage](QA.md).

</details>

---

XLite is independent and is not affiliated with or endorsed by Pulsar. Product and game names belong to their respective owners. The mouse illustration and game initials are rendered locally. The Windows packages include the WebView2 license in `LICENSE.txt`.
