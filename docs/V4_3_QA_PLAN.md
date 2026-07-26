# Akış v4.3.0 — QA ve Kabul Planı

## Kapsam

Bu belge ortak takvim davranışının, `WorkspaceStore v5` veri geçişinin ve masaüstü kayıt zincirinin sürüm kabul ölçütlerini tanımlar.

## İşlevsel kabul

1. İki aktif çalışma alanında aynı güne ait görevler ortak takvimde birlikte görünür.
2. Çalışma alanı değiştirildiğinde aylık takvim ve Genel Bakıştaki Önümüzdeki 7 Gün içeriği değişmez.
3. Görev kaydı çalışma alanı rengi/adı, proje ve pano kaynağını gösterir.
4. Geçmiş ve gelecek manuel kayıtlar doğrudan açılır, düzenlenir ve onayla silinir.
5. Mevcut kayda tıklama yeni kayıt açmaz; hücrenin boş alanına tıklama doğru tarihi seçerek yeni kayıt açar.
6. Kanban kaydı salt-okunur ayrıntı açar; düzenleme ve silme eylemi göstermez.
7. Tamamlanmış görevler ile arşivli çalışma alanı, proje ve pano görevleri görünmez.
8. Çalışma alanı arşivleme veya silme global manuel kayıtları korur.
9. Manuel kayıt ekleme, düzenleme ve silme geri al/yinele ile geri çevrilebilir.

## Veri geçişi ve dayanıklılık

1. v4 Save içindeki her çalışma alanının `calendarEvents` kayıtları v5 global koleksiyonda birleştirilir.
2. Aynı kimliğe sahip kayıtların tümü benzersiz kimliklerle korunur.
3. Eski `projectId` alanı global manuel kayda taşınmaz; kayıt içeriği ve tarih/saat/not korunur.
4. Eski çalışma alanı yedeği içe aktarımı olayları global koleksiyona birleştirir.
5. Global kayıtlar ana Save, previous dosyası ve saatlik yedeklerde bulunur.
6. Tek çalışma alanı dışa aktarımı global ajandayı dışarı taşımaz.
7. Bozuk Save kurtarma zinciri v5 için mevcut atomik yazma ve checksum kurallarını korur.

## Erişilebilirlik ve görünüm

1. Türkçe ve İngilizce başlıklar, açıklamalar, düğmeler ve salt-okunur bilgilendirme kontrol edilir.
2. Gün hücreleri ve kayıt düğmeleri klavyeyle odaklanabilir; Enter/Boşluk doğru eylemi açar.
3. Dar ekranda takvim hücreleri, olay işaretleri, yaklaşanlar listesi ve ayrıntı penceresi taşma üretmez.
4. Açık/koyu temalarda çalışma alanı renk işaretleri ve metin kontrastı okunur kalır.

## Otomatik doğrulama kapısı

- ESLint
- TypeScript `tsc --noEmit`
- Vite masaüstü üretim derlemesi
- Node birim ve göç testleri
- Rust kayıt/kurtarma testleri
- Windows NSIS paketleme
- Paketlenmiş uygulamada açılış ve mevcut Save verisini koruma kontrolü
