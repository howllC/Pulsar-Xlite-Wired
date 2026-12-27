# XLite 1.5.6 · Verification

- 57 UI checks passed in a headless browser with simulated mouse data. These include profile validation, button assignments, macros and offline behavior.
- The protocol test covers 300 round trips and 35 invalid inputs. Run `./check.ps1` to reproduce it without writing to a mouse.
- The installer and portable package contain the same seven application files. The ZIP also includes `portable.flag`.
- The installer wizard and uninstaller have not been exercised on a clean PC. The packages are unsigned.
- Hardware support is limited to Pulsar Xlite Wired 2021, USB 2EA8:2203. Do not use a different model for write testing.

The optional native `--preview` tool exercises window focus and resizing. Windows reported two ctfmon.exe failures during earlier preview sessions on one machine. The cause is unconfirmed. Save work before running it. Normal use does not require this tool.

## Türkçe

Örnek verilerle 57 arayüz testi geçti. Protokol testinde 300 dönüşüm denetlendi ve 35 geçersiz girdi reddedildi. Temiz bir bilgisayarda kurulum ve kaldırma test edilmedi. Paketler imzasızdır.

Eski sürümlerde bir bilgisayarda otomatik pencere testleri sırasında iki ctfmon.exe hatası görüldü. Nedeni doğrulanmadı. Normal kullanımda `--preview` gerekmez.
