# Akış v4.3.1 — Burn-up Yeniden Açılan Görev Düzeltmesi

## Türkçe

Bu bakım sürümü, tamamlanmış bir görev yeniden İş Listesi veya başka bir açık sütuna taşındığında burn-up grafiğinin güncel durumu doğru göstermemesini düzeltir.

### Düzeltilenler

- Burn-up tamamlanma çizgisi artık yalnızca görevin geçmişte bir kez `Tamamlananlar` sütununa girmiş olmasına bakmaz.
- Grafik, her gün için o ana kadarki en son Kanban sütun geçişini esas alır.
- Tamamlanmış bir görev yeniden açıldığında tamamlanan kapsam ve ilerleme oranı aynı gün geri düşer.
- Görev daha sonra tekrar tamamlanırsa tamamlanan kapsam yeniden yükselir.
- Görev sayısı ve iş yükü puanı görünümleri aynı kurala uyar.
- Eski Save dosyalarındaki yaklaşık geçişler ve daha doğru `completedAt` tarihleriyle uyumluluk korunur.

### Veri güvenliği

- Save şeması değişmedi; veri taşıma işlemi gerekmez.
- Mevcut görev ve geçiş geçmişi değiştirilmez. Düzeltme yalnızca burn-up hesaplamasını etkiler.

## English

This maintenance release fixes burn-up reporting when a completed task is moved back to the prioritized list or another open column.

### Fixes

- The completed line no longer treats a task as permanently complete merely because it entered the `Done` column once.
- The chart now uses the latest Kanban column transition available at the end of each day.
- Reopening a completed task reduces completed scope and progress on that day.
- Completing the task again raises completed scope again.
- Task-count and effort-point views follow the same rule.
- Compatibility is preserved for legacy Save files with inferred transitions and a more accurate `completedAt` timestamp.

### Data safety

- The Save schema is unchanged; no migration is required.
- Existing tasks and transition history are not modified. This fix only changes the burn-up calculation.
