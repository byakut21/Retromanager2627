# Retro Manager 26/27

Türkçe çevrimdışı Android futbol menajerliği oyunu. Android 6+ ve güncel Android System WebView kullanın. Kariyerler uygulama içinde üç yerel alana kaydedilir. Uygulama verileri temizlenirse kayıtlar silinir. Debug imzası derlemeler arasında değişebilir.

## Çalıştırma

JDK 17, Android SDK 35 ve Gradle 8.9 ile `gradle assembleDebug`. APK çıktısı `app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions aynı komutu çalıştırır, APK’yı arşivler ve API 35 emülatöründe WebView içindeki kariyer akışını denetler.

- `node test.js` ile kadro, çift devreli lig, bütçe, satış, kiralama, sözleşme ve üç sezon kontrol edilir.
- Arayüz testi için Playwright ve Chromium kurulu ortamda `python -m http.server 8192 -b 127.0.0.1 -d app/src/main/assets` ve başka bir terminalde `node smoke.cjs` çalıştırın. Chromium yolu CHROME değişkeniyle ayarlanabilir.

## Kapsam

Yedi lig birlikte oynanır. 18 takımlı ligler 34 maçtan sonra 38. haftayı bekler. Türkiye’de sezon sonunda üç takım doğrudan lig değiştirir. Diğer ülkelerin alt ligleri, play-off, kupa, millî takım ve Avrupa turnuvası yoktur. Oyuncular emekli olmaz. Biten sözleşmeler otomatik yenilenir. Transfer ücretleri formülle hesaplanır. Serbest pazarlık yoktur. Şutların 2D tekrarı izlenebilir. Tam maç animasyonu ve maç içi müdahale yoktur.

## Veri ve lisans

Wikipedia katkıda bulunanlar, Aralık 2026 erişimi. İsim ve mevki bilgileri kulüp sayfalarının ilk iki kadro tablosundan derlendi. Kulüp başına sayfa adresi data.js içindeki üçüncü alanın https://en.wikipedia.org/wiki/ sonuna eklenmesiyle bulunur. Her sayfanın geçmişi katkı listesini verir. Lig kaynakları SOURCES.md içindedir. Derlenen veri dosyası [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) koşullarıyla paylaşılır. Resmî tescil verisi değildir. Kadro güncellemeleri farklı tarihlere ait olabilir. Güç, beceriler, ekonomi ve kontratlar oyun için üretilir. Fikstür algoritmiktir.

Android sistem WebView bileşeni kullanılır. [AOSP lisansları](https://source.android.com/docs/setup/about/licenses) ve [Chromium lisansı](https://chromium.googlesource.com/chromium/src/+/HEAD/LICENSE) kapsamında sistem bileşenleri cihazda sağlanır. APK ayrı bir tarayıcı motoru, kulüp arması veya üçüncü taraf oyun varlığı içermez.
