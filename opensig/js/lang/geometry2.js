/* OpenSig interface texts of the Geometry window, part 2 (SSI-COV, Modes, model modes, generators, files, MIDAS, Run,
   examples). The Excel export stays English. English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
SSI-COV: {0} mode{1}: {2} ¦ SSI-COV: {0} mode: {2} ¦ SSI-COV：{0} 阶模态：{2} ¦ SSI-COV: {0} Mode(n): {2}
SSI-COV: no mode is stable at enough model orders; see the diagram ¦ SSI-COV: tidak ada mode yang stabil di cukup banyak orde model; lihat diagram ¦ SSI-COV：没有模态在足够多的模型阶次上稳定；请查看稳定图 ¦ SSI-COV: Keine Mode ist bei genug Modellordnungen stabil; siehe Diagramm
SSI-COV mode at {0} Hz · damping {1} % ¦ Mode SSI-COV pada {0} Hz · redaman {1} % ¦ SSI-COV 模态 {0} Hz · 阻尼 {1} % ¦ SSI-COV-Mode bei {0} Hz · Dämpfung {1} %
Running… ¦ Berjalan… ¦ 运行中… ¦ Läuft…
Run SSI-COV ¦ Jalankan SSI-COV ¦ 运行 SSI-COV ¦ SSI-COV ausführen
Identify the modes in the frequency range shown in the FDD tab by covariance-driven stochastic subspace identification ¦ Identifikasi mode dalam rentang frekuensi yang ditampilkan di tab FDD dengan identifikasi subruang stokastik berbasis kovarians ¦ 用基于协方差的随机子空间识别方法识别 FDD 选项卡所示频率范围内的模态 ¦ Die Moden im Frequenzbereich des Reiters FDD durch kovarianzbasierte stochastische Unterraumidentifikation bestimmen
Use as modes ¦ Pakai sebagai mode ¦ 用作模态 ¦ Als Moden verwenden
Put these modes in the Modes tab, in place of the modes there ¦ Masukkan mode ini ke tab Mode, menggantikan mode yang ada di sana ¦ 将这些模态放入模态选项卡，替换其中已有的模态 ¦ Diese Moden in den Reiter Moden übernehmen, anstelle der dortigen
Model orders, block rows, reference channels and the stability limits ¦ Orde model, block rows, kanal referensi, dan batas kestabilan ¦ 模型阶次、块行数、参考通道和稳定性限值 ¦ Modellordnungen, Blockzeilen, Referenzkanäle und die Stabilitätsgrenzen
Running SSI-COV… ¦ Menjalankan SSI-COV… ¦ 正在运行 SSI-COV… ¦ SSI-COV läuft…
SSI-COV finds the modes from the correlations between the channels, in the time domain: for every model order it gives poles (frequency, damping and shape), and the poles that stay the same from one order to the next are the modes. On the bridge example its damping varies about half as much from record to record as that of Enhanced FDD (Modes tab). ¦ SSI-COV mencari mode dari korelasi antarkanal, dalam domain waktu: untuk setiap orde model ia memberi pole (frekuensi, redaman, dan bentuk), dan pole yang tetap sama dari satu orde ke orde berikutnya adalah mode. Pada contoh jembatan, redamannya berubah sekitar setengah dari perubahan redaman Enhanced FDD (tab Mode) dari rekaman ke rekaman. ¦ SSI-COV 在时域中根据通道之间的相关性寻找模态：每个模型阶次给出一组极点（频率、阻尼和振型），在相邻阶次之间保持不变的极点即为模态。在桥梁示例中，其阻尼在不同记录之间的变化约为增强 FDD（模态选项卡）的一半。 ¦ SSI-COV findet die Moden aus den Korrelationen zwischen den Kanälen im Zeitbereich: Jede Modellordnung liefert Pole (Frequenz, Dämpfung und Form), und die Pole, die von einer Ordnung zur nächsten gleich bleiben, sind die Moden. Am Brückenbeispiel schwankt ihre Dämpfung von Aufzeichnung zu Aufzeichnung etwa halb so stark wie die des Enhanced FDD (Reiter Moden).
It looks at the frequency range shown in the FDD tab: zoom the FDD plot to the frequencies of interest first. The signals are then resampled to that range. Press Run SSI-COV. ¦ SSI-COV melihat rentang frekuensi yang ditampilkan di tab FDD: zoom dulu plot FDD ke frekuensi yang diperhatikan. Sinyal lalu di-resample ke rentang itu. Tekan Jalankan SSI-COV. ¦ 它分析 FDD 选项卡中显示的频率范围：请先将 FDD 图缩放到关注的频率。信号随后会按该范围重采样。请按“运行 SSI-COV”。 ¦ Es betrachtet den im Reiter FDD gezeigten Frequenzbereich: zuerst das FDD-Diagramm auf die interessierenden Frequenzen zoomen. Die Signale werden dann auf diesen Bereich neu abgetastet. Auf SSI-COV ausführen klicken.
{0} channels, all as references · {1} to {2} Hz ¦ {0} kanal, semua sebagai referensi · {1} sampai {2} Hz ¦ {0} 个通道，全部作为参考 · {1} 到 {2} Hz ¦ {0} Kanäle, alle als Referenzen · {1} bis {2} Hz
{0} channels, {1} as references · {2} to {3} Hz ¦ {0} kanal, {1} sebagai referensi · {2} sampai {3} Hz ¦ {0} 个通道，{1} 个作为参考 · {2} 到 {3} Hz ¦ {0} Kanäle, {1} als Referenzen · {2} bis {3} Hz
{0} channels of setup {1}, all as references · {2} to {3} Hz ¦ {0} kanal dari setup {1}, semua sebagai referensi · {2} sampai {3} Hz ¦ 测量组 {1} 的 {0} 个通道，全部作为参考 · {2} 到 {3} Hz ¦ {0} Kanäle von Setup {1}, alle als Referenzen · {2} bis {3} Hz
{0} channels of setup {1}, {2} as references · {3} to {4} Hz ¦ {0} kanal dari setup {1}, {2} sebagai referensi · {3} sampai {4} Hz ¦ 测量组 {1} 的 {0} 个通道，{2} 个作为参考 · {3} 到 {4} Hz ¦ {0} Kanäle von Setup {1}, {2} als Referenzen · {3} bis {4} Hz
· resampled to {0} Hz ¦ · di-resample ke {0} Hz ¦ · 重采样至 {0} Hz ¦ · neu abgetastet auf {0} Hz
· {0} block rows · orders {1} to {2} · {3} ms ¦ · {0} block rows · orde {1} sampai {2} · {3} ms ¦ · {0} 块行 · 阶次 {1} 到 {2} · {3} ms ¦ · {0} Blockzeilen · Ordnungen {1} bis {2} · {3} ms
· the channels have changed since: press Run SSI-COV to update ¦ · kanal sudah berubah sejak itu: tekan Jalankan SSI-COV untuk memperbarui ¦ · 此后通道已更改：请按“运行 SSI-COV”更新 ¦ · die Kanäle haben sich seitdem geändert: zum Aktualisieren SSI-COV ausführen
order ¦ orde ¦ 阶次 ¦ Ordnung
Stabilization diagram: model order against frequency ¦ Diagram stabilisasi: orde model terhadap frekuensi ¦ 稳定图：模型阶次与频率 ¦ Stabilisierungsdiagramm: Modellordnung über der Frequenz
first singular value (FDD) ¦ nilai singular pertama (FDD) ¦ 第一奇异值（FDD） ¦ erster Singulärwert (FDD)
Click a column of stable poles to add that mode; click a row to animate its shape. A mode needs stable poles at {0} orders or more to be picked by itself. ¦ Klik kolom pole stabil untuk menambah mode itu; klik baris untuk menganimasikan bentuknya. Sebuah mode memerlukan pole stabil di {0} orde atau lebih untuk terpilih otomatis. ¦ 单击一列稳定极点即可添加该模态；单击一行可显示其振型动画。模态需要在 {0} 个或更多阶次上有稳定极点才会被自动选中。 ¦ Eine Spalte stabiler Pole anklicken, um diese Mode hinzuzufügen; eine Zeile anklicken, um ihre Form zu animieren. Eine Mode braucht stabile Pole bei {0} oder mehr Ordnungen, um von selbst gewählt zu werden.
No mode picked: no column of stable poles is tall enough. Click one in the diagram, or change the settings (a higher order, wider stability limits). ¦ Tidak ada mode terpilih: tidak ada kolom pole stabil yang cukup tinggi. Klik salah satu di diagram, atau ubah pengaturan (orde lebih tinggi, batas kestabilan lebih lebar). ¦ 未选中模态：没有足够高的稳定极点列。请在图中单击一列，或更改设置（更高阶次、更宽的稳定性限值）。 ¦ Keine Mode gewählt: Keine Spalte stabiler Pole ist hoch genug. Eine im Diagramm anklicken oder die Einstellungen ändern (höhere Ordnung, weitere Stabilitätsgrenzen).
Leave this mode out ¦ Abaikan mode ini ¦ 去掉此模态 ¦ Diese Mode weglassen
spread over the orders: ±{0} Hz ¦ sebaran antarorde: ±{0} Hz ¦ 各阶次间离散：±{0} Hz ¦ Streuung über die Ordnungen: ±{0} Hz
spread over the orders: ±{0} % ¦ sebaran antarorde: ±{0} % ¦ 各阶次间离散：±{0} % ¦ Streuung über die Ordnungen: ±{0} %
stable at {0} model orders, from order {1} ¦ stabil di {0} orde model, mulai orde {1} ¦ 在 {0} 个模型阶次上稳定，从第 {1} 阶起 ¦ stabil bei {0} Modellordnungen, ab Ordnung {1}
MAC between this shape and the FDD shape at its frequency (1 = the same) ¦ MAC antara bentuk ini dan bentuk FDD pada frekuensinya (1 = sama) ¦ 此振型与其频率处 FDD 振型之间的 MAC（1 = 相同） ¦ MAC zwischen dieser Form und der FDD-Form bei ihrer Frequenz (1 = gleich)
Damping (%) ¦ Redaman (%) ¦ 阻尼 (%) ¦ Dämpfung (%)
Orders ¦ Orde ¦ 阶次 ¦ Ordnungen
Click to animate this mode's shape ¦ Klik untuk menganimasikan bentuk mode ini ¦ 单击以显示此模态的振型动画 ¦ Klicken, um die Form dieser Mode zu animieren
{0} Hz · {1} % · order {2} · {3} ¦ {0} Hz · {1} % · orde {2} · {3} ¦ {0} Hz · {1} % · 阶次 {2} · {3} ¦ {0} Hz · {1} % · Ordnung {2} · {3}
Not a stable pole (frequency, damping and shape): click a column of red dots ¦ Bukan pole stabil (frekuensi, redaman, dan bentuk): klik kolom titik merah ¦ 不是稳定极点（频率、阻尼和振型）：请单击一列红点 ¦ Kein stabiler Pol (Frequenz, Dämpfung und Form): eine Spalte roter Punkte anklicken
Highest model order ¦ Orde model tertinggi ¦ 最高模型阶次 ¦ Höchste Modellordnung
twice the number of modes expected, or more; at most {0} ¦ dua kali jumlah mode yang diharapkan, atau lebih; paling tinggi {0} ¦ 预期模态数的两倍或更多；最多 {0} ¦ das Doppelte der erwarteten Modenzahl oder mehr; höchstens {0}
Block rows ¦ Block rows ¦ 块行数 ¦ Blockzeilen
0 = automatic: the correlations span 3 periods of the lowest FDD peak shown ¦ 0 = otomatis: korelasi mencakup 3 periode puncak FDD terendah yang ditampilkan ¦ 0 = 自动：相关函数覆盖所示最低 FDD 峰值的 3 个周期 ¦ 0 = automatisch: die Korrelationen umfassen 3 Perioden der niedrigsten gezeigten FDD-Spitze
All channels ¦ Semua kanal ¦ 所有通道 ¦ Alle Kanäle
The reference DOFs (DOFs tab) ¦ DOF referensi (tab DOF) ¦ 参考自由度（自由度选项卡） ¦ Die Referenz-FHG (Reiter FHG)
one setup at a time: setups were not recorded together ¦ satu setup sekali jalan: setup tidak direkam bersamaan ¦ 每次一个测量组：各测量组不是同时记录的 ¦ ein Setup nach dem anderen: Setups wurden nicht gemeinsam aufgenommen
Stable poles ¦ Pole stabil ¦ 稳定极点 ¦ Stabile Pole
Frequency within (%) ¦ Frekuensi dalam (%) ¦ 频率偏差在 (%) 内 ¦ Frequenz innerhalb (%)
Damping within (%) ¦ Redaman dalam (%) ¦ 阻尼偏差在 (%) 内 ¦ Dämpfung innerhalb (%)
Shape MAC at least ¦ MAC bentuk minimal ¦ 振型 MAC 至少 ¦ Form-MAC mindestens
each against the pole of the next lower order ¦ masing-masing terhadap pole orde lebih rendah berikutnya ¦ 各自与下一较低阶次的极点比较 ¦ jeweils gegen den Pol der nächstniedrigeren Ordnung
A mode needs stable poles at ¦ Sebuah mode memerlukan pole stabil di ¦ 模态需要稳定极点的阶次数 ¦ Eine Mode braucht stabile Pole bei
orders; 0 = 30 % of the orders (at least 3) ¦ orde; 0 = 30 % dari orde (setidaknya 3) ¦ 个阶次；0 = 阶次数的 30 %（至少 3） ¦ Ordnungen; 0 = 30 % der Ordnungen (mindestens 3)
SSI-COV settings ¦ Pengaturan SSI-COV ¦ SSI-COV 设置 ¦ SSI-COV-Einstellungen
Covariance-driven stochastic subspace identification in the frequency range shown in the FDD tab. ¦ Identifikasi subruang stokastik berbasis kovarians dalam rentang frekuensi yang ditampilkan di tab FDD. ¦ 在 FDD 选项卡所示频率范围内进行基于协方差的随机子空间识别。 ¦ Kovarianzbasierte stochastische Unterraumidentifikation im Frequenzbereich des Reiters FDD.
The highest order is from 4 to {0} ¦ Orde tertinggi dari 4 sampai {0} ¦ 最高阶次为 4 到 {0} ¦ Die höchste Ordnung liegt zwischen 4 und {0}
Block rows: 0 or more ¦ Block rows: 0 atau lebih ¦ 块行数：0 或更大 ¦ Blockzeilen: 0 oder mehr
The frequency and damping limits are above 0 ¦ Batas frekuensi dan redaman di atas 0 ¦ 频率和阻尼限值必须大于 0 ¦ Die Frequenz- und Dämpfungsgrenzen liegen über 0
The MAC level is between 0 and 1 ¦ Level MAC antara 0 dan 1 ¦ MAC 水平在 0 与 1 之间 ¦ Der MAC-Wert liegt zwischen 0 und 1
Orders: 0 or more ¦ Orde: 0 atau lebih ¦ 阶次：0 或更大 ¦ Ordnungen: 0 oder mehr
Defaults ¦ Bawaan ¦ 默认值 ¦ Standardwerte
No SSI-COV modes yet: press Run SSI-COV ¦ Belum ada mode SSI-COV: tekan Jalankan SSI-COV ¦ 尚无 SSI-COV 模态：请按“运行 SSI-COV” ¦ Noch keine SSI-COV-Moden: SSI-COV ausführen
{0} SSI-COV mode{1} in the Modes tab ¦ {0} mode SSI-COV di tab Mode ¦ 模态选项卡中已有 {0} 阶 SSI-COV 模态 ¦ {0} SSI-COV-Mode(n) im Reiter Moden
The channels are still being read – try again in a moment ¦ Kanal masih dibaca – coba lagi sebentar lagi ¦ 仍在读取通道 – 请稍后再试 ¦ Die Kanäle werden noch gelesen – gleich noch einmal versuchen
Identify modes ¦ Identifikasi mode ¦ 识别模态 ¦ Moden bestimmen
Find the peaks in the frequency range shown in the FDD tab, then estimate each mode's natural frequency and damping (Enhanced FDD) ¦ Cari puncak dalam rentang frekuensi yang ditampilkan di tab FDD, lalu perkirakan frekuensi alami dan redaman setiap mode (Enhanced FDD) ¦ 在 FDD 选项卡所示频率范围内查找峰值，然后估计每阶模态的固有频率和阻尼（增强 FDD） ¦ Die Spitzen im Frequenzbereich des Reiters FDD suchen, dann Eigenfrequenz und Dämpfung jeder Mode schätzen (Enhanced FDD)
+ Current ¦ + Saat ini ¦ + 当前 ¦ + Aktuelle
Add the mode at the frequency being animated (pick it in the FDD tab) ¦ Tambah mode pada frekuensi yang sedang dianimasikan (pilih di tab FDD) ¦ 添加正在动画显示频率处的模态（在 FDD 选项卡中选取） ¦ Die Mode bei der gerade animierten Frequenz hinzufügen (im Reiter FDD wählen)
Frequency resolution, MAC level and correlation range of the damping estimate ¦ Resolusi frekuensi, level MAC, dan rentang korelasi estimasi redaman ¦ 阻尼估计的频率分辨率、MAC 水平和相关范围 ¦ Frequenzauflösung, MAC-Wert und Korrelationsbereich der Dämpfungsschätzung
Copy the table (tab-separated, for Excel or Word) ¦ Salin tabel (dipisah tab, untuk Excel atau Word) ¦ 复制表格（制表符分隔，用于 Excel 或 Word） ¦ Tabelle kopieren (durch Tabulator getrennt, für Excel oder Word)
Save modes, MAC matrix, mode shapes and settings as an Excel workbook (.xlsx) ¦ Simpan mode, matriks MAC, bentuk mode, dan pengaturan sebagai buku kerja Excel (.xlsx) ¦ 将模态、MAC 矩阵、振型和设置保存为 Excel 工作簿（.xlsx） ¦ Moden, MAC-Matrix, Eigenformen und Einstellungen als Excel-Arbeitsmappe (.xlsx) speichern
Press "Identify modes" (or ▶ Run) to estimate the natural frequency and damping of each peak of the FDD tab. Zoom the FDD plot first to limit the range. The SSI-COV tab finds modes another way and can put them here. ¦ Tekan "Identifikasi mode" (atau ▶ Jalankan) untuk memperkirakan frekuensi alami dan redaman setiap puncak di tab FDD. Zoom plot FDD dulu untuk membatasi rentang. Tab SSI-COV mencari mode dengan cara lain dan dapat menaruhnya di sini. ¦ 按“识别模态”（或 ▶ 运行）估计 FDD 选项卡中每个峰值的固有频率和阻尼。请先缩放 FDD 图以限定范围。SSI-COV 选项卡以另一种方式查找模态，并可将其放到这里。 ¦ „Moden bestimmen“ (oder ▶ Ausführen) klicken, um Eigenfrequenz und Dämpfung jeder Spitze im Reiter FDD zu schätzen. Zuerst das FDD-Diagramm zoomen, um den Bereich einzugrenzen. Der Reiter SSI-COV findet Moden auf andere Weise und kann sie hierher übernehmen.
EFDD: {0}{1} channels · {2} s at {3} Hz · Δf {4} Hz ({5} segments of {6}) ¦ EFDD: {0}{1} kanal · {2} s pada {3} Hz · Δf {4} Hz ({5} segmen dari {6}) ¦ EFDD：{0}{1} 个通道 · {2} s，{3} Hz · Δf {4} Hz（{5} 段，每段 {6}） ¦ EFDD: {0}{1} Kanäle · {2} s bei {3} Hz · Δf {4} Hz ({5} Segmente zu {6})
EFDD: {0} setups, {1} channels · {2} s at {3} Hz · Δf {4} Hz ({5} segments of {6}) ¦ EFDD: {0} setup, {1} kanal · {2} s pada {3} Hz · Δf {4} Hz ({5} segmen dari {6}) ¦ EFDD：{0} 个测量组，{1} 个通道 · {2} s，{3} Hz · Δf {4} Hz（{5} 段，每段 {6}） ¦ EFDD: {0} Setups, {1} Kanäle · {2} s bei {3} Hz · Δf {4} Hz ({5} Segmente zu {6})
{0} · from {1} – press Identify modes to update ¦ {0} · dari {1}; tekan Identifikasi mode untuk memperbarui ¦ {0} · 来自 {1}；请按“识别模态”更新 ¦ {0} · vom {1}; zum Aktualisieren Moden bestimmen
SSI-COV: {0}{1} channels ({2} as references) · {3} s at {4} Hz · {5} block rows · orders {6} to {7} ¦ SSI-COV: {0}{1} kanal ({2} sebagai referensi) · {3} s pada {4} Hz · {5} block rows · orde {6} sampai {7} ¦ SSI-COV：{0}{1} 个通道（{2} 个作为参考）· {3} s，{4} Hz · {5} 块行 · 阶次 {6} 到 {7} ¦ SSI-COV: {0}{1} Kanäle ({2} als Referenzen) · {3} s bei {4} Hz · {5} Blockzeilen · Ordnungen {6} bis {7}
SSI-COV: setup {0}, {1} channels ({2} as references) · {3} s at {4} Hz · {5} block rows · orders {6} to {7} ¦ SSI-COV: setup {0}, {1} kanal ({2} sebagai referensi) · {3} s pada {4} Hz · {5} block rows · orde {6} sampai {7} ¦ SSI-COV：测量组 {0}，{1} 个通道（{2} 个作为参考）· {3} s，{4} Hz · {5} 块行 · 阶次 {6} 到 {7} ¦ SSI-COV: Setup {0}, {1} Kanäle ({2} als Referenzen) · {3} s bei {4} Hz · {5} Blockzeilen · Ordnungen {6} bis {7}
{0} · from {1}; run the SSI-COV tab again to update ¦ {0} · dari {1}; jalankan lagi tab SSI-COV untuk memperbarui ¦ {0} · 来自 {1}；请再次运行 SSI-COV 选项卡以更新 ¦ {0} · vom {1}; zum Aktualisieren den Reiter SSI-COV erneut ausführen
SSI-COV fits no correlation: see the number of stable orders in the Method column ¦ SSI-COV tidak mencocokkan korelasi: lihat jumlah orde stabil di kolom Metode ¦ SSI-COV 不拟合相关函数：请查看“方法”列中的稳定阶次数 ¦ SSI-COV passt keine Korrelation an: siehe die Zahl stabiler Ordnungen in der Spalte Methode
{0} extremes of the correlation, fitted with R² {1}; bell of {2} bins ({3} – {4} Hz) ¦ {0} ekstrem korelasi, dicocokkan dengan R² {1}; lonceng {2} bin ({3} – {4} Hz) ¦ 相关函数的 {0} 个极值，拟合 R² {1}；钟形区 {2} 个频点（{3} – {4} Hz） ¦ {0} Extrema der Korrelation, angepasst mit R² {1}; Glocke aus {2} Bins ({3} – {4} Hz)
Remove this mode ¦ Hapus mode ini ¦ 删除此模态 ¦ Diese Mode entfernen
Setup {0}: {1} Hz, {2} ¦ Setup {0}: {1} Hz, {2} ¦ 测量组 {0}：{1} Hz，{2} ¦ Setup {0}: {1} Hz, {2}
SSI-COV: stable at {0} model orders{1} ¦ SSI-COV: stabil di {0} orde model{1} ¦ SSI-COV：在 {0} 个模型阶次上稳定{1} ¦ SSI-COV: stabil bei {0} Modellordnungen{1}
Enhanced FDD on the peak of the first singular value at {0} Hz ¦ Enhanced FDD pada puncak nilai singular pertama di {0} Hz ¦ 在 {0} Hz 处第一奇异值峰值上的增强 FDD ¦ Enhanced FDD an der Spitze des ersten Singulärwerts bei {0} Hz
Method ¦ Metode ¦ 方法 ¦ Methode
Fit R² ¦ R² pencocokan ¦ 拟合 R² ¦ R² der Anpassung
Click to animate this mode ¦ Klik untuk menganimasikan mode ini ¦ 单击以显示此模态的动画 ¦ Klicken, um diese Mode zu animieren
Mean of the setups (damping: ± spread between them); shapes combined through the shared DOFs ¦ Rata-rata setup (redaman: ± sebaran antar-setup); bentuk digabung melalui DOF bersama ¦ 各测量组的平均值（阻尼：± 组间离散）；振型通过共享自由度组合 ¦ Mittelwert der Setups (Dämpfung: ± Streuung zwischen ihnen); Formen über die gemeinsamen FHG verbunden
⚠ Setup {0} shares no DOF with the others and is left out of the shapes. ¦ ⚠ Setup {0} tidak berbagi DOF dengan yang lain dan diabaikan dari bentuk mode. ¦ ⚠ 测量组 {0} 与其他组没有共享自由度，已从振型中排除。 ¦ ⚠ Setup {0} teilt keinen FHG mit den anderen und wird bei den Formen weggelassen.
⚠ The reference DOFs disagree between setups for some modes (MAC < 0.9): check the reference sensors' nodes and directions, or that the mode is seen in every setup. ¦ ⚠ DOF referensi tidak sesuai antar-setup untuk beberapa mode (MAC < 0.9): periksa node dan arah sensor referensi, atau apakah mode terlihat di setiap setup. ¦ ⚠ 某些模态的参考自由度在各测量组之间不一致（MAC < 0.9）：请检查参考传感器的节点和方向，或该模态是否在每个测量组中都能看到。 ¦ ⚠ Die Referenz-FHG stimmen bei einigen Moden zwischen den Setups nicht überein (MAC < 0,9): Knoten und Richtungen der Referenzsensoren prüfen, oder ob die Mode in jedem Setup sichtbar ist.
MAC between the mode shapes: 1 = the same shape, 0 = unrelated. High values away from the diagonal: modes that look alike (too few sensors, or one mode found twice). ¦ MAC antar-bentuk mode: 1 = bentuk sama, 0 = tidak berhubungan. Nilai tinggi di luar diagonal: mode yang mirip (sensor terlalu sedikit, atau satu mode ditemukan dua kali). ¦ 振型之间的 MAC：1 = 振型相同，0 = 无关。对角线以外的高值：模态相似（传感器太少，或同一模态被找到两次）。 ¦ MAC zwischen den Eigenformen: 1 = gleiche Form, 0 = unabhängig. Hohe Werte abseits der Diagonale: ähnlich aussehende Moden (zu wenige Sensoren oder eine Mode doppelt gefunden).
MAC matrix of the mode shapes ¦ Matriks MAC bentuk mode ¦ 振型 MAC 矩阵 ¦ MAC-Matrix der Eigenformen
Mode {0} comes from SSI-COV: its stabilization diagram is in the SSI-COV tab. ¦ Mode {0} berasal dari SSI-COV: diagram stabilisasinya ada di tab SSI-COV. ¦ 第 {0} 阶模态来自 SSI-COV：其稳定图位于 SSI-COV 选项卡中。 ¦ Mode {0} stammt aus SSI-COV: Ihr Stabilisierungsdiagramm ist im Reiter SSI-COV.
Press Identify modes to see the correlation functions. ¦ Tekan Identifikasi mode untuk melihat fungsi korelasi. ¦ 按“识别模态”查看相关函数。 ¦ Moden bestimmen klicken, um die Korrelationsfunktionen zu sehen.
Mode {0}{1}: correlation function (normalised); dots: the extremes fitted, dashed: the decay e^(−ζωt) ¦ Mode {0}{1}: fungsi korelasi (dinormalisasi); titik: ekstrem yang dicocokkan, putus-putus: peluruhan e^(−ζωt) ¦ 第 {0} 阶{1}：相关函数（归一化）；点：拟合的极值，虚线：衰减 e^(−ζωt) ¦ Mode {0}{1}: Korrelationsfunktion (normiert); Punkte: die angepassten Extrema, gestrichelt: der Abfall e^(−ζωt)
Model modes ¦ Mode model ¦ 模型模态 ¦ Modellmoden
Model modes… ¦ Mode model… ¦ 模型模态… ¦ Modellmoden…
Paste or open the natural frequencies and mode shapes of a model: MIDAS Civil result tables, or Node, Mode, UX, UY, UZ ¦ Tempel atau buka frekuensi alami dan bentuk mode suatu model: tabel hasil MIDAS Civil, atau Node, Mode, UX, UY, UZ ¦ 粘贴或打开模型的固有频率和振型：MIDAS Civil 结果表，或节点、模态、UX、UY、UZ ¦ Eigenfrequenzen und Eigenformen eines Modells einfügen oder öffnen: MIDAS-Civil-Ergebnistabellen oder Node, Mode, UX, UY, UZ
Remove ¦ Hapus ¦ 移除 ¦ Entfernen
Remove the model modes from this geometry ¦ Hapus mode model dari geometri ini ¦ 从此几何中移除模型模态 ¦ Die Modellmoden aus dieser Geometrie entfernen
Automatic pairs ¦ Pasangan otomatis ¦ 自动配对 ¦ Automatische Paare
Pair every measured mode with the model mode of the highest MAC again ¦ Pasangkan lagi setiap mode terukur dengan mode model ber-MAC tertinggi ¦ 重新将每阶实测模态与 MAC 最高的模型模态配对 ¦ Jede gemessene Mode wieder mit der Modellmode des höchsten MAC paaren
Compare the measured modes with those of a model: paste its eigenvalue table and its mode shapes (Node, Mode, UX, UY, UZ) from MIDAS Civil, or open them as a text file. The node numbers must be those of this geometry, as they are when it was opened from the MIDAS model. ¦ Bandingkan mode terukur dengan mode suatu model: tempel tabel nilai eigen dan bentuk modenya (Node, Mode, UX, UY, UZ) dari MIDAS Civil, atau buka sebagai berkas teks. Nomor node harus sama dengan geometri ini, seperti saat geometri dibuka dari model MIDAS. ¦ 将实测模态与模型模态比较：从 MIDAS Civil 粘贴其特征值表和振型（节点、模态、UX、UY、UZ），或作为文本文件打开。节点编号必须与此几何一致（从 MIDAS 模型打开几何时即是如此）。 ¦ Die gemessenen Moden mit denen eines Modells vergleichen: seine Eigenwerttabelle und Eigenformen (Node, Mode, UX, UY, UZ) aus MIDAS Civil einfügen oder als Textdatei öffnen. Die Knotennummern müssen die dieser Geometrie sein, wie beim Öffnen aus dem MIDAS-Modell.
{0} model mode{1}{2} · MAC over {3} of {4} DOFs ¦ {0} mode model{2} · MAC atas {3} dari {4} DOF ¦ {0} 阶模型模态{2} · MAC 基于 {4} 个自由度中的 {3} 个 ¦ {0} Modellmode(n){2} · MAC über {3} von {4} FHG
· not in the model: node {0}{1} ¦ · tidak ada di model: node {0}{1} ¦ · 模型中没有：节点 {0}{1} ¦ · nicht im Modell: Knoten {0}{1}
Animate model mode {0} ¦ Animasikan mode model {0} ¦ 显示模型模态 {0} 的动画 ¦ Modellmode {0} animieren
Identify the measured modes to compare them with the model. ¦ Identifikasi mode terukur untuk membandingkannya dengan model. ¦ 请识别实测模态以便与模型比较。 ¦ Die gemessenen Moden bestimmen, um sie mit dem Modell zu vergleichen.
⚠ No measured DOF is at a node of the model: the node numbers differ from those of this geometry, so the shapes cannot be compared. ¦ ⚠ Tidak ada DOF terukur pada node model: nomor node berbeda dari geometri ini, sehingga bentuk tidak dapat dibandingkan. ¦ ⚠ 没有实测自由度位于模型节点上：节点编号与此几何不同，因此无法比较振型。 ¦ ⚠ Kein gemessener FHG liegt an einem Knoten des Modells: Die Knotennummern unterscheiden sich von denen dieser Geometrie, daher lassen sich die Formen nicht vergleichen.
Chosen by you ¦ Dipilih oleh Anda ¦ 由您选择 ¦ Von Ihnen gewählt
Paired by the highest MAC (at least 0.5) ¦ Dipasangkan menurut MAC tertinggi (setidaknya 0.5) ¦ 按最高 MAC 配对（至少 0.5） ¦ Nach höchstem MAC gepaart (mindestens 0,5)
Model mode for measured mode {0} ¦ Mode model untuk mode terukur {0} ¦ 实测模态 {0} 对应的模型模态 ¦ Modellmode für gemessene Mode {0}
Model mode ¦ Mode model ¦ 模型模态 ¦ Modellmode
Model f ¦ f model ¦ 模型 f ¦ Modell-f
Diff. % ¦ Selisih % ¦ 差值 % ¦ Abw. %
Click to animate the measured mode ¦ Klik untuk menganimasikan mode terukur ¦ 单击以显示实测模态的动画 ¦ Klicken, um die gemessene Mode zu animieren
Measured modes and their model modes; Diff. = (measured − model) / model ¦ Mode terukur dan mode modelnya; Selisih = (terukur − model) / model ¦ 实测模态及其模型模态；差值 = (实测 − 模型) / 模型 ¦ Gemessene Moden und ihre Modellmoden; Abw. = (gemessen − Modell) / Modell
Model modes without a measured mode: {0}. Their MAC with every measured mode left free is below 0.5, as for a mode the sensors cannot see (a lateral mode with vertical sensors only). ¦ Mode model tanpa mode terukur: {0}. MAC-nya dengan setiap mode terukur yang tersisa di bawah 0.5, seperti mode yang tidak terlihat oleh sensor (mode lateral dengan sensor vertikal saja). ¦ 没有对应实测模态的模型模态：{0}。它们与所有剩余实测模态的 MAC 均低于 0.5，就像传感器看不到的模态（只有竖向传感器时的横向模态）。 ¦ Modellmoden ohne gemessene Mode: {0}. Ihr MAC mit jeder frei gebliebenen gemessenen Mode liegt unter 0,5, wie bei einer Mode, die die Sensoren nicht sehen (eine Quermode bei nur senkrechten Sensoren).
MAC between the measured modes (rows) and the model modes (columns): 1 = the same shape at the measured DOFs. Click a column heading to animate that model mode. ¦ MAC antara mode terukur (baris) dan mode model (kolom): 1 = bentuk sama pada DOF terukur. Klik judul kolom untuk menganimasikan mode model itu. ¦ 实测模态（行）与模型模态（列）之间的 MAC：1 = 在实测自由度上振型相同。单击列标题可显示该模型模态的动画。 ¦ MAC zwischen den gemessenen Moden (Zeilen) und den Modellmoden (Spalten): 1 = gleiche Form an den gemessenen FHG. Eine Spaltenüberschrift anklicken, um diese Modellmode zu animieren.
Model mode {0}, {1} Hz: click to animate ¦ Mode model {0}, {1} Hz: klik untuk menganimasikan ¦ 模型模态 {0}，{1} Hz：单击显示动画 ¦ Modellmode {0}, {1} Hz: klicken zum Animieren
MAC of the measured modes (rows) against the model modes (columns); the pairs are framed ¦ MAC mode terukur (baris) terhadap mode model (kolom); pasangan diberi bingkai ¦ 实测模态（行）与模型模态（列）的 MAC；配对已加框 ¦ MAC der gemessenen Moden (Zeilen) gegen die Modellmoden (Spalten); die Paare sind umrahmt
No modes found yet. The text needs a table with Node and UX, UY, UZ (with a Mode column, or a line "Mode 1" above each block), and one with Mode and a frequency (cycle/sec or Hz, rad/sec, or the period). ¦ Belum ada mode yang ditemukan. Teks memerlukan tabel dengan Node dan UX, UY, UZ (dengan kolom Mode, atau baris "Mode 1" di atas setiap blok), dan tabel dengan Mode dan frekuensi (cycle/sec atau Hz, rad/sec, atau periode). ¦ 尚未找到模态。文本需要一个含 Node 和 UX、UY、UZ 的表（带 Mode 列，或每块上方有“Mode 1”行），以及一个含 Mode 和频率（cycle/sec 或 Hz、rad/sec 或周期）的表。 ¦ Noch keine Moden gefunden. Der Text braucht eine Tabelle mit Node und UX, UY, UZ (mit einer Spalte Mode oder einer Zeile „Mode 1“ über jedem Block) und eine mit Mode und einer Frequenz (cycle/sec oder Hz, rad/sec oder die Periode).
{0} mode{1}{2}; shapes at {3} nodes, {4} of them in this geometry; {5} of {6} measured DOFs are at those nodes. ¦ {0} mode{2}; bentuk di {3} node, {4} di antaranya ada di geometri ini; {5} dari {6} DOF terukur berada di node tersebut. ¦ {0} 阶模态{2}；{3} 个节点有振型，其中 {4} 个在此几何中；{6} 个实测自由度中有 {5} 个位于这些节点。 ¦ {0} Mode(n){2}; Formen an {3} Knoten, {4} davon in dieser Geometrie; {5} von {6} gemessenen FHG liegen an diesen Knoten.
Paste the eigenvalue table (Mode and the frequency) and the mode shapes (Node, Mode, UX, UY, UZ) from the result tables of MIDAS Civil, or from a spreadsheet, or open them as a text file. Both may come one after the other. ¦ Tempel tabel nilai eigen (Mode dan frekuensi) dan bentuk mode (Node, Mode, UX, UY, UZ) dari tabel hasil MIDAS Civil, atau dari lembar kerja, atau buka sebagai berkas teks. Keduanya boleh berurutan. ¦ 从 MIDAS Civil 结果表或电子表格粘贴特征值表（Mode 和频率）和振型（Node、Mode、UX、UY、UZ），或作为文本文件打开。两者可以前后相接。 ¦ Die Eigenwerttabelle (Mode und Frequenz) und die Eigenformen (Node, Mode, UX, UY, UZ) aus den Ergebnistabellen von MIDAS Civil oder einer Tabellenkalkulation einfügen oder als Textdatei öffnen. Beide dürfen nacheinander kommen.
Tables ¦ Tabel ¦ 表格 ¦ Tabellen
e.g. MIDAS model, as built ¦ misalnya model MIDAS, terbangun ¦ 例如 MIDAS 模型，竣工状态 ¦ z. B. MIDAS-Modell, wie gebaut
Open file… ¦ Buka berkas… ¦ 打开文件… ¦ Datei öffnen…
No modes found in the text ¦ Tidak ada mode dalam teks ¦ 文本中未找到模态 ¦ Keine Moden im Text gefunden
Use these modes ¦ Pakai mode ini ¦ 使用这些模态 ¦ Diese Moden verwenden
Mode at {0} Hz (SSI-COV) · damping {1} ¦ Mode pada {0} Hz (SSI-COV) · redaman {1} ¦ {0} Hz 处的模态（SSI-COV）· 阻尼 {1} ¦ Mode bei {0} Hz (SSI-COV) · Dämpfung {1}
The spectra of the channels could not be calculated ¦ Spektrum kanal tidak dapat dihitung ¦ 无法计算通道频谱 ¦ Die Spektren der Kanäle konnten nicht berechnet werden
No clear peaks in the frequency range shown in the FDD tab ¦ Tidak ada puncak yang jelas dalam rentang frekuensi di tab FDD ¦ FDD 选项卡所示频率范围内没有明显峰值 ¦ Keine eindeutigen Spitzen im Frequenzbereich des Reiters FDD
Pick a frequency first: click a peak in the FDD tab ¦ Pilih frekuensi dulu: klik puncak di tab FDD ¦ 请先选择频率：在 FDD 选项卡中单击一个峰值 ¦ Zuerst eine Frequenz wählen: eine Spitze im Reiter FDD anklicken
Δf = {0} Hz (segments of {1} samples) ¦ Δf = {0} Hz (segmen {1} sampel) ¦ Δf = {0} Hz（每段 {1} 个样本） ¦ Δf = {0} Hz (Segmente zu {1} Abtastwerten)
Damping estimate (Enhanced FDD) ¦ Estimasi redaman (Enhanced FDD) ¦ 阻尼估计（增强 FDD） ¦ Dämpfungsschätzung (Enhanced FDD)
Each mode's bell around its peak is turned into a correlation function; its decay gives the damping, its zero crossings the frequency. ¦ Lonceng setiap mode di sekitar puncaknya diubah menjadi fungsi korelasi; peluruhannya memberi redaman, titik nolnya memberi frekuensi. ¦ 每阶模态峰值周围的钟形区被转换为相关函数；其衰减给出阻尼，其过零点给出频率。 ¦ Die Glocke jeder Mode um ihre Spitze wird zu einer Korrelationsfunktion; ihr Abfall ergibt die Dämpfung, ihre Nulldurchgänge die Frequenz.
fewer: finer frequency resolution (better for light damping), more: smoother curves ¦ lebih sedikit: resolusi frekuensi lebih halus (lebih baik untuk redaman kecil), lebih banyak: kurva lebih halus ¦ 越少：频率分辨率越细（适合小阻尼），越多：曲线越平滑 ¦ weniger: feinere Frequenzauflösung (besser bei geringer Dämpfung), mehr: glattere Kurven
MAC level of the bell ¦ Level MAC lonceng ¦ 钟形区的 MAC 水平 ¦ MAC-Wert der Glocke
the bins around a peak whose shape is at least this like the peak's ¦ bin di sekitar puncak yang bentuknya setidaknya semirip ini dengan bentuk puncak ¦ 峰值周围振型与峰值振型相似度至少达到此值的频点 ¦ die Bins um eine Spitze, deren Form mindestens so ähnlich wie die der Spitze ist
Fit correlation from ¦ Cocokkan korelasi dari ¦ 相关拟合起点 ¦ Korrelation anpassen von
down to ¦ hingga ¦ 降至 ¦ bis hinunter zu
the extremes of the normalised correlation used for the fit ¦ ekstrem korelasi ternormalisasi yang dipakai untuk pencocokan ¦ 用于拟合的归一化相关函数极值 ¦ die für die Anpassung verwendeten Extrema der normierten Korrelation
Correct for the analysis window (recommended) ¦ Koreksi untuk jendela analisis (disarankan) ¦ 校正分析窗的影响（推荐） ¦ Für das Analysefenster korrigieren (empfohlen)
At least one segment ¦ Setidaknya satu segmen ¦ 至少一段 ¦ Mindestens ein Segment
The MAC level is between 0.3 and 1 ¦ Level MAC antara 0.3 dan 1 ¦ MAC 水平在 0.3 与 1 之间 ¦ Der MAC-Wert liegt zwischen 0,3 und 1
The fit range runs from a higher to a lower level, between 0 and 1 ¦ Rentang pencocokan dari level lebih tinggi ke lebih rendah, antara 0 dan 1 ¦ 拟合范围从较高水平到较低水平，介于 0 与 1 之间 ¦ Der Anpassungsbereich läuft von einem höheren zu einem niedrigeren Wert zwischen 0 und 1
Modes updated with the new settings ¦ Mode diperbarui dengan pengaturan baru ¦ 已用新设置更新模态 ¦ Moden mit den neuen Einstellungen aktualisiert
{0} mode{1}: {2} ¦ {0} mode: {2} ¦ {0} 阶模态：{2} ¦ {0} Mode(n): {2}
No modes yet – press Identify modes ¦ Belum ada mode – tekan Identifikasi mode ¦ 尚无模态 – 请按“识别模态” ¦ Noch keine Moden – Moden bestimmen klicken
Mode table copied – paste it into Excel or Word ¦ Tabel mode disalin – tempel ke Excel atau Word ¦ 模态表已复制 – 可粘贴到 Excel 或 Word ¦ Modentabelle kopiert – in Excel oder Word einfügen
Grid ¦ Kisi ¦ 网格 ¦ Raster
Rectangle outline ¦ Garis tepi persegi ¦ 矩形轮廓 ¦ Rechteckumriss
Box ¦ Kotak ¦ 长方体 ¦ Quader
Circle ¦ Lingkaran ¦ 圆 ¦ Kreis
Cylinder ¦ Silinder ¦ 圆柱 ¦ Zylinder
Truncated cone ¦ Kerucut terpancung ¦ 截锥 ¦ Kegelstumpf
Beam ¦ Balok ¦ 梁 ¦ Balken
Plane ¦ Bidang ¦ 平面 ¦ Ebene
Nodes along the first axis ¦ Node sepanjang sumbu pertama ¦ 沿第一轴的节点数 ¦ Knoten entlang der ersten Achse
Nodes along the second axis ¦ Node sepanjang sumbu kedua ¦ 沿第二轴的节点数 ¦ Knoten entlang der zweiten Achse
Spacing along the first axis ¦ Jarak sepanjang sumbu pertama ¦ 沿第一轴的间距 ¦ Abstand entlang der ersten Achse
Spacing along the second axis ¦ Jarak sepanjang sumbu kedua ¦ 沿第二轴的间距 ¦ Abstand entlang der zweiten Achse
Length of the first side ¦ Panjang sisi pertama ¦ 第一边长度 ¦ Länge der ersten Seite
Length of the second side ¦ Panjang sisi kedua ¦ 第二边长度 ¦ Länge der zweiten Seite
Nodes along the first side ¦ Node sepanjang sisi pertama ¦ 沿第一边的节点数 ¦ Knoten entlang der ersten Seite
Nodes along the second side ¦ Node sepanjang sisi kedua ¦ 沿第二边的节点数 ¦ Knoten entlang der zweiten Seite
Length X ¦ Panjang X ¦ 长度 X ¦ Länge X
Length Y ¦ Panjang Y ¦ 长度 Y ¦ Länge Y
Length Z ¦ Panjang Z ¦ 长度 Z ¦ Länge Z
Nodes around ¦ Node mengelilingi ¦ 环向节点数 ¦ Knoten im Umfang
Radius ¦ Jari-jari ¦ 半径 ¦ Radius
Rings ¦ Cincin ¦ 环数 ¦ Ringe
Bottom radius ¦ Jari-jari bawah ¦ 底部半径 ¦ Unterer Radius
Top radius ¦ Jari-jari atas ¦ 顶部半径 ¦ Oberer Radius
Length ¦ Panjang ¦ 长度 ¦ Länge
Along ¦ Sepanjang ¦ 沿 ¦ Entlang
{0} – new nodes from {1} ¦ {0} – node baru mulai {1} ¦ {0} – 新节点从 {1} 开始 ¦ {0} – neue Knoten ab {1}
Origin X ¦ Titik asal X ¦ 原点 X ¦ Ursprung X
Origin Y ¦ Titik asal Y ¦ 原点 Y ¦ Ursprung Y
Origin Z ¦ Titik asal Z ¦ 原点 Z ¦ Ursprung Z
First node number ¦ Nomor node pertama ¦ 起始节点编号 ¦ Erste Knotennummer
Added {0} nodes, {1} lines, {2} surfaces ¦ {0} node, {1} garis, {2} bidang ditambahkan ¦ 已添加 {0} 个节点、{1} 条线、{2} 个面 ¦ {0} Knoten, {1} Linien, {2} Flächen hinzugefügt
Paste nodes ¦ Tempel node ¦ 粘贴节点 ¦ Knoten einfügen
One node per line: number, X, Y, Z and optionally a name (separated by tabs, spaces, commas or semicolons). Existing node numbers are replaced. ¦ Satu node per baris: nomor, X, Y, Z, dan opsional nama (dipisah tab, spasi, koma, atau titik koma). Nomor node yang sudah ada diganti. ¦ 每行一个节点：编号、X、Y、Z 以及可选的名称（以制表符、空格、逗号或分号分隔）。已有的节点编号会被替换。 ¦ Ein Knoten pro Zeile: Nummer, X, Y, Z und optional ein Name (getrennt durch Tabulatoren, Leerzeichen, Kommas oder Semikolons). Vorhandene Knotennummern werden ersetzt.
No "number, X, Y, Z" lines found ¦ Tidak ditemukan baris "nomor, X, Y, Z" ¦ 未找到“编号, X, Y, Z”行 ¦ Keine Zeilen „Nummer, X, Y, Z“ gefunden
Added {0} nodes ¦ {0} node ditambahkan ¦ 已添加 {0} 个节点 ¦ {0} Knoten hinzugefügt
There is no geometry to save yet ¦ Belum ada geometri untuk disimpan ¦ 还没有可保存的几何 ¦ Noch keine Geometrie zum Speichern
Save geometry ¦ Simpan geometri ¦ 保存几何 ¦ Geometrie speichern
{0} nodes, {1} lines, {2} surfaces{3}. ¦ {0} node, {1} garis, {2} bidang{3}. ¦ {0} 个节点、{1} 条线、{2} 个面{3}。 ¦ {0} Knoten, {1} Linien, {2} Flächen{3}.
OpenSig geometry (.osgeo) – opens again here, with the static nodes and the cylinder axis ¦ Geometri OpenSig (.osgeo) – terbuka lagi di sini, dengan node statis dan sumbu silinder ¦ OpenSig 几何（.osgeo）– 可在此重新打开，包含静止节点和圆柱轴线 ¦ OpenSig-Geometrie (.osgeo) – öffnet hier wieder, mit den festen Knoten und der Zylinderachse
Universal file (.unv) – for other modal analysis programs ¦ Berkas universal (.unv) – untuk program analisis modal lain ¦ 通用文件（.unv）– 用于其他模态分析程序 ¦ Universaldatei (.unv) – für andere Modalanalyseprogramme
Include the sensor layout (channel names, nodes, directions, references) ¦ Sertakan tata letak sensor (nama kanal, node, arah, referensi) ¦ 包含传感器布置（通道名称、节点、方向、参考） ¦ Sensoranordnung einschließen (Kanalnamen, Knoten, Richtungen, Referenzen)
Enter a file name ¦ Masukkan nama berkas ¦ 请输入文件名 ¦ Einen Dateinamen eingeben
Save ¦ Simpan ¦ 保存 ¦ Speichern
No nodes in {0} ¦ Tidak ada node di {0} ¦ {0} 中没有节点 ¦ Keine Knoten in {0}
Open geometry – {0} ¦ Buka geometri – {0} ¦ 打开几何 – {0} ¦ Geometrie öffnen – {0}
{0} nodes, {1} lines, {2} surfaces. ¦ {0} node, {1} garis, {2} bidang. ¦ {0} 个节点、{1} 条线、{2} 个面。 ¦ {0} Knoten, {1} Linien, {2} Flächen.
Open ¦ Buka ¦ 打开 ¦ Öffnen
{0}: {1} nodes, {2} lines, {3} surfaces ¦ {0}: {1} node, {2} garis, {3} bidang ¦ {0}：{1} 个节点、{2} 条线、{3} 个面 ¦ {0}: {1} Knoten, {2} Linien, {3} Flächen
· channels found by name: {0} of {1} ¦ · kanal ditemukan berdasarkan nama: {0} dari {1} ¦ · 按名称找到的通道：{1} 个中的 {0} 个 ¦ · Kanäle nach Namen gefunden: {0} von {1}
(skipped: {0}{1}) ¦ (dilewati: {0}{1}) ¦ （已跳过：{0}{1}） ¦ (übersprungen: {0}{1})
The model ¦ Model ¦ 模型 ¦ Das Modell
Replace the current model ¦ Ganti model saat ini ¦ 替换当前模型 ¦ Das aktuelle Modell ersetzen
Add to the current model (nodes with the same number are replaced) ¦ Tambahkan ke model saat ini (node dengan nomor sama diganti) ¦ 添加到当前模型（编号相同的节点会被替换） ¦ Zum aktuellen Modell hinzufügen (Knoten mit gleicher Nummer werden ersetzt)
{0} nodes · {1} elements: {2} beams, trusses and cables, {3} plates{4} ¦ {0} node · {1} elemen: {2} balok, rangka, dan kabel, {3} pelat{4} ¦ {0} 个节点 · {1} 个单元：{2} 个梁、桁架和索，{3} 个板{4} ¦ {0} Knoten · {1} Elemente: {2} Balken, Fachwerkstäbe und Seile, {3} Platten{4}
· {0} structure groups ¦ · {0} grup struktur ¦ · {0} 个结构组 ¦ · {0} Strukturgruppen
· not used: {0} ¦ · tidak dipakai: {0} ¦ · 未使用：{0} ¦ · nicht verwendet: {0}
Take ¦ Ambil ¦ 选取 ¦ Übernehmen
The whole model ¦ Seluruh model ¦ 整个模型 ¦ Das ganze Modell
Only the structure groups ticked below ¦ Hanya grup struktur yang dicentang di bawah ¦ 仅下方勾选的结构组 ¦ Nur die unten angekreuzten Strukturgruppen
{0} – {1} elements, {2} nodes ¦ {0} – {1} elemen, {2} node ¦ {0} – {1} 个单元，{2} 个节点 ¦ {0} – {1} Elemente, {2} Knoten
Elements ¦ Elemen ¦ 单元 ¦ Elemente
Beams, trusses and cables as lines ({0}) ¦ Balok, rangka, dan kabel sebagai garis ({0}) ¦ 梁、桁架和索作为线（{0}） ¦ Balken, Fachwerkstäbe und Seile als Linien ({0})
Plates and walls as surfaces ({0}) ¦ Pelat dan dinding sebagai bidang ({0}) ¦ 板和墙作为面（{0}） ¦ Platten und Wände als Flächen ({0})
Solids as their outer faces ({0}) ¦ Solid sebagai permukaan luarnya ({0}) ¦ 实体作为其外表面（{0}） ¦ Volumen als ihre Außenflächen ({0})
Also nodes without elements ¦ Juga node tanpa elemen ¦ 也包括没有单元的节点 ¦ Auch Knoten ohne Elemente
Elastic and rigid links as lines ({0}) ¦ Tautan elastis dan kaku sebagai garis ({0}) ¦ 弹性连接和刚性连接作为线（{0}） ¦ Elastische und starre Verbindungen als Linien ({0})
they connect the parts – bearings, parapets – so the unmeasured nodes move together ¦ tautan ini menghubungkan bagian-bagian – perletakan, parapet – sehingga node yang tidak diukur bergerak bersama ¦ 它们连接各部分（支承、栏杆），使未测量节点一起运动 ¦ sie verbinden die Teile – Lager, Brüstungen –, sodass sich die nicht gemessenen Knoten gemeinsam bewegen
Supports as static nodes ({0}) ¦ Tumpuan sebagai node statis ({0}) ¦ 支座作为静止节点（{0}） ¦ Auflager als feste Knoten ({0})
the fixed translations of the supports (*CONSTRAINT) hold still ¦ translasi tumpuan yang dikekang (*CONSTRAINT) tetap diam ¦ 支座的固定平动（*CONSTRAINT）保持不动 ¦ die festgehaltenen Verschiebungen der Auflager (*CONSTRAINT) bleiben in Ruhe
Coordinates ¦ Koordinat ¦ 坐标 ¦ Koordinaten
Length unit of the model ¦ Satuan panjang model ¦ 模型的长度单位 ¦ Längeneinheit des Modells
from the file ¦ dari berkas ¦ 来自文件 ¦ aus der Datei
· the model measures {0} in it · converted to metres ¦ · ukuran model {0} dalam satuan itu · dikonversi ke meter ¦ · 模型在此单位下尺寸为 {0} · 已换算为米 ¦ · das Modell misst darin {0} · in Meter umgerechnet
Open MIDAS Civil model – {0} ¦ Buka model MIDAS Civil – {0} ¦ 打开 MIDAS Civil 模型 – {0} ¦ MIDAS-Civil-Modell öffnen – {0}
Its nodes and elements become the geometry. For a sensor layout, take the structure groups you measure on. ¦ Node dan elemennya menjadi geometri. Untuk tata letak sensor, ambil grup struktur tempat Anda mengukur. ¦ 其节点和单元成为几何。对于传感器布置，请选取您测量的结构组。 ¦ Seine Knoten und Elemente werden zur Geometrie. Für eine Sensoranordnung die Strukturgruppen übernehmen, an denen Sie messen.
Supports are read from the .mct text file only: make them static in the Static tab afterwards. ¦ Tumpuan hanya dibaca dari berkas teks .mct: jadikan statis di tab Statis setelahnya. ¦ 支座只从 .mct 文本文件读取：之后请在“静止”选项卡中将其设为静止。 ¦ Auflager werden nur aus der .mct-Textdatei gelesen: sie danach im Reiter Fest festlegen.
Tick at least one structure group ¦ Centang setidaknya satu grup struktur ¦ 请至少勾选一个结构组 ¦ Mindestens eine Strukturgruppe ankreuzen
Choose what to take ¦ Pilih apa yang diambil ¦ 请选择要选取的内容 ¦ Wählen, was übernommen wird
Nothing to take with these choices ¦ Tidak ada yang diambil dengan pilihan ini ¦ 按这些选择没有可选取的内容 ¦ Mit dieser Auswahl gibt es nichts zu übernehmen
{0}: {1} nodes, {2} lines, {3} surfaces{4}, in metres ¦ {0}: {1} node, {2} garis, {3} bidang{4}, dalam meter ¦ {0}：{1} 个节点、{2} 条线、{3} 个面{4}，单位为米 ¦ {0}: {1} Knoten, {2} Linien, {3} Flächen{4}, in Metern
· node numbers hidden (Show ▾ to show them) ¦ · nomor node disembunyikan (Tampilkan ▾ untuk menampilkannya) ¦ · 节点编号已隐藏（“显示 ▾”可显示） ¦ · Knotennummern ausgeblendet (Anzeigen ▾ zeigt sie)
· a large model: the editor is slower – the structure groups you measure on are often enough ¦ · model besar: penyunting lebih lambat – grup struktur tempat Anda mengukur sering kali sudah cukup ¦ · 模型较大：编辑器较慢 – 通常只需您测量的结构组 ¦ · ein großes Modell: Der Editor ist langsamer – die Strukturgruppen, an denen Sie messen, reichen oft
The model has no nodes yet: generate, draw, paste or open a geometry first ¦ Model belum memiliki node: buat, gambar, tempel, atau buka geometri dulu ¦ 模型还没有节点：请先生成、绘制、粘贴或打开几何 ¦ Das Modell hat noch keine Knoten: zuerst eine Geometrie erzeugen, zeichnen, einfügen oder öffnen
Assign the measured channels to nodes in the DOFs tab first (Auto assign… helps) ¦ Tetapkan dulu kanal terukur ke node di tab DOF (Tetapkan otomatis… membantu) ¦ 请先在“自由度”选项卡中将测量通道分配到节点（“自动分配…”可帮忙） ¦ Zuerst die gemessenen Kanäle im Reiter FHG Knoten zuordnen (Automatisch zuordnen… hilft)
No channel is both open and assigned to a node – check the DOFs tab ¦ Tidak ada kanal yang terbuka sekaligus ditetapkan ke node – periksa tab DOF ¦ 没有既已打开又已分配到节点的通道 – 请检查“自由度”选项卡 ¦ Kein Kanal ist sowohl offen als auch einem Knoten zugeordnet – Reiter FHG prüfen
{0} channel{1} no node ({2}{3}) ¦ {0} kanal tanpa node ({2}{3}) ¦ {0} 个通道没有节点（{2}{3}） ¦ {0} Kanal/Kanäle ohne Knoten ({2}{3})
{0} channel window{1} closed ¦ {0} jendela kanal tertutup ¦ {0} 个通道窗口已关闭 ¦ {0} Kanalfenster geschlossen
Model: {0} nodes, {1} lines, {2} surfaces, {3} channels. ¦ Model: {0} node, {1} garis, {2} bidang, {3} kanal. ¦ 模型：{0} 个节点、{1} 条线、{2} 个面、{3} 个通道。 ¦ Modell: {0} Knoten, {1} Linien, {2} Flächen, {3} Kanäle.
No clear modes found. ¦ Tidak ada mode yang jelas ditemukan. ¦ 未找到明确的模态。 ¦ Keine eindeutigen Moden gefunden.
Geometry: generate, draw or open the model, assign channels in DOFs (Auto assign…), then press ▶ Run ¦ Geometri: buat, gambar, atau buka model, tetapkan kanal di DOF (Tetapkan otomatis…), lalu tekan ▶ Jalankan ¦ 几何：生成、绘制或打开模型，在“自由度”中分配通道（自动分配…），然后按 ▶ 运行 ¦ Geometrie: Modell erzeugen, zeichnen oder öffnen, Kanäle unter FHG zuordnen (Automatisch zuordnen…), dann ▶ Ausführen
Bridge deck – geometry and mode shapes ¦ Lantai jembatan – geometri dan bentuk mode ¦ 桥面 – 几何和振型 ¦ Brückenfahrbahn – Geometrie und Eigenformen
Bridge deck: 10 vertical accelerometers, 5 min of ambient vibration. Press ▶ Run to see the finished model with its four modes. ¦ Lantai jembatan: 10 akselerometer vertikal, 5 menit getaran ambien. Tekan ▶ Jalankan untuk melihat model jadi dengan empat modenya. ¦ 桥面：10 个竖向加速度计，5 分钟环境振动。按 ▶ 运行查看完成的模型及其四阶模态。 ¦ Brückenfahrbahn: 10 senkrechte Beschleunigungsaufnehmer, 5 min Umgebungsschwingung. ▶ Ausführen zeigt das fertige Modell mit seinen vier Moden.
Bridge deck – roving test (2 setups) ¦ Lantai jembatan – uji bergilir (2 setup) ¦ 桥面 – 移动测点试验（2 个测量组） ¦ Brückenfahrbahn – Roving-Test (2 Setups)
Roving test: 6 sensors in 2 setups (left and right column); the 2 at 10 m stay as references. Press ▶ Run – the setups are combined into full mode shapes. ¦ Uji bergilir: 6 sensor dalam 2 setup (kolom kiri dan kanan); 2 sensor di 10 m tetap sebagai referensi. Tekan ▶ Jalankan – setup digabung menjadi bentuk mode lengkap. ¦ 移动测点试验：2 个测量组共 6 个传感器（左列和右列）；10 m 处的 2 个作为参考保持不动。按 ▶ 运行 – 各测量组组合成完整振型。 ¦ Roving-Test: 6 Sensoren in 2 Setups (linke und rechte Spalte); die 2 bei 10 m bleiben als Referenzen. ▶ Ausführen – die Setups werden zu vollständigen Eigenformen verbunden.
Deck model ¦ Model lantai ¦ 桥面模型 ¦ Fahrbahnmodell
Bridge deck with a model of it: the Modes tab pairs the measured modes with the model modes by MAC and gives the frequency difference. Model mode 3 is lateral: the vertical sensors cannot see it. ¦ Lantai jembatan dengan modelnya: tab Mode memasangkan mode terukur dengan mode model menurut MAC dan memberi selisih frekuensi. Mode model 3 adalah lateral: sensor vertikal tidak dapat melihatnya. ¦ 桥面及其模型：模态选项卡按 MAC 将实测模态与模型模态配对，并给出频率差。模型模态 3 为横向：竖向传感器看不到它。 ¦ Brückenfahrbahn mit einem Modell: Der Reiter Moden paart die gemessenen Moden per MAC mit den Modellmoden und gibt den Frequenzunterschied an. Modellmode 3 ist eine Quermode: Die senkrechten Sensoren sehen sie nicht.
Geometry and mode shapes (ODS / FDD)… ¦ Geometri dan bentuk mode (ODS / FDD)… ¦ 几何和振型（ODS / FDD）… ¦ Geometrie und Eigenformen (ODS / FDD)…
Geometry and mode shapes (ODS / FDD) ¦ Geometri dan bentuk mode (ODS / FDD) ¦ 几何和振型（ODS / FDD） ¦ Geometrie und Eigenformen (ODS / FDD)
Bridge deck: ambient vibration and mode shapes ¦ Lantai jembatan: getaran ambien dan bentuk mode ¦ 桥面：环境振动和振型 ¦ Brückenfahrbahn: Umgebungsschwingung und Eigenformen
Bridge deck: roving test in 2 setups ¦ Lantai jembatan: uji bergilir dalam 2 setup ¦ 桥面：2 个测量组的移动测点试验 ¦ Brückenfahrbahn: Roving-Test in 2 Setups
Bridge deck: measured modes against a model ¦ Lantai jembatan: mode terukur dibandingkan model ¦ 桥面：实测模态与模型对比 ¦ Brückenfahrbahn: gemessene Moden gegen ein Modell
Geometry with the selected signals ¦ Geometri dengan sinyal terpilih ¦ 使用所选信号的几何 ¦ Geometrie mit den gewählten Signalen
Edit model ¦ Edit model ¦ 编辑模型 ¦ Modell bearbeiten
Run model ¦ Jalankan model ¦ 运行模型 ¦ Modell ausführen
Open geometry… ¦ Buka geometri… ¦ 打开几何… ¦ Geometrie öffnen…
Save geometry… ¦ Simpan geometri… ¦ 保存几何… ¦ Geometrie speichern…
Record animation… ¦ Rekam animasi… ¦ 录制动画… ¦ Animation aufnehmen…
Reset view ¦ Atur ulang tampilan ¦ 重置视图 ¦ Ansicht zurücksetzen
# the caption under the 3D view: pieces joined by " · ", each translated by itself
ODS at {0} Hz ¦ ODS pada {0} Hz ¦ {0} Hz 处的 ODS ¦ ODS bei {0} Hz
Mode {0} of {1} ¦ Mode {0} dari {1} ¦ 第 {0} 阶，共 {1} 阶 ¦ Mode {0} von {1}
damping {0} % ¦ redaman {0} % ¦ 阻尼 {0} % ¦ Dämpfung {0} %
phase {0}° ¦ fase {0}° ¦ 相位 {0}° ¦ Phase {0}°
sweeping ¦ sapuan frekuensi ¦ 频率扫描中 ¦ Frequenzdurchlauf
0° (solid) and 180° (orange) ¦ 0° (padat) dan 180° (oranye) ¦ 0°（实线）和 180°（橙色） ¦ 0° (durchgezogen) und 180° (orange)
Model mode {0} at {1} Hz ({2}) ¦ Mode model {0} pada {1} Hz ({2}) ¦ 模型模态 {0}，{1} Hz（{2}） ¦ Modellmode {0} bei {1} Hz ({2})
Model mode {0} at {1} Hz ¦ Mode model {0} pada {1} Hz ¦ 模型模态 {0}，{1} Hz ¦ Modellmode {0} bei {1} Hz
Model mode {0} ¦ Mode model {0} ¦ 模型模态 {0} ¦ Modellmode {0}
now {0} at node {1} ¦ sekarang {0} di node {1} ¦ 当前 {0}，位于节点 {1} ¦ jetzt {0} an Knoten {1}
largest {0} at node {1}, t = {2} s ¦ terbesar {0} di node {1}, t = {2} s ¦ 最大 {0}，位于节点 {1}，t = {2} s ¦ größte {0} an Knoten {1}, t = {2} s
high-pass {0} Hz ¦ high-pass {0} Hz ¦ 高通 {0} Hz ¦ Hochpass {0} Hz
time domain, at rest {0} s at the start and {1} s at the end ¦ domain waktu, diam {0} s di awal dan {1} s di akhir ¦ 时域，开头静止 {0} s，结尾静止 {1} s ¦ Zeitbereich, in Ruhe {0} s am Anfang und {1} s am Ende
⚠ no unit of motion: taken as m/s² ¦ ⚠ tanpa satuan gerak: dianggap m/s² ¦ ⚠ 无运动单位：按 m/s² 处理 ¦ ⚠ keine Bewegungseinheit: als m/s² angenommen
● Recording… {0} ¦ ● Merekam… {0} ¦ ● 正在录制… {0} ¦ ● Aufnahme… {0}
Snap {0} ¦ Snap {0} ¦ 吸附 {0} ¦ Einrasten {0}
Preview: {0} ¦ Pratinjau: {0} ¦ 预览：{0} ¦ Vorschau: {0}
Ref ¦ Ref ¦ 参考 ¦ Ref.
spread: ±{0} % ¦ sebaran: ±{0} % ¦ 离散：±{0} % ¦ Streuung: ±{0} %
, frequency spread ±{0} Hz ¦ , sebaran frekuensi ±{0} Hz ¦ ，频率离散 ±{0} Hz ¦ , Frequenzstreuung ±{0} Hz
# put together at run time from pieces of code (test/i18n.test.js does not look for these in the code as a whole)
Mode shape at {0} Hz ¦ Bentuk mode pada {0} Hz ¦ {0} Hz 处的振型 ¦ Eigenform bei {0} Hz
high-pass {0} Hz, low-pass {1} Hz ¦ high-pass {0} Hz, low-pass {1} Hz ¦ 高通 {0} Hz，低通 {1} Hz ¦ Hochpass {0} Hz, Tiefpass {1} Hz
time domain, at rest {0} s at the start and {1} s at the end, low-pass {2} Hz ¦ domain waktu, diam {0} s di awal dan {1} s di akhir, low-pass {2} Hz ¦ 时域，开头静止 {0} s，结尾静止 {1} s，低通 {2} Hz ¦ Zeitbereich, in Ruhe {0} s am Anfang und {1} s am Ende, Tiefpass {2} Hz
{0} – {1} Hz (whole range) ¦ {0} – {1} Hz (seluruh rentang) ¦ {0} – {1} Hz（全范围） ¦ {0} – {1} Hz (ganzer Bereich)
Adding points in the {0} plane at {1} = {2} (select a node to use its plane) ¦ Menambah titik di bidang {0} pada {1} = {2} (pilih node untuk memakai bidangnya) ¦ 在 {0} 平面（{1} = {2}）上添加点（选择一个节点可使用其平面） ¦ Punkte hinzufügen in der Ebene {0} bei {1} = {2} (einen Knoten wählen, um seine Ebene zu verwenden)
Moving points in the {0} plane at {1} = {2} ¦ Memindah titik di bidang {0} pada {1} = {2} ¦ 在 {0} 平面（{1} = {2}）上移动点 ¦ Punkte verschieben in der Ebene {0} bei {1} = {2}
Mean of the setups (damping: ± spread between them); shapes combined through the shared DOFs – their agreement (MAC) {0} at worst (1 = perfect). Point at a damping value for each setup. ¦ Rata-rata setup (redaman: ± sebaran antar-setup); bentuk digabung melalui DOF bersama, dengan kesesuaian (MAC) terburuk {0} (1 = sempurna). Arahkan kursor ke nilai redaman untuk melihat tiap setup. ¦ 各测量组的平均值（阻尼：± 组间离散）；振型通过共享自由度组合，其一致性（MAC）最差为 {0}（1 = 完全一致）。将鼠标指向阻尼值可查看各测量组。 ¦ Mittelwert der Setups (Dämpfung: ± Streuung zwischen ihnen); Formen über die gemeinsamen FHG verbunden, ihre Übereinstimmung (MAC) im schlechtesten Fall {0} (1 = vollkommen). Auf einen Dämpfungswert zeigen, um jedes Setup zu sehen.
Mean of the setups (damping: ± spread between them); shapes combined through the shared DOFs (fewer than two shared DOFs: no check of the agreement). Point at a damping value for each setup. ¦ Rata-rata setup (redaman: ± sebaran antar-setup); bentuk digabung melalui DOF bersama (kurang dari dua DOF bersama: kesesuaian tidak diperiksa). Arahkan kursor ke nilai redaman untuk melihat tiap setup. ¦ 各测量组的平均值（阻尼：± 组间离散）；振型通过共享自由度组合（共享自由度少于两个：不检查一致性）。将鼠标指向阻尼值可查看各测量组。 ¦ Mittelwert der Setups (Dämpfung: ± Streuung zwischen ihnen); Formen über die gemeinsamen FHG verbunden (weniger als zwei gemeinsame FHG: keine Prüfung der Übereinstimmung). Auf einen Dämpfungswert zeigen, um jedes Setup zu sehen.
`);
