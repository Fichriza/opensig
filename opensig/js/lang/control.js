/* OpenSig interface texts of the Cable tension window and the Control Window. The formulas are MathML and stay as
   they are. English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
# Cable tension
Beam, clamped ends (exact) ¦ Balok, ujung jepit (eksak) ¦ 梁，两端固结（精确） ¦ Balken, eingespannte Enden (exakt)
Beam, hinged ends ¦ Balok, ujung sendi ¦ 梁，两端铰接 ¦ Balken, gelenkige Enden
Taut string ¦ Tali tegang ¦ 张紧弦 ¦ Gespannte Saite
Fit of several modes (hinged, finds EI) ¦ Pencocokan beberapa mode (sendi, mencari EI) ¦ 多阶模态拟合（铰接，求 EI） ¦ Anpassung mehrerer Moden (gelenkig, bestimmt EI)
∞ (no sag) ¦ ∞ (tanpa lendutan kabel) ¦ ∞（无垂度） ¦ ∞ (kein Durchhang)
Threshold ¦ Ambang ¦ 阈值 ¦ Schwelle
Waiting for the spectrum ¦ Menunggu spektrum ¦ 正在等待频谱 ¦ Warte auf das Spektrum
The cable tension needs a uniformly sampled signal, or its spectrum ¦ Gaya tarik kabel memerlukan sinyal dengan sampel merata, atau spektrumnya ¦ 索力计算需要均匀采样的信号或其频谱 ¦ Die Seilkraft benötigt ein gleichmäßig abgetastetes Signal oder sein Spektrum
The visible part is too short – zoom out ¦ Bagian yang terlihat terlalu pendek – perkecil ¦ 可见部分太短 – 请缩小 ¦ Der sichtbare Teil ist zu kurz – herauszoomen
No modes found ¦ Tidak ada mode yang ditemukan ¦ 未找到模态 ¦ Keine Moden gefunden
No modes found – check the frequency range and the peak detection (Peak detection…), or give the first frequency. ¦ Tidak ada mode yang ditemukan – periksa rentang frekuensi dan deteksi puncak (Deteksi puncak…), atau berikan frekuensi pertama. ¦ 未找到模态 – 请检查频率范围和峰值检测（峰值检测…），或给出第一阶频率。 ¦ Keine Moden gefunden – Frequenzbereich und Spitzenerkennung (Spitzenerkennung…) prüfen oder die erste Frequenz angeben.
Fewer than 3 modes are used: the result rests on few peaks. ¦ Kurang dari 3 mode yang dipakai: hasilnya bertumpu pada sedikit puncak. ¦ 使用的模态少于 3 阶：结果仅依赖少数峰值。 ¦ Weniger als 3 Moden verwendet: Das Ergebnis beruht auf wenigen Spitzen.
No bending stiffness given (I = 0): the taut-string formula is used. ¦ Kekakuan lentur tidak diberikan (I = 0): rumus tali tegang yang dipakai. ¦ 未给出抗弯刚度（I = 0）：使用张紧弦公式。 ¦ Keine Biegesteifigkeit angegeben (I = 0): Die Formel der gespannten Saite wird verwendet.
Bending stiffness matters{0}: the taut string gives {1} % more than the clamped beam. ¦ Kekakuan lentur berpengaruh{0}: tali tegang memberi {1} % lebih besar dari balok ujung jepit. ¦ 抗弯刚度有影响{0}：张紧弦结果比固结梁大 {1} %。 ¦ Die Biegesteifigkeit zählt{0}: Die gespannte Saite ergibt {1} % mehr als der eingespannte Balken.
Sag (λ² = {0}) raises the first mode by about {1} %: leave mode 1 out, or use Zui et al. ¦ Lendutan kabel (λ² = {0}) menaikkan mode pertama sekitar {1} %: abaikan mode 1, atau gunakan Zui dkk. ¦ 垂度（λ² = {0}）使第一阶模态提高约 {1} %：请去掉第 1 阶，或使用 Zui 等人的方法。 ¦ Der Durchhang (λ² = {0}) hebt die erste Mode um etwa {1} %: Mode 1 weglassen oder Zui et al. verwenden.
The fit gives a negative bending stiffness: the modes scatter. Leave the doubtful ones out, or use another method. ¦ Pencocokan memberi kekakuan lentur negatif: mode-modenya tersebar. Abaikan yang meragukan, atau gunakan metode lain. ¦ 拟合得到负的抗弯刚度：模态离散。请去掉可疑的模态，或使用其他方法。 ¦ Die Anpassung ergibt eine negative Biegesteifigkeit: Die Moden streuen. Zweifelhafte weglassen oder eine andere Methode verwenden.
Off the harmonic series and left out: mode {0}. Click a mode to use it anyway. ¦ Di luar deret harmonik dan diabaikan: mode {0}. Klik sebuah mode untuk tetap memakainya. ¦ 偏离谐波序列而被去掉：第 {0} 阶。单击某阶模态仍可使用它。 ¦ Außerhalb der harmonischen Reihe und weggelassen: Mode {0}. Eine Mode anklicken, um sie trotzdem zu verwenden.
Cable tension ¦ Gaya tarik kabel ¦ 索力 ¦ Seilkraft
Peak detection is off in the spectrum window ¦ Deteksi puncak mati di jendela spektrum ¦ 频谱窗口中的峰值检测已关闭 ¦ Die Spitzenerkennung ist im Spektrumfenster aus
{0} peaks, {1} of {2} modes used ¦ {0} puncak, {1} dari {2} mode dipakai ¦ {0} 个峰值，使用了 {2} 阶中的 {1} 阶 ¦ {0} Spitzen, {1} von {2} Moden verwendet
The method for the tension ¦ Metode untuk gaya tarik ¦ 索力计算方法 ¦ Die Methode für die Seilkraft
Calculation steps ¦ Langkah perhitungan ¦ 计算步骤 ¦ Rechenschritte
Show how the tension is calculated, step by step, with the numbers of this cable (again: back to the results) ¦ Tampilkan cara gaya tarik dihitung, langkah demi langkah, dengan angka kabel ini (sekali lagi: kembali ke hasil) ¦ 逐步显示如何用此拉索的数值计算索力（再次单击：返回结果） ¦ Zeigen, wie die Seilkraft Schritt für Schritt mit den Zahlen dieses Seils berechnet wird (erneut: zurück zu den Ergebnissen)
Cable data… ¦ Data kabel… ¦ 拉索数据… ¦ Seildaten…
Length, mass, stiffness, design tension and the modes searched ¦ Panjang, massa, kekakuan, gaya tarik rencana, dan mode yang dicari ¦ 长度、质量、刚度、设计索力及搜索的模态 ¦ Länge, Masse, Steifigkeit, Sollkraft und die gesuchten Moden
The peak detection of the spectrum window (Signal tools ▸ Peak detection…): method and settings ¦ Deteksi puncak jendela spektrum (Alat sinyal ▸ Deteksi puncak…): metode dan pengaturan ¦ 频谱窗口的峰值检测（信号工具 ▸ 峰值检测…）：方法和设置 ¦ Die Spitzenerkennung des Spektrumfensters (Signalwerkzeuge ▸ Spitzenerkennung…): Methode und Einstellungen
Tension from ¦ Gaya tarik dari ¦ 索力依据 ¦ Seilkraft aus
Automatic modes ¦ Mode otomatis ¦ 自动模态 ¦ Automatische Moden
Use the modes chosen automatically again (undo your clicks on modes) ¦ Pakai lagi mode yang dipilih otomatis (batalkan klik Anda pada mode) ¦ 重新使用自动选择的模态（撤销您对模态的单击） ¦ Wieder die automatisch gewählten Moden verwenden (Ihre Klicks auf Moden rückgängig machen)
Copy the results – or, with the calculation steps shown, the calculation – as a table (for Excel or Word) ¦ Salin hasil – atau, bila langkah perhitungan ditampilkan, perhitungannya – sebagai tabel (untuk Excel atau Word) ¦ 将结果（显示计算步骤时则为计算过程）复制为表格（用于 Excel 或 Word） ¦ Die Ergebnisse – oder, bei gezeigten Rechenschritten, die Rechnung – als Tabelle kopieren (für Excel oder Word)
Save the results and the calculation steps as an Excel workbook ¦ Simpan hasil dan langkah perhitungan sebagai buku kerja Excel ¦ 将结果和计算步骤保存为 Excel 工作簿 ¦ Ergebnisse und Rechenschritte als Excel-Arbeitsmappe speichern
This cable window reads the signal itself (it was made by an earlier version), with the standard peak detection. Choose Cable tension again on the signal to get a spectrum window with its own peak detection. ¦ Jendela kabel ini membaca sinyal sendiri (dibuat oleh versi sebelumnya), dengan deteksi puncak standar. Pilih Gaya tarik kabel lagi pada sinyal untuk mendapatkan jendela spektrum dengan deteksi puncaknya sendiri. ¦ 此拉索窗口直接读取信号（由早期版本创建），使用标准峰值检测。在信号上再次选择“索力”，即可得到带有自身峰值检测的频谱窗口。 ¦ Dieses Seilfenster liest das Signal selbst (von einer früheren Version erstellt), mit der Standard-Spitzenerkennung. Auf dem Signal erneut Seilkraft wählen, um ein Spektrumfenster mit eigener Spitzenerkennung zu erhalten.
No data ¦ Tidak ada data ¦ 无数据 ¦ Keine Daten
The modes are found among the peaks that the peak detection of the spectrum window {0} finds – and it is off. ¦ Mode dicari di antara puncak yang ditemukan deteksi puncak jendela spektrum {0} – dan deteksi itu mati. ¦ 模态从频谱窗口 {0} 的峰值检测找到的峰值中寻找 – 而它已关闭。 ¦ Die Moden werden unter den Spitzen gesucht, die die Spitzenerkennung des Spektrumfensters {0} findet – und sie ist aus.
Turn it on ¦ Nyalakan ¦ 开启 ¦ Einschalten
Peak detection with the prominence method: peaks 8 dB above the valleys beside them ¦ Deteksi puncak dengan metode prominensi: puncak 8 dB di atas lembah di sampingnya ¦ 使用突出度法的峰值检测：比两侧谷值高 8 dB 的峰值 ¦ Spitzenerkennung mit der Prominenzmethode: Spitzen 8 dB über den Tälern daneben
Choose the method and its settings ¦ Pilih metode dan pengaturannya ¦ 选择方法及其设置 ¦ Methode und Einstellungen wählen
Enter the cable data – length and mass per metre at least – to get the tension. ¦ Masukkan data kabel – setidaknya panjang dan massa per meter – untuk mendapatkan gaya tarik. ¦ 请输入拉索数据（至少长度和每米质量）以得到索力。 ¦ Die Seildaten eingeben – mindestens Länge und Masse pro Meter –, um die Seilkraft zu erhalten.
· standard error {0} % ¦ · galat baku {0} % ¦ · 标准误差 {0} % ¦ · Standardfehler {0} %
· scatter {0} % ¦ · sebaran {0} % ¦ · 离散度 {0} % ¦ · Streuung {0} %
· from f{0} ¦ · dari f{0} ¦ · 由 f{0} ¦ · aus f{0}
· {0} mode{1} ¦ · {0} mode ¦ · {0} 阶模态 ¦ · {0} Mode(n)
{0} % of the design tension {1} kN ({2}{3} %) ¦ {0} % dari gaya tarik rencana {1} kN ({2}{3} %) ¦ 设计索力 {1} kN 的 {0} %（{2}{3} %） ¦ {0} % der Sollkraft {1} kN ({2}{3} %)
ξ = ∞ (no EI) ¦ ξ = ∞ (tanpa EI) ¦ ξ = ∞（无 EI） ¦ ξ = ∞ (kein EI)
sag {0} % of the span ¦ lendutan kabel {0} % dari bentang ¦ 垂度为跨度的 {0} % ¦ Durchhang {0} % der Spannweite
{0} peaks found by the standard peak detection ({1}) in a PSD of the signal ¦ {0} puncak ditemukan oleh deteksi puncak standar ({1}) pada PSD sinyal ¦ 标准峰值检测（{1}）在信号的 PSD 中找到 {0} 个峰值 ¦ {0} Spitzen von der Standard-Spitzenerkennung ({1}) in einer PSD des Signals gefunden
{0} peaks found by the peak detection of {1} ({2}) ¦ {0} puncak ditemukan oleh deteksi puncak {1} ({2}) ¦ {1} 的峰值检测（{2}）找到 {0} 个峰值 ¦ {0} Spitzen von der Spitzenerkennung von {1} ({2}) gefunden
Use this method ¦ Pakai metode ini ¦ 使用此方法 ¦ Diese Methode verwenden
needs 2 modes or more ¦ perlu 2 mode atau lebih ¦ 需要 2 阶或更多模态 ¦ braucht 2 oder mehr Moden
(given {0}) ¦ (diberikan {0}) ¦ （给定 {0}） ¦ (angegeben {0})
EI not found: f/n hardly grows with n (R² {0}) ¦ EI tidak ditemukan: f/n hampir tidak naik terhadap n (R² {0}) ¦ 未求得 EI：f/n 几乎不随 n 增长（R² {0}） ¦ EI nicht gefunden: f/n wächst kaum mit n (R² {0})
Spread ¦ Sebaran ¦ 离散 ¦ Streuung
Use ¦ Pakai ¦ 使用 ¦ Verwenden
Peak (dB) ¦ Puncak (dB) ¦ 峰值 (dB) ¦ Spitze (dB)
T string (kN) ¦ T tali (kN) ¦ T 弦 (kN) ¦ T Saite (kN)
T hinged (kN) ¦ T sendi (kN) ¦ T 铰接 (kN) ¦ T gelenkig (kN)
T clamped (kN) ¦ T jepit (kN) ¦ T 固结 (kN) ¦ T eingespannt (kN)
Use this mode ¦ Pakai mode ini ¦ 使用此模态 ¦ Diese Mode verwenden
weak peak ¦ puncak lemah ¦ 弱峰 ¦ schwache Spitze
off the series ¦ di luar deret ¦ 偏离序列 ¦ außerhalb der Reihe
used by you ¦ dipakai oleh Anda ¦ 由您启用 ¦ von Ihnen verwendet
left out by you ¦ diabaikan oleh Anda ¦ 由您去掉 ¦ von Ihnen weggelassen
Height of the peak above the local median of the spectrum ¦ Tinggi puncak di atas median lokal spektrum ¦ 峰值高出频谱局部中位数的高度 ¦ Höhe der Spitze über dem lokalen Median des Spektrums
No mode gives a tension here. ¦ Tidak ada mode yang memberi gaya tarik di sini. ¦ 此处没有模态能给出索力。 ¦ Keine Mode ergibt hier eine Seilkraft.
No moment of inertia ($I = 0$): no bending stiffness, so both beam formulas give the taut string. ¦ Tidak ada momen inersia ($I = 0$): tanpa kekakuan lentur, sehingga kedua rumus balok memberi tali tegang. ¦ 无惯性矩（$I = 0$）：没有抗弯刚度，因此两个梁公式都退化为张紧弦。 ¦ Kein Trägheitsmoment ($I = 0$): keine Biegesteifigkeit, daher ergeben beide Balkenformeln die gespannte Saite.
No steel area ($A = 0$): the sag parameters $\lambda^2$ and $\Gamma$ are not calculated. ¦ Tidak ada luas baja ($A = 0$): parameter lendutan $\lambda^2$ dan $\Gamma$ tidak dihitung. ¦ 无钢截面积（$A = 0$）：不计算垂度参数 $\lambda^2$ 和 $\Gamma$。 ¦ Keine Stahlfläche ($A = 0$): Die Durchhangparameter $\lambda^2$ und $\Gamma$ werden nicht berechnet.
Cable data in SI units ¦ Data kabel dalam satuan SI ¦ 国际单位制的拉索数据 ¦ Seildaten in SI-Einheiten
They are numbered as the harmonic series of the cable – its bending stiffness raises the higher modes a little: ¦ Puncak diberi nomor sebagai deret harmonik kabel – kekakuan lenturnya sedikit menaikkan mode yang lebih tinggi: ¦ 它们按拉索的谐波序列编号 – 其抗弯刚度会使高阶模态略微升高： ¦ Sie werden als harmonische Reihe des Seils nummeriert – seine Biegesteifigkeit hebt die höheren Moden etwas an:
{0} modes found, {1} used: n = {2}. ¦ {0} mode ditemukan, {1} dipakai: n = {2}. ¦ 找到 {0} 阶模态，使用 {1} 阶：n = {2}。 ¦ {0} Moden gefunden, {1} verwendet: n = {2}.
Not used: {0}. ¦ Tidak dipakai: {0}. ¦ 未使用：{0}。 ¦ Nicht verwendet: {0}.
Click a mode in the plot or in the Modes table to use it or leave it out. ¦ Klik sebuah mode di plot atau di tabel Mode untuk memakainya atau mengabaikannya. ¦ 在图中或模态表中单击某阶模态以使用或去掉它。 ¦ Eine Mode im Diagramm oder in der Modentabelle anklicken, um sie zu verwenden oder wegzulassen.
Natural frequencies from the spectrum ¦ Frekuensi alami dari spektrum ¦ 由频谱得到的固有频率 ¦ Eigenfrequenzen aus dem Spektrum
Tension ¦ Gaya tarik ¦ 索力 ¦ Seilkraft
Enter the cable data – the length L and the mass per metre m at least – to calculate the tension. ¦ Masukkan data kabel – setidaknya panjang L dan massa per meter m – untuk menghitung gaya tarik. ¦ 请输入拉索数据（至少长度 L 和每米质量 m）以计算索力。 ¦ Die Seildaten eingeben – mindestens die Länge L und die Masse pro Meter m –, um die Seilkraft zu berechnen.
A taut string – no bending stiffness – vibrates at ¦ Tali tegang – tanpa kekakuan lentur – bergetar pada ¦ 张紧弦（无抗弯刚度）的振动频率为 ¦ Eine gespannte Saite – ohne Biegesteifigkeit – schwingt mit
Mode {0}, as an example: ¦ Mode {0}, sebagai contoh: ¦ 以第 {0} 阶为例： ¦ Mode {0} als Beispiel:
Mode n ¦ Mode n ¦ 模态 n ¦ Mode n
A beam with hinged ends under tension vibrates at ¦ Balok ujung sendi yang tertarik bergetar pada ¦ 受拉两端铰接梁的振动频率为 ¦ Ein gespannter Balken mit gelenkigen Enden schwingt mit
Mode {0}: the string tension less the bending term, ¦ Mode {0}: gaya tarik tali dikurangi suku lentur, ¦ 第 {0} 阶：弦的索力减去弯曲项， ¦ Mode {0}: die Saitenkraft abzüglich des Biegeanteils,
String (kN) ¦ Tali (kN) ¦ 弦 (kN) ¦ Saite (kN)
Beam with hinged ends ¦ Balok ujung sendi ¦ 两端铰接梁 ¦ Balken mit gelenkigen Enden
A beam with clamped ends under tension: its deflection w(x, t) obeys ¦ Balok ujung jepit yang tertarik: lendutannya w(x, t) memenuhi ¦ 受拉两端固结梁：其挠度 w(x, t) 满足 ¦ Ein gespannter Balken mit eingespannten Enden: seine Durchbiegung w(x, t) gehorcht
Mode {0}: ¦ Mode {0}: ¦ 第 {0} 阶： ¦ Mode {0}:
Beam with clamped ends (exact) ¦ Balok ujung jepit (eksak) ¦ 两端固结梁（精确） ¦ Balken mit eingespannten Enden (exakt)
This needs at least two modes. ¦ Ini memerlukan setidaknya dua mode. ¦ 这至少需要两阶模态。 ¦ Dafür sind mindestens zwei Moden nötig.
Fit of several modes (hinged ends, finds EI) ¦ Pencocokan beberapa mode (ujung sendi, mencari EI) ¦ 多阶模态拟合（两端铰接，求 EI） ¦ Anpassung mehrerer Moden (gelenkige Enden, bestimmt EI)
No steel area: Γ = ∞ (no sag). ¦ Tidak ada luas baja: Γ = ∞ (tanpa lendutan kabel). ¦ 无钢截面积：Γ = ∞（无垂度）。 ¦ Keine Stahlfläche: Γ = ∞ (kein Durchhang).
No result ¦ Tidak ada hasil ¦ 无结果 ¦ Kein Ergebnis
No bending stiffness: ξ = ∞. ¦ Tanpa kekakuan lentur: ξ = ∞. ¦ 无抗弯刚度：ξ = ∞。 ¦ Keine Biegesteifigkeit: ξ = ∞.
The smaller ξ, the more the bending stiffness matters – short, stiff cables and hangers; above about 50 a cable is nearly a string. ¦ Makin kecil ξ, makin besar pengaruh kekakuan lentur – kabel pendek yang kaku dan penggantung; di atas sekitar 50 sebuah kabel hampir seperti tali. ¦ ξ 越小，抗弯刚度的影响越大 – 短而刚的拉索和吊杆；大于约 50 时拉索接近弦。 ¦ Je kleiner ξ, desto mehr zählt die Biegesteifigkeit – kurze, steife Seile und Hänger; über etwa 50 ist ein Seil fast eine Saite.
Irvine's λ²: above about 0.12 the sag raises the first in-plane mode noticeably. ¦ λ² Irvine: di atas sekitar 0.12 lendutan kabel menaikkan mode pertama dalam bidang secara nyata. ¦ Irvine 的 λ²：大于约 0.12 时，垂度会明显提高第一阶面内模态。 ¦ Irvines λ²: Über etwa 0,12 hebt der Durchhang die erste Mode in der Ebene merklich an.
Bending and sag parameters ¦ Parameter lentur dan lendutan kabel ¦ 弯曲和垂度参数 ¦ Biege- und Durchhangparameter
How the tension is calculated, with the numbers of this cable (SI units: N, m, kg, s). The chosen method is marked; click a heading to open or close it. Copy and Excel… take these steps as text. ¦ Cara gaya tarik dihitung, dengan angka kabel ini (satuan SI: N, m, kg, s). Metode yang dipilih ditandai; klik judul untuk membuka atau menutupnya. Salin dan Excel… mengambil langkah-langkah ini sebagai teks. ¦ 用此拉索的数值说明索力的计算方法（国际单位：N、m、kg、s）。所选方法已标出；单击标题可展开或折叠。“复制”和“Excel…”会将这些步骤作为文本输出。 ¦ Wie die Seilkraft mit den Zahlen dieses Seils berechnet wird (SI-Einheiten: N, m, kg, s). Die gewählte Methode ist markiert; eine Überschrift anklicken, um sie zu öffnen oder zu schließen. Kopieren und Excel… übernehmen diese Schritte als Text.
the chosen method ¦ metode yang dipilih ¦ 所选方法 ¦ die gewählte Methode
No calculation yet ¦ Belum ada perhitungan ¦ 尚无计算 ¦ Noch keine Berechnung
{0} – the chosen method ¦ {0} – metode yang dipilih ¦ {0} – 所选方法 ¦ {0} – die gewählte Methode
No spectrum in the frequency range ¦ Tidak ada spektrum dalam rentang frekuensi ¦ 频率范围内没有频谱 ¦ Kein Spektrum im Frequenzbereich
mode {0}: {1} Hz – click to {2} ¦ mode {0}: {1} Hz – klik untuk {2} ¦ 第 {0} 阶：{1} Hz – 单击以{2} ¦ Mode {0}: {1} Hz – klicken zum {2}
Cable ¦ Kabel ¦ 拉索 ¦ Seil
e.g. S12 upstream ¦ misalnya S12 hulu ¦ 例如 S12 上游 ¦ z. B. S12 oberstrom
Length L (m) ¦ Panjang L (m) ¦ 长度 L (m) ¦ Länge L (m)
the vibrating length, between the anchorages or dampers ¦ panjang yang bergetar, di antara angkur atau peredam ¦ 振动长度，位于锚固或阻尼器之间 ¦ die schwingende Länge zwischen den Verankerungen oder Dämpfern
Mass per metre m (kg/m) ¦ Massa per meter m (kg/m) ¦ 每米质量 m (kg/m) ¦ Masse pro Meter m (kg/m)
everything that vibrates: steel, sheath, grout, wax ¦ semua yang ikut bergetar: baja, selubung, grout, lilin ¦ 所有参与振动的部分：钢、护套、灌浆、蜡 ¦ alles, was mitschwingt: Stahl, Hülle, Mörtel, Wachs
Elastic modulus E (MPa) ¦ Modulus elastisitas E (MPa) ¦ 弹性模量 E (MPa) ¦ Elastizitätsmodul E (MPa)
Steel area A (mm²) ¦ Luas baja A (mm²) ¦ 钢截面积 A (mm²) ¦ Stahlfläche A (mm²)
for the sag parameters λ² and Γ ¦ untuk parameter lendutan λ² dan Γ ¦ 用于垂度参数 λ² 和 Γ ¦ für die Durchhangparameter λ² und Γ
Moment of inertia I (mm⁴) ¦ Momen inersia I (mm⁴) ¦ 惯性矩 I (mm⁴) ¦ Trägheitsmoment I (mm⁴)
bending stiffness E·I; 0 = none (string) ¦ kekakuan lentur E·I; 0 = tidak ada (tali) ¦ 抗弯刚度 E·I；0 = 无（弦） ¦ Biegesteifigkeit E·I; 0 = keine (Saite)
Inclination θ (°) ¦ Kemiringan θ (°) ¦ 倾角 θ (°) ¦ Neigung θ (°)
from horizontal; 90 = vertical hanger ¦ dari horizontal; 90 = penggantung vertikal ¦ 相对水平；90 = 竖直吊杆 ¦ gegen die Horizontale; 90 = senkrechter Hänger
Design tension (kN) ¦ Gaya tarik rencana (kN) ¦ 设计索力 (kN) ¦ Sollkraft (kN)
0 = no comparison ¦ 0 = tanpa perbandingan ¦ 0 = 不比较 ¦ 0 = kein Vergleich
The peaks come from the peak detection of the spectrum window (Signal tools ▸ Peak detection…, or Peak detection… in the cable window); these settings number them as the cable's modes. ¦ Puncak berasal dari deteksi puncak jendela spektrum (Alat sinyal ▸ Deteksi puncak…, atau Deteksi puncak… di jendela kabel); pengaturan ini menomorinya sebagai mode kabel. ¦ 峰值来自频谱窗口的峰值检测（信号工具 ▸ 峰值检测…，或拉索窗口中的“峰值检测…”）；这些设置将它们编号为拉索的模态。 ¦ Die Spitzen stammen aus der Spitzenerkennung des Spektrumfensters (Signalwerkzeuge ▸ Spitzenerkennung… oder Spitzenerkennung… im Seilfenster); diese Einstellungen nummerieren sie als Moden des Seils.
Spectrum window ¦ Jendela spektrum ¦ 频谱窗口 ¦ Spektrumfenster
A new PSD window (Welch averaging, Hann) ¦ Jendela PSD baru (perataan Welch, Hann) ¦ 新的 PSD 窗口（Welch 平均，Hann） ¦ Ein neues PSD-Fenster (Welch-Mittelung, Hann)
an existing spectrum of this signal, with its peak detection – or a new one ¦ spektrum sinyal ini yang sudah ada, dengan deteksi puncaknya – atau yang baru ¦ 此信号已有的频谱及其峰值检测，或新建一个 ¦ ein vorhandenes Spektrum dieses Signals mit seiner Spitzenerkennung – oder ein neues
this signal has no spectrum window yet ¦ sinyal ini belum memiliki jendela spektrum ¦ 此信号还没有频谱窗口 ¦ dieses Signal hat noch kein Spektrumfenster
Lowest frequency (Hz) ¦ Frekuensi terendah (Hz) ¦ 最低频率 (Hz) ¦ Niedrigste Frequenz (Hz)
Highest frequency (Hz) ¦ Frekuensi tertinggi (Hz) ¦ 最高频率 (Hz) ¦ Höchste Frequenz (Hz)
0 = the whole spectrum ¦ 0 = seluruh spektrum ¦ 0 = 整个频谱 ¦ 0 = das ganze Spektrum
First frequency, about (Hz) ¦ Frekuensi pertama, sekitar (Hz) ¦ 第一阶频率，约 (Hz) ¦ Erste Frequenz, etwa (Hz)
0 = found automatically ¦ 0 = dicari otomatis ¦ 0 = 自动查找 ¦ 0 = automatisch gefunden
Modes, at most ¦ Mode, paling banyak ¦ 模态数，最多 ¦ Moden, höchstens
Averaged segments of the PSD ¦ Segmen PSD yang dirata-ratakan ¦ PSD 平均段数 ¦ Gemittelte Segmente der PSD
more: a smoother spectrum, but a coarser resolution ¦ lebih banyak: spektrum lebih halus, tetapi resolusi lebih kasar ¦ 越多：频谱越平滑，但分辨率越粗 ¦ mehr: ein glatteres Spektrum, aber eine gröbere Auflösung
Cable data ¦ Data kabel ¦ 拉索数据 ¦ Seildaten
Units: m, kg/m, MPa, mm², mm⁴, degrees, kN. The tension needs L and m; I adds the bending stiffness, A and θ the sag. ¦ Satuan: m, kg/m, MPa, mm², mm⁴, derajat, kN. Gaya tarik memerlukan L dan m; I menambahkan kekakuan lentur, A dan θ lendutan kabel. ¦ 单位：m、kg/m、MPa、mm²、mm⁴、度、kN。索力需要 L 和 m；I 加入抗弯刚度，A 和 θ 加入垂度。 ¦ Einheiten: m, kg/m, MPa, mm², mm⁴, Grad, kN. Die Seilkraft braucht L und m; I fügt die Biegesteifigkeit hinzu, A und θ den Durchhang.
Enter the length L ¦ Masukkan panjang L ¦ 请输入长度 L ¦ Die Länge L eingeben
Enter the mass per metre m ¦ Masukkan massa per meter m ¦ 请输入每米质量 m ¦ Die Masse pro Meter m eingeben
No tension yet – enter the cable data first ¦ Belum ada gaya tarik – masukkan data kabel dulu ¦ 尚无索力 – 请先输入拉索数据 ¦ Noch keine Seilkraft – zuerst die Seildaten eingeben
Signal ¦ Sinyal ¦ 信号 ¦ Signal
Spectrum ¦ Spektrum ¦ 频谱 ¦ Spektrum
Tension T (kN) ¦ Gaya tarik T (kN) ¦ 索力 T (kN) ¦ Seilkraft T (kN)
% of design ¦ % dari rencana ¦ 占设计值 % ¦ % der Sollkraft
Sag / span ¦ Lendutan / bentang ¦ 垂度 / 跨度 ¦ Durchhang / Spannweite
Scatter or standard error (%) ¦ Sebaran atau galat baku (%) ¦ 离散度或标准误差 (%) ¦ Streuung oder Standardfehler (%)
Fit of several modes (hinged ends) ¦ Pencocokan beberapa mode (ujung sendi) ¦ 多阶模态拟合（两端铰接） ¦ Anpassung mehrerer Moden (gelenkige Enden)
PSD, Hann window, {0} segments with 50 % overlap, {1} samples each, line spacing {2} Hz ¦ PSD, jendela Hann, {0} segmen dengan tumpang tindih 50 %, masing-masing {1} sampel, jarak garis {2} Hz ¦ PSD，Hann 窗，{0} 段，50 % 重叠，每段 {1} 个样本，谱线间隔 {2} Hz ¦ PSD, Hann-Fenster, {0} Segmente mit 50 % Überlappung, je {1} Abtastwerte, Linienabstand {2} Hz
{0}, line spacing {1} Hz, {2} peaks detected ¦ {0}, jarak garis {1} Hz, {2} puncak terdeteksi ¦ {0}，谱线间隔 {1} Hz，检测到 {2} 个峰值 ¦ {0}, Linienabstand {1} Hz, {2} Spitzen erkannt
Used ¦ Dipakai ¦ 已使用 ¦ Verwendet
Calculation steps copied ¦ Langkah perhitungan disalin ¦ 计算步骤已复制 ¦ Rechenschritte kopiert
Results copied ¦ Hasil disalin ¦ 结果已复制 ¦ Ergebnisse kopiert
Calculation ¦ Perhitungan ¦ 计算 ¦ Berechnung
Select the accelerometer signal (or its spectrum) first, then choose Cable tension. ¦ Pilih dulu sinyal akselerometer (atau spektrumnya), lalu pilih Gaya tarik kabel. ¦ 请先选择加速度计信号（或其频谱），然后选择“索力”。 ¦ Zuerst das Beschleunigungssignal (oder sein Spektrum) wählen, dann Seilkraft wählen.
Cable tension – cable data ¦ Gaya tarik kabel – data kabel ¦ 索力 – 拉索数据 ¦ Seilkraft – Seildaten
Stay cable S12 – accelerometer 3.6 m above the deck anchorage ¦ Kabel penahan S12 – akselerometer 3,6 m di atas angkur lantai ¦ 斜拉索 S12 – 加速度计位于桥面锚固点上方 3.6 m ¦ Schrägseil S12 – Beschleunigungsaufnehmer 3,6 m über der Fahrbahnverankerung
Arch hanger H3 – accelerometer 1.3 m above the deck ¦ Penggantung busur H3 – akselerometer 1,3 m di atas lantai ¦ 拱桥吊杆 H3 – 加速度计位于桥面上方 1.3 m ¦ Bogenhänger H3 – Beschleunigungsaufnehmer 1,3 m über der Fahrbahn
Cable tension from vibration… ¦ Gaya tarik kabel dari getaran… ¦ 由振动求索力… ¦ Seilkraft aus Schwingungen…
Cable tension from vibration ¦ Gaya tarik kabel dari getaran ¦ 由振动求索力 ¦ Seilkraft aus Schwingungen
Stay cable: tension from ambient vibration ¦ Kabel penahan: gaya tarik dari getaran ambien ¦ 斜拉索：由环境振动求索力 ¦ Schrägseil: Seilkraft aus Umgebungsschwingungen
Arch hanger: tension with bending stiffness ¦ Penggantung busur: gaya tarik dengan kekakuan lentur ¦ 拱桥吊杆：考虑抗弯刚度的索力 ¦ Bogenhänger: Seilkraft mit Biegesteifigkeit
Copy results ¦ Salin hasil ¦ 复制结果 ¦ Ergebnisse kopieren
Save results as Excel… ¦ Simpan hasil sebagai Excel… ¦ 将结果保存为 Excel… ¦ Ergebnisse als Excel speichern…
# Control Window
A source window has no input ¦ Jendela sumber tidak memiliki input ¦ 源窗口没有输入 ¦ Ein Quellfenster hat keinen Eingang
This window takes the windows named in its settings ¦ Jendela ini mengambil jendela yang disebut dalam pengaturannya ¦ 此窗口使用其设置中指定的窗口 ¦ Dieses Fenster verwendet die in seinen Einstellungen genannten Fenster
Only a signal or spectrum window can be an input ¦ Hanya jendela sinyal atau spektrum yang dapat menjadi input ¦ 只有信号或频谱窗口可以作为输入 ¦ Nur ein Signal- oder Spektrumfenster kann ein Eingang sein
Only a signal window can be the input ¦ Hanya jendela sinyal yang dapat menjadi input ¦ 只有信号窗口可以作为输入 ¦ Nur ein Signalfenster kann der Eingang sein
That would make a loop ¦ Itu akan membuat lingkaran ¦ 这会形成循环 ¦ Das ergäbe eine Schleife
No windows yet. ¦ Belum ada jendela. ¦ 还没有窗口。 ¦ Noch keine Fenster.
Add {0} to the calculation {1}… ¦ Tambahkan {0} ke perhitungan {1}… ¦ 将 {0} 添加到计算 {1}… ¦ {0} zur Berechnung {1} hinzufügen…
{0} works on {1} ¦ {0} bekerja pada {1} ¦ {0} 作用于 {1} ¦ {0} arbeitet auf {1}
Add analysis here… ¦ Tambah analisis di sini… ¦ 在此添加分析… ¦ Analyse hier hinzufügen…
Unlink ¦ Lepas tautan ¦ 取消链接 ¦ Verknüpfung lösen
{0} shown as overlay in {1}\nRight-click to remove the overlay ¦ {0} ditampilkan sebagai lapisan di {1}\nKlik kanan untuk menghapus lapisan ¦ {0} 叠加显示在 {1} 中\n右键单击可移除叠加 ¦ {0} als Überlagerung in {1}\nRechtsklick entfernt die Überlagerung
Picked values ({0}) ¦ Nilai terambil ({0}) ¦ 拾取值（{0}） ¦ Gewählte Werte ({0})
+{0} more… (Picked values table) ¦ +{0} lainnya… (tabel Nilai terambil) ¦ 还有 {0} 个…（拾取值表） ¦ +{0} weitere… (Tabelle Gewählte Werte)
Delete picked values ¦ Hapus nilai terambil ¦ 删除拾取值 ¦ Gewählte Werte löschen
Delete all {0} picked value{1} of {2}#{3}? ¦ Hapus semua {0} nilai terambil dari {2}#{3}? ¦ 删除 {2}#{3} 的全部 {0} 个拾取值？ ¦ Alle {0} gewählten Werte von {2}#{3} löschen?
Show {0} in its window ¦ Tampilkan {0} di jendelanya ¦ 在其窗口中显示 {0} ¦ {0} in seinem Fenster zeigen
Copy {0} ¦ Salin {0} ¦ 复制 {0} ¦ {0} kopieren
Delete {0} ¦ Hapus {0} ¦ 删除 {0} ¦ {0} löschen
Picked values table… ¦ Tabel nilai terambil… ¦ 拾取值表… ¦ Tabelle Gewählte Werte…
Copy all points of this window ¦ Salin semua titik jendela ini ¦ 复制此窗口的所有点 ¦ Alle Punkte dieses Fensters kopieren
Picked values copied (tab-separated) ¦ Nilai terambil disalin (dipisah tab) ¦ 拾取值已复制（制表符分隔） ¦ Gewählte Werte kopiert (durch Tabulator getrennt)
Delete all points of this window… ¦ Hapus semua titik jendela ini… ¦ 删除此窗口的所有点… ¦ Alle Punkte dieses Fensters löschen…
Show picked values in the Control Window ¦ Tampilkan nilai terambil di Jendela Kontrol ¦ 在控制窗口中显示拾取值 ¦ Gewählte Werte im Steuerfenster anzeigen
Tree from top to bottom (click: left to right) ¦ Pohon dari atas ke bawah (klik: kiri ke kanan) ¦ 树从上到下（单击：从左到右） ¦ Baum von oben nach unten (Klick: von links nach rechts)
Tree from left to right (click: top to bottom) ¦ Pohon dari kiri ke kanan (klik: atas ke bawah) ¦ 树从左到右（单击：从上到下） ¦ Baum von links nach rechts (Klick: von oben nach unten)
Hide windows from the desktop: select their nodes first (H) ¦ Sembunyikan jendela dari desktop: pilih node-nya dulu (H) ¦ 从桌面隐藏窗口：请先选择其节点（H） ¦ Fenster vom Desktop ausblenden: zuerst ihre Knoten auswählen (H)
Show the selected windows on the desktop again (H) ¦ Tampilkan lagi jendela terpilih di desktop (H) ¦ 在桌面上重新显示所选窗口（H） ¦ Die gewählten Fenster wieder auf dem Desktop zeigen (H)
Hide the selected windows from the desktop; they keep working (H) ¦ Sembunyikan jendela terpilih dari desktop; jendela tetap bekerja (H) ¦ 从桌面隐藏所选窗口；它们仍在工作（H） ¦ Die gewählten Fenster vom Desktop ausblenden; sie arbeiten weiter (H)
Control Window ¦ Jendela Kontrol ¦ 控制窗口 ¦ Steuerfenster
Fit ¦ Pas ¦ 适应 ¦ Einpassen
Compact ¦ Ringkas ¦ 紧凑 ¦ Kompakt
Pictures ¦ Gambar ¦ 图片 ¦ Bilder
New name of window {0} ¦ Nama baru jendela {0} ¦ 窗口 {0} 的新名称 ¦ Neuer Name von Fenster {0}
Enter: rename · Esc: cancel ¦ Enter: ganti nama · Esc: batal ¦ Enter：重命名 · Esc：取消 ¦ Enter: umbenennen · Esc: abbrechen
· empty: the automatic name ¦ · kosong: nama otomatis ¦ · 留空：自动名称 ¦ · leer: der automatische Name
Use the automatic name ¦ Pakai nama otomatis ¦ 使用自动名称 ¦ Den automatischen Namen verwenden
Scripts ¦ Skrip ¦ 脚本 ¦ Skripte
Import FFT settings ¦ Impor pengaturan FFT ¦ 导入 FFT 设置 ¦ FFT-Einstellungen importieren
Save FFT settings ¦ Simpan pengaturan FFT ¦ 保存 FFT 设置 ¦ FFT-Einstellungen speichern
Value picker ¦ Pengambil nilai ¦ 取值器 ¦ Werteauswahl
Picked values table ¦ Tabel nilai terambil ¦ 拾取值表 ¦ Tabelle Gewählte Werte
Pick snaps to ¦ Titik melekat ke ¦ 拾取吸附到 ¦ Auswahl rastet ein an
Add pick at ¦ Tambah titik di ¦ 添加拾取点于 ¦ Punkt hinzufügen bei
Clear picks ¦ Hapus titik ¦ 清除拾取点 ¦ Punkte löschen
Clear all picks ¦ Hapus semua titik ¦ 清除所有拾取点 ¦ Alle Punkte löschen
Marker with harmonics ¦ Penanda dengan harmonik ¦ 带谐波的标记 ¦ Markierung mit Harmonischen
Harmonic cursor ¦ Kursor harmonik ¦ 谐波光标 ¦ Harmonischer Cursor
Sideband cursor ¦ Kursor pita samping ¦ 边带光标 ¦ Seitenbandcursor
Release pinned cursor ¦ Lepas kursor yang disematkan ¦ 释放固定的光标 ¦ Angehefteten Cursor lösen
Adjust Z-axis ¦ Atur sumbu Z ¦ 调整 Z 轴 ¦ Z-Achse anpassen
Edit script ¦ Edit skrip ¦ 编辑脚本 ¦ Skript bearbeiten
Execute script ¦ Jalankan skrip ¦ 执行脚本 ¦ Skript ausführen
Script parameters ¦ Parameter skrip ¦ 脚本参数 ¦ Skriptparameter
JavaScript console ¦ Konsol JavaScript ¦ JavaScript 控制台 ¦ JavaScript-Konsole
Calculation – {0} ¦ Perhitungan – {0} ¦ 计算 – {0} ¦ Berechnung – {0}
Add {0} to the calculation {1} ¦ Tambahkan {0} ke perhitungan {1} ¦ 将 {0} 添加到计算 {1} ¦ {0} zur Berechnung {1} hinzufügen
Add to {0}: ¦ Tambahkan ke {0}: ¦ 添加到 {0}： ¦ Hinzufügen zu {0}:
Calculation node… ¦ Node perhitungan… ¦ 计算节点… ¦ Berechnungsknoten…
Add analysis ¦ Tambah analisis ¦ 添加分析 ¦ Analyse hinzufügen
Add calculation node… ¦ Tambah node perhitungan… ¦ 添加计算节点… ¦ Berechnungsknoten hinzufügen…
Edit the calculation… ¦ Edit perhitungan… ¦ 编辑计算… ¦ Berechnung bearbeiten…
Unfold branch ¦ Buka cabang ¦ 展开分支 ¦ Zweig aufklappen
Fold branch ¦ Lipat cabang ¦ 折叠分支 ¦ Zweig zuklappen
{0} selected windows ¦ {0} jendela terpilih ¦ {0} 个所选窗口 ¦ {0} gewählte Fenster
Remove overlay {0} from {1} ¦ Hapus lapisan {0} dari {1} ¦ 从 {1} 中移除叠加 {0} ¦ Überlagerung {0} aus {1} entfernen
Replace {0} in the calculation with ¦ Ganti {0} dalam perhitungan dengan ¦ 将计算中的 {0} 替换为 ¦ {0} in der Berechnung ersetzen durch
No other signal windows ¦ Tidak ada jendela sinyal lain ¦ 没有其他信号窗口 ¦ Keine weiteren Signalfenster
Edit the calculation of {0}… ¦ Edit perhitungan {0}… ¦ 编辑 {0} 的计算… ¦ Berechnung von {0} bearbeiten…
Unlink {0} from {1} ¦ Lepas tautan {0} dari {1} ¦ 取消 {0} 与 {1} 的链接 ¦ Verknüpfung von {0} mit {1} lösen
Unlink {0} from its inputs ¦ Lepas tautan {0} dari inputnya ¦ 取消 {0} 与其输入的链接 ¦ Verknüpfung von {0} mit seinen Eingängen lösen
Link {0} to its inputs again ¦ Tautkan lagi {0} ke inputnya ¦ 将 {0} 重新链接到其输入 ¦ {0} wieder mit seinen Eingängen verknüpfen
Link {0} to {1} again ¦ Tautkan lagi {0} ke {1} ¦ 将 {0} 重新链接到 {1} ¦ {0} wieder mit {1} verknüpfen
{0} now works on {1} ¦ {0} kini bekerja pada {1} ¦ {0} 现在作用于 {1} ¦ {0} arbeitet jetzt auf {1}
Arrow ¦ Panah ¦ 箭头 ¦ Pfeil
Only analysis windows can be moved to another window; source windows can be copied. ¦ Hanya jendela analisis yang dapat dipindahkan ke jendela lain; jendela sumber dapat disalin. ¦ 只有分析窗口可以移到另一个窗口；源窗口可以复制。 ¦ Nur Analysefenster lassen sich auf ein anderes Fenster verschieben; Quellfenster lassen sich kopieren.
The analysis can only be applied to a signal window. ¦ Analisis hanya dapat diterapkan pada jendela sinyal. ¦ 分析只能应用于信号窗口。 ¦ Die Analyse lässt sich nur auf ein Signalfenster anwenden.
Copied {0} window{1} to {2} ¦ {0} jendela disalin ke {2} ¦ 已将 {0} 个窗口复制到 {2} ¦ {0} Fenster nach {2} kopiert
Drop the icon on a window to apply a copy of this analysis there. ¦ Lepas ikon di sebuah jendela untuk menerapkan salinan analisis ini di sana. ¦ 将图标拖放到某个窗口上，即可在该处应用此分析的副本。 ¦ Das Symbol auf ein Fenster ziehen, um dort eine Kopie dieser Analyse anzuwenden.
This window has no data yet. ¦ Jendela ini belum memiliki data. ¦ 此窗口还没有数据。 ¦ Dieses Fenster hat noch keine Daten.
(copy) ¦ (salinan) ¦ （副本） ¦ (Kopie)
with {0} analysis window{1} ¦ dengan {0} jendela analisis ¦ 及 {0} 个分析窗口 ¦ mit {0} Analysefenster(n)
Duplicated {0}{1} ¦ {0} diduplikasi{1} ¦ 已复制 {0}{1} ¦ {0} dupliziert{1}
Select the windows to hide first: click their nodes ¦ Pilih dulu jendela yang akan disembunyikan: klik node-nya ¦ 请先选择要隐藏的窗口：单击其节点 ¦ Zuerst die auszublendenden Fenster wählen: ihre Knoten anklicken
{0} window{1} hidden: {2} working, faded here and marked H. Show all brings {3} back. ¦ {0} jendela disembunyikan: tetap bekerja, dipudarkan di sini dan ditandai H. Tampilkan semua mengembalikannya. ¦ 已隐藏 {0} 个窗口：仍在工作，在此处变淡并标记为 H。“全部显示”可将其恢复。 ¦ {0} Fenster ausgeblendet: Sie arbeiten weiter, sind hier blass und mit H markiert. Alle anzeigen holt sie zurück.
Delete selected windows ¦ Hapus jendela terpilih ¦ 删除所选窗口 ¦ Gewählte Fenster löschen
Delete {0} window{1}? Their child windows stay, unlinked. ¦ Hapus {0} jendela? Jendela anaknya tetap ada, tanpa tautan. ¦ 删除 {0} 个窗口？其子窗口会保留，但取消链接。 ¦ {0} Fenster löschen? Ihre untergeordneten Fenster bleiben, nicht verknüpft.
Applied to {0} window{1} ¦ Diterapkan ke {0} jendela ¦ 已应用于 {0} 个窗口 ¦ Auf {0} Fenster angewendet
– {0} selected window{1} of another kind left out ¦ – {0} jendela terpilih jenis lain diabaikan ¦ – 另一类型的 {0} 个所选窗口被跳过 ¦ – {0} gewählte(s) Fenster anderer Art ausgelassen
The selected signals have different sample rates; one WAV file needs one rate. ¦ Sinyal terpilih memiliki laju sampel berbeda; satu berkas WAV memerlukan satu laju. ¦ 所选信号的采样率不同；一个 WAV 文件只能有一个采样率。 ¦ Die gewählten Signale haben verschiedene Abtastraten; eine WAV-Datei braucht eine Rate.
Save visible part of selected signals ¦ Simpan bagian terlihat dari sinyal terpilih ¦ 保存所选信号的可见部分 ¦ Sichtbaren Teil der gewählten Signale speichern
Save selected signals ¦ Simpan sinyal terpilih ¦ 保存所选信号 ¦ Gewählte Signale speichern
{0} signals as channels of one WAV file (shorter ones are padded with zeros). ¦ {0} sinyal sebagai kanal dari satu berkas WAV (yang lebih pendek diisi nol). ¦ 将 {0} 个信号作为一个 WAV 文件的通道（较短的以零补齐）。 ¦ {0} Signale als Kanäle einer WAV-Datei (kürzere werden mit Nullen aufgefüllt).
Average of {0} ¦ Rata-rata {0} ¦ {0} 的平均 ¦ Mittelwert von {0}
Concatenated ¦ Digabung ¦ 已拼接 ¦ Verkettet
Zoom to part (on all selected) ¦ Zoom ke bagian (pada semua yang terpilih) ¦ 缩放到部分（对所有所选） ¦ Auf Teil zoomen (auf alle gewählten)
From file… ¦ Dari berkas… ¦ 从文件… ¦ Aus Datei…
Fit the graph in the window ¦ Paskan grafik di jendela ¦ 使图适应窗口 ¦ Diagramm ins Fenster einpassen
Zoom 100 % ¦ Zoom 100 % ¦ 缩放 100 % ¦ Zoom 100 %
Tree from left to right ¦ Pohon dari kiri ke kanan ¦ 树从左到右 ¦ Baum von links nach rechts
Tree from top to bottom ¦ Pohon dari atas ke bawah ¦ 树从上到下 ¦ Baum von oben nach unten
Compact spacing ¦ Jarak ringkas ¦ 紧凑间距 ¦ Kompakter Abstand
Pictures of the windows in the nodes ¦ Gambar jendela di dalam node ¦ 在节点中显示窗口图片 ¦ Bilder der Fenster in den Knoten
Fold all branches ¦ Lipat semua cabang ¦ 折叠所有分支 ¦ Alle Zweige zuklappen
Unfold all branches ¦ Buka semua cabang ¦ 展开所有分支 ¦ Alle Zweige aufklappen
Fold selected branches ¦ Lipat cabang terpilih ¦ 折叠所选分支 ¦ Gewählte Zweige zuklappen
Rename selected window… ¦ Ganti nama jendela terpilih… ¦ 重命名所选窗口… ¦ Gewähltes Fenster umbenennen…
Add analysis (on all selected) ¦ Tambah analisis (pada semua yang terpilih) ¦ 添加分析（对所有所选） ¦ Analyse hinzufügen (auf alle gewählten)
Select windows first ¦ Pilih jendela dulu ¦ 请先选择窗口 ¦ Zuerst Fenster wählen
Add calculation node (selected signals as inputs)… ¦ Tambah node perhitungan (sinyal terpilih sebagai input)… ¦ 添加计算节点（所选信号作为输入）… ¦ Berechnungsknoten hinzufügen (gewählte Signale als Eingänge)…
Graph view and layout ¦ Tampilan dan tata letak grafik ¦ 图形视图和布局 ¦ Diagrammansicht und Layout
Select all windows ¦ Pilih semua jendela ¦ 选择所有窗口 ¦ Alle Fenster wählen
Clear selection ¦ Hapus pilihan ¦ 清除选择 ¦ Auswahl aufheben
Invert selection ¦ Balik pilihan ¦ 反向选择 ¦ Auswahl umkehren
Arrange icons automatically ¦ Atur ikon otomatis ¦ 自动排列图标 ¦ Symbole automatisch anordnen
Arrange selected icons automatically ¦ Atur ikon terpilih otomatis ¦ 自动排列所选图标 ¦ Gewählte Symbole automatisch anordnen
Snap icons to grid ¦ Tempelkan ikon ke kisi ¦ 图标吸附到网格 ¦ Symbole am Raster ausrichten
Hide selected windows ¦ Sembunyikan jendela terpilih ¦ 隐藏所选窗口 ¦ Gewählte Fenster ausblenden
Show selected windows ¦ Tampilkan jendela terpilih ¦ 显示所选窗口 ¦ Gewählte Fenster anzeigen
Show all hidden windows ¦ Tampilkan semua jendela tersembunyi ¦ 显示所有隐藏的窗口 ¦ Alle ausgeblendeten Fenster anzeigen
Save selected signals (in one file) as… ¦ Simpan sinyal terpilih (dalam satu berkas) sebagai… ¦ 将所选信号（在一个文件中）另存为… ¦ Gewählte Signale (in einer Datei) speichern unter…
Save visible part of selected signals (in one file) as… ¦ Simpan bagian terlihat sinyal terpilih (dalam satu berkas) sebagai… ¦ 将所选信号的可见部分（在一个文件中）另存为… ¦ Sichtbaren Teil der gewählten Signale (in einer Datei) speichern unter…
Export selected signals in one ASCII/CSV file (X/Y values)… ¦ Ekspor sinyal terpilih dalam satu berkas ASCII/CSV (nilai X/Y)… ¦ 将所选信号导出到一个 ASCII/CSV 文件（X/Y 值）… ¦ Gewählte Signale in eine ASCII/CSV-Datei exportieren (X/Y-Werte)…
Export selected signals in one ASCII/CSV file (Y values only)… ¦ Ekspor sinyal terpilih dalam satu berkas ASCII/CSV (hanya nilai Y)… ¦ 将所选信号导出到一个 ASCII/CSV 文件（仅 Y 值）… ¦ Gewählte Signale in eine ASCII/CSV-Datei exportieren (nur Y-Werte)…
Show selected in one window ¦ Tampilkan yang terpilih dalam satu jendela ¦ 在一个窗口中显示所选 ¦ Gewählte in einem Fenster anzeigen
Show selected as overlay ¦ Tampilkan yang terpilih sebagai lapisan ¦ 叠加显示所选 ¦ Gewählte überlagert anzeigen
Show average from selected signals ¦ Tampilkan rata-rata dari sinyal terpilih ¦ 显示所选信号的平均 ¦ Mittelwert der gewählten Signale anzeigen
Concatenate all selected signals ¦ Gabungkan semua sinyal terpilih ¦ 拼接所有所选信号 ¦ Alle gewählten Signale verketten
FFT spectrum analysis (on all selected) ¦ Analisis spektrum FFT (pada semua yang terpilih) ¦ FFT 频谱分析（对所有所选） ¦ FFT-Spektralanalyse (auf alle gewählten)
Time FFT… (on all selected) ¦ FFT waktu… (pada semua yang terpilih) ¦ 时间 FFT…（对所有所选） ¦ Zeit-FFT… (auf alle gewählten)
Spectrogram… (on all selected) ¦ Spektrogram… (pada semua yang terpilih) ¦ 频谱图…（对所有所选） ¦ Spektrogramm… (auf alle gewählten)
Filter… (on all selected) ¦ Filter… (pada semua yang terpilih) ¦ 滤波器…（对所有所选） ¦ Filter… (auf alle gewählten)
Use custom tool (on all selected) ¦ Pakai alat kustom (pada semua yang terpilih) ¦ 使用自定义工具（对所有所选） ¦ Benutzerdefiniertes Werkzeug (auf alle gewählten)
Zoom to part… (on all selected) ¦ Zoom ke bagian… (pada semua yang terpilih) ¦ 缩放到部分…（对所有所选） ¦ Auf Teil zoomen… (auf alle gewählten)
Ruler in sample units (on all selected) ¦ Penggaris dalam satuan sampel (pada semua yang terpilih) ¦ 以样本为单位的标尺（对所有所选） ¦ Lineal in Abtastwerten (auf alle gewählten)
Copy picked values of selected windows ¦ Salin nilai terambil dari jendela terpilih ¦ 复制所选窗口的拾取值 ¦ Gewählte Werte der gewählten Fenster kopieren
Clear picks of selected windows ¦ Hapus titik dari jendela terpilih ¦ 清除所选窗口的拾取点 ¦ Punkte der gewählten Fenster löschen
Unlink selected windows ¦ Lepas tautan jendela terpilih ¦ 取消所选窗口的链接 ¦ Verknüpfung der gewählten Fenster lösen
Link selected windows to their parent again ¦ Tautkan lagi jendela terpilih ke induknya ¦ 将所选窗口重新链接到其父窗口 ¦ Gewählte Fenster wieder mit ihrem übergeordneten verknüpfen
`);
