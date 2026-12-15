/* OpenSig interface texts of the Geometry window's Tracking tab (tracking.js). The window titles it makes, Copy and the
   Excel export stay English. English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
Tracking ¦ Pelacakan ¦ 跟踪 ¦ Verlauf
Track modes… ¦ Lacak mode… ¦ 跟踪模态… ¦ Moden verfolgen…
Run SSI-COV on each record and follow the modes of the Modes tab ¦ Jalankan SSI-COV pada setiap rekaman dan lacak mode dari tab Mode ¦ 对每条记录运行 SSI-COV，并跟踪模态选项卡中的模态 ¦ SSI-COV auf jede Aufzeichnung anwenden und die Moden des Reiters Moden verfolgen
Stop ¦ Hentikan ¦ 停止 ¦ Anhalten
Stopping… ¦ Menghentikan… ¦ 正在停止… ¦ Wird angehalten…
Tracking stopped before the first record; the earlier results are kept ¦ Pelacakan dihentikan sebelum rekaman pertama; hasil sebelumnya tetap disimpan ¦ 跟踪在第一条记录之前已停止；之前的结果保留 ¦ Verfolgung vor der ersten Aufzeichnung angehalten; die früheren Ergebnisse bleiben erhalten
{0} ({1}) is not in the record files and has no clock time, so it cannot be matched to them ¦ {0} ({1}) tidak ada di berkas rekaman dan tidak memiliki waktu jam, sehingga tidak dapat dicocokkan dengannya ¦ {0}（{1}）不在记录文件中且没有时钟时间，因此无法与它们对应 ¦ {0} ({1}) ist nicht in den Aufzeichnungsdateien und hat keine Uhrzeit, daher kann es ihnen nicht zugeordnet werden
Stop after this record; the records done so far are kept ¦ Berhenti setelah rekaman ini; rekaman yang sudah selesai tetap disimpan ¦ 完成本条记录后停止；已完成的记录会保留 ¦ Nach dieser Aufzeichnung anhalten; die bisher fertigen Aufzeichnungen bleiben erhalten
Windows… ¦ Jendela… ¦ 窗口… ¦ Fenster…
Signal windows of the tracks: frequency and damping over time, and against the environment channel ¦ Jendela sinyal dari jejak: frekuensi dan redaman terhadap waktu, dan terhadap kanal lingkungan ¦ 跟踪结果的信号窗口：频率和阻尼随时间的变化，以及相对于环境通道的变化 ¦ Signalfenster der Verläufe: Frequenz und Dämpfung über der Zeit und über dem Umgebungskanal
Copy the table of the records (tab-separated, for Excel or Word) ¦ Salin tabel rekaman (dipisah tab, untuk Excel atau Word) ¦ 复制记录表（制表符分隔，可用于 Excel 或 Word） ¦ Die Tabelle der Aufzeichnungen kopieren (tabulatorgetrennt, für Excel oder Word)
Save the records, the summary and the settings as an Excel workbook (.xlsx) ¦ Simpan rekaman, ringkasan, dan pengaturan sebagai buku kerja Excel (.xlsx) ¦ 将记录、汇总和设置保存为 Excel 工作簿 (.xlsx) ¦ Aufzeichnungen, Zusammenfassung und Einstellungen als Excel-Arbeitsmappe (.xlsx) speichern
Record {0} of {1} ¦ Rekaman {0} dari {1} ¦ 第 {0} 条记录，共 {1} 条 ¦ Aufzeichnung {0} von {1}
· about {0} s left ¦ · sisa sekitar {0} s ¦ · 约剩 {0} s ¦ · noch etwa {0} s
Tracking progress ¦ Kemajuan pelacakan ¦ 跟踪进度 ¦ Fortschritt der Verfolgung
The windows of the record file show each file in turn, and their own data again at the end. ¦ Jendela-jendela berkas rekaman menampilkan setiap berkas secara bergantian, lalu datanya sendiri lagi di akhir. ¦ 记录文件的窗口会依次显示每个文件，结束后再显示其自身的数据。 ¦ Die Fenster der Aufzeichnungsdatei zeigen jede Datei der Reihe nach und am Ende wieder ihre eigenen Daten.
Tracking follows the modes of the Modes tab over many records. SSI-COV runs on each record with the settings of the SSI-COV tab, and in each record the mode within the frequency limit whose shape is most like the mode's (MAC) is taken. ¦ Pelacakan mengikuti mode dari tab Mode di banyak rekaman. SSI-COV dijalankan pada setiap rekaman dengan pengaturan tab SSI-COV, dan pada setiap rekaman diambil mode dalam batas frekuensi yang bentuknya paling mirip dengan bentuk mode tersebut (MAC). ¦ 跟踪功能在多条记录中跟随模态选项卡中的模态。对每条记录按 SSI-COV 选项卡的设置运行 SSI-COV，并在每条记录中选取频率限值内振型与该模态最相似（MAC）的模态。 ¦ Die Verfolgung folgt den Moden des Reiters Moden über viele Aufzeichnungen. SSI-COV läuft auf jeder Aufzeichnung mit den Einstellungen des Reiters SSI-COV, und in jeder Aufzeichnung wird die Mode innerhalb der Frequenzgrenze genommen, deren Form der Mode am ähnlichsten ist (MAC).
The records are segments of the long recording in this window, or a series of record files with the same channels as the file these signals come from, read one at a time. An environment channel, such as a temperature, gives the frequency against it: frequencies of structures change a little with temperature, and a change at the same temperature can mean the structure has changed. ¦ Rekaman berupa segmen dari rekaman panjang di jendela ini, atau serangkaian berkas rekaman dengan kanal yang sama seperti berkas asal sinyal ini, dibaca satu per satu. Kanal lingkungan, misalnya suhu, memberikan frekuensi terhadapnya: frekuensi struktur sedikit berubah dengan suhu, dan perubahan pada suhu yang sama dapat berarti struktur telah berubah. ¦ 记录可以是本窗口中长时间录制的分段，也可以是一系列与这些信号来源文件通道相同的记录文件，逐个读取。环境通道（例如温度）可给出频率与它的关系：结构的频率会随温度略有变化，而在相同温度下的变化可能意味着结构发生了改变。 ¦ Die Aufzeichnungen sind Segmente der langen Messung in diesem Fenster oder eine Reihe von Aufzeichnungsdateien mit denselben Kanälen wie die Datei, aus der diese Signale stammen, eine nach der anderen gelesen. Ein Umgebungskanal, etwa eine Temperatur, ergibt die Frequenz über ihm: Die Frequenzen von Bauwerken ändern sich etwas mit der Temperatur, und eine Änderung bei gleicher Temperatur kann bedeuten, dass sich das Bauwerk verändert hat.
⚠ No modes yet: identify them in the Modes tab or the SSI-COV tab first. ¦ ⚠ Belum ada mode: identifikasi dulu di tab Mode atau tab SSI-COV. ¦ ⚠ 尚无模态：请先在模态选项卡或 SSI-COV 选项卡中识别模态。 ¦ ⚠ Noch keine Moden: zuerst im Reiter Moden oder SSI-COV identifizieren.
Press Track modes… to follow the {0} modes of the Modes tab. ¦ Tekan Lacak mode… untuk mengikuti {0} mode dari tab Mode. ¦ 按“跟踪模态…”跟随模态选项卡中的 {0} 阶模态。 ¦ Moden verfolgen… drücken, um den {0} Moden des Reiters Moden zu folgen.
{0} segments of {1} s, one every {2} s ¦ {0} segmen masing-masing {1} s, satu setiap {2} s ¦ {0} 段，每段 {1} s，每 {2} s 一段 ¦ {0} Segmente zu {1} s, eines alle {2} s
{0} segments of {1} s ¦ {0} segmen masing-masing {1} s ¦ {0} 段，每段 {1} s ¦ {0} Segmente zu {1} s
{0} record files ¦ {0} berkas rekaman ¦ {0} 个记录文件 ¦ {0} Aufzeichnungsdateien
· SSI-COV {0} to {1} Hz · frequency within {2} %, MAC at least {3} ¦ · SSI-COV {0} sampai {1} Hz · frekuensi dalam {2} %, MAC minimal {3} ¦ · SSI-COV {0} 到 {1} Hz · 频率偏差在 {2} % 内，MAC 至少 {3} ¦ · SSI-COV {0} bis {1} Hz · Frequenz innerhalb {2} %, MAC mindestens {3}
· stopped after {0} of {1} ¦ · dihentikan setelah {0} dari {1} ¦ · 在 {1} 条中的第 {0} 条后停止 ¦ · angehalten nach {0} von {1}
· {0} not analysed (point here) ¦ · {0} tidak dianalisis (arahkan kursor ke sini) ¦ · {0} 条未分析（指向此处查看） ¦ · {0} nicht ausgewertet (hierauf zeigen)
The modes of the Modes tab have changed since: press Track modes… to follow them. ¦ Mode di tab Mode telah berubah sejak itu: tekan Lacak mode… untuk mengikutinya. ¦ 模态选项卡中的模态此后已更改：请按“跟踪模态…”重新跟踪。 ¦ Die Moden des Reiters Moden haben sich seitdem geändert: Moden verfolgen… drücken, um ihnen zu folgen.
from {0} to {1} Hz ¦ dari {0} sampai {1} Hz ¦ 从 {0} 到 {1} Hz ¦ von {0} bis {1} Hz
straight line through {0} records: f = {1} Hz + {2} Hz × {3}, r = {4} ¦ garis lurus melalui {0} rekaman: f = {1} Hz + {2} Hz × {3}, r = {4} ¦ 通过 {0} 条记录的直线：f = {1} Hz + {2} Hz × {3}，r = {4} ¦ Gerade durch {0} Aufzeichnungen: f = {1} Hz + {2} Hz × {3}, r = {4}
Found ¦ Ditemukan ¦ 找到 ¦ Gefunden
Mean (Hz) ¦ Rata-rata (Hz) ¦ 平均 (Hz) ¦ Mittel (Hz)
Hz per {0} ¦ Hz per {0} ¦ Hz/{0} ¦ Hz pro {0}
Hz per unit ¦ Hz per satuan ¦ Hz/单位 ¦ Hz pro Einheit
Click to show this mode alone in the plot; click again for all ¦ Klik untuk menampilkan mode ini saja di grafik; klik lagi untuk semua ¦ 单击仅在图中显示此模态；再次单击显示全部 ¦ Klicken, um nur diese Mode im Diagramm zu zeigen; erneut klicken für alle
Hz per {0}: how much the frequency changes per {1} of {2}, from a straight line through the records. Point at a value for the line and its correlation r (−1 or 1: all records on the line). ¦ Hz per {0}: seberapa besar frekuensi berubah per {1} {2}, dari garis lurus melalui rekaman. Arahkan kursor ke sebuah nilai untuk melihat garis dan korelasinya r (−1 atau 1: semua rekaman pada garis). ¦ Hz/{0}：{2} 每变化 1 {1} 时频率的变化量，由通过各记录的直线求得。指向某个数值可查看该直线及其相关系数 r（−1 或 1：所有记录都在直线上）。 ¦ Hz pro {0}: wie stark sich die Frequenz pro {1} von {2} ändert, aus einer Geraden durch die Aufzeichnungen. Auf einen Wert zeigen für die Gerade und ihre Korrelation r (−1 oder 1: alle Aufzeichnungen auf der Geraden).
What the plot shows the frequencies against ¦ Terhadap apa grafik menampilkan frekuensi ¦ 图中频率相对于什么绘制 ¦ Wogegen das Diagramm die Frequenzen zeigt
Over time ¦ Terhadap waktu ¦ 随时间 ¦ Über der Zeit
Against {0} ¦ Terhadap {0} ¦ 相对于 {0} ¦ Über {0}
Frequency of each mode over the records ¦ Frekuensi setiap mode di seluruh rekaman ¦ 各模态在各记录中的频率 ¦ Frequenz jeder Mode über die Aufzeichnungen
Each point is a record: the mode's frequency against the mean of {0}. Point at one to read it. ¦ Setiap titik adalah satu rekaman: frekuensi mode terhadap rata-rata {0}. Arahkan kursor ke titik untuk membacanya. ¦ 每个点是一条记录：模态频率相对于 {0} 的平均值。指向某点可读取数值。 ¦ Jeder Punkt ist eine Aufzeichnung: die Frequenz der Mode über dem Mittelwert von {0}. Auf einen Punkt zeigen, um ihn abzulesen.
Each point is a record; a gap is a record where the mode was not found. Point at one to read it. ¦ Setiap titik adalah satu rekaman; celah adalah rekaman tempat mode tidak ditemukan. Arahkan kursor ke titik untuk membacanya. ¦ 每个点是一条记录；空缺表示该记录中未找到此模态。指向某点可读取数值。 ¦ Jeder Punkt ist eine Aufzeichnung; eine Lücke ist eine Aufzeichnung, in der die Mode nicht gefunden wurde. Auf einen Punkt zeigen, um ihn abzulesen.
No record has a value of the environment channel ¦ Tidak ada rekaman yang memiliki nilai kanal lingkungan ¦ 没有记录具有环境通道的数值 ¦ Keine Aufzeichnung hat einen Wert des Umgebungskanals
No records ¦ Tidak ada rekaman ¦ 无记录 ¦ Keine Aufzeichnungen
No tracking results yet: press Track modes… ¦ Belum ada hasil pelacakan: tekan Lacak mode… ¦ 尚无跟踪结果：请按“跟踪模态…” ¦ Noch keine Ergebnisse der Verfolgung: Moden verfolgen… drücken
No modes to follow: identify them first in the Modes tab or the SSI-COV tab ¦ Tidak ada mode untuk diikuti: identifikasi dulu di tab Mode atau tab SSI-COV ¦ 没有可跟踪的模态：请先在模态选项卡或 SSI-COV 选项卡中识别 ¦ Keine Moden zum Verfolgen: zuerst im Reiter Moden oder SSI-COV identifizieren
Track modes over time ¦ Lacak mode terhadap waktu ¦ 随时间跟踪模态 ¦ Moden über der Zeit verfolgen
Runs SSI-COV on each record and follows the {0} modes of the Modes tab: in each record, the mode within the frequency limit whose shape is most like the mode's (MAC). ¦ Menjalankan SSI-COV pada setiap rekaman dan mengikuti {0} mode dari tab Mode: pada setiap rekaman, mode dalam batas frekuensi yang bentuknya paling mirip dengan bentuk mode tersebut (MAC). ¦ 对每条记录运行 SSI-COV，并跟踪模态选项卡中的 {0} 阶模态：在每条记录中，取频率限值内振型与该模态最相似（MAC）的模态。 ¦ Wendet SSI-COV auf jede Aufzeichnung an und folgt den {0} Moden des Reiters Moden: in jeder Aufzeichnung die Mode innerhalb der Frequenzgrenze, deren Form der Mode am ähnlichsten ist (MAC).
Records ¦ Rekaman ¦ 记录 ¦ Aufzeichnungen
Segments of the signals in this window ({0} long) ¦ Segmen sinyal di jendela ini (panjang {0}) ¦ 本窗口中信号的分段（总长 {0}） ¦ Segmente der Signale in diesem Fenster ({0} lang)
A series of record files with the same channels ¦ Serangkaian berkas rekaman dengan kanal yang sama ¦ 一系列通道相同的记录文件 ¦ Eine Reihe von Aufzeichnungsdateien mit denselben Kanälen
Segment length (s) ¦ Panjang segmen (s) ¦ 段长 (s) ¦ Segmentlänge (s)
A segment starts every (s) ¦ Segmen dimulai setiap (s) ¦ 每段起始间隔 (s) ¦ Ein Segment beginnt alle (s)
the segment length: one after another; less: overlapping ¦ sama dengan panjang segmen: berurutan; lebih kecil: tumpang tindih ¦ 等于段长：首尾相接；更小：相互重叠 ¦ die Segmentlänge: eines nach dem anderen; weniger: überlappend
the files of the folder you choose next that match, e.g. *.csv ¦ berkas di folder yang Anda pilih berikutnya yang cocok, mis. *.csv ¦ 接下来选择的文件夹中匹配的文件，例如 *.csv ¦ die passenden Dateien des Ordners, den Sie als Nächstes wählen, z. B. *.csv
Pairing with the modes of the Modes tab ¦ Pemasangan dengan mode dari tab Mode ¦ 与模态选项卡中模态的配对 ¦ Zuordnung zu den Moden des Reiters Moden
of the mode's frequency in the Modes tab ¦ dari frekuensi mode di tab Mode ¦ 相对于模态选项卡中该模态的频率 ¦ der Frequenz der Mode im Reiter Moden
model orders, block rows, references and stability limits: those of the SSI-COV tab ¦ orde model, block rows, referensi, dan batas kestabilan: sesuai tab SSI-COV ¦ 模型阶次、块行数、参考通道和稳定性限值：沿用 SSI-COV 选项卡的设置 ¦ Modellordnungen, Blockzeilen, Referenzen und Stabilitätsgrenzen: die des Reiters SSI-COV
Environment ¦ Lingkungan ¦ 环境 ¦ Umgebung
Environment channel ¦ Kanal lingkungan ¦ 环境通道 ¦ Umgebungskanal
a temperature, for example: its mean over each record ¦ misalnya suhu: rata-ratanya pada setiap rekaman ¦ 例如温度：取其在每条记录中的平均值 ¦ etwa eine Temperatur: ihr Mittelwert über jede Aufzeichnung
The frequency limit is above 0 ¦ Batas frekuensi harus di atas 0 ¦ 频率限值须大于 0 ¦ Die Frequenzgrenze liegt über 0
The frequency range: "To" is above "From" ¦ Rentang frekuensi: "Sampai" harus di atas "Dari" ¦ 频率范围：“到”须大于“从” ¦ Der Frequenzbereich: „Bis“ liegt über „Von“
The segment length and the step are above 0 ¦ Panjang segmen dan langkahnya harus di atas 0 ¦ 段长和间隔须大于 0 ¦ Segmentlänge und Schritt liegen über 0
The segments are longer than the recording ({0}) ¦ Segmen lebih panjang dari rekamannya ({0}) ¦ 分段比录制长度（{0}）更长 ¦ Die Segmente sind länger als die Messung ({0})
That makes {0} segments; at most {1} ¦ Itu menjadi {0} segmen; maksimal {1} ¦ 这样会有 {0} 段；最多 {1} 段 ¦ Das ergibt {0} Segmente; höchstens {1}
Start ¦ Mulai ¦ 开始 ¦ Starten
Tracking: {0} records ¦ Pelacakan: {0} rekaman ¦ 跟踪：{0} 条记录 ¦ Verfolgung: {0} Aufzeichnungen
{0} not analysed ¦ {0} tidak dianalisis ¦ {0} 条未分析 ¦ {0} nicht ausgewertet
stopped after {0} of {1} ¦ dihentikan setelah {0} dari {1} ¦ 在 {1} 条中的第 {0} 条后停止 ¦ angehalten nach {0} von {1}
The channels need uniform samples ¦ Kanal harus memiliki sampel yang seragam ¦ 通道须为均匀采样 ¦ Die Kanäle brauchen gleichmäßige Abtastung
{0} ({1}) was not opened from a file, so record files cannot take its place ¦ {0} ({1}) tidak dibuka dari berkas, sehingga berkas rekaman tidak dapat menggantikannya ¦ {0}（{1}）不是从文件打开的，因此记录文件无法替换它 ¦ {0} ({1}) wurde nicht aus einer Datei geöffnet, daher können Aufzeichnungsdateien nicht an seine Stelle treten
The channels come from {0} files ({1}); each record must be one file ¦ Kanal berasal dari {0} berkas ({1}); setiap rekaman harus satu berkas ¦ 这些通道来自 {0} 个文件（{1}）；每条记录必须是一个文件 ¦ Die Kanäle stammen aus {0} Dateien ({1}); jede Aufzeichnung muss eine Datei sein
No record files found ¦ Tidak ada berkas rekaman ditemukan ¦ 未找到记录文件 ¦ Keine Aufzeichnungsdateien gefunden
{0} files; at most {1} ¦ {0} berkas; maksimal {1} ¦ {0} 个文件；最多 {1} 个 ¦ {0} Dateien; höchstens {1}
The segments are too short ¦ Segmen terlalu pendek ¦ 分段太短 ¦ Die Segmente sind zu kurz
The step between segments is too short ¦ Langkah antarsegmen terlalu pendek ¦ 分段间隔太短 ¦ Der Schritt zwischen den Segmenten ist zu kurz
The recording is shorter than one segment ¦ Rekaman lebih pendek dari satu segmen ¦ 录制长度短于一个分段 ¦ Die Messung ist kürzer als ein Segment
Windows of the tracks ¦ Jendela jejak ¦ 跟踪结果窗口 ¦ Fenster der Verläufe
Signal windows that are not linked to the Geometry window: plot, overlay, measure and save them like other signals. ¦ Jendela sinyal yang tidak tertaut ke jendela Geometri: tampilkan, tumpuk, ukur, dan simpan seperti sinyal lain. ¦ 不与几何窗口关联的信号窗口：可像其他信号一样绘图、叠加、测量和保存。 ¦ Signalfenster, die nicht mit dem Geometriefenster verknüpft sind: wie andere Signale darstellen, überlagern, messen und speichern.
Frequency of each mode over time ¦ Frekuensi setiap mode terhadap waktu ¦ 各模态频率随时间的变化 ¦ Frequenz jeder Mode über der Zeit
Damping of each mode over time ¦ Redaman setiap mode terhadap waktu ¦ 各模态阻尼随时间的变化 ¦ Dämpfung jeder Mode über der Zeit
Frequency of each mode against the environment channel ¦ Frekuensi setiap mode terhadap kanal lingkungan ¦ 各模态频率相对于环境通道 ¦ Frequenz jeder Mode über dem Umgebungskanal
The mean of the environment channel over time ¦ Rata-rata kanal lingkungan terhadap waktu ¦ 环境通道平均值随时间的变化 ¦ Mittelwert des Umgebungskanals über der Zeit
Make ¦ Buat ¦ 生成 ¦ Erstellen
{0} window{1} made ¦ {0} jendela dibuat ¦ 已生成 {0} 个窗口 ¦ {0} Fenster erstellt
Nothing to show: no mode was found in any record ¦ Tidak ada yang ditampilkan: tidak ada mode yang ditemukan di rekaman mana pun ¦ 无可显示内容：所有记录中都未找到模态 ¦ Nichts zu zeigen: in keiner Aufzeichnung wurde eine Mode gefunden
Table of the records copied: paste it into Excel or Word ¦ Tabel rekaman disalin: tempelkan ke Excel atau Word ¦ 记录表已复制：可粘贴到 Excel 或 Word ¦ Tabelle der Aufzeichnungen kopiert: in Excel oder Word einfügen
# put together at run time: the dialog's text with the setup of a roving test
Runs SSI-COV on each record and follows the {0} modes of the Modes tab: in each record, the mode within the frequency limit whose shape is most like the mode's (MAC). Setup {1} only (SSI-COV tab ▸ Settings…). ¦ Menjalankan SSI-COV pada setiap rekaman dan mengikuti {0} mode dari tab Mode: pada setiap rekaman, mode dalam batas frekuensi yang bentuknya paling mirip dengan bentuk mode tersebut (MAC). Hanya setup {1} (tab SSI-COV ▸ Pengaturan…). ¦ 对每条记录运行 SSI-COV，并跟踪模态选项卡中的 {0} 阶模态：在每条记录中，取频率限值内振型与该模态最相似（MAC）的模态。仅测量组 {1}（SSI-COV 选项卡 ▸ 设置…）。 ¦ Wendet SSI-COV auf jede Aufzeichnung an und folgt den {0} Moden des Reiters Moden: in jeder Aufzeichnung die Mode innerhalb der Frequenzgrenze, deren Form der Mode am ähnlichsten ist (MAC). Nur Setup {1} (Reiter SSI-COV ▸ Einstellungen…).
`);
