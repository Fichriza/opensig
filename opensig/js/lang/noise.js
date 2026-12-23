/* OpenSig interface texts of the noise analysis (noise.js). Window titles, Copy and the Excel export stay English.
   English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
Noise analysis ¦ Analisis derau ¦ 噪声分析 ¦ Rauschanalyse
Noise analysis of several signals ¦ Analisis derau beberapa sinyal ¦ 多个信号的噪声分析 ¦ Rauschanalyse mehrerer Signale
Noise analysis of several signals… ¦ Analisis derau beberapa sinyal… ¦ 多个信号的噪声分析… ¦ Rauschanalyse mehrerer Signale…
Noise analysis of the selected signals ¦ Analisis derau sinyal terpilih ¦ 所选信号的噪声分析 ¦ Rauschanalyse der ausgewählten Signale
Clean signal (spikes, gaps, drift)… ¦ Bersihkan sinyal (lonjakan, celah, drift)… ¦ 清理信号（尖峰、缺失、漂移）… ¦ Signal bereinigen (Ausreißer, Lücken, Drift)…
Noisy records: spikes, clipping, dropouts and drift ¦ Rekaman berderau: lonjakan, pemotongan, data hilang, dan drift ¦ 含噪记录：尖峰、削波、丢失和漂移 ¦ Gestörte Aufzeichnungen: Ausreißer, Begrenzung, Aussetzer und Drift
One table for all of them; Clean… can then clean them all in one go. ¦ Satu tabel untuk semuanya; lalu Bersihkan… dapat membersihkan semuanya sekaligus. ¦ 所有信号汇总在一张表中；之后可用“清理…”一次全部清理。 ¦ Eine Tabelle für alle; Bereinigen… kann sie dann alle auf einmal bereinigen.
Analysing… ¦ Menganalisis… ¦ 正在分析… ¦ Wird analysiert…
Analysing {0} of {1} ¦ Menganalisis {0} dari {1} ¦ 正在分析第 {0} 个，共 {1} 个 ¦ {0} von {1} wird analysiert
Clean… ¦ Bersihkan… ¦ 清理… ¦ Bereinigen…
Make cleaned windows of these signals: spikes, gaps and flat stretches repaired, offset or drift removed ¦ Buat jendela bersih dari sinyal ini: lonjakan, celah, dan bagian datar diperbaiki, offset atau drift dihapus ¦ 为这些信号生成清理后的窗口：修复尖峰、缺失和平直段，去除偏移或漂移 ¦ Bereinigte Fenster dieser Signale erstellen: Ausreißer, Lücken und konstante Abschnitte repariert, Versatz oder Drift entfernt
What counts as a spike, clipping, a flat stretch and drift ¦ Apa yang dianggap lonjakan, pemotongan, bagian datar, dan drift ¦ 尖峰、削波、平直段和漂移的判定标准 ¦ Was als Ausreißer, Begrenzung, konstanter Abschnitt und Drift gilt
Copy the table of the signals (tab-separated, for Excel or Word) ¦ Salin tabel sinyal (dipisah tab, untuk Excel atau Word) ¦ 复制信号表（制表符分隔，可用于 Excel 或 Word） ¦ Die Tabelle der Signale kopieren (tabulatorgetrennt, für Excel oder Word)
Save the signals, every place found and the frequency bands as an Excel workbook (.xlsx) ¦ Simpan sinyal, setiap tempat yang ditemukan, dan pita frekuensi sebagai buku kerja Excel (.xlsx) ¦ 将信号、找到的每一处和频带保存为 Excel 工作簿 (.xlsx) ¦ Signale, alle gefundenen Stellen und die Frequenzbänder als Excel-Arbeitsmappe (.xlsx) speichern
Spikes, clipping or gaps in {0} of {1} ¦ Lonjakan, pemotongan, atau celah pada {0} dari {1} ¦ {1} 个信号中有 {0} 个含尖峰、削波或缺失 ¦ Ausreißer, Begrenzung oder Lücken in {0} von {1}
No spikes, clipping or gaps ¦ Tidak ada lonjakan, pemotongan, atau celah ¦ 没有尖峰、削波或缺失 ¦ Keine Ausreißer, Begrenzung oder Lücken
The signals of this window are closed. ¦ Sinyal jendela ini sudah ditutup. ¦ 此窗口的信号已关闭。 ¦ Die Signale dieses Fensters sind geschlossen.
The signal's window is closed ¦ Jendela sinyal ini sudah ditutup ¦ 该信号的窗口已关闭 ¦ Das Fenster des Signals ist geschlossen
Not a uniformly sampled time signal ¦ Bukan sinyal waktu dengan sampel seragam ¦ 不是均匀采样的时间信号 ¦ Kein gleichmäßig abgetastetes Zeitsignal
This signal has no values. ¦ Sinyal ini tidak memiliki nilai. ¦ 此信号没有数值。 ¦ Dieses Signal hat keine Werte.
This signal has the same value all the time: the sensor or its channel is dead. ¦ Nilai sinyal ini selalu sama: sensor atau kanalnya mati. ¦ 此信号的值始终不变：传感器或其通道已失效。 ¦ Dieses Signal hat immer denselben Wert: Der Sensor oder sein Kanal ist tot.
Spikes ¦ Lonjakan ¦ 尖峰 ¦ Ausreißer
Samples, or bursts of a few, far from their neighbours ¦ Sampel, atau beberapa sampel berurutan, yang jauh dari tetangganya ¦ 远离相邻值的单个或少数几个连续采样 ¦ Abtastwerte, einzeln oder zu wenigen, weit weg von ihren Nachbarn
Clipped ¦ Terpotong ¦ 削波 ¦ Begrenzt
Peaks cut off at the sensor's limit: runs of samples at the largest or smallest value ¦ Puncak yang terpotong di batas sensor: deretan sampel pada nilai terbesar atau terkecil ¦ 在传感器量程处被截断的峰：连续处于最大值或最小值的采样 ¦ An der Sensorgrenze abgeschnittene Spitzen: Folgen von Abtastwerten beim größten oder kleinsten Wert
Gaps ¦ Celah ¦ 缺失 ¦ Lücken
Missing values, in all ¦ Nilai yang hilang, total ¦ 缺失的值，合计 ¦ Fehlende Werte, insgesamt
Flat ¦ Datar ¦ 平直 ¦ Konstant
One value repeated, or zeros in place of lost values, in all ¦ Satu nilai yang berulang, atau nol sebagai pengganti nilai yang hilang, total ¦ 重复的同一数值，或代替丢失值的零，合计 ¦ Ein wiederholter Wert oder Nullen anstelle verlorener Werte, insgesamt
The mean of the signal ¦ Rata-rata sinyal ¦ 信号的平均值 ¦ Der Mittelwert des Signals
Drift ¦ Drift ¦ 漂移 ¦ Drift
The trend and the slow wander together, against the RMS of the signal ¦ Tren dan simpangan lambat bersama-sama, terhadap RMS sinyal ¦ 趋势与缓慢游移之和，相对于信号的 RMS ¦ Trend und langsames Wandern zusammen, bezogen auf den Effektivwert des Signals
Noise floor ¦ Derau dasar ¦ 本底噪声 ¦ Grundrauschen
The level of the broadband noise, per √Hz ¦ Tingkat derau pita lebar, per √Hz ¦ 宽带噪声的水平，每 √Hz ¦ Der Pegel des breitbandigen Rauschens, je √Hz
Signal up to ¦ Sinyal sampai ¦ 信号上限 ¦ Signal bis
The highest octave band that is 3 dB or more above the noise floor ¦ Pita oktaf tertinggi yang 3 dB atau lebih di atas derau dasar ¦ 高出本底噪声 3 dB 及以上的最高倍频带 ¦ Das höchste Oktavband, das 3 dB oder mehr über dem Grundrauschen liegt
Clipping ¦ Pemotongan ¦ 削波 ¦ Begrenzung
Flat stretches ¦ Bagian datar ¦ 平直段 ¦ Konstante Abschnitte
Trend ¦ Tren ¦ 趋势 ¦ Trend
Slow wander ¦ Simpangan lambat ¦ 缓慢游移 ¦ Langsames Wandern
none ¦ tidak ada ¦ 无 ¦ keine
{0}, the largest {1} σ at {2} s ¦ {0}, terbesar {1} σ pada {2} s ¦ {0} 个，最大 {1} σ，位于 {2} s ¦ {0}, der größte {1} σ bei {2} s
{0} × at {1}, {2} in all ¦ {0} × pada {1}, total {2} ¦ {0} 次，位于 {1}，共 {2} ¦ {0} × bei {1}, insgesamt {2}
{0}, {1} in all ¦ {0}, total {1} ¦ {0} 处，共 {1} ¦ {0}, insgesamt {1}
the record is too short to show it below {0} Hz ¦ rekaman terlalu pendek untuk menunjukkannya di bawah {0} Hz ¦ 记录太短，无法显示 {0} Hz 以下的部分 ¦ die Aufzeichnung ist zu kurz, um es unter {0} Hz zu zeigen
stands out of the noise up to about {0} Hz ¦ menonjol di atas derau sampai sekitar {0} Hz ¦ 约在 {0} Hz 以下高于噪声 ¦ hebt sich bis etwa {0} Hz vom Rauschen ab
does not stand out of the noise in any band ¦ tidak menonjol di atas derau pada pita mana pun ¦ 在任何频带都不高于噪声 ¦ hebt sich in keinem Band vom Rauschen ab
Click a place to see it in the signal's own window. ¦ Klik suatu tempat untuk melihatnya di jendela sinyalnya. ¦ 单击某处可在该信号自己的窗口中查看。 ¦ Auf eine Stelle klicken, um sie im Fenster des Signals zu sehen.
At (s) ¦ Pada (s) ¦ 位置 (s) ¦ Bei (s)
Size ¦ Besar ¦ 大小 ¦ Größe
Spike ¦ Lonjakan ¦ 尖峰 ¦ Ausreißer
Gap ¦ Celah ¦ 缺失 ¦ Lücke
Flat stretch ¦ Bagian datar ¦ 平直段 ¦ Konstanter Abschnitt
1 sample ¦ 1 sampel ¦ 1 个采样 ¦ 1 Abtastwert
The first {0} of {1}; Excel… has them all. ¦ {0} pertama dari {1}; Excel… memuat semuanya. ¦ 前 {0} 个，共 {1} 个；Excel… 中包含全部。 ¦ Die ersten {0} von {1}; Excel… enthält alle.
The signal over time with the places found ¦ Sinyal terhadap waktu dengan tempat yang ditemukan ¦ 信号随时间的变化及找到的位置 ¦ Das Signal über der Zeit mit den gefundenen Stellen
Click to see this moment in the signal's own window ¦ Klik untuk melihat saat ini di jendela sinyalnya ¦ 单击可在该信号自己的窗口中查看此时刻 ¦ Klicken, um diesen Zeitpunkt im Fenster des Signals zu sehen
spike ¦ lonjakan ¦ 尖峰 ¦ Ausreißer
clipping ¦ pemotongan ¦ 削波 ¦ Begrenzung
gap or flat stretch ¦ celah atau bagian datar ¦ 缺失或平直段 ¦ Lücke oder konstanter Abschnitt
Spectrum of the signal with its noise floor ¦ Spektrum sinyal dengan derau dasarnya ¦ 信号的频谱及其本底噪声 ¦ Spektrum des Signals mit seinem Grundrauschen
noise floor ¦ derau dasar ¦ 本底噪声 ¦ Grundrauschen
less than 3 dB above it ¦ kurang dari 3 dB di atasnya ¦ 高出不足 3 dB ¦ weniger als 3 dB darüber
The floor is the level between 60 and 80 % of the highest frequency, taken as white noise. If the signal itself reaches that far up, the floor is too high. ¦ Derau dasar adalah tingkat antara 60 dan 80 % dari frekuensi tertinggi, dianggap derau putih. Jika sinyalnya sendiri mencapai frekuensi setinggi itu, derau dasar ini terlalu tinggi. ¦ 本底取最高频率 60 至 80 % 之间的水平，视为白噪声。如果信号本身也延伸到该频段，则本底会偏高。 ¦ Das Grundrauschen ist der Pegel zwischen 60 und 80 % der höchsten Frequenz, als weißes Rauschen angenommen. Reicht das Signal selbst so weit hinauf, ist es zu hoch.
Band from (Hz) ¦ Pita dari (Hz) ¦ 频带起点 (Hz) ¦ Band ab (Hz)
Above the floor (dB) ¦ Di atas derau dasar (dB) ¦ 高出本底 (dB) ¦ Über dem Grundrauschen (dB)
Power in the octave band against the power of the noise floor in it ¦ Daya di pita oktaf terhadap daya derau dasar di dalamnya ¦ 倍频带内的功率相对于其中本底噪声的功率 ¦ Leistung im Oktavband gegenüber der Leistung des Grundrauschens darin
Noise analysis settings ¦ Pengaturan analisis derau ¦ 噪声分析设置 ¦ Einstellungen der Rauschanalyse
Longest spike (samples) ¦ Lonjakan terpanjang (sampel) ¦ 最长尖峰（采样数） ¦ Längster Ausreißer (Abtastwerte)
a longer burst is taken as an event, not as noise ¦ yang lebih panjang dianggap kejadian, bukan derau ¦ 更长的突发视为事件而非噪声 ¦ ein längerer Ausschlag gilt als Ereignis, nicht als Störung
A spike stands out by (σ) ¦ Lonjakan menonjol sebesar (σ) ¦ 尖峰突出程度 (σ) ¦ Ein Ausreißer ragt heraus um (σ)
robust standard deviations of its surroundings; lower finds more, and more that is none ¦ simpangan baku robust di sekitarnya; lebih kecil menemukan lebih banyak, termasuk yang bukan lonjakan ¦ 周围数据的稳健标准差；越小找到越多，误判也越多 ¦ robuste Standardabweichungen seiner Umgebung; kleiner findet mehr, auch mehr, was keiner ist
The longest spike is from 1 to 50 samples ¦ Lonjakan terpanjang antara 1 dan 50 sampel ¦ 最长尖峰为 1 到 50 个采样 ¦ Der längste Ausreißer hat 1 bis 50 Abtastwerte
A spike stands out by 3 σ or more ¦ Lonjakan menonjol 3 σ atau lebih ¦ 尖峰至少突出 3 σ ¦ Ein Ausreißer ragt um 3 σ oder mehr heraus
Clipping: samples at the limit ¦ Pemotongan: sampel di batas ¦ 削波：处于极限的采样数 ¦ Begrenzung: Abtastwerte am Grenzwert
in a row, at the largest or smallest value ¦ berurutan, pada nilai terbesar atau terkecil ¦ 连续处于最大值或最小值 ¦ hintereinander, beim größten oder kleinsten Wert
Clipping needs 2 samples or more ¦ Pemotongan memerlukan 2 sampel atau lebih ¦ 削波至少需要 2 个采样 ¦ Begrenzung braucht 2 Abtastwerte oder mehr
Flat stretch: at least (s) ¦ Bagian datar: minimal (s) ¦ 平直段：至少 (s) ¦ Konstanter Abschnitt: mindestens (s)
the same value for that long, and 10 samples or more; zeros count from 3 samples ¦ nilai yang sama selama itu, dan 10 sampel atau lebih; nol dihitung mulai 3 sampel ¦ 相同数值持续该时间且不少于 10 个采样；零值从 3 个采样起计 ¦ derselbe Wert so lange und über 10 Abtastwerte oder mehr; Nullen zählen ab 3 Abtastwerten
The flat stretch is 0 s or longer ¦ Bagian datar 0 s atau lebih ¦ 平直段为 0 s 或更长 ¦ Der konstante Abschnitt ist 0 s oder länger
Slow wander below (Hz) ¦ Simpangan lambat di bawah (Hz) ¦ 缓慢游移低于 (Hz) ¦ Langsames Wandern unter (Hz)
well below the lowest natural frequency ¦ jauh di bawah frekuensi alami terendah ¦ 远低于最低固有频率 ¦ deutlich unter der niedrigsten Eigenfrequenz
The cutoff is above 0 ¦ Frekuensi batas harus di atas 0 ¦ 截止频率须大于 0 ¦ Die Grenzfrequenz liegt über 0
Clean signals ¦ Bersihkan sinyal ¦ 清理信号 ¦ Signale bereinigen
Clean signal ¦ Bersihkan sinyal ¦ 清理信号 ¦ Signal bereinigen
Clean ¦ Bersihkan ¦ 清理 ¦ Bereinigen
Cleaning settings ¦ Pengaturan pembersihan ¦ 清理设置 ¦ Einstellungen der Bereinigung
Cleaning settings… ¦ Pengaturan pembersihan… ¦ 清理设置… ¦ Einstellungen der Bereinigung…
Repair ¦ Perbaiki ¦ 修复 ¦ Reparieren
Spikes: put the median of the samples around in their place ¦ Lonjakan: ganti dengan median sampel di sekitarnya ¦ 尖峰：用周围采样的中位数代替 ¦ Ausreißer: durch den Median der Abtastwerte ringsum ersetzen
Gaps: a straight line across each ¦ Celah: garis lurus melintasi masing-masing ¦ 缺失：用直线连接 ¦ Lücken: mit einer Geraden überbrücken
Flat stretches: a straight line across each ¦ Bagian datar: garis lurus melintasi masing-masing ¦ 平直段：用直线连接 ¦ Konstante Abschnitte: mit einer Geraden überbrücken
none found ¦ tidak ditemukan ¦ 未找到 ¦ keine gefunden
Clipped peaks stay as they are: what the sensor cut off cannot be known. ¦ Puncak yang terpotong dibiarkan: bagian yang dipotong sensor tidak dapat diketahui. ¦ 被削波的峰保持不变：传感器截去的部分无法得知。 ¦ Abgeschnittene Spitzen bleiben, wie sie sind: Was der Sensor abgeschnitten hat, ist nicht bekannt.
Offset and drift ¦ Offset dan drift ¦ 偏移和漂移 ¦ Versatz und Drift
Nothing (for strain, temperature or static deflection the level matters) ¦ Tidak ada (untuk regangan, suhu, atau lendutan statis, tingkatnya penting) ¦ 不去除（对应变、温度或静挠度，数值水平很重要） ¦ Nichts (bei Dehnung, Temperatur oder statischer Durchbiegung zählt das Niveau)
The offset (the mean) ¦ Offset (rata-rata) ¦ 偏移（平均值） ¦ Den Versatz (den Mittelwert)
The offset and the straight-line trend ¦ Offset dan tren garis lurus ¦ 偏移和线性趋势 ¦ Den Versatz und den geradlinigen Trend
Everything slower than a cutoff (high-pass without phase shift) ¦ Semua yang lebih lambat dari frekuensi batas (high-pass tanpa pergeseran fase) ¦ 低于截止频率的全部内容（零相移高通） ¦ Alles unterhalb einer Grenzfrequenz (Hochpass ohne Phasenverschiebung)
Cutoff (Hz) ¦ Frekuensi batas (Hz) ¦ 截止频率 (Hz) ¦ Grenzfrequenz (Hz)
What a spike is ¦ Apa itu lonjakan ¦ 尖峰的判定 ¦ Was ein Ausreißer ist
Signals ¦ Sinyal ¦ 信号 ¦ Signale
All {0} signals, each in a window of its own ¦ Semua {0} sinyal, masing-masing di jendelanya sendiri ¦ 全部 {0} 个信号，各自生成一个窗口 ¦ Alle {0} Signale, jedes in einem eigenen Fenster
Only {0} · {1} ¦ Hanya {0} · {1} ¦ 仅 {0} · {1} ¦ Nur {0} · {1}
Choose something to repair or remove ¦ Pilih sesuatu untuk diperbaiki atau dihapus ¦ 请选择要修复或去除的内容 ¦ Etwas zum Reparieren oder Entfernen auswählen
There is no signal to clean ¦ Tidak ada sinyal untuk dibersihkan ¦ 没有可清理的信号 ¦ Es gibt kein Signal zum Bereinigen
There is nothing to save yet ¦ Belum ada yang dapat disimpan ¦ 尚无可保存的内容 ¦ Es gibt noch nichts zu speichern
Table of the signals copied: paste it into Excel or Word ¦ Tabel sinyal disalin: tempelkan ke Excel atau Word ¦ 信号表已复制：可粘贴到 Excel 或 Word ¦ Tabelle der Signale kopiert: in Excel oder Word einfügen
Cleaning needs a uniformly sampled signal as parent ¦ Pembersihan memerlukan sinyal induk dengan sampel seragam ¦ 清理需要均匀采样的父信号 ¦ Das Bereinigen braucht ein gleichmäßig abgetastetes Signal als übergeordnetes Fenster
Cleaning is for signals over time, not for spectra ¦ Pembersihan untuk sinyal terhadap waktu, bukan untuk spektrum ¦ 清理用于时间信号，不用于频谱 ¦ Das Bereinigen ist für Zeitsignale, nicht für Spektren
The signal has no values ¦ Sinyal tidak memiliki nilai ¦ 信号没有数值 ¦ Das Signal hat keine Werte
The high-pass cutoff is between 0 and half the sample rate ¦ Frekuensi batas high-pass antara 0 dan setengah laju sampel ¦ 高通截止频率介于 0 与采样率的一半之间 ¦ Die Grenzfrequenz des Hochpasses liegt zwischen 0 und der halben Abtastrate
The signal is too short for the high-pass ¦ Sinyal terlalu pendek untuk high-pass ¦ 信号太短，无法进行高通滤波 ¦ Das Signal ist zu kurz für den Hochpass
offset removed ¦ offset dihapus ¦ 已去除偏移 ¦ Versatz entfernt
trend removed ¦ tren dihapus ¦ 已去除趋势 ¦ Trend entfernt
nothing to repair ¦ tidak ada yang perlu diperbaiki ¦ 无需修复 ¦ nichts zu reparieren
# put together at run time: a number before these words, or a ratio after them
{0} signals ¦ {0} sinyal ¦ {0} 个信号 ¦ {0} Signale
{0} signal ¦ {0} sinyal ¦ {0} 个信号 ¦ {0} Signal
{0} ({1} % of the RMS) ¦ {0} ({1} % dari RMS) ¦ {0}（RMS 的 {1} %） ¦ {0} ({1} % des Effektivwerts)
{0} over the record ({1} % of the RMS) ¦ {0} sepanjang rekaman ({1} % dari RMS) ¦ 整个记录内 {0}（RMS 的 {1} %） ¦ {0} über die Aufzeichnung ({1} % des Effektivwerts)
{0} below {1} Hz ({2} % of the RMS) ¦ {0} di bawah {1} Hz ({2} % dari RMS) ¦ {1} Hz 以下 {0}（RMS 的 {2} %） ¦ {0} unter {1} Hz ({2} % des Effektivwerts)
{0} spike found ¦ {0} lonjakan ditemukan ¦ 找到 {0} 个尖峰 ¦ {0} Ausreißer gefunden
{0} spikes found ¦ {0} lonjakan ditemukan ¦ 找到 {0} 个尖峰 ¦ {0} Ausreißer gefunden
{0} gap found ¦ {0} celah ditemukan ¦ 找到 {0} 处缺失 ¦ {0} Lücke gefunden
{0} gaps found ¦ {0} celah ditemukan ¦ 找到 {0} 处缺失 ¦ {0} Lücken gefunden
{0} flat stretch found ¦ {0} bagian datar ditemukan ¦ 找到 {0} 处平直段 ¦ {0} konstanter Abschnitt gefunden
{0} flat stretches found ¦ {0} bagian datar ditemukan ¦ 找到 {0} 处平直段 ¦ {0} konstante Abschnitte gefunden
{0} spike replaced ¦ {0} lonjakan diganti ¦ 已替换 {0} 个尖峰 ¦ {0} Ausreißer ersetzt
{0} spikes replaced ¦ {0} lonjakan diganti ¦ 已替换 {0} 个尖峰 ¦ {0} Ausreißer ersetzt
{0} gap filled ¦ {0} celah diisi ¦ 已填补 {0} 处缺失 ¦ {0} Lücke gefüllt
{0} gaps filled ¦ {0} celah diisi ¦ 已填补 {0} 处缺失 ¦ {0} Lücken gefüllt
{0} flat stretch filled ¦ {0} bagian datar diisi ¦ 已填补 {0} 处平直段 ¦ {0} konstanter Abschnitt gefüllt
{0} flat stretches filled ¦ {0} bagian datar diisi ¦ 已填补 {0} 处平直段 ¦ {0} konstante Abschnitte gefüllt
{0} cleaned window made; the original signals are unchanged ¦ {0} jendela bersih dibuat; sinyal asli tidak berubah ¦ 已生成 {0} 个清理后的窗口；原始信号未改变 ¦ {0} bereinigtes Fenster erstellt; die ursprünglichen Signale sind unverändert
{0} cleaned windows made; the original signals are unchanged ¦ {0} jendela bersih dibuat; sinyal asli tidak berubah ¦ 已生成 {0} 个清理后的窗口；原始信号未改变 ¦ {0} bereinigte Fenster erstellt; die ursprünglichen Signale sind unverändert
`);
