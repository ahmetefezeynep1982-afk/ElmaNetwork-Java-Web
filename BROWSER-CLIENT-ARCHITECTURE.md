# ElmaNetwork Browser Client — teknik başlangıç

## Hedef
ElmaNetwork sitesinden, Android telefon tarayıcısında Minecraft Java sunucusuna bağlanabilmek. Hedef sürüm: **Java 1.21.11**.

## Önemli mimari kararı
Önceki TeaVM denemesi tam Minecraft istemcisi üretmez. Minecraft Java; JVM yanında LWJGL/OpenGL, ses, dosya sistemi ve ağ API'lerine bağımlıdır. Bu nedenle yalnızca Java kodunu JavaScript'e derlemek gerçek Minecraft'ı tarayıcıda çalıştırmaya yetmez.

İlk incelenecek açık kaynak temel: [PrismarineJS/prismarine-web-client](https://github.com/PrismarineJS/prismarine-web-client) (MIT lisansı).

Bu proje:
- Tarayıcıda çalışan Minecraft istemcisi arayüzü sağlar.
- Mineflayer ve prismarine-viewer kullanır.
- Tarayıcı WebSocket bağlantısını, sunucuya TCP bağlantısı kuran bir proxy üzerinden geçirir.
- README'sinde masaüstü Chrome/Firefox test edildiğini belirtir; Android uyumluluğu garanti edilmez.

## ElmaNetwork entegrasyon sırası
1. Prismarine web client'ın bağımlılıklarının ve güncel Minecraft protokol desteğinin 1.21.11'i kapsayıp kapsamadığını doğrula.
2. Kapsamıyorsa önce protokol katmanını uyumlu hale getir; sürüm desteği doğrulanmadan "1.21.11 çalışıyor" denmeyecek.
3. Web istemcisini ve WebSocket→TCP proxy'sini Node.js çalıştırabilen bir sunucuda birlikte çalıştır.
4. HTTPS sayfası ile WSS proxy bağlantısını yapılandır.
5. Android Chrome'da giriş, dünya görüntüleme, hareket, blok etkileşimi ve bağlantı kopması testlerini yap.
6. Minecraft kimlik doğrulamasını yalnızca resmi Microsoft/Minecraft hesap akışıyla ve kullanıcı kendi hesabında yapacak şekilde tasarla. Kullanıcı parolası veya oturum belirteci ElmaNetwork sayfasında toplanmayacak.

## Dağıtım notu
GitHub Pages yalnızca statik web sayfası barındırır; Node.js proxy sunucusunu çalıştırmaz. Bu nedenle oyun istemcisi/proxy için ayrıca Node.js destekleyen bir servis gerekir. Ücretsiz servislerin uykuya geçme, trafik ve çalışma süresi limitleri olabilir.

## Mevcut durum
- ElmaNetwork-Java-Web deposu şu anda TeaVM ile basit Java→JavaScript denemesi içeriyor; Minecraft istemcisi içermiyor.
- Prismarine web client mimari olarak tarayıcı istemcisine daha yakın bir başlangıçtır.
- **1.21.11 protokol uyumluluğu ve Android performansı henüz doğrulanmadı.**
- Sunucu IP/port ve Node.js dağıtım adresi henüz yapılandırılmadı.

## Kaynak
- https://github.com/PrismarineJS/prismarine-web-client
- https://github.com/PrismarineJS/mineflayer
