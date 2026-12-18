# Retro Manager 26/27

Türkçe çevrimdışı Android futbol menajerliği oyunu. Android 6+ ve güncel Android System WebView kullanın. Kariyerler uygulama içinde üç yerel alana kaydedilir. Uygulama verileri temizlenirse kayıtlar silinir. Debug imzası derlemeler arasında değişebilir.

## Çalıştırma

JDK 17, Android SDK 35 ve Gradle 8.9 ile `gradle assembleDebug`. APK çıktısı `app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions aynı komutu çalıştırır, APK’yı arşivler ve API 35 emülatöründe WebView içindeki kariyer akışını denetler.

- `node test.js` ile kadro, çift devreli lig, bütçe, satış, kiralama, sözleşme ve üç sezon kontrol edilir.
- Arayüz testi için Playwright ve Chromium kurulu ortamda `python -m http.server 8192 -b 127.0.0.1 -d app/src/main/assets` ve başka bir terminalde `node smoke.cjs` çalıştırın. Chromium yolu CHROME değişkeniyle ayarlanabilir.

## Kariyer ve maç

Merkezde canlı maç veya hızlı sonuç seçilir. Canlı maçta 90 dakika boyunca her 10 saniyelik oyun süresi için bir karar hesaplanır. Durdur düğmesiyle pres, risk ve diziliş değiştirilebilir. En fazla beş oyuncu değişikliği yapılır. Devre arasında ve sakatlıklarda oyun durur. Kırmızı kart sonraki lig maçına ceza getirir. Maç bitmeden uygulama kapanırsa son kayıt maç öncesidir.

Pazar ekranında isim, mevki ve bütçeye göre arama yapılır. Bonservis veya imza ücreti, haftalık ücret ve sözleşme süresi teklif edilir. Kiralamalar sezon sonuna kadardır. Bilgisayar kulüpleri yaz ve kış haftalarında alışveriş yapar. Biten sözleşmeler otomatik uzar.

Altyapı ekranı mevcut kadrodaki 21 yaş ve altındaki oyunculara ek gelişim çalışması verir. Yaşlar simülasyondur. 33 yaşından itibaren özellikler düşer. Emeklilik ve yeni oyuncu üretimi yoktur.

18 takımlı ligler 34 maçtan sonra 38. haftayı bekler. Türkiye’de üç takım doğrudan lig değiştirir. Avrupa ekranında altı üst ligden toplam 48 takım üç ayrı 16 takımlı eleme turnuvasına katılır. Bunlar özgün oyun formatlarıdır. Maçları otomatik oynanır. Resmî UEFA takvimi, diğer ülkelerin alt ligleri, play-off, ulusal kupalar ve millî takımlar kapsam dışındadır.

`node longevity.cjs` sabit başlangıç değeriyle on sezon çalıştırır.

## Veri ve lisans

Wikipedia katkıda bulunanlar, Aralık 2026 erişimi. İsim ve mevki bilgileri kulüp sayfalarının ilk iki kadro tablosundan derlendi. Kulüp başına sayfa adresi data.js içindeki üçüncü alanın https://en.wikipedia.org/wiki/ sonuna eklenmesiyle bulunur. Her sayfanın geçmişi katkı listesini verir. Lig kaynakları SOURCES.md içindedir. Derlenen veri dosyası [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) koşullarıyla paylaşılır. Resmî tescil verisi değildir. Kadro güncellemeleri farklı tarihlere ait olabilir. Güç, beceriler, ekonomi ve kontratlar oyun için üretilir. Fikstür algoritmiktir.

Android sistem WebView bileşeni kullanılır. [AOSP lisansları](https://source.android.com/docs/setup/about/licenses) ve [Chromium lisansı](https://chromium.googlesource.com/chromium/src/+/HEAD/LICENSE) kapsamında sistem bileşenleri cihazda sağlanır. APK ayrı bir tarayıcı motoru, kulüp arması veya üçüncü taraf oyun varlığı içermez.
