/* OpenSig interface texts of the Geometry window, part 1 (view, animation, deflection, nodes, DOFs, static nodes, FDD).
   English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
Copy ¦ Salin ¦ 复制 ¦ Kopieren
Excel… ¦ Excel… ¦ Excel… ¦ Excel…
Modes ¦ Mode ¦ 模态 ¦ Moden
Note ¦ Catatan ¦ 备注 ¦ Hinweis
Show all ¦ Tampilkan semua ¦ 全部显示 ¦ Alle anzeigen
Rename… ¦ Ganti nama… ¦ 重命名… ¦ Umbenennen…
Delete ¦ Hapus ¦ 删除 ¦ Löschen
From (Hz) ¦ Dari (Hz) ¦ 从 (Hz) ¦ Von (Hz)
Settings… ¦ Pengaturan… ¦ 设置… ¦ Einstellungen…
No animation ¦ Tanpa animasi ¦ 无动画 ¦ Keine Animation
Time (slow motion) ¦ Waktu (gerak lambat) ¦ 时间（慢动作） ¦ Zeit (Zeitlupe)
Deflection (from acceleration) ¦ Lendutan (dari percepatan) ¦ 挠度（由加速度） ¦ Durchbiegung (aus Beschleunigung)
ODS at a frequency ¦ ODS pada suatu frekuensi ¦ 某频率下的 ODS ¦ ODS bei einer Frequenz
Mode shape (FDD) ¦ Bentuk mode (FDD) ¦ 振型（FDD） ¦ Eigenform (FDD)
Model mode shape ¦ Bentuk mode model ¦ 模型振型 ¦ Eigenform des Modells
Identified mode shape ¦ Bentuk mode teridentifikasi ¦ 识别出的振型 ¦ Identifizierte Eigenform
1/1000 real time ¦ 1/1000 waktu nyata ¦ 1/1000 实时 ¦ 1/1000 Echtzeit
1/100 real time ¦ 1/100 waktu nyata ¦ 1/100 实时 ¦ 1/100 Echtzeit
1/10 real time ¦ 1/10 waktu nyata ¦ 1/10 实时 ¦ 1/10 Echtzeit
real time ¦ waktu nyata ¦ 实时 ¦ Echtzeit
Select / rotate ¦ Pilih / putar ¦ 选择 / 旋转 ¦ Auswählen / drehen
Add points ¦ Tambah titik ¦ 添加点 ¦ Punkte hinzufügen
Move points ¦ Pindahkan titik ¦ 移动点 ¦ Punkte verschieben
Draw lines ¦ Gambar garis ¦ 绘制线 ¦ Linien zeichnen
Draw surfaces ¦ Gambar bidang ¦ 绘制面 ¦ Flächen zeichnen
Iso ¦ Iso ¦ 等轴 ¦ Iso
Top ¦ Atas ¦ 顶视 ¦ Oben
Bottom ¦ Bawah ¦ 底视 ¦ Unten
Front ¦ Depan ¦ 前视 ¦ Vorne
Left ¦ Kiri ¦ 左视 ¦ Links
Right ¦ Kanan ¦ 右视 ¦ Rechts
radial (outwards from the cylinder axis) ¦ radial (keluar dari sumbu silinder) ¦ 径向（从圆柱轴线向外） ¦ radial (vom Zylinderachse nach außen)
tangential (around the cylinder axis) ¦ tangensial (mengelilingi sumbu silinder) ¦ 切向（绕圆柱轴线） ¦ tangential (um die Zylinderachse)
along the cylinder axis ¦ sepanjang sumbu silinder ¦ 沿圆柱轴线 ¦ entlang der Zylinderachse
Geometry ¦ Geometri ¦ 几何 ¦ Geometrie
The channels need one common, uniform sample rate ¦ Kanal-kanal memerlukan satu laju sampel bersama yang merata ¦ 各通道需要一个共同的均匀采样率 ¦ Die Kanäle brauchen eine gemeinsame, gleichmäßige Abtastrate
{0} nodes · {1} DOFs ¦ {0} node · {1} DOF ¦ {0} 个节点 · {1} 个自由度 ¦ {0} Knoten · {1} FHG
Assign channels in the DOFs tab ¦ Tetapkan kanal di tab DOF ¦ 请在“自由度”选项卡中分配通道 ¦ Kanäle im Reiter FHG zuordnen
No deflection to show ¦ Tidak ada lendutan untuk ditampilkan ¦ 没有可显示的挠度 ¦ Keine Durchbiegung anzuzeigen
t = {0} s · now {1} at {2} · largest {3} at {4}, t = {5} s ¦ t = {0} s · kini {1} di {2} · terbesar {3} di {4}, t = {5} s ¦ t = {0} s · 当前 {2} 处 {1} · 最大 {4} 处 {3}，t = {5} s ¦ t = {0} s · jetzt {1} bei {2} · größte {3} bei {4}, t = {5} s
Assign the acceleration channels in the DOFs tab first ¦ Tetapkan dulu kanal percepatan di tab DOF ¦ 请先在“自由度”选项卡中分配加速度通道 ¦ Zuerst die Beschleunigungskanäle im Reiter FHG zuordnen
Deflection from acceleration – {0} ¦ Lendutan dari percepatan – {0} ¦ 由加速度求挠度 – {0} ¦ Durchbiegung aus Beschleunigung – {0}
Each channel is integrated twice, over the visible part of the channels. Frequency domain: a high-pass removes what integration would turn into drift, and with it a slow (quasi-static) deflection – only the vibration remains. ¦ Setiap kanal diintegrasikan dua kali, pada bagian kanal yang terlihat. Domain frekuensi: high-pass menghapus apa yang akan menjadi drift akibat integrasi, beserta lendutan lambat (kuasi-statis) – hanya getaran yang tersisa. ¦ 每个通道在其可见部分上积分两次。频域：高通去除积分后会变成漂移的成分，同时去除缓慢的（准静态）挠度 – 只保留振动。 ¦ Jeder Kanal wird über seinen sichtbaren Teil zweimal integriert. Frequenzbereich: Ein Hochpass entfernt, was die Integration zu Drift machen würde, und mit ihm eine langsame (quasistatische) Durchbiegung – nur die Schwingung bleibt.
Time domain: step by step, corrected where the structure is at rest at the start and the end of the visible part, so the slow deflection of a vehicle crossing stays – zoom the channels to the crossing with some quiet before and after. ¦ Domain waktu: langkah demi langkah, dikoreksi pada saat struktur diam di awal dan akhir bagian yang terlihat, sehingga lendutan lambat akibat kendaraan melintas tetap ada – zoom kanal ke saat lintasan dengan sedikit waktu tenang sebelum dan sesudahnya. ¦ 时域：逐步积分，并在可见部分开始和结束时结构静止处进行校正，因此车辆通过时的缓慢挠度得以保留 – 请将通道缩放到车辆通过的时段，前后留一些静止时间。 ¦ Zeitbereich: Schritt für Schritt, korrigiert dort, wo das Bauwerk am Anfang und Ende des sichtbaren Teils in Ruhe ist, sodass die langsame Durchbiegung einer Fahrzeugüberfahrt bleibt – die Kanäle auf die Überfahrt mit etwas Ruhe davor und danach zoomen.
Unit of the channels ¦ Satuan kanal ¦ 通道单位 ¦ Einheit der Kanäle
From the windows: {0} ¦ Dari jendela: {0} ¦ 来自窗口：{0} ¦ Aus den Fenstern: {0}
From the windows ({0}): taken as m/s² ¦ Dari jendela ({0}): dianggap m/s² ¦ 来自窗口（{0}）：按 m/s² 处理 ¦ Aus den Fenstern ({0}): als m/s² angenommen
⏸ Pause ¦ ⏸ Jeda ¦ ⏸ 暂停 ¦ ⏸ Pause
Stop the deflection where it is ¦ Hentikan lendutan di posisinya ¦ 在当前位置停止挠度动画 ¦ Die Durchbiegung an der aktuellen Stelle anhalten
▶ Animate ¦ ▶ Animasikan ¦ ▶ 动画 ¦ ▶ Animieren
Play the deflection on the model ¦ Putar lendutan pada model ¦ 在模型上播放挠度 ¦ Die Durchbiegung am Modell abspielen
Largest ¦ Terbesar ¦ 最大 ¦ Größte
Go to the moment of the largest deflection (paused) ¦ Ke saat lendutan terbesar (dijeda) ¦ 转到最大挠度时刻（暂停） ¦ Zum Zeitpunkt der größten Durchbiegung gehen (pausiert)
Integration… ¦ Integrasi… ¦ 积分… ¦ Integration…
Unit of the channels and the integration: frequency domain (vibration) or time domain (a crossing, with the slow deflection) ¦ Satuan kanal dan integrasi: domain frekuensi (getaran) atau domain waktu (lintasan kendaraan, dengan lendutan lambat) ¦ 通道单位和积分方式：频域（振动）或时域（车辆通过，含缓慢挠度） ¦ Einheit der Kanäle und Integration: Frequenzbereich (Schwingung) oder Zeitbereich (Überfahrt, mit langsamer Durchbiegung)
Windows ¦ Jendela ¦ 窗口 ¦ Fenster
A displacement window for every channel (Signal tools ▸ Integrate), linked to it ¦ Jendela perpindahan untuk setiap kanal (Alat sinyal ▸ Integrasi), tertaut ke kanalnya ¦ 为每个通道创建一个链接的位移窗口（信号工具 ▸ 积分） ¦ Ein Verschiebungsfenster für jeden Kanal (Signalwerkzeuge ▸ Integrieren), mit ihm verknüpft
Deflection table copied ¦ Tabel lendutan disalin ¦ 挠度表已复制 ¦ Durchbiegungstabelle kopiert
Copy the table (tab-separated, for a spreadsheet) ¦ Salin tabel (dipisah tab, untuk lembar kerja) ¦ 复制表格（制表符分隔，用于电子表格） ¦ Tabelle kopieren (durch Tabulator getrennt, für eine Tabellenkalkulation)
Assign the acceleration channels in the DOFs tab first. ¦ Tetapkan dulu kanal percepatan di tab DOF. ¦ 请先在“自由度”选项卡中分配加速度通道。 ¦ Zuerst die Beschleunigungskanäle im Reiter FHG zuordnen.
Waiting for the channel data… ¦ Menunggu data kanal… ¦ 正在等待通道数据… ¦ Warte auf die Kanaldaten…
Largest deflection: {0} at {1}, t = {2} s ¦ Lendutan terbesar: {0} di {1}, t = {2} s ¦ 最大挠度：{1} 处 {0}，t = {2} s ¦ Größte Durchbiegung: {0} bei {1}, t = {2} s
(setup {0}) ¦ (setup {0}) ¦ （测量组 {0}） ¦ (Setup {0})
The acceleration ({0}{1}) integrated twice, {2}, over the visible part of the channels. ¦ Percepatan ({0}{1}) diintegrasikan dua kali, {2}, pada bagian kanal yang terlihat. ¦ 加速度（{0}{1}）在通道可见部分上积分两次，{2}。 ¦ Die Beschleunigung ({0}{1}) zweimal integriert, {2}, über den sichtbaren Teil der Kanäle.
The deflection is zero while at rest; a slow (quasi-static) deflection between is included. ¦ Lendutan bernilai nol saat diam; lendutan lambat (kuasi-statis) di antaranya ikut dihitung. ¦ 静止时挠度为零；其间的缓慢（准静态）挠度包含在内。 ¦ In Ruhe ist die Durchbiegung null; eine langsame (quasistatische) Durchbiegung dazwischen ist enthalten.
Only the vibration above the high-pass is included – not a slow (quasi-static) deflection. ¦ Hanya getaran di atas high-pass yang dihitung – bukan lendutan lambat (kuasi-statis). ¦ 只包含高通以上的振动 – 不含缓慢的（准静态）挠度。 ¦ Nur die Schwingung über dem Hochpass ist enthalten – keine langsame (quasistatische) Durchbiegung.
⚠ A channel has no unit of motion; it is taken as m/s². Set the unit with Integration… if it is g, mg, mm/s² or Gal. ¦ ⚠ Sebuah kanal tidak memiliki satuan gerak; dianggap m/s². Atur satuannya dengan Integrasi… jika berupa g, mg, mm/s², atau Gal. ¦ ⚠ 某个通道没有运动单位；按 m/s² 处理。若为 g、mg、mm/s² 或 Gal，请通过“积分…”设置单位。 ¦ ⚠ Ein Kanal hat keine Bewegungseinheit; er wird als m/s² angenommen. Die Einheit mit Integration… einstellen, wenn es g, mg, mm/s² oder Gal ist.
Channel ¦ Kanal ¦ 通道 ¦ Kanal
Node ¦ Node ¦ 节点 ¦ Knoten
Dir. ¦ Arah ¦ 方向 ¦ Richt.
Peak–peak ¦ Puncak–puncak ¦ 峰峰值 ¦ Spitze–Spitze
Show this moment ¦ Tampilkan saat ini ¦ 显示此时刻 ¦ Diesen Zeitpunkt zeigen
Setup ¦ Setup ¦ 测量组 ¦ Setup
Direction ¦ Arah ¦ 方向 ¦ Richtung
Largest (mm) ¦ Terbesar (mm) ¦ 最大 (mm) ¦ Größte (mm)
Peak-peak (mm) ¦ Puncak-puncak (mm) ¦ 峰峰值 (mm) ¦ Spitze-Spitze (mm)
RMS (mm) ¦ RMS (mm) ¦ RMS (mm) ¦ RMS (mm)
No channel window is open ¦ Tidak ada jendela kanal yang terbuka ¦ 没有打开的通道窗口 ¦ Kein Kanalfenster ist geöffnet
{0} displacement window{1} (mm), linked to the channels ¦ {0} jendela perpindahan (mm), tertaut ke kanal ¦ {0} 个位移窗口（mm），已链接到通道 ¦ {0} Verschiebungsfenster (mm), mit den Kanälen verknüpft
The displacement windows are open already ¦ Jendela perpindahan sudah terbuka ¦ 位移窗口已打开 ¦ Die Verschiebungsfenster sind bereits geöffnet
Click to add points ¦ Klik untuk menambah titik ¦ 单击以添加点 ¦ Klicken zum Hinzufügen von Punkten
No geometry yet – generate a part in the Nodes tab, import UFF, or choose the "Add points" tool ¦ Belum ada geometri – buat bagian di tab Node, impor UFF, atau pilih alat "Tambah titik" ¦ 还没有几何 – 请在“节点”选项卡中生成部件、导入 UFF，或选择“添加点”工具 ¦ Noch keine Geometrie – im Reiter Knoten ein Teil erzeugen, UFF importieren oder das Werkzeug „Punkte hinzufügen“ wählen
Deflection (mm) ¦ Lendutan (mm) ¦ 挠度 (mm) ¦ Durchbiegung (mm)
Deflection ¦ Lendutan ¦ 挠度 ¦ Durchbiegung
Surface: {0} (4th node closes it, Enter closes a triangle, Esc cancels) ¦ Bidang: {0} (node ke-4 menutupnya, Enter menutup segitiga, Esc membatalkan) ¦ 面：{0}（第 4 个节点闭合，Enter 闭合三角形，Esc 取消） ¦ Fläche: {0} (4. Knoten schließt sie, Enter schließt ein Dreieck, Esc bricht ab)
Click 3 or 4 nodes around a face ¦ Klik 3 atau 4 node di sekeliling bidang ¦ 单击围成一个面的 3 或 4 个节点 ¦ 3 oder 4 Knoten um eine Fläche anklicken
Click nodes one after the other (Esc ends) ¦ Klik node satu per satu (Esc mengakhiri) ¦ 依次单击节点（Esc 结束） ¦ Knoten nacheinander anklicken (Esc beendet)
No model modes: Modes tab ▸ Model modes… ¦ Tidak ada mode model: tab Mode ▸ Mode model… ¦ 没有模型模态：模态选项卡 ▸ 模型模态… ¦ Keine Modellmoden: Reiter Moden ▸ Modellmoden…
· 0° (solid) and 180° (orange) ¦ · 0° (padat) dan 180° (oranye) ¦ · 0°（实线）和 180°（橙色） ¦ · 0° (durchgezogen) und 180° (orange)
Pick a mode in the SSI-COV or Modes tab ¦ Pilih mode di tab SSI-COV atau Mode ¦ 请在 SSI-COV 或模态选项卡中选择一个模态 ¦ Eine Mode im Reiter SSI-COV oder Moden wählen
· phase {0}° ¦ · fase {0}° ¦ · 相位 {0}° ¦ · Phase {0}°
Pick a frequency (FDD tab or the box above) ¦ Pilih frekuensi (tab FDD atau kotak di atas) ¦ 请选择频率（FDD 选项卡或上方的输入框） ¦ Eine Frequenz wählen (Reiter FDD oder das Feld oben)
● Recording… ¦ ● Merekam… ¦ ● 正在录制… ¦ ● Aufnahme…
Mode {0} of {1} · {2} ¦ Mode {0} dari {1} · {2} ¦ 第 {0} 阶，共 {1} 阶 · {2} ¦ Mode {0} von {1} · {2}
Choose what to animate first ¦ Pilih dulu apa yang dianimasikan ¦ 请先选择要动画显示的内容 ¦ Zuerst wählen, was animiert wird
Recording video is not supported here ¦ Merekam video tidak didukung di sini ¦ 此处不支持录制视频 ¦ Videoaufnahme wird hier nicht unterstützt
No video format is available for recording ¦ Tidak ada format video yang tersedia untuk merekam ¦ 没有可用于录制的视频格式 ¦ Kein Videoformat für die Aufnahme verfügbar
Recording {0} s… ¦ Merekam {0} s… ¦ 正在录制 {0} 秒… ¦ Nehme {0} s auf…
✎ Edit model ¦ ✎ Edit model ¦ ✎ 编辑模型 ¦ ✎ Modell bearbeiten
Back to the editor: change the geometry and the channels ¦ Kembali ke penyunting: ubah geometri dan kanal ¦ 返回编辑器：更改几何和通道 ¦ Zurück zum Editor: Geometrie und Kanäle ändern
▶ Run ¦ ▶ Jalankan ¦ ▶ 运行 ¦ ▶ Ausführen
Run the finished model: check it, find its modes and animate it in a large view ¦ Jalankan model yang selesai: periksa, cari mode-modenya, dan animasikan dalam tampilan besar ¦ 运行完成的模型：检查模型、查找模态并在大视图中显示动画 ¦ Das fertige Modell ausführen: prüfen, seine Moden finden und groß animieren
What to animate ¦ Apa yang dianimasikan ¦ 动画内容 ¦ Was animiert wird
Step back (while paused) ¦ Mundur satu langkah (saat dijeda) ¦ 后退一步（暂停时） ¦ Schritt zurück (pausiert)
Play / pause ¦ Putar / jeda ¦ 播放 / 暂停 ¦ Abspielen / Pause
Step forward (while paused) ¦ Maju satu langkah (saat dijeda) ¦ 前进一步（暂停时） ¦ Schritt vor (pausiert)
Dwell ¦ Tetap ¦ 驻留 ¦ Verweilen
Sweep ¦ Sapuan ¦ 扫频 ¦ Sweep
Dwell: animate at this frequency · 0°/180°: the two extremes, still · Sweep: run through the frequencies ¦ Tetap: animasikan pada frekuensi ini · 0°/180°: dua ekstrem, diam · Sapuan: menyapu seluruh frekuensi ¦ 驻留：在此频率下动画 · 0°/180°：两个极值，静止 · 扫频：遍历各频率 ¦ Verweilen: bei dieser Frequenz animieren · 0°/180°: die beiden Extreme, still · Sweep: die Frequenzen durchlaufen
Frequency sweep ¦ Sapuan frekuensi ¦ 频率扫描 ¦ Frequenzdurchlauf
To (Hz, 0 = highest) ¦ Sampai (Hz, 0 = tertinggi) ¦ 到（Hz，0 = 最高） ¦ Bis (Hz, 0 = höchste)
Ref {0} ¦ Ref {0} ¦ 参考 {0} ¦ Ref. {0}
Reference channel (phase 0) ¦ Kanal referensi (fase 0) ¦ 参考通道（相位 0） ¦ Referenzkanal (Phase 0)
Animation speed ¦ Kecepatan animasi ¦ 动画速度 ¦ Animationsgeschwindigkeit
Speed ¦ Kecepatan ¦ 速度 ¦ Tempo
The model mode to animate ¦ Mode model yang dianimasikan ¦ 要动画显示的模型模态 ¦ Die zu animierende Modellmode
Dwell: animate the shape · 0°/180°: the two extremes, still ¦ Tetap: animasikan bentuknya · 0°/180°: dua ekstrem, diam ¦ 驻留：动画显示振型 · 0°/180°：两个极值，静止 ¦ Verweilen: die Form animieren · 0°/180°: die beiden Extreme, still
Playback speed ¦ Kecepatan pemutaran ¦ 播放速度 ¦ Wiedergabegeschwindigkeit
The setup to play – setups were not recorded at the same time ¦ Setup yang diputar – setup tidak direkam pada waktu yang sama ¦ 要播放的测量组 – 各测量组不是同时记录的 ¦ Das abzuspielende Setup – Setups wurden nicht gleichzeitig aufgenommen
Unit of the channels and the high-pass of the integration ¦ Satuan kanal dan high-pass integrasi ¦ 通道单位和积分的高通 ¦ Einheit der Kanäle und Hochpass der Integration
Deflection scale ¦ Skala lendutan ¦ 挠度比例 ¦ Durchbiegungsmaßstab
Scale ¦ Skala ¦ 比例 ¦ Maßstab
● Rec ¦ ● Rekam ¦ ● 录制 ¦ ● Aufn.
Record the animation as a video ¦ Rekam animasi sebagai video ¦ 将动画录制为视频 ¦ Die Animation als Video aufnehmen
No clear modes found ¦ Tidak ada mode yang jelas ditemukan ¦ 未找到明确的模态 ¦ Keine eindeutigen Moden gefunden
Mode {0}: animate the shape at {1} Hz ¦ Mode {0}: animasikan bentuk pada {1} Hz ¦ 第 {0} 阶：在 {1} Hz 显示振型动画 ¦ Mode {0}: die Form bei {1} Hz animieren
EFDD: {0} Hz, damping {1} ¦ EFDD: {0} Hz, redaman {1} ¦ EFDD：{0} Hz，阻尼 {1} ¦ EFDD: {0} Hz, Dämpfung {1}
Tool for clicks in the view (Esc: back to Select) ¦ Alat untuk klik di tampilan (Esc: kembali ke Pilih) ¦ 视图中单击所用的工具（Esc：返回选择） ¦ Werkzeug für Klicks in der Ansicht (Esc: zurück zu Auswählen)
No snap ¦ Tanpa snap ¦ 不吸附 ¦ Kein Einrasten
Round new coordinates ¦ Bulatkan koordinat baru ¦ 新坐标取整 ¦ Neue Koordinaten runden
Display options ¦ Opsi tampilan ¦ 显示选项 ¦ Anzeigeoptionen
Show ▾ ¦ Tampilkan ▾ ¦ 显示 ▾ ¦ Anzeigen ▾
Node numbers ¦ Nomor node ¦ 节点编号 ¦ Knotennummern
Undeformed model ¦ Model tak berdeformasi ¦ 未变形模型 ¦ Unverformtes Modell
Surfaces ¦ Bidang ¦ 面 ¦ Flächen
DOF arrows ¦ Panah DOF ¦ 自由度箭头 ¦ FHG-Pfeile
Colour legend ¦ Legenda warna ¦ 颜色图例 ¦ Farblegende
Move unmeasured nodes with the measured ones ¦ Gerakkan node yang tidak diukur bersama yang diukur ¦ 未测量节点随已测量节点一起运动 ¦ Nicht gemessene Knoten mit den gemessenen bewegen
Editor ◂ ¦ Penyunting ◂ ¦ 编辑器 ◂ ¦ Editor ◂
Editor ▸ ¦ Penyunting ▸ ¦ 编辑器 ▸ ¦ Editor ▸
Show or hide the editor ¦ Tampilkan atau sembunyikan penyunting ¦ 显示或隐藏编辑器 ¦ Editor ein- oder ausblenden
Open… ¦ Buka… ¦ 打开… ¦ Öffnen…
Open a geometry: OpenSig geometry (.osgeo), universal file (.uff, .unv) or MIDAS Civil model (.mct, .mcb) ¦ Buka geometri: geometri OpenSig (.osgeo), berkas universal (.uff, .unv), atau model MIDAS Civil (.mct, .mcb) ¦ 打开几何：OpenSig 几何（.osgeo）、通用文件（.uff、.unv）或 MIDAS Civil 模型（.mct、.mcb） ¦ Eine Geometrie öffnen: OpenSig-Geometrie (.osgeo), Universaldatei (.uff, .unv) oder MIDAS-Civil-Modell (.mct, .mcb)
Save… ¦ Simpan… ¦ 保存… ¦ Speichern…
Save the geometry (nodes, lines, surfaces) as an OpenSig geometry (.osgeo) or universal file (.unv) ¦ Simpan geometri (node, garis, bidang) sebagai geometri OpenSig (.osgeo) atau berkas universal (.unv) ¦ 将几何（节点、线、面）保存为 OpenSig 几何（.osgeo）或通用文件（.unv） ¦ Die Geometrie (Knoten, Linien, Flächen) als OpenSig-Geometrie (.osgeo) oder Universaldatei (.unv) speichern
Rename node {0}… ¦ Ganti nama node {0}… ¦ 重命名节点 {0}… ¦ Knoten {0} umbenennen…
Delete node {0} ¦ Hapus node {0} ¦ 删除节点 {0} ¦ Knoten {0} löschen
Static node – holds still ¦ Node statis – tetap diam ¦ 静止节点 – 保持不动 ¦ Fester Knoten – bleibt in Ruhe
Turn the view: the working plane is edge-on ¦ Putar tampilan: bidang kerja terlihat dari sisi ¦ 请转动视图：工作平面正处于侧视 ¦ Die Ansicht drehen: Die Arbeitsebene steht auf der Kante
Surface {0} ¦ Bidang {0} ¦ 面 {0} ¦ Fläche {0}
Nodes ¦ Node ¦ 节点 ¦ Knoten
Lines ¦ Garis ¦ 线 ¦ Linien
DOFs ¦ DOF ¦ 自由度 ¦ FHG
Static ¦ Statis ¦ 静止 ¦ Fest
Node number ¦ Nomor node ¦ 节点编号 ¦ Knotennummer
There is no node ¦ Tidak ada node ¦ 没有节点 ¦ Es gibt keinen Knoten
Show every row (slow for thousands) ¦ Tampilkan setiap baris (lambat untuk ribuan) ¦ 显示所有行（数千行时较慢） ¦ Jede Zeile zeigen (langsam bei Tausenden)
Showing {0} of {1} rows. ¦ Menampilkan {0} dari {1} baris. ¦ 显示 {1} 行中的 {0} 行。 ¦ {0} von {1} Zeilen angezeigt.
+ Node ¦ + Node ¦ + 节点 ¦ + Knoten
Generate ▾ ¦ Buat ▾ ¦ 生成 ▾ ¦ Erzeugen ▾
Grid, rectangle outline, box, circle, cylinder, truncated cone, beam ¦ Kisi, garis tepi persegi, kotak, lingkaran, silinder, kerucut terpancung, balok ¦ 网格、矩形轮廓、长方体、圆、圆柱、截锥、梁 ¦ Raster, Rechteckumriss, Quader, Kreis, Zylinder, Kegelstumpf, Balken
Change the number or the name of the selected node (or double-click it in the view, right-click it, or press F2) ¦ Ubah nomor atau nama node terpilih (atau klik ganda di tampilan, klik kanan, atau tekan F2) ¦ 更改所选节点的编号或名称（或在视图中双击、右键单击它，或按 F2） ¦ Nummer oder Namen des gewählten Knotens ändern (oder ihn in der Ansicht doppelklicken, rechtsklicken oder F2 drücken)
Renumber… ¦ Beri nomor ulang… ¦ 重新编号… ¦ Neu nummerieren…
New node numbers from a start value with an increment ¦ Nomor node baru dari nilai awal dengan penambahan ¦ 从起始值按增量生成新的节点编号 ¦ Neue Knotennummern ab einem Startwert mit einer Schrittweite
Paste… ¦ Tempel… ¦ 粘贴… ¦ Einfügen…
Paste "node, x, y, z" lines from a spreadsheet ¦ Tempel baris "node, x, y, z" dari lembar kerja ¦ 从电子表格粘贴“节点, x, y, z”行 ¦ Zeilen „Knoten, x, y, z“ aus einer Tabelle einfügen
Clear ¦ Hapus ¦ 清除 ¦ Leeren
Clear geometry ¦ Hapus geometri ¦ 清除几何 ¦ Geometrie leeren
Remove all nodes, lines and surfaces? The DOF assignments stay without nodes. ¦ Hapus semua node, garis, dan bidang? Penetapan DOF tetap ada tanpa node. ¦ 删除所有节点、线和面？自由度分配会保留，但没有节点。 ¦ Alle Knoten, Linien und Flächen entfernen? Die FHG-Zuordnungen bleiben ohne Knoten.
Delete the node with its lines and surfaces ¦ Hapus node beserta garis dan bidangnya ¦ 删除该节点及其线和面 ¦ Den Knoten mit seinen Linien und Flächen löschen
Name of the node, shown next to its number ¦ Nama node, ditampilkan di samping nomornya ¦ 节点名称，显示在编号旁 ¦ Name des Knotens, neben seiner Nummer angezeigt
+ Line ¦ + Garis ¦ + 线 ¦ + Linie
Add at least two nodes first ¦ Tambahkan dulu setidaknya dua node ¦ 请先添加至少两个节点 ¦ Zuerst mindestens zwei Knoten hinzufügen
or the "Draw lines" tool in the view ¦ atau alat "Gambar garis" di tampilan ¦ 或使用视图中的“绘制线”工具 ¦ oder das Werkzeug „Linien zeichnen“ in der Ansicht
+ Surface ¦ + Bidang ¦ + 面 ¦ + Fläche
Add at least three nodes first ¦ Tambahkan dulu setidaknya tiga node ¦ 请先添加至少三个节点 ¦ Zuerst mindestens drei Knoten hinzufügen
or the "Draw surfaces" tool: click 3 or 4 nodes around a face ¦ atau alat "Gambar bidang": klik 3 atau 4 node di sekeliling bidang ¦ 或使用“绘制面”工具：单击围成一个面的 3 或 4 个节点 ¦ oder das Werkzeug „Flächen zeichnen“: 3 oder 4 Knoten um eine Fläche anklicken
Select a node first: click it in the view or its row in the table ¦ Pilih dulu sebuah node: klik di tampilan atau barisnya di tabel ¦ 请先选择一个节点：在视图中单击它或在表格中单击其行 ¦ Zuerst einen Knoten wählen: ihn in der Ansicht oder seine Zeile in der Tabelle anklicken
Rename node ¦ Ganti nama node ¦ 重命名节点 ¦ Knoten umbenennen
Lines, surfaces and channels follow a new number. ¦ Garis, bidang, dan kanal mengikuti nomor baru. ¦ 线、面和通道会跟随新编号。 ¦ Linien, Flächen und Kanäle folgen einer neuen Nummer.
Number ¦ Nomor ¦ 编号 ¦ Nummer
optional, e.g. "Midspan north" – shown next to the number ¦ opsional, misalnya "Tengah bentang utara" – ditampilkan di samping nomor ¦ 可选，例如“跨中北侧” – 显示在编号旁 ¦ optional, z. B. „Feldmitte Nord“ – neben der Nummer angezeigt
The number must be a whole number ¦ Nomor harus bilangan bulat ¦ 编号必须是整数 ¦ Die Nummer muss eine ganze Zahl sein
Node {0} exists already ¦ Node {0} sudah ada ¦ 节点 {0} 已存在 ¦ Knoten {0} existiert bereits
There are no nodes to renumber ¦ Tidak ada node untuk diberi nomor ulang ¦ 没有可重新编号的节点 ¦ Keine Knoten zum Neunummerieren
Renumber nodes ¦ Beri nomor ulang node ¦ 节点重新编号 ¦ Knoten neu nummerieren
All nodes get new numbers; lines, surfaces and DOFs follow. To change one node, edit its number in the table. ¦ Semua node mendapat nomor baru; garis, bidang, dan DOF mengikuti. Untuk mengubah satu node, edit nomornya di tabel. ¦ 所有节点获得新编号；线、面和自由度随之更新。要更改单个节点，请在表格中编辑其编号。 ¦ Alle Knoten erhalten neue Nummern; Linien, Flächen und FHG folgen. Um einen Knoten zu ändern, seine Nummer in der Tabelle bearbeiten.
First number ¦ Nomor pertama ¦ 起始编号 ¦ Erste Nummer
Increment ¦ Penambahan ¦ 增量 ¦ Schrittweite
Order ¦ Urutan ¦ 顺序 ¦ Reihenfolge
Current numbers ¦ Nomor saat ini ¦ 当前编号 ¦ Aktuelle Nummern
By X, then Y, Z ¦ Menurut X, lalu Y, Z ¦ 按 X，再按 Y、Z ¦ Nach X, dann Y, Z
By Y, then X, Z ¦ Menurut Y, lalu X, Z ¦ 按 Y，再按 X、Z ¦ Nach Y, dann X, Z
By Z, then X, Y ¦ Menurut Z, lalu X, Y ¦ 按 Z，再按 X、Y ¦ Nach Z, dann X, Y
The increment must be 1 or more ¦ Penambahan harus 1 atau lebih ¦ 增量必须为 1 或更大 ¦ Die Schrittweite muss 1 oder mehr sein
Renumber ¦ Beri nomor ulang ¦ 重新编号 ¦ Neu nummerieren
Renumbered {0} nodes ¦ {0} node diberi nomor ulang ¦ 已重新编号 {0} 个节点 ¦ {0} Knoten neu nummeriert
+ DOF ¦ + DOF ¦ + 自由度 ¦ + FHG
Open the measured signals first ¦ Buka dulu sinyal yang diukur ¦ 请先打开测量信号 ¦ Zuerst die gemessenen Signale öffnen
Auto assign… ¦ Tetapkan otomatis… ¦ 自动分配… ¦ Automatisch zuordnen…
Give the channels to the nodes one after the other, with one or more directions per node ¦ Berikan kanal ke node satu per satu, dengan satu atau beberapa arah per node ¦ 将通道依次分配给节点，每个节点一个或多个方向 ¦ Die Kanäle nacheinander den Knoten geben, mit einer oder mehreren Richtungen je Knoten
Cylinder axis… ¦ Sumbu silinder… ¦ 圆柱轴线… ¦ Zylinderachse…
The axis for the radial (R), tangential (T) and axial (A) directions ¦ Sumbu untuk arah radial (R), tangensial (T), dan aksial (A) ¦ 径向（R）、切向（T）和轴向（A）方向所用的轴线 ¦ Die Achse für die radiale (R), tangentiale (T) und axiale (A) Richtung
(missing) ¦ (tidak ada) ¦ （缺失） ¦ (fehlt)
R, T, A: radial, tangential, axial on the cylinder axis ¦ R, T, A: radial, tangensial, aksial pada sumbu silinder ¦ R、T、A：相对圆柱轴线的径向、切向、轴向 ¦ R, T, A: radial, tangential, axial zur Zylinderachse
Reference channel: the phase reference of the ODS ¦ Kanal referensi: acuan fase ODS ¦ 参考通道：ODS 的相位参考 ¦ Referenzkanal: die Phasenreferenz der ODS
Setup: channels with the same number were recorded at the same time. A roving test has several setups; they are combined through the nodes and directions they share (the reference sensors). ¦ Setup: kanal dengan nomor yang sama direkam pada waktu yang sama. Uji bergilir (roving) memiliki beberapa setup; setup digabungkan melalui node dan arah yang sama-sama dimiliki (sensor referensi). ¦ 测量组：编号相同的通道是同时记录的。移动测点试验有多个测量组；它们通过共有的节点和方向（参考传感器）组合。 ¦ Setup: Kanäle mit derselben Nummer wurden gleichzeitig aufgenommen. Ein Roving-Test hat mehrere Setups; sie werden über die gemeinsamen Knoten und Richtungen (die Referenzsensoren) verbunden.
Roving test with {0} setups: ¦ Uji bergilir dengan {0} setup: ¦ 含 {0} 个测量组的移动测点试验： ¦ Roving-Test mit {0} Setups:
setup {0}: {1} channels ¦ setup {0}: {1} kanal ¦ 测量组 {0}：{1} 个通道 ¦ Setup {0}: {1} Kanäle
Measured in every setup: {0} – the setups' shapes are combined through these. ¦ Diukur di setiap setup: {0} – bentuk setup digabungkan melalui ini. ¦ 每个测量组都测量了：{0} – 各测量组的振型通过这些组合。 ¦ In jedem Setup gemessen: {0} – die Formen der Setups werden darüber verbunden.
No node and direction is measured in every setup; setups are combined through the ones they share. ¦ Tidak ada node dan arah yang diukur di setiap setup; setup digabungkan melalui yang sama-sama dimiliki. ¦ 没有在每个测量组都测量的节点和方向；测量组通过其共有的部分组合。 ¦ Kein Knoten mit Richtung wird in jedem Setup gemessen; Setups werden über die gemeinsamen verbunden.
⚠ Setups {0} share no node and direction with any other setup, so they cannot be combined. Put their reference sensors on the reference nodes and directions. ¦ ⚠ Setup {0} tidak berbagi node dan arah dengan setup lain, sehingga tidak dapat digabungkan. Letakkan sensor referensinya pada node dan arah referensi. ¦ ⚠ 测量组 {0} 与其他测量组没有共同的节点和方向，因此无法组合。请将其参考传感器放在参考节点和方向上。 ¦ ⚠ Die Setups {0} teilen keinen Knoten mit Richtung mit einem anderen Setup und lassen sich daher nicht verbinden. Ihre Referenzsensoren auf die Referenzknoten und -richtungen setzen.
⚠ Setup {0} shares no node and direction with the other setups, so it cannot be combined. Put its reference sensors on the reference nodes and directions. ¦ ⚠ Setup {0} tidak berbagi node dan arah dengan setup lain, sehingga tidak dapat digabungkan. Letakkan sensor referensinya pada node dan arah referensi. ¦ ⚠ 测量组 {0} 与其他测量组没有共同的节点和方向，因此无法组合。请将其参考传感器放在参考节点和方向上。 ¦ ⚠ Setup {0} teilt keinen Knoten mit Richtung mit den anderen Setups und lässt sich daher nicht verbinden. Seine Referenzsensoren auf die Referenzknoten und -richtungen setzen.
Cylinder axis: {0} through ({1}, {2}, {3}) ¦ Sumbu silinder: {0} melalui ({1}, {2}, {3}) ¦ 圆柱轴线：{0}，通过（{1}, {2}, {3}） ¦ Zylinderachse: {0} durch ({1}, {2}, {3})
R / T / A use a vertical axis through the centre of the model (Cylinder axis… to change). ¦ R / T / A memakai sumbu vertikal melalui pusat model (Sumbu silinder… untuk mengubah). ¦ R / T / A 使用穿过模型中心的竖直轴线（可通过“圆柱轴线…”更改）。 ¦ R / T / A verwenden eine senkrechte Achse durch die Modellmitte (ändern mit Zylinderachse…).
Make the geometry first: the channels are given to its nodes ¦ Buat geometri dulu: kanal diberikan ke node-nya ¦ 请先建立几何：通道将分配给其节点 ¦ Zuerst die Geometrie erstellen: Die Kanäle werden ihren Knoten gegeben
One direction: +Z ¦ Satu arah: +Z ¦ 一个方向：+Z ¦ Eine Richtung: +Z
One direction: +Y ¦ Satu arah: +Y ¦ 一个方向：+Y ¦ Eine Richtung: +Y
One direction: +X ¦ Satu arah: +X ¦ 一个方向：+X ¦ Eine Richtung: +X
Three directions: +X +Y +Z (triaxial) ¦ Tiga arah: +X +Y +Z (triaksial) ¦ 三个方向：+X +Y +Z（三轴） ¦ Drei Richtungen: +X +Y +Z (triaxial)
Two: +X +Y ¦ Dua: +X +Y ¦ 两个：+X +Y ¦ Zwei: +X +Y
Two: +Y +Z ¦ Dua: +Y +Z ¦ 两个：+Y +Z ¦ Zwei: +Y +Z
Two: +X +Z ¦ Dua: +X +Z ¦ 两个：+X +Z ¦ Zwei: +X +Z
Radial: +R ¦ Radial: +R ¦ 径向：+R ¦ Radial: +R
Radial, tangential, axial: +R +T +A ¦ Radial, tangensial, aksial: +R +T +A ¦ 径向、切向、轴向：+R +T +A ¦ Radial, tangential, axial: +R +T +A
Other (type them) ¦ Lainnya (ketik) ¦ 其他（手动输入） ¦ Andere (eintippen)
Choose at least one direction ¦ Pilih setidaknya satu arah ¦ 请至少选择一个方向 ¦ Mindestens eine Richtung wählen
· not enough nodes for every channel ¦ · node tidak cukup untuk setiap kanal ¦ · 节点不足以分配给每个通道 ¦ · nicht genug Knoten für jeden Kanal
Auto assign DOFs ¦ Tetapkan DOF otomatis ¦ 自动分配自由度 ¦ FHG automatisch zuordnen
The channels are given to the nodes one after the other: each node gets the next channel for every direction. ¦ Kanal diberikan ke node satu per satu: setiap node mendapat kanal berikutnya untuk setiap arah. ¦ 通道依次分配给节点：每个节点的每个方向获得下一个通道。 ¦ Die Kanäle werden nacheinander den Knoten gegeben: Jeder Knoten erhält für jede Richtung den nächsten Kanal.
Signals not assigned yet ({0}) ¦ Sinyal yang belum ditetapkan ({0}) ¦ 尚未分配的信号（{0}） ¦ Noch nicht zugeordnete Signale ({0})
All open signals ({0}) – replaces the table ¦ Semua sinyal terbuka ({0}) – mengganti tabel ¦ 所有打开的信号（{0}）– 替换表格 ¦ Alle offenen Signale ({0}) – ersetzt die Tabelle
channels recorded at the same time share a number; a roving test has one setup per position of the moving sensors ¦ kanal yang direkam pada waktu yang sama memakai nomor yang sama; uji bergilir memiliki satu setup per posisi sensor yang berpindah ¦ 同时记录的通道使用相同编号；移动测点试验中移动传感器的每个位置对应一个测量组 ¦ gleichzeitig aufgenommene Kanäle teilen eine Nummer; ein Roving-Test hat ein Setup je Position der wandernden Sensoren
Skip nodes measured in other setups ¦ Lewati node yang diukur di setup lain ¦ 跳过在其他测量组中已测量的节点 ¦ In anderen Setups gemessene Knoten überspringen
Directions per node ¦ Arah per node ¦ 每个节点的方向 ¦ Richtungen je Knoten
Directions ¦ Arah ¦ 方向 ¦ Richtungen
±X ±Y ±Z ±R ±T ±A, separated by spaces ¦ ±X ±Y ±Z ±R ±T ±A, dipisah spasi ¦ ±X ±Y ±Z ±R ±T ±A，以空格分隔 ¦ ±X ±Y ±Z ±R ±T ±A, durch Leerzeichen getrennt
Node order ¦ Urutan node ¦ 节点顺序 ¦ Knotenreihenfolge
X, then Y, Z ¦ X, lalu Y, Z ¦ X，再 Y、Z ¦ X, dann Y, Z
Y, then X, Z ¦ Y, lalu X, Z ¦ Y，再 X、Z ¦ Y, dann X, Z
Z, then X, Y ¦ Z, lalu X, Y ¦ Z，再 X、Y ¦ Z, dann X, Y
Start at node ¦ Mulai dari node ¦ 起始节点 ¦ Bei Knoten beginnen
Skip nodes ¦ Lewati node ¦ 跳过节点 ¦ Knoten überspringen
node numbers, e.g. supports: 1, 5, 9 ¦ nomor node, misalnya tumpuan: 1, 5, 9 ¦ 节点编号，例如支座：1, 5, 9 ¦ Knotennummern, z. B. Auflager: 1, 5, 9
Reference channels ¦ Kanal referensi ¦ 参考通道 ¦ Referenzkanäle
window numbers of the reference sensors, e.g. W1 W2 – in a later setup they take the nodes and directions of the earlier setups' references ¦ nomor jendela sensor referensi, misalnya W1 W2 – pada setup berikutnya, sensor ini mengambil node dan arah referensi setup sebelumnya ¦ 参考传感器的窗口编号，例如 W1 W2 – 在后续测量组中它们使用之前测量组参考的节点和方向 ¦ Fensternummern der Referenzsensoren, z. B. W1 W2 – in einem späteren Setup übernehmen sie Knoten und Richtungen der Referenzen früherer Setups
Assign ¦ Tetapkan ¦ 分配 ¦ Zuordnen
Assigned {0} channels ¦ {0} kanal ditetapkan ¦ 已分配 {0} 个通道 ¦ {0} Kanäle zugeordnet
Cylinder axis ¦ Sumbu silinder ¦ 圆柱轴线 ¦ Zylinderachse
Radial (R) points away from this axis, tangential (T) turns around it (right-handed), axial (A) runs along it. Use them for sensors on pipes, towers, tanks and rotors. ¦ Radial (R) mengarah menjauhi sumbu ini, tangensial (T) berputar mengelilinginya (kaidah tangan kanan), aksial (A) sejajar dengannya. Gunakan untuk sensor pada pipa, menara, tangki, dan rotor. ¦ 径向（R）背离此轴线，切向（T）绕其旋转（右手法则），轴向（A）沿其方向。用于管道、塔、罐和转子上的传感器。 ¦ Radial (R) zeigt von dieser Achse weg, tangential (T) dreht sich um sie (rechtshändig), axial (A) verläuft entlang. Für Sensoren an Rohren, Türmen, Behältern und Rotoren.
Axis parallel to ¦ Sumbu sejajar dengan ¦ 轴线平行于 ¦ Achse parallel zu
Through X ¦ Melalui X ¦ 通过 X ¦ Durch X
Through Y ¦ Melalui Y ¦ 通过 Y ¦ Durch Y
Through Z ¦ Melalui Z ¦ 通过 Z ¦ Durch Z
Centre of the model ¦ Pusat model ¦ 模型中心 ¦ Modellmitte
Set ¦ Atur ¦ 设置 ¦ Festlegen
A node without a sensor takes the smoothest motion through the measured nodes, along the lines and surface edges – between two sensors on a beam a smooth curve. Static nodes hold still. A part of the model with no sensor stays still, and no node moves more than the largest measured motion. ¦ Node tanpa sensor mengambil gerakan paling halus melalui node yang diukur, sepanjang garis dan tepi bidang – di antara dua sensor pada balok berupa kurva halus. Node statis tetap diam. Bagian model tanpa sensor tetap diam, dan tidak ada node yang bergerak lebih dari gerakan terukur terbesar. ¦ 无传感器的节点沿线和面边取经过已测量节点的最平滑运动 – 梁上两个传感器之间为平滑曲线。静止节点保持不动。没有传感器的模型部分保持不动，任何节点的运动都不超过最大的实测运动。 ¦ Ein Knoten ohne Sensor nimmt die glatteste Bewegung durch die gemessenen Knoten an, entlang der Linien und Flächenkanten – zwischen zwei Sensoren auf einem Balken eine glatte Kurve. Feste Knoten bleiben in Ruhe. Ein Modellteil ohne Sensor bleibt in Ruhe, und kein Knoten bewegt sich mehr als die größte gemessene Bewegung.
Nodes without a sensor stay still, so static nodes change nothing. Tick the box to move the unmeasured nodes. ¦ Node tanpa sensor tetap diam, sehingga node statis tidak mengubah apa pun. Centang kotak untuk menggerakkan node yang tidak diukur. ¦ 无传感器的节点保持不动，因此静止节点不起作用。勾选此框可使未测量节点运动。 ¦ Knoten ohne Sensor bleiben in Ruhe, daher ändern feste Knoten nichts. Das Kästchen ankreuzen, um die nicht gemessenen Knoten zu bewegen.
+ Selected node ¦ + Node terpilih ¦ + 所选节点 ¦ + Gewählter Knoten
Click a node in the view first – or right-click it there: Static node ¦ Klik dulu node di tampilan – atau klik kanan di sana: Node statis ¦ 请先在视图中单击一个节点 – 或在那里右键单击它：静止节点 ¦ Zuerst einen Knoten in der Ansicht anklicken – oder dort rechtsklicken: Fester Knoten
Make the node selected in the view static in X, Y and Z ¦ Jadikan node terpilih di tampilan statis di X, Y, dan Z ¦ 使视图中所选节点在 X、Y、Z 方向静止 ¦ Den in der Ansicht gewählten Knoten in X, Y und Z festhalten
Add… ¦ Tambah… ¦ 添加… ¦ Hinzufügen…
Several nodes at once, with the directions they hold ¦ Beberapa node sekaligus, dengan arah yang ditahan ¦ 一次添加多个节点，及其固定的方向 ¦ Mehrere Knoten auf einmal, mit den Richtungen, die sie halten
Clear static nodes ¦ Hapus node statis ¦ 清除静止节点 ¦ Feste Knoten löschen
Free all {0} static nodes? ¦ Bebaskan semua {0} node statis? ¦ 释放全部 {0} 个静止节点？ ¦ Alle {0} festen Knoten freigeben?
No static nodes yet. Make the supports static – bearings, abutments, the foot of a pier: right-click a node in the view, or use + Selected node or Add…. ¦ Belum ada node statis. Jadikan tumpuan statis – perletakan, abutmen, kaki pilar: klik kanan node di tampilan, atau gunakan + Node terpilih atau Tambah…. ¦ 还没有静止节点。请将支座设为静止 – 支承、桥台、桥墩底部：在视图中右键单击节点，或使用“+ 所选节点”或“添加…”。 ¦ Noch keine festen Knoten. Die Auflager festlegen – Lager, Widerlager, den Fuß eines Pfeilers: einen Knoten in der Ansicht rechtsklicken oder + Gewählter Knoten bzw. Hinzufügen… verwenden.
Node {0} is static already ¦ Node {0} sudah statis ¦ 节点 {0} 已是静止节点 ¦ Knoten {0} ist bereits fest
Holds still in {0} ¦ Tetap diam di {0} ¦ 在 {0} 方向保持静止 ¦ Bleibt in Ruhe in {0}
Not static any more ¦ Tidak statis lagi ¦ 不再静止 ¦ Nicht mehr fest
{0} {1}{2} {3}: the measured directions move as measured, the others hold still. ¦ {0} {1}{2} {3}: arah yang diukur bergerak sesuai pengukuran, yang lain tetap diam. ¦ {0} {1}{2} {3}：已测量方向按实测运动，其他方向保持静止。 ¦ {0} {1}{2} {3}: Die gemessenen Richtungen bewegen sich wie gemessen, die anderen bleiben in Ruhe.
No such node ¦ Node tidak ada ¦ 没有此节点 ¦ Kein solcher Knoten
{0} static in {1} ¦ {0} statis di {1} ¦ {0} 在 {1} 方向静止 ¦ {0} fest in {1}
· unmeasured nodes now move with the measured ones (Static tab) ¦ · node yang tidak diukur kini bergerak bersama yang diukur (tab Statis) ¦ · 未测量节点现在随已测量节点运动（静止选项卡） ¦ · nicht gemessene Knoten bewegen sich jetzt mit den gemessenen (Reiter Fest)
"{0}" is not a node number or range ¦ "{0}" bukan nomor atau rentang node ¦ “{0}”不是节点编号或范围 ¦ „{0}“ ist keine Knotennummer und kein Bereich
Make the geometry first ¦ Buat geometri dulu ¦ 请先建立几何 ¦ Zuerst die Geometrie erstellen
Enter the node numbers ¦ Masukkan nomor node ¦ 请输入节点编号 ¦ Die Knotennummern eingeben
There is no node {0}{1} ¦ Tidak ada node {0}{1} ¦ 没有节点 {0}{1} ¦ Es gibt keinen Knoten {0}{1}
Static nodes ¦ Node statis ¦ 静止节点 ¦ Feste Knoten
Static nodes hold still in the directions ticked – supports such as bearings, abutments and the foot of a pier. The unmeasured nodes around them move with the measured ones. ¦ Node statis tetap diam pada arah yang dicentang – tumpuan seperti perletakan, abutmen, dan kaki pilar. Node yang tidak diukur di sekitarnya bergerak bersama yang diukur. ¦ 静止节点在勾选的方向上保持不动 – 例如支承、桥台和桥墩底部等支座。其周围的未测量节点随已测量节点运动。 ¦ Feste Knoten bleiben in den angekreuzten Richtungen in Ruhe – Auflager wie Lager, Widerlager und der Fuß eines Pfeilers. Die nicht gemessenen Knoten um sie bewegen sich mit den gemessenen.
numbers and ranges, e.g. 1 7 21-24 (or 21to24) ¦ nomor dan rentang, misalnya 1 7 21-24 (atau 21to24) ¦ 编号和范围，例如 1 7 21-24（或 21to24） ¦ Nummern und Bereiche, z. B. 1 7 21-24 (oder 21to24)
Holds still in ¦ Tetap diam di ¦ 静止方向 ¦ Bleibt in Ruhe in
Add ¦ Tambah ¦ 添加 ¦ Hinzufügen
Averaged segments ¦ Segmen yang dirata-ratakan ¦ 平均段数 ¦ Gemittelte Segmente
Assign the measured channels in the DOFs tab first. ¦ Tetapkan dulu kanal yang diukur di tab DOF. ¦ 请先在“自由度”选项卡中分配测量通道。 ¦ Zuerst die gemessenen Kanäle im Reiter FHG zuordnen.
{0} setups ({1} channels): the average of their normalised first singular values (thick) and each setup's (thin) – Δf = {2} Hz. ¦ {0} setup ({1} kanal): rata-rata nilai singular pertama yang dinormalisasi (tebal) dan milik setiap setup (tipis) – Δf = {2} Hz. ¦ {0} 个测量组（{1} 个通道）：其归一化第一奇异值的平均（粗线）及各测量组的值（细线）– Δf = {2} Hz。 ¦ {0} Setups ({1} Kanäle): der Mittelwert ihrer normierten ersten Singulärwerte (dick) und die jedes Setups (dünn) – Δf = {2} Hz.
Singular values of the {0}×{1} spectral matrix ({2} segments of {3} samples, Δf = {4} Hz). ¦ Nilai singular matriks spektral {0}×{1} ({2} segmen dari {3} sampel, Δf = {4} Hz). ¦ {0}×{1} 谱矩阵的奇异值（{2} 段，每段 {3} 个样本，Δf = {4} Hz）。 ¦ Singulärwerte der {0}×{1}-Spektralmatrix ({2} Segmente zu {3} Abtastwerten, Δf = {4} Hz).
Whole range ¦ Seluruh rentang ¦ 全部范围 ¦ Ganzer Bereich
Show all frequencies again (or double-click the plot) ¦ Tampilkan lagi semua frekuensi (atau klik ganda plot) ¦ 重新显示所有频率（或双击图表） ¦ Wieder alle Frequenzen zeigen (oder Doppelklick ins Diagramm)
Showing ¦ Menampilkan ¦ 显示范围 ¦ Angezeigt
Click a peak to animate its mode shape. Zoom: drag over a frequency range or turn the wheel; Shift+drag moves the range; double-click shows the whole range. ¦ Klik puncak untuk menganimasikan bentuk modenya. Zoom: seret di atas rentang frekuensi atau putar roda; Shift+seret menggeser rentang; klik ganda menampilkan seluruh rentang. ¦ 单击峰值可显示其振型动画。缩放：在频率范围上拖动或滚动滚轮；Shift+拖动移动范围；双击显示全部范围。 ¦ Eine Spitze anklicken, um ihre Eigenform zu animieren. Zoom: über einen Frequenzbereich ziehen oder das Mausrad drehen; Shift+Ziehen verschiebt den Bereich; Doppelklick zeigt den ganzen Bereich.
Peaks in this range ¦ Puncak dalam rentang ini ¦ 此范围内的峰值 ¦ Spitzen in diesem Bereich
Peaks ¦ Puncak ¦ 峰值 ¦ Spitzen
No clear peaks in this range ¦ Tidak ada puncak yang jelas dalam rentang ini ¦ 此范围内没有明显的峰值 ¦ Keine eindeutigen Spitzen in diesem Bereich
Animate the shape at this frequency ¦ Animasikan bentuk pada frekuensi ini ¦ 在此频率下显示振型动画 ¦ Die Form bei dieser Frequenz animieren
new or not stable ¦ baru atau tidak stabil ¦ 新的或不稳定 ¦ neu oder nicht stabil
stable frequency ¦ frekuensi stabil ¦ 频率稳定 ¦ stabile Frequenz
stable frequency and damping ¦ frekuensi dan redaman stabil ¦ 频率和阻尼稳定 ¦ stabile Frequenz und Dämpfung
stable frequency and shape ¦ frekuensi dan bentuk stabil ¦ 频率和振型稳定 ¦ stabile Frequenz und Form
stable frequency, damping and shape ¦ frekuensi, redaman, dan bentuk stabil ¦ 频率、阻尼和振型均稳定 ¦ stabile Frequenz, Dämpfung und Form
The channels are still being read: try again in a moment ¦ Kanal masih dibaca: coba lagi sebentar lagi ¦ 仍在读取通道：请稍后再试 ¦ Die Kanäle werden noch gelesen: gleich noch einmal versuchen
Assign the measured channels in the DOFs tab first ¦ Tetapkan dulu kanal yang diukur di tab DOF ¦ 请先在“自由度”选项卡中分配测量通道 ¦ Zuerst die gemessenen Kanäle im Reiter FHG zuordnen
`);
