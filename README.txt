ELMANETWORK GITHUB PAGES JAVA TEST

1) ZIP'i çıkar.
2) GitHub'da New repository oluştur: ElmaNetwork-Java-Web
3) Public seçip oluştur.
4) ZIP içindeki dosyaları (özellikle .github klasörünü de) main dalına yükle.
5) Actions sekmesinde "Build and publish ElmaNetwork Java test" iş akışını aç.
6) Yeşil tik olursa Settings > Pages bölümünde site adresini görürsün.

ÖNEMLİ:
- GitHub Actions JDK 21 kurar ve Maven ile TeaVM derlemesi yapmayı dener.
- Kaynak/bytecode hedefi Java 17'dir; bu tam Java 21 JVM çalıştırmak anlamına gelmez.
- Minecraft içermez.
- GitHub Pages özel COOP/COEP yanıt başlıklarını ayarlamaz. Bu ilk Java->JS testi için uygundur; ileride SharedArrayBuffer gerektiren Wasm/JVM için header destekli hosting gerekir.
- Android GitHub arayüzü .github gibi gizli klasörleri göstermeyebilir. Gerekirse Chrome menüsünden "Masaüstü sitesi"ni aç.
- Build kırmızı olursa Actions logundaki en alttaki hata metnini gönder.
