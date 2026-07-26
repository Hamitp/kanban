# Akış v4.3.0 — QA Sonuç Raporu

Tarih: 26 Temmuz 2026

## Sonuç özeti

| Kontrol | Sonuç | Kanıt |
| --- | --- | --- |
| ESLint | Geçti | `npm run check` |
| TypeScript | Geçti | `tsc --noEmit` |
| Vite masaüstü üretim derlemesi | Geçti | 1.981 modül dönüştürüldü |
| Node birim/göç testleri | Geçti | 54/54 |
| Rust biçim kontrolü | Geçti | `cargo fmt --check` |
| Tarayıcı kabul testi | Geçti | Türkçe/İngilizce, 1024×680, sıfır konsol hatası |
| Rust testleri | Ortam engeli | Microsoft C++ bağlayıcısı ve Windows SDK kitaplıkları bu geliştirme oturumunda kurulu değil |
| Windows NSIS paketleme | Ortam engeli | Aynı yerel araç zinciri eksikliği nedeniyle başlatılamadı |

## Otomatik test kapsamı

- Global manuel kayıtlar ve bütün aktif çalışma alanlarındaki görev son tarihleri birlikte hesaplandı.
- Arşivli çalışma alanı, proje ve panolar ile tamamlanmış görevler dışlandı.
- v4 çalışma alanı takvimlerinin v5 global koleksiyona göçü doğrulandı.
- Aynı olay kimliğine sahip eski kayıtların benzersiz kimliklerle kayıpsız korunması doğrulandı.
- Çalışma alanı arşivleme/silme işlemlerinin global manuel kayıtları etkilemediği doğrulandı.
- Yedi günlük tarih penceresinin ay ve yıl sınırlarını doğru geçtiği doğrulandı.

## Etkileşim ve kullanıcı deneyimi testi

Yerel üretim derlemesi gerçek tarayıcı etkileşimleriyle sınandı:

1. Geçmiş bir günün boş alanı doğru tarihle yeni kayıt açtı.
2. Geçmiş kayıt doğrudan tıklandığında yeni kayıt yerine düzenleme penceresi açıldı.
3. Silme onayı çalıştı; kayıt takvimden kalktı ve Geri Al ile geri geldi.
4. İkinci çalışma alanı oluşturulduğunda global geçmiş kayıt ile ilk çalışma alanındaki Kanban görevleri ortak takvimde görünmeye devam etti.
5. Kanban kaydı çalışma alanı, proje ve pano bilgilerini içeren salt-okunur pencere açtı; düzenleme/silme eylemi göstermedi.
6. Genel Bakıştaki Önümüzdeki 7 Gün kaydı ortak takvimdeki aynı düzenleme penceresini açtı.
7. İngilizce arayüzde Shared Calendar, Calendar entry ve kaynak bilgileri doğrulandı.
8. 1024×680 görünümde yatay sayfa taşması oluşmadı; takvim ve görev işaretleri görünür kaldı.
9. Tarayıcı konsolunda hata kaydı oluşmadı.

## Yerel Windows araç zinciri engeli

Kaynak kod veya test başarısızlığı bulunmadı. `cargo test` önce `link.exe` bulunamadığı için; Rust'ın `rust-lld.exe` bağlayıcısıyla ikinci denemede ise Windows SDK içindeki `kernel32.lib`, `ntdll.lib`, `userenv.lib`, `ws2_32.lib` ve `dbghelp.lib` bulunamadığı için durdu. Windows yerel test ve NSIS paketi için Microsoft Visual C++ Build Tools ile Windows SDK kurulmalı veya aynı kontroller mevcut GitHub Windows CI iş akışında çalıştırılmalıdır.
