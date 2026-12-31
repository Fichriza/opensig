/* OpenSig texts of the Word and PDF report (report.js): its dialog, and what the report itself says in the language
   chosen for it. English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
# the menu and the dialog
Report as Word or PDF ¦ Laporan Word atau PDF ¦ Word 或 PDF 报告 ¦ Bericht als Word oder PDF
Report as Word or PDF… ¦ Laporan Word atau PDF… ¦ Word 或 PDF 报告… ¦ Bericht als Word oder PDF…
A report is made from Geometry, Cable tension, Noise analysis, Vehicle crossings and Fatigue windows: open one first (3D tools, Signal tools). ¦ Laporan dibuat dari jendela Geometri, Gaya tarik kabel, Analisis derau, Lintasan kendaraan, dan Fatik: buka salah satunya dulu (Alat 3D, Alat sinyal). ¦ 报告由几何、索力、噪声分析、车辆过桥和疲劳窗口生成：请先打开其中一个（三维工具、信号工具）。 ¦ Ein Bericht entsteht aus den Fenstern Geometrie, Seilkraft, Rauschanalyse, Fahrzeugüberfahrten und Ermüdung: zuerst eines davon öffnen (3D-Werkzeuge, Signalwerkzeuge).
Make report ¦ Buat laporan ¦ 生成报告 ¦ Bericht erstellen
empty lines are left out of the report ¦ baris kosong tidak dimuat dalam laporan ¦ 空行不会出现在报告中 ¦ leere Zeilen erscheinen nicht im Bericht
a section of your own at the end; an empty line starts a new paragraph ¦ bagian Anda sendiri di akhir; baris kosong memulai paragraf baru ¦ 报告末尾由您撰写的部分；空行开始新段落 ¦ ein eigener Abschnitt am Ende; eine Leerzeile beginnt einen neuen Absatz
modes, modes over time, cables, signal quality, crossings and fatigue appear here once their windows have results ¦ mode, mode terhadap waktu, kabel, mutu sinyal, lintasan, dan fatik muncul di sini setelah jendelanya memiliki hasil ¦ 模态、模态随时间的变化、拉索、信号质量、过车和疲劳在其窗口有结果后会出现在此处 ¦ Moden, Moden über der Zeit, Seile, Signalqualität, Überfahrten und Ermüdung erscheinen hier, sobald ihre Fenster Ergebnisse haben
What goes in ¦ Isi laporan ¦ 报告内容 ¦ Inhalt des Berichts
Word (.docx), to edit it further ¦ Word (.docx), untuk disunting lebih lanjut ¦ Word (.docx)，可继续编辑 ¦ Word (.docx), zum Weiterbearbeiten
PDF (choose "Save as PDF" in the print dialog) ¦ PDF (pilih "Simpan sebagai PDF" di dialog cetak) ¦ PDF（在打印对话框中选择“另存为 PDF”） ¦ PDF (im Druckdialog „Als PDF speichern“ wählen)
The report needs a title ¦ Laporan memerlukan judul ¦ 报告需要标题 ¦ Der Bericht braucht einen Titel
Choose at least one part ¦ Pilih setidaknya satu bagian ¦ 请至少选择一个部分 ¦ Mindestens einen Teil auswählen
Making the report… ¦ Membuat laporan… ¦ 正在生成报告… ¦ Der Bericht wird erstellt…
Report saved: {0} ¦ Laporan disimpan: {0} ¦ 报告已保存：{0} ¦ Bericht gespeichert: {0}
A picture could not be made ¦ Sebuah gambar tidak dapat dibuat ¦ 无法生成图片 ¦ Ein Bild konnte nicht erstellt werden
Cable tension ({0} cables) ¦ Gaya tarik kabel ({0} kabel) ¦ 索力（{0} 根拉索） ¦ Seilkraft ({0} Seile)
# put together at run time
Structure and sensors ({0}) ¦ Struktur dan sensor ({0}) ¦ 结构与传感器（{0}） ¦ Bauwerk und Sensoren ({0})
Signal quality ({0}) ¦ Mutu sinyal ({0}) ¦ 信号质量（{0}） ¦ Signalqualität ({0})
Modes ({0}) ¦ Mode ({0}) ¦ 模态（{0}） ¦ Moden ({0})
Modes over time ({0}) ¦ Mode terhadap waktu ({0}) ¦ 模态随时间的变化（{0}） ¦ Moden über der Zeit ({0})
The PDF could not be written. Is the file open in another program? ¦ PDF tidak dapat ditulis. Apakah berkas sedang dibuka di program lain? ¦ 无法写入 PDF。该文件是否正在其他程序中打开？ ¦ Die PDF-Datei konnte nicht geschrieben werden. Ist sie in einem anderen Programm geöffnet?
# the title block
Vibration measurement report ¦ Laporan pengukuran getaran ¦ 振动测量报告 ¦ Bericht zur Schwingungsmessung
Project ¦ Proyek ¦ 项目 ¦ Projekt
Structure ¦ Struktur ¦ 结构 ¦ Bauwerk
Measured ¦ Tanggal ukur ¦ 测量日期 ¦ Gemessen am
Prepared by ¦ Disusun oleh ¦ 编制人 ¦ Erstellt von
Organisation ¦ Instansi ¦ 单位 ¦ Organisation
Remarks ¦ Catatan ¦ 备注 ¦ Bemerkungen
Table ¦ Tabel ¦ 表 ¦ Tabelle
Figure ¦ Gambar ¦ 图 ¦ Bild
Page ¦ Halaman ¦ 页 ¦ Seite
of ¦ dari ¦ / ¦ von
Made with OpenSig {0} on {1}. ¦ Dibuat dengan OpenSig {0} pada {1}. ¦ 由 OpenSig {0} 于 {1} 生成。 ¦ Erstellt mit OpenSig {0} am {1}.
The first {0} of {1} rows. ¦ {0} baris pertama dari {1}. ¦ 共 {1} 行，此处为前 {0} 行。 ¦ Die ersten {0} von {1} Zeilen.
# structure and sensors
Structure and sensors ¦ Struktur dan sensor ¦ 结构与传感器 ¦ Bauwerk und Sensoren
The model has {0} nodes, {1} lines and {2} surfaces. ¦ Model memiliki {0} node, {1} garis, dan {2} bidang. ¦ 模型有 {0} 个节点、{1} 条线和 {2} 个面。 ¦ Das Modell hat {0} Knoten, {1} Linien und {2} Flächen.
{0} channels measure at {1} nodes. ¦ {0} kanal mengukur di {1} node. ¦ {0} 个通道在 {1} 个节点上测量。 ¦ {0} Kanäle messen an {1} Knoten.
Each record is {0} s long, at {1} samples per second. ¦ Setiap rekaman sepanjang {0} s, dengan {1} sampel per detik. ¦ 每条记录长 {0} s，每秒 {1} 个采样。 ¦ Jede Aufzeichnung ist {0} s lang, mit {1} Abtastwerten pro Sekunde.
The channels were recorded in {0} setups, one after the other; the reference sensors join them. ¦ Kanal direkam dalam {0} setup, satu demi satu; sensor referensi menghubungkannya. ¦ 各通道分 {0} 个测量组依次记录，由参考传感器相互联系。 ¦ Die Kanäle wurden nacheinander in {0} Setups aufgenommen; die Referenzsensoren verbinden sie.
The model with its sensors ¦ Model dengan sensornya ¦ 模型及其传感器 ¦ Das Modell mit seinen Sensoren
The model with its sensors. An arrow shows each measured direction, a ring a reference sensor. ¦ Model dengan sensornya. Panah menunjukkan setiap arah ukur, lingkaran menunjukkan sensor referensi. ¦ 模型及其传感器。箭头表示测量方向，圆圈表示参考传感器。 ¦ Das Modell mit seinen Sensoren. Ein Pfeil zeigt jede Messrichtung, ein Ring einen Referenzsensor.
The DOFs tab has them all. ¦ Tab DOF memuat semuanya. ¦ 自由度选项卡中有全部内容。 ¦ Der Reiter FHG enthält alle.
Reference ¦ Referensi ¦ 参考 ¦ Referenz
yes ¦ ya ¦ 是 ¦ ja
Sensors ¦ Sensor ¦ 传感器 ¦ Sensoren
# signal quality
Signal quality ¦ Mutu sinyal ¦ 信号质量 ¦ Signalqualität
Spikes, clipping, gaps or flat stretches were found in {0} of {1} signals. ¦ Lonjakan, pemotongan, celah, atau bagian datar ditemukan pada {0} dari {1} sinyal. ¦ 在 {1} 个信号中，有 {0} 个发现了尖峰、削波、缺失或平直段。 ¦ Ausreißer, Begrenzung, Lücken oder konstante Abschnitte wurden in {0} von {1} Signalen gefunden.
No spikes, clipping, gaps or flat stretches were found in {0} signals. ¦ Tidak ditemukan lonjakan, pemotongan, celah, atau bagian datar pada {0} sinyal. ¦ 在 {0} 个信号中未发现尖峰、削波、缺失或平直段。 ¦ In {0} Signalen wurden keine Ausreißer, Begrenzung, Lücken oder konstanten Abschnitte gefunden.
Noise and faults in the signals ¦ Derau dan gangguan pada sinyal ¦ 信号中的噪声和缺陷 ¦ Rauschen und Fehler in den Signalen
Clipped: times at the sensor's limit. Flat: one value repeated, or zeros in place of lost values. Drift: trend and slow wander, against the RMS. Noise floor: per √Hz. Signal up to: the highest octave band 3 dB or more above the noise floor. ¦ Terpotong: berapa kali mencapai batas sensor. Datar: satu nilai berulang, atau nol sebagai pengganti nilai yang hilang. Drift: tren dan pergeseran lambat, terhadap RMS. Derau dasar: per √Hz. Sinyal sampai: pita oktaf tertinggi yang 3 dB atau lebih di atas derau dasar. ¦ 削波：达到传感器极限的次数。平直：同一数值重复，或以零代替丢失的数值。漂移：趋势和缓慢波动，相对于 RMS。本底噪声：每 √Hz。信号上限：高出本底噪声 3 dB 或以上的最高倍频程带。 ¦ Begrenzt: wie oft die Grenze des Sensors erreicht wurde. Konstant: ein Wert wiederholt sich, oder Nullen stehen für verlorene Werte. Drift: Trend und langsames Wandern, bezogen auf den Effektivwert. Grundrauschen: je √Hz. Signal bis: das höchste Oktavband, das 3 dB oder mehr über dem Grundrauschen liegt.
In the plots, triangles mark spikes, bars at the edge clipping, and grey gaps and flat stretches. ¦ Pada grafik, segitiga menandai lonjakan, batang di tepi menandai pemotongan, dan abu-abu menandai celah serta bagian datar. ¦ 图中三角形表示尖峰，边缘的短条表示削波，灰色表示缺失和平直段。 ¦ In den Diagrammen stehen Dreiecke für Ausreißer, Balken am Rand für Begrenzung und Grau für Lücken und konstante Abschnitte.
Plots of the first 8 of {0} signals with faults. ¦ Grafik 8 sinyal pertama dari {0} sinyal yang bergangguan. ¦ 共 {0} 个有缺陷的信号，此处为前 8 个的图。 ¦ Diagramme der ersten 8 von {0} Signalen mit Fehlern.
The Excel file of the Noise analysis window has them all. ¦ Berkas Excel dari jendela Analisis derau memuat semuanya. ¦ 噪声分析窗口的 Excel 文件中有全部内容。 ¦ Die Excel-Datei des Fensters Rauschanalyse enthält alle.
Spikes, gaps and flat stretches found ¦ Lonjakan, celah, dan bagian datar yang ditemukan ¦ 发现的尖峰、缺失和平直段 ¦ Gefundene Ausreißer, Lücken und konstante Abschnitte
Length (s) ¦ Panjang (s) ¦ 长度 (s) ¦ Länge (s)
# modes
Enhanced Frequency Domain Decomposition (EFDD): a mode is a peak of the first singular value of the spectral matrix of all channels. Its frequency and damping come from the decay of its correlation function. ¦ Enhanced Frequency Domain Decomposition (EFDD): sebuah mode adalah puncak nilai singular pertama dari matriks spektral semua kanal. Frekuensi dan redamannya diperoleh dari peluruhan fungsi korelasinya. ¦ 增强频域分解（EFDD）：模态是所有通道谱矩阵第一奇异值的峰值，其频率和阻尼由相关函数的衰减得到。 ¦ Enhanced Frequency Domain Decomposition (EFDD): Eine Mode ist eine Spitze des ersten Singulärwerts der Spektralmatrix aller Kanäle. Frequenz und Dämpfung ergeben sich aus dem Abklingen ihrer Korrelationsfunktion.
{0} channels, {1} s at {2} samples per second, {3} segments, spectral lines {4} Hz apart. ¦ {0} kanal, {1} s pada {2} sampel per detik, {3} segmen, garis spektrum berjarak {4} Hz. ¦ {0} 个通道，{1} s，每秒 {2} 个采样，{3} 段，谱线间隔 {4} Hz。 ¦ {0} Kanäle, {1} s mit {2} Abtastwerten pro Sekunde, {3} Segmente, Abstand der Spektrallinien {4} Hz.
Covariance-driven stochastic subspace identification (SSI-COV): models of rising order are fitted to the correlations between the channels. A mode is a pole that stays the same from one order to the next. ¦ Identifikasi subruang stokastik berbasis kovarians (SSI-COV): model dengan orde yang meningkat dicocokkan pada korelasi antarkanal. Sebuah mode adalah kutub yang tetap sama dari satu orde ke orde berikutnya. ¦ 协方差驱动随机子空间识别（SSI-COV）：用阶次递增的模型拟合通道之间的相关函数。模态是从一个阶次到下一个阶次保持不变的极点。 ¦ Kovarianzgetriebene stochastische Unterraumidentifikation (SSI-COV): Modelle steigender Ordnung werden an die Korrelationen zwischen den Kanälen angepasst. Eine Mode ist ein Pol, der von einer Ordnung zur nächsten gleich bleibt.
{0} channels, {1} s, {2} to {3} Hz, model orders {4} to {5}. ¦ {0} kanal, {1} s, {2} sampai {3} Hz, orde model {4} sampai {5}. ¦ {0} 个通道，{1} s，{2} 至 {3} Hz，模型阶次 {4} 至 {5}。 ¦ {0} Kanäle, {1} s, {2} bis {3} Hz, Modellordnungen {4} bis {5}.
Model (Hz) ¦ Model (Hz) ¦ 模型 (Hz) ¦ Modell (Hz)
Difference (%) ¦ Selisih (%) ¦ 差值 (%) ¦ Abweichung (%)
Natural frequencies and damping ratios ¦ Frekuensi alami dan rasio redaman ¦ 固有频率和阻尼比 ¦ Eigenfrequenzen und Dämpfungsgrade
Mean of the setups; ± is the scatter between them. ¦ Rata-rata dari semua setup; ± adalah sebaran di antaranya. ¦ 各测量组的平均值；± 为各测量组之间的离散。 ¦ Mittel der Setups; ± ist die Streuung zwischen ihnen.
Difference: the measured frequency less that of the model, in per cent of the model. MAC: likeness of the shapes, 1 = the same. ¦ Selisih: frekuensi terukur dikurangi frekuensi model, dalam persen terhadap model. MAC: kemiripan bentuk mode, 1 = sama. ¦ 差值：实测频率减去模型频率，以模型的百分比表示。MAC：振型的相似程度，1 = 相同。 ¦ Abweichung: gemessene Frequenz minus Frequenz des Modells, in Prozent des Modells. MAC: Ähnlichkeit der Formen, 1 = gleich.
Model: {0}. ¦ Model: {0}. ¦ 模型：{0}。 ¦ Modell: {0}.
The SSI-COV modes come from setup {0} alone, one of {1}. Nodes measured only in another setup are drawn at rest, and the MAC compares only the nodes of this setup. ¦ Mode SSI-COV berasal dari setup {0} saja, satu dari {1} setup. Node yang hanya diukur pada setup lain digambar diam, dan MAC hanya membandingkan node pada setup ini. ¦ SSI-COV 模态仅来自第 {0} 测量组（共 {1} 组）。只在其他测量组中测量的节点按静止绘制，MAC 也只比较本测量组的节点。 ¦ Die SSI-COV-Moden stammen allein aus Setup {0}, einem von {1}. Knoten, die nur in einem anderen Setup gemessen wurden, sind in Ruhe gezeichnet, und der MAC vergleicht nur die Knoten dieses Setups.
Setup {0} has no sensor position in common with the others and is left out of the shapes. ¦ Setup {0} tidak memiliki posisi sensor yang sama dengan setup lain dan tidak disertakan dalam bentuk mode. ¦ 第 {0} 测量组与其他测量组没有共同的传感器位置，未计入振型。 ¦ Setup {0} hat keine Sensorposition mit den anderen gemeinsam und fehlt in den Formen.
The reference sensors do not move alike in all setups: their MAC is {0} at worst. The combined shapes are uncertain. ¦ Sensor referensi tidak bergerak serupa di semua setup: MAC terendahnya {0}. Bentuk mode gabungan tidak pasti. ¦ 各测量组中参考传感器的运动不一致：其 MAC 最低为 {0}。合成的振型不可靠。 ¦ Die Referenzsensoren bewegen sich nicht in allen Setups gleich: Ihr MAC beträgt im ungünstigsten Fall {0}. Die zusammengesetzten Formen sind unsicher.
Shape of mode {0} ¦ Bentuk mode {0} ¦ 第 {0} 阶振型 ¦ Form der Mode {0}
Mode {0}: {1} Hz ¦ Mode {0}: {1} Hz ¦ 第 {0} 阶：{1} Hz ¦ Mode {0}: {1} Hz
Mode shapes. Red moves most, blue least; the dashed lines show the structure at rest. ¦ Bentuk mode. Merah bergerak paling besar, biru paling kecil; garis putus-putus menunjukkan struktur saat diam. ¦ 振型。红色位移最大，蓝色最小；虚线为静止时的结构。 ¦ Eigenformen. Rot bewegt sich am meisten, Blau am wenigsten; die gestrichelten Linien zeigen das Bauwerk in Ruhe.
Singular values of the spectral matrix ¦ Nilai singular matriks spektral ¦ 谱矩阵的奇异值 ¦ Singulärwerte der Spektralmatrix
Singular values of the spectral matrix over the frequency (Hz). The peaks of the highest curve are the modes. ¦ Nilai singular matriks spektral terhadap frekuensi (Hz). Puncak kurva tertinggi adalah mode. ¦ 谱矩阵的奇异值随频率 (Hz) 的变化。最高曲线的峰值即为模态。 ¦ Singulärwerte der Spektralmatrix über der Frequenz (Hz). Die Spitzen der höchsten Kurve sind die Moden.
Stabilization diagram ¦ Diagram stabilisasi ¦ 稳定图 ¦ Stabilisierungsdiagramm
Stabilization diagram: poles by frequency (Hz) and model order. Red poles are stable in frequency, damping and shape. ¦ Diagram stabilisasi: kutub menurut frekuensi (Hz) dan orde model. Kutub merah stabil dalam frekuensi, redaman, dan bentuk. ¦ 稳定图：按频率 (Hz) 和模型阶次排列的极点。红色极点的频率、阻尼和振型均稳定。 ¦ Stabilisierungsdiagramm: Pole nach Frequenz (Hz) und Modellordnung. Rote Pole sind in Frequenz, Dämpfung und Form stabil.
MAC between the measured shapes. Small values beside the diagonal mean that the modes are well told apart. ¦ MAC antarbentuk mode terukur. Nilai kecil di luar diagonal berarti mode-mode dapat dibedakan dengan baik. ¦ 实测振型之间的 MAC。对角线以外的值小，说明各模态区分良好。 ¦ MAC zwischen den gemessenen Formen. Kleine Werte neben der Diagonale bedeuten, dass sich die Moden gut unterscheiden.
# modes over time
Modes over time ¦ Mode terhadap waktu ¦ 模态随时间的变化 ¦ Moden über der Zeit
The modes were followed from record to record: SSI-COV finds the modes of each record, and those most like the modes above in shape are taken. ¦ Mode diikuti dari rekaman ke rekaman: SSI-COV mencari mode setiap rekaman, dan yang bentuknya paling mirip dengan mode di atas yang diambil. ¦ 逐条记录跟踪各模态：SSI-COV 求出每条记录的模态，并取振型与上述模态最相似者。 ¦ Die Moden wurden von Aufzeichnung zu Aufzeichnung verfolgt: SSI-COV bestimmt die Moden jeder Aufzeichnung; genommen werden jene, deren Form den obigen Moden am ähnlichsten ist.
{0} record files were analysed. ¦ {0} berkas rekaman dianalisis. ¦ 共分析了 {0} 个记录文件。 ¦ {0} Aufzeichnungsdateien wurden analysiert.
{0} segments of {1} s were analysed. ¦ {0} segmen sepanjang {1} s dianalisis. ¦ 共分析了 {0} 段，每段 {1} s。 ¦ {0} Segmente von je {1} s wurden analysiert.
The first starts {0}, the last {1}. ¦ Yang pertama mulai {0}, yang terakhir {1}. ¦ 第一条始于 {0}，最后一条始于 {1}。 ¦ Das erste beginnt {0}, das letzte {1}.
A mode counts as found when its frequency is within {0} % of its reference and its shape has a MAC of {1} or more. ¦ Sebuah mode dianggap ditemukan bila frekuensinya berada dalam {0} % dari referensinya dan bentuknya memiliki MAC {1} atau lebih. ¦ 当频率与参考值相差不超过 {0} %，且振型 MAC 不低于 {1} 时，视为找到该模态。 ¦ Eine Mode gilt als gefunden, wenn ihre Frequenz höchstens {0} % von der Referenz abweicht und ihre Form einen MAC von mindestens {1} hat.
{0} records could not be analysed. ¦ {0} rekaman tidak dapat dianalisis. ¦ {0} 条记录无法分析。 ¦ {0} Aufzeichnungen konnten nicht analysiert werden.
The analysis was stopped after {0} of {1} records. ¦ Analisis dihentikan setelah {0} dari {1} rekaman. ¦ 分析在共 {1} 条记录中的第 {0} 条后停止。 ¦ Die Analyse wurde nach {0} von {1} Aufzeichnungen angehalten.
Reference (Hz) ¦ Referensi (Hz) ¦ 参考 (Hz) ¦ Referenz (Hz)
Smallest (Hz) ¦ Terkecil (Hz) ¦ 最小 (Hz) ¦ Kleinste (Hz)
Largest (Hz) ¦ Terbesar (Hz) ¦ 最大 (Hz) ¦ Größte (Hz)
Frequencies of the modes over all records ¦ Frekuensi mode dari semua rekaman ¦ 所有记录中各模态的频率 ¦ Frequenzen der Moden über alle Aufzeichnungen
Change of the frequency with {0}, from a straight line through the records; r is the correlation (−1 or 1: all records on the line). ¦ Perubahan frekuensi terhadap {0}, dari garis lurus melalui semua rekaman; r adalah korelasinya (−1 atau 1: semua rekaman berada pada garis). ¦ 频率随 {0} 的变化，由各记录的拟合直线得到；r 为相关系数（−1 或 1：所有记录都在直线上）。 ¦ Änderung der Frequenz mit {0}, aus einer Geraden durch die Aufzeichnungen; r ist die Korrelation (−1 oder 1: alle Aufzeichnungen auf der Geraden).
Frequency (Hz) of each mode over time. A gap is a record in which the mode was not found. ¦ Frekuensi (Hz) setiap mode terhadap waktu. Celah berarti rekaman yang modenya tidak ditemukan. ¦ 各模态的频率 (Hz) 随时间的变化。间断处为未找到该模态的记录。 ¦ Frequenz (Hz) jeder Mode über der Zeit. Eine Lücke ist eine Aufzeichnung, in der die Mode nicht gefunden wurde.
Frequency (Hz) of each mode against {0}. Each point is a record. ¦ Frekuensi (Hz) setiap mode terhadap {0}. Setiap titik adalah satu rekaman. ¦ 各模态的频率 (Hz) 与 {0} 的关系。每个点为一条记录。 ¦ Frequenz (Hz) jeder Mode über {0}. Jeder Punkt ist eine Aufzeichnung.
# cables
The tension follows from the natural frequencies of the cable, its length and its mass per metre. ¦ Gaya tarik diperoleh dari frekuensi alami kabel, panjangnya, dan massanya per meter. ¦ 索力由拉索的固有频率、长度和每米质量求得。 ¦ Die Seilkraft ergibt sich aus den Eigenfrequenzen des Seils, seiner Länge und seiner Masse je Meter.
Length (m) ¦ Panjang (m) ¦ 长度 (m) ¦ Länge (m)
Mass (kg/m) ¦ Massa (kg/m) ¦ 质量 (kg/m) ¦ Masse (kg/m)
First mode (Hz) ¦ Mode pertama (Hz) ¦ 第一阶 (Hz) ¦ Erste Mode (Hz)
Tension (kN) ¦ Gaya tarik (kN) ¦ 索力 (kN) ¦ Seilkraft (kN)
Design (kN) ¦ Rencana (kN) ¦ 设计 (kN) ¦ Entwurf (kN)
Of the design (%) ¦ Terhadap rencana (%) ¦ 占设计值 (%) ¦ Vom Entwurf (%)
no result ¦ tidak ada hasil ¦ 无结果 ¦ kein Ergebnis
Cable tensions ¦ Gaya tarik kabel ¦ 各拉索的索力 ¦ Seilkräfte
Spectrum of the cable with its modes ¦ Spektrum kabel dengan modenya ¦ 拉索的频谱及其模态 ¦ Spektrum des Seils mit seinen Moden
Spectrum of {0}. Solid green lines: modes used for the tension, with their number. ¦ Spektrum {0}. Garis hijau penuh: mode yang dipakai untuk gaya tarik, dengan nomornya. ¦ {0} 的频谱。绿色实线：用于计算索力的模态及其阶次。 ¦ Spektrum von {0}. Durchgezogene grüne Linien: für die Seilkraft verwendete Moden mit ihrer Nummer.
Taut string (kN) ¦ Tali tegang (kN) ¦ 张紧弦 (kN) ¦ Gespannte Saite (kN)
Hinged ends (kN) ¦ Ujung sendi (kN) ¦ 两端铰接 (kN) ¦ Gelenkige Enden (kN)
Clamped ends (kN) ¦ Ujung jepit (kN) ¦ 两端固结 (kN) ¦ Eingespannte Enden (kN)
Modes used for {0}, with the tension each gives ¦ Mode yang dipakai untuk {0}, dengan gaya tarik dari masing-masing ¦ {0} 所用的模态及其各自给出的索力 ¦ Für {0} verwendete Moden mit der Seilkraft, die jede ergibt
`);
