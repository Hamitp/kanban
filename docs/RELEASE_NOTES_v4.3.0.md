# Akış v4.3.0 — Ortak Takvim ve Geçmiş Kayıt Yönetimi

## Türkçe

Bu sürüm, Takvimi çalışma alanına bağlı bir görünümden uygulama genelinde ortak bir ajandaya dönüştürür.

### Yenilikler

- Manuel toplantı, planlı iş ve not kayıtları bütün çalışma alanlarında aynı görünür.
- Aktif çalışma alanlarındaki arşivlenmemiş proje ve panolara ait tamamlanmamış görev son tarihleri ortak takvimde bir araya gelir.
- Görev kayıtları çalışma alanı rengi/adı, proje ve Kanban panosu bilgisiyle kaynağını açıkça gösterir.
- Geçmiş veya gelecek bir manuel kayda doğrudan tıklayarak düzenleme ya da onaylı silme yapılabilir.
- Bir gün hücresinin boş alanına tıklamak o tarihte yeni kayıt açar; mevcut bir kayda tıklamak yanlışlıkla yeni kayıt oluşturmaz.
- Kanban kaynaklı takvim kayıtları salt okunurdur. Ayrıntıları görülebilir ancak takvimden değiştirilemez veya silinemez.
- Genel Bakıştaki **Önümüzdeki 7 Gün** paneli aynı ortak ajandayı kullanır ve kayıt ayrıntısını doğrudan açar.
- Manuel kayıt oluşturma, düzenleme ve silme işlemleri geri al/yinele geçmişine dahildir.

### Veri güvenliği ve uyumluluk

- Save şeması `WorkspaceStore v5` oldu. Global `calendarEvents` koleksiyonu çalışma alanlarının üzerinde saklanır.
- Eski v4 Save dosyalarındaki çalışma alanı takvim kayıtları ilk açılışta otomatik olarak ortak ajandada birleştirilir.
- Aynı kimliğe sahip eski kayıtlar varsa kimlik güvenli biçimde yenilenir; hiçbir kayıt silinmez.
- Eski tek çalışma alanı yedeği içe aktarılırken içindeki manuel takvim kayıtları ortak ajandaya kayıpsız eklenir.
- Çalışma alanı arşivleme veya silme, global manuel ajanda kayıtlarını etkilemez.
- Global ajanda otomatik Save, önceki kayıt ve saatlik yedek zincirine dahildir; tek çalışma alanı dışa aktarımından bağımsızdır.

## English

This release turns Calendar from a workspace-specific view into one shared, application-wide agenda.

### What’s new

- Manual meetings, planned work, and notes remain identical in every workspace.
- Incomplete task due dates from non-archived projects and boards in every active workspace appear together.
- Task entries identify their source with workspace color/name, project, and Kanban board.
- Any past or future manual entry can be clicked directly, edited, or deleted with confirmation.
- Clicking empty space in a day creates a new entry for that date; clicking an existing entry never creates another one accidentally.
- Kanban-derived calendar entries are read-only. Their source details are visible, but they cannot be edited or deleted from Calendar.
- The Overview **Next 7 Days** panel uses the same global agenda and opens entry details directly.
- Creating, editing, and deleting manual entries participates in undo/redo history.

### Data safety and compatibility

- The Save schema is now `WorkspaceStore v5`, with a global `calendarEvents` collection above workspaces.
- Workspace calendar records from v4 Save files are merged automatically on first launch.
- Identifier collisions are resolved safely without dropping any record.
- Importing an older single-workspace backup merges its manual calendar records into the global agenda.
- Archiving or deleting a workspace does not affect global manual agenda records.
- The global agenda is included in automatic Save, previous-file recovery, and hourly backups while remaining independent from single-workspace exports.
