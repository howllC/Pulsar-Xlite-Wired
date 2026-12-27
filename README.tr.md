[English](README.md) · **Türkçe**

![XLite](docs/xlite.svg)

# Pulsar Xlite Wired (2021) için Windows fare yazılımı

**XLite**, PAW3370 sensörlü kablolu model için bağımsız bir ayar uygulamasıdır. DPI, raporlama hızı ve tıklama gecikmesini ayarla, tuşları değiştir ve her oyun için ayrı bir profil kaydet.

**Resmî Pulsar Xlite sürücüsünü mü arıyorsun?** [Pulsar indirme sayfasında](https://www.pulsar.gg/pages/download) **Xlite Wired Mice Software** bölümünü bul. XLite Windows’un HID desteğini kullanır. Sürücü yüklemez ve cihaz yazılımını güncellemez.

**Önce fareni kontrol et.** Yalnızca USB kimliği `2EA8:2203` olan model desteklenir. Kablosuz modeller ve diğer nesiller desteklenmez.

## XLite indir · Windows 10 / 11 x64

| Paket | Ne zaman seçmeli? |
| --- | --- |
| **[Kurulum · MSI](https://github.com/howllC/Pulsar-Xlite-Wired/releases/download/v1.5.6/XLite-1.5.6-Setup-x64.msi)** | Başlat menüsüne kısayol eklemek ve mevcut profilleri kullanmak için |
| **[Portable · ZIP](https://github.com/howllC/Pulsar-Xlite-Wired/releases/download/v1.5.6/XLite-1.5.6-Portable-x64.zip)** | Kurulum gerektirmez. Klasörün tamamını çıkar ve `portable.flag` dosyasını uygulamanın yanında tut. |

Paketler dijital imzasızdır. .NET Framework 4.8 ve Microsoft Edge WebView2 Runtime gerekir. [SHA-256](https://github.com/howllC/Pulsar-Xlite-Wired/releases/download/v1.5.6/XLite-1.5.6-SHA256.txt) · [Tüm sürümler](https://github.com/howllC/Pulsar-Xlite-Wired/releases) · [Hata bildir](https://github.com/howllC/XLite-Support/issues/new?template=bug.yml)

![Örnek ayarlarla XLite](docs/screens/ui.png)

## İlk kullanım

1. Tek bir uyumlu fare bağla, Pulsar uygulamasını kapat ve XLite’ı aç.
2. **Bağlı** yazısını bekle. DPI kademelerini kontrol et veya tuş atamak için fare görselindeki numaraya sağ tıkla.
3. **Profili kaydet** ayarları bilgisayarda saklar. **Fareye uygula** ek onay istemeden cihaza yazar. Doğrulama bitene kadar fareyi bağlı tut.


## Yardım

<details>
<summary><strong>Oyunum görünmüyor veya profil değişmiyor</strong></summary>

**Profiller** sayfasında **Göz at** ile oyunun çalıştırılabilir dosyasını seç. Özel klasörlerdeki kurulumlar algılanmayabilir. Simgeler çevrimdışı çalışır.

Otomatik profil seçimini aç ve XLite’ı açık bırak. Oyun öne geldiğinde ilgili profil seçilir. Kaydedilmemiş değişiklikler, kayıt veya etkin makro geçişi engelleyebilir. Ayarları fareye uygulamak her zaman sana bağlıdır.

</details>

<details>
<summary><strong>Fare ayarlarını geri yükleme</strong></summary>

**Geri al** henüz uygulanmamış düzenlemeleri iptal eder. Önceki ayarlar için **Yedekler** sayfasından bir dosya seç, değerleri kontrol et ve uygula. Ana tıklamalar ve tanınmayan özel atamalar korunur.

XLite yazmadan önce iki veri paketini son okumayla karşılaştırır ve yedekler. Sonucu cihazdan tekrar okuyarak doğrular. İşlem kesilirse fareyi tekrar oku ve yedeği kontrol et. Geri yükleme elle yapılır. Özel makro belleği yedeğe dahil değildir.

</details>

<details>
<summary><strong>Makro kaydı, deneme ve durdurma</strong></summary>

Her profilde 8 makro, her makroda en fazla 32 adım bulunur. Kayıt alanında A–Z, rakamlar, boşluk, yön tuşları, Tab, Enter veya üç fare tuşunu kullan. Basılı tutma ve tuş birleşimleri desteklenmez. Bekleme süresi 50–2000 ms, tekrar sayısı 1–3 arasındadır.

Önizleme tuş göndermez. Aynı anda tek kısayol (F6–F10) etkin olabilir. Tuşlar öndeki uygulamaya gider, tıklamalar imlecin bulunduğu yerde yapılır. Önce boş bir belgede dene. Durdurmak için Esc tuşunu basılı tut veya başka pencereye geç. Oyunun kurallarına uy.

</details>

<details>
<summary><strong>Yerel veriler ve gizlilik</strong></summary>

Kapatmadan önce profilini kaydet. Profiller ve makrolar kurulumda `%LOCALAPPDATA%\XLITE Studio`, taşınabilir sürümde `Data` klasöründe düz metin olarak saklanır. Makrolara hassas bilgi ekleme.

</details>

<details>
<summary><strong>Derleme ve test</strong></summary>

Kaynak klasöründe PowerShell ile çalıştır. İlk derleme WebView2 SDK paketini NuGet üzerinden indirir, SHA-256 değerini doğrular ve bağımlılıkları `dist` klasörüne kopyalar. Visual Studio gerekmez.

```powershell
.\build.ps1
.\check.ps1
```

Varsayılan test yapay paketler kullanır. Cihazdan yalnızca okuma testi için `.\check.ps1 -Device` çalıştır. Fare bağlı ve XLite kapalıyken `& ".\dist\XLite.exe" --preview` komutunu kullan. Önizleme yazma ve kısayol işlemlerini simüle eder. `qa` altında checks.json dosyasındaki `failed` ve layout-*.json dosyalarındaki `issues` listeleri boş olmalıdır. [Test kapsamı](QA.md).

</details>

---

XLite bağımsız bir projedir. Pulsar ile bağlantısı veya Pulsar’ın onayı yoktur. Ürün ve oyun adları ilgili hak sahiplerine aittir. Fare çizimi ve oyun baş harfleri yerel olarak oluşturulur. WebView2 lisansı Windows paketindeki `LICENSE.txt` dosyasındadır.
