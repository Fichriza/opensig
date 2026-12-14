/* OpenSig interface texts, part 3 of the tools (batch, recovery, MCP dialog, value picker, scripts, graph style,
   table, video). English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
Generated script ¦ Skrip yang dibuat ¦ 生成的脚本 ¦ Erzeugtes Skript
Batch file ¦ Berkas batch ¦ 批处理文件 ¦ Batchdatei
Save script… ¦ Simpan skrip… ¦ 保存脚本… ¦ Skript speichern…
Copy script to clipboard ¦ Salin skrip ke papan klip ¦ 将脚本复制到剪贴板 ¦ Skript in die Zwischenablage kopieren
Recover workspace ¦ Pulihkan ruang kerja ¦ 恢复工作区 ¦ Arbeitsbereich wiederherstellen
OpenSig was not closed normally. Restore the workspaces auto-saved at {0}? ¦ OpenSig tidak ditutup dengan normal. Pulihkan ruang kerja yang tersimpan otomatis pada {0}? ¦ OpenSig 未正常关闭。是否恢复 {0} 自动保存的工作区？ ¦ OpenSig wurde nicht normal beendet. Die um {0} automatisch gespeicherten Arbeitsbereiche wiederherstellen?
Restore ¦ Pulihkan ¦ 恢复 ¦ Wiederherstellen
Discard ¦ Buang ¦ 放弃 ¦ Verwerfen
restore failed ¦ pemulihan gagal ¦ 恢复失败 ¦ Wiederherstellung fehlgeschlagen
Reset acquisition window ¦ Atur ulang jendela akuisisi ¦ 重置采集窗口 ¦ Erfassungsfenster zurücksetzen
Acquisition windows and statistics reset ¦ Jendela akuisisi dan statistik diatur ulang ¦ 采集窗口和统计已重置 ¦ Erfassungsfenster und Statistik zurückgesetzt
Log data in file… ¦ Catat data ke berkas… ¦ 将数据记录到文件… ¦ Daten in Datei protokollieren…
Start logging ¦ Mulai pencatatan ¦ 开始记录 ¦ Protokollierung starten
Stop logging ¦ Hentikan pencatatan ¦ 停止记录 ¦ Protokollierung beenden
Network receiver… ¦ Penerima jaringan… ¦ 网络接收器… ¦ Netzwerkempfänger…
Network sender… ¦ Pengirim jaringan… ¦ 网络发送器… ¦ Netzwerksender…
Serial input… ¦ Input serial… ¦ 串口输入… ¦ Serieller Eingang…
Serial output… ¦ Output serial… ¦ 串口输出… ¦ Serieller Ausgang…
Instrument alarm actions… ¦ Tindakan alarm instrumen… ¦ 仪表报警动作… ¦ Aktionen bei Instrumentalarm…
The MCP server needs the desktop app (OpenSig.exe). ¦ Server MCP memerlukan aplikasi desktop (OpenSig.exe). ¦ MCP 服务器需要桌面应用（OpenSig.exe）。 ¦ Der MCP-Server benötigt die Desktop-App (OpenSig.exe).
MCP server ¦ Server MCP ¦ MCP 服务器 ¦ MCP-Server
AI assistants that use the Model Context Protocol (MCP) can work with OpenSig through tools: list the windows, open files, read signals, spectra and instrument values, add analyses and calculations, look at a graph and run the command-line commands. The assistant starts OpenSig.exe --mcp, which talks to this OpenSig and starts it when it is not running. Every change shows here. The assistant can also save files and close OpenSig through the command-line commands. ¦ Asisten AI yang memakai Model Context Protocol (MCP) dapat bekerja dengan OpenSig melalui alat: menampilkan daftar jendela, membuka berkas, membaca sinyal, spektrum, dan nilai instrumen, menambah analisis dan perhitungan, melihat grafik, dan menjalankan perintah baris perintah. Asisten menjalankan OpenSig.exe --mcp, yang berbicara dengan OpenSig ini dan memulainya bila belum berjalan. Setiap perubahan tampil di sini. Asisten juga dapat menyimpan berkas dan menutup OpenSig melalui perintah baris perintah. ¦ 使用模型上下文协议（MCP）的 AI 助手可以通过工具使用 OpenSig：列出窗口、打开文件、读取信号、频谱和仪表值、添加分析和计算、查看图形并运行命令行命令。助手会启动 OpenSig.exe --mcp，它与此 OpenSig 通信，并在其未运行时启动它。每项更改都会在这里显示。助手还可以通过命令行命令保存文件和关闭 OpenSig。 ¦ KI-Assistenten, die das Model Context Protocol (MCP) verwenden, können über Werkzeuge mit OpenSig arbeiten: Fenster auflisten, Dateien öffnen, Signale, Spektren und Instrumentwerte lesen, Analysen und Berechnungen hinzufügen, ein Diagramm ansehen und die Befehlszeilenbefehle ausführen. Der Assistent startet OpenSig.exe --mcp, das mit diesem OpenSig spricht und es startet, wenn es nicht läuft. Jede Änderung erscheint hier. Über die Befehlszeilenbefehle kann der Assistent auch Dateien speichern und OpenSig schließen.
Claude Desktop, Cursor and other apps with an mcpServers list in their settings file ¦ Claude Desktop, Cursor, dan aplikasi lain dengan daftar mcpServers di berkas pengaturannya ¦ Claude Desktop、Cursor 以及设置文件中有 mcpServers 列表的其他应用 ¦ Claude Desktop, Cursor und andere Apps mit einer mcpServers-Liste in ihrer Einstellungsdatei
Claude Code (in a terminal) ¦ Claude Code (di terminal) ¦ Claude Code（在终端中） ¦ Claude Code (in einem Terminal)
Apps that take an address: http://127.0.0.1:{0}/mcp (while the HTTP API is on) ¦ Aplikasi yang memakai alamat: http://127.0.0.1:{0}/mcp (selama HTTP API menyala) ¦ 使用地址的应用：http://127.0.0.1:{0}/mcp（HTTP API 开启期间） ¦ Apps mit einer Adresse: http://127.0.0.1:{0}/mcp (solange die HTTP-API an ist)
Apps that take an address: switch on the HTTP API (System control ▸ HTTP API…), then use http://127.0.0.1:<port>/mcp ¦ Aplikasi yang memakai alamat: nyalakan HTTP API (Kontrol sistem ▸ HTTP API…), lalu gunakan http://127.0.0.1:<port>/mcp ¦ 使用地址的应用：请开启 HTTP API（系统控制 ▸ HTTP API…），然后使用 http://127.0.0.1:<port>/mcp ¦ Apps mit einer Adresse: die HTTP-API einschalten (Systemsteuerung ▸ HTTP-API…), dann http://127.0.0.1:<port>/mcp verwenden
Copy settings ¦ Salin pengaturan ¦ 复制设置 ¦ Einstellungen kopieren
MCP settings copied ¦ Pengaturan MCP disalin ¦ MCP 设置已复制 ¦ MCP-Einstellungen kopiert
Copy Claude Code command ¦ Salin perintah Claude Code ¦ 复制 Claude Code 命令 ¦ Claude-Code-Befehl kopieren
Command copied ¦ Perintah disalin ¦ 命令已复制 ¦ Befehl kopiert
MCP reference… ¦ Referensi MCP… ¦ MCP 参考… ¦ MCP-Referenz…
MCP server… ¦ Server MCP… ¦ MCP 服务器… ¦ MCP-Server…
Nearest sample ¦ Sampel terdekat ¦ 最近的样本 ¦ Nächster Abtastwert
Highest value near the mouse ¦ Nilai tertinggi di dekat mouse ¦ 鼠标附近的最大值 ¦ Höchster Wert nahe der Maus
Lowest value near the mouse ¦ Nilai terendah di dekat mouse ¦ 鼠标附近的最小值 ¦ Niedrigster Wert nahe der Maus
Interpolated (exact X) ¦ Interpolasi (X tepat) ¦ 插值（精确 X） ¦ Interpoliert (genaues X)
Free position (mouse X and Y) ¦ Posisi bebas (X dan Y mouse) ¦ 自由位置（鼠标 X 和 Y） ¦ Freie Position (Maus-X und -Y)
Value picker on – click a graph to pick a value; drag points, ←/→ move, Delete removes. Shift+click picks at any time. ¦ Pengambil nilai aktif – klik grafik untuk mengambil nilai; seret titik, ←/→ memindah, Delete menghapus. Shift+klik mengambil kapan saja. ¦ 取值器已开启 – 单击图形拾取数值；拖动点，←/→ 移动，Delete 删除。Shift+单击随时拾取。 ¦ Werteauswahl an – ein Diagramm anklicken, um einen Wert zu übernehmen; Punkte ziehen, ←/→ verschieben, Entf löscht. Shift+Klick übernimmt jederzeit.
Add pick at X – {0} ¦ Tambah titik di X – {0} ¦ 在 X 处添加拾取点 – {0} ¦ Punkt bei X hinzufügen – {0}
X position ¦ Posisi X ¦ X 位置 ¦ X-Position
Value ¦ Nilai ¦ 值 ¦ Wert
Interpolated at exactly this X ¦ Diinterpolasi tepat pada X ini ¦ 在此 X 处精确插值 ¦ Genau bei diesem X interpoliert
Enter an X position ¦ Masukkan posisi X ¦ 请输入 X 位置 ¦ Eine X-Position eingeben
The point is outside the visible part – zoom out to see it. ¦ Titik berada di luar bagian yang terlihat – perkecil untuk melihatnya. ¦ 该点在可见部分之外 – 请缩小以查看。 ¦ Der Punkt liegt außerhalb des sichtbaren Teils – herauszoomen, um ihn zu sehen.
Point ¦ Titik ¦ 点 ¦ Punkt
X unit ¦ Satuan X ¦ X 单位 ¦ X-Einheit
Y unit ¦ Satuan Y ¦ Y 单位 ¦ Y-Einheit
Picked values ¦ Nilai terambil ¦ 拾取值 ¦ Gewählte Werte
Pick mode ¦ Mode ambil ¦ 拾取模式 ¦ Auswahlmodus
Click graphs to pick values (Ctrl+Shift+P) ¦ Klik grafik untuk mengambil nilai (Ctrl+Shift+P) ¦ 单击图形拾取数值（Ctrl+Shift+P） ¦ Diagramme anklicken, um Werte zu übernehmen (Ctrl+Shift+P)
Where a new point goes ¦ Tempat titik baru diletakkan ¦ 新点的位置 ¦ Wohin ein neuer Punkt kommt
Add at X… ¦ Tambah di X… ¦ 在 X 处添加… ¦ Bei X hinzufügen…
Add a point at a typed X position in the active window ¦ Tambah titik pada posisi X yang diketik di jendela aktif ¦ 在活动窗口中按输入的 X 位置添加点 ¦ Einen Punkt an einer eingegebenen X-Position im aktiven Fenster hinzufügen
Save CSV… ¦ Simpan CSV… ¦ 保存 CSV… ¦ CSV speichern…
Clear all ¦ Hapus semua ¦ 全部清除 ¦ Alle löschen
A {0} found by the peak detection ¦ {0} yang ditemukan oleh deteksi puncak ¦ 峰值检测找到的{0} ¦ Ein(e) {0}, gefunden von der Spitzenerkennung
Remove this point ¦ Hapus titik ini ¦ 删除此点 ¦ Diesen Punkt entfernen
Click a graph to pick a value. ¦ Klik grafik untuk mengambil nilai. ¦ 单击图形拾取数值。 ¦ Ein Diagramm anklicken, um einen Wert zu übernehmen.
No points yet – turn on Pick mode (Ctrl+Shift+P) or Shift+click a graph. ¦ Belum ada titik – aktifkan Mode ambil (Ctrl+Shift+P) atau Shift+klik grafik. ¦ 还没有点 – 请开启拾取模式（Ctrl+Shift+P）或 Shift+单击图形。 ¦ Noch keine Punkte – Auswahlmodus einschalten (Ctrl+Shift+P) oder Shift+Klick in ein Diagramm.
Add pick at X… ¦ Tambah titik di X… ¦ 在 X 处添加拾取点… ¦ Punkt bei X hinzufügen…
Clear picks in this window ¦ Hapus titik di jendela ini ¦ 清除此窗口中的拾取点 ¦ Punkte in diesem Fenster löschen
Value picker (Ctrl+Shift+P): click a graph to pick values ¦ Pengambil nilai (Ctrl+Shift+P): klik grafik untuk mengambil nilai ¦ 取值器（Ctrl+Shift+P）：单击图形拾取数值 ¦ Werteauswahl (Ctrl+Shift+P): ein Diagramm anklicken, um Werte zu übernehmen
Script needs at least {0} parent window(s) ¦ Skrip memerlukan setidaknya {0} jendela induk ¦ 脚本至少需要 {0} 个父窗口 ¦ Das Skript braucht mindestens {0} übergeordnete(s) Fenster
Script accepts at most {0} parent window(s) ¦ Skrip menerima paling banyak {0} jendela induk ¦ 脚本最多接受 {0} 个父窗口 ¦ Das Skript akzeptiert höchstens {0} übergeordnete(s) Fenster
The script must define process(input_windows, output, params) ¦ Skrip harus mendefinisikan process(input_windows, output, params) ¦ 脚本必须定义 process(input_windows, output, params) ¦ Das Skript muss process(input_windows, output, params) definieren
The script returned false ¦ Skrip mengembalikan false ¦ 脚本返回了 false ¦ Das Skript hat false zurückgegeben
Script signal ¦ Sinyal skrip ¦ 脚本信号 ¦ Skriptsignal
Script display ¦ Tampilan skrip ¦ 脚本显示 ¦ Skriptanzeige
Script instrument ¦ Instrumen skrip ¦ 脚本仪表 ¦ Skriptinstrument
Script signal source ¦ Sumber sinyal skrip ¦ 脚本信号源 ¦ Skript-Signalquelle
Script instrument source ¦ Sumber instrumen skrip ¦ 脚本仪表源 ¦ Skript-Instrumentquelle
A display script must define draw(ctx, width, height, input_windows, theme, helpers) ¦ Skrip tampilan harus mendefinisikan draw(ctx, width, height, input_windows, theme, helpers) ¦ 显示脚本必须定义 draw(ctx, width, height, input_windows, theme, helpers) ¦ Ein Anzeigeskript muss draw(ctx, width, height, input_windows, theme, helpers) definieren
JavaScript – Enter runs, Shift+Enter new line. W(1) = data of window W1, print(…), APP, DSP, IO, EXPR are available. ¦ JavaScript – Enter menjalankan, Shift+Enter baris baru. W(1) = data jendela W1, print(…), APP, DSP, IO, EXPR tersedia. ¦ JavaScript – Enter 运行，Shift+Enter 换行。W(1) = 窗口 W1 的数据，可使用 print(…)、APP、DSP、IO、EXPR。 ¦ JavaScript – Enter führt aus, Shift+Enter neue Zeile. W(1) = Daten von Fenster W1, print(…), APP, DSP, IO, EXPR sind verfügbar.
OpenSig console. Example: DSP.stats(W(1).y) ¦ Konsol OpenSig. Contoh: DSP.stats(W(1).y) ¦ OpenSig 控制台。示例：DSP.stats(W(1).y) ¦ OpenSig-Konsole. Beispiel: DSP.stats(W(1).y)
Theme default (follows light / dark mode) ¦ Bawaan tema (mengikuti mode terang / gelap) ¦ 主题默认（跟随浅色 / 深色模式） ¦ Theme-Standard (folgt hellem / dunklem Modus)
Classic (white) ¦ Klasik (putih) ¦ 经典（白色） ¦ Klassisch (weiß)
Oscilloscope (green on black) ¦ Osiloskop (hijau di atas hitam) ¦ 示波器（黑底绿线） ¦ Oszilloskop (grün auf schwarz)
Print (black on white) ¦ Cetak (hitam di atas putih) ¦ 打印（白底黑线） ¦ Druck (schwarz auf weiß)
Night (dark grey) ¦ Malam (abu-abu gelap) ¦ 夜间（深灰） ¦ Nacht (dunkelgrau)
High contrast ¦ Kontras tinggi ¦ 高对比度 ¦ Hoher Kontrast
Blueprint ¦ Cetak biru ¦ 蓝图 ¦ Blaupause
Engineering paper ¦ Kertas teknik ¦ 工程坐标纸 ¦ Millimeterpapier
Steps ¦ Tangga ¦ 阶梯 ¦ Stufen
Bars (from zero) ¦ Batang (dari nol) ¦ 柱状（从零开始） ¦ Balken (ab null)
Bars (from bottom) ¦ Batang (dari bawah) ¦ 柱状（从底部开始） ¦ Balken (ab unten)
Points only ¦ Hanya titik ¦ 仅点 ¦ Nur Punkte
Preset ¦ Preset ¦ 预设 ¦ Vorlage
(keep current) ¦ (pertahankan saat ini) ¦ （保持当前） ¦ (aktuell beibehalten)
Trace ¦ Jejak ¦ 曲线 ¦ Kurve
Style ¦ Gaya ¦ 样式 ¦ Stil
Line width ¦ Tebal garis ¦ 线宽 ¦ Linienbreite
Show points ¦ Tampilkan titik ¦ 显示点 ¦ Punkte anzeigen
Point size (pixels) ¦ Ukuran titik (piksel) ¦ 点大小（像素） ¦ Punktgröße (Pixel)
Area opacity (%) ¦ Opasitas area (%) ¦ 面积不透明度 (%) ¦ Flächendeckkraft (%)
Automatic colour (signal blue, analysis red) ¦ Warna otomatis (sinyal biru, analisis merah) ¦ 自动颜色（信号蓝色，分析红色） ¦ Automatische Farbe (Signal blau, Analyse rot)
Trace colour ¦ Warna jejak ¦ 曲线颜色 ¦ Kurvenfarbe
Background and grid ¦ Latar dan kisi ¦ 背景和网格 ¦ Hintergrund und Raster
Use the theme colours (light / dark mode) ¦ Pakai warna tema (mode terang / gelap) ¦ 使用主题颜色（浅色 / 深色模式） ¦ Theme-Farben verwenden (heller / dunkler Modus)
Background ¦ Latar ¦ 背景 ¦ Hintergrund
Show grid ¦ Tampilkan kisi ¦ 显示网格 ¦ Raster anzeigen
Grid colour ¦ Warna kisi ¦ 网格颜色 ¦ Rasterfarbe
Grid lines ¦ Garis kisi ¦ 网格线 ¦ Rasterlinien
Solid ¦ Penuh ¦ 实线 ¦ Durchgezogen
Dashed ¦ Putus-putus ¦ 虚线 ¦ Gestrichelt
Dotted ¦ Titik-titik ¦ 点线 ¦ Gepunktet
Minor grid (5 divisions) ¦ Kisi kecil (5 bagian) ¦ 次网格（5 等分） ¦ Feinraster (5 Teilungen)
Axes ¦ Sumbu ¦ 坐标轴 ¦ Achsen
Show axis labels ¦ Tampilkan label sumbu ¦ 显示轴标签 ¦ Achsenbeschriftungen anzeigen
Frame ¦ Bingkai ¦ 边框 ¦ Rahmen
Left and bottom axis ¦ Sumbu kiri dan bawah ¦ 左轴和下轴 ¦ Linke und untere Achse
Full box ¦ Kotak penuh ¦ 完整边框 ¦ Voller Rahmen
Axis colour ¦ Warna sumbu ¦ 坐标轴颜色 ¦ Achsenfarbe
Text colour ¦ Warna teks ¦ 文本颜色 ¦ Textfarbe
Axis line width ¦ Tebal garis sumbu ¦ 坐标轴线宽 ¦ Achsenlinienbreite
Font size (pixels) ¦ Ukuran huruf (piksel) ¦ 字号（像素） ¦ Schriftgröße (Pixel)
Tick marks ¦ Tanda skala ¦ 刻度线 ¦ Teilstriche
Fewer ¦ Lebih sedikit ¦ 较少 ¦ Weniger
Normal ¦ Normal ¦ 正常 ¦ Normal
More ¦ Lebih banyak ¦ 较多 ¦ Mehr
Fixed decimals (1.25) ¦ Desimal tetap (1.25) ¦ 固定小数（1.25） ¦ Feste Nachkommastellen (1.25)
Scientific (1.25e+3) ¦ Ilmiah (1.25e+3) ¦ 科学计数（1.25e+3） ¦ Wissenschaftlich (1.25e+3)
Engineering (1.25k) ¦ Teknik (1.25k) ¦ 工程计数（1.25k） ¦ Technisch (1.25k)
Decimals ¦ Desimal ¦ 小数位 ¦ Nachkommastellen
X-axis title ¦ Judul sumbu X ¦ X 轴标题 ¦ Titel der X-Achse
Y-axis title ¦ Judul sumbu Y ¦ Y 轴标题 ¦ Titel der Y-Achse
Fixed Y range (no auto-scale) ¦ Rentang Y tetap (tanpa skala otomatis) ¦ 固定 Y 范围（不自动缩放） ¦ Fester Y-Bereich (keine Autoskalierung)
Y min ¦ Y min ¦ Y 最小 ¦ Y min
Y max ¦ Y maks ¦ Y 最大 ¦ Y max
Title and legend ¦ Judul dan legenda ¦ 标题和图例 ¦ Titel und Legende
Plot title ¦ Judul plot ¦ 图表标题 ¦ Diagrammtitel
Show legend (this window and its overlays) ¦ Tampilkan legenda (jendela ini dan lapisannya) ¦ 显示图例（此窗口及其叠加） ¦ Legende anzeigen (dieses Fenster und seine Überlagerungen)
Apply to ¦ Terapkan ke ¦ 应用于 ¦ Anwenden auf
This window ¦ Jendela ini ¦ 此窗口 ¦ Dieses Fenster
All windows of this kind ({0}) ¦ Semua jendela jenis ini ({0}) ¦ 所有此类窗口（{0}） ¦ Alle Fenster dieser Art ({0})
FFT windows ¦ jendela FFT ¦ FFT 窗口 ¦ FFT-Fenster
analysis results ¦ hasil analisis ¦ 分析结果 ¦ Analyseergebnisse
All signal windows ¦ Semua jendela sinyal ¦ 所有信号窗口 ¦ Alle Signalfenster
Use this look for new windows ¦ Pakai tampilan ini untuk jendela baru ¦ 新窗口使用此外观 ¦ Dieses Aussehen für neue Fenster verwenden
Graph style – {0} ¦ Gaya grafik – {0} ¦ 图形样式 – {0} ¦ Diagrammstil – {0}
Changes show in the window right away; Cancel restores the previous style. ¦ Perubahan langsung tampil di jendela; Batal mengembalikan gaya sebelumnya. ¦ 更改会立即显示在窗口中；“取消”恢复之前的样式。 ¦ Änderungen erscheinen sofort im Fenster; Abbrechen stellt den vorherigen Stil wieder her.
Y max must be greater than Y min ¦ Y maks harus lebih besar dari Y min ¦ Y 最大值必须大于 Y 最小值 ¦ Y max muss größer als Y min sein
Reset to default ¦ Kembalikan ke bawaan ¦ 恢复默认值 ¦ Auf Standard zurücksetzen
Graph style applied to {0} window{1}{2} ¦ Gaya grafik diterapkan ke {0} jendela{2} ¦ 图形样式已应用于 {0} 个窗口{2} ¦ Diagrammstil auf {0} Fenster angewendet{2}
Copy a graph style first (Edit ▸ Copy graph style). ¦ Salin dulu gaya grafik (Edit ▸ Salin gaya grafik). ¦ 请先复制图形样式（编辑 ▸ 复制图形样式）。 ¦ Zuerst einen Diagrammstil kopieren (Bearbeiten ▸ Diagrammstil kopieren).
Graph style pasted to {0} window{1} ¦ Gaya grafik ditempel ke {0} jendela ¦ 图形样式已粘贴到 {0} 个窗口 ¦ Diagrammstil in {0} Fenster eingefügt
New windows use the theme style again ¦ Jendela baru memakai gaya tema lagi ¦ 新窗口重新使用主题样式 ¦ Neue Fenster verwenden wieder den Theme-Stil
Graph style… ¦ Gaya grafik… ¦ 图形样式… ¦ Diagrammstil…
Copy graph style ¦ Salin gaya grafik ¦ 复制图形样式 ¦ Diagrammstil kopieren
Paste graph style ¦ Tempel gaya grafik ¦ 粘贴图形样式 ¦ Diagrammstil einfügen
New windows: theme style ¦ Jendela baru: gaya tema ¦ 新窗口：主题样式 ¦ Neue Fenster: Theme-Stil
Graph style (Ctrl+Shift+G) ¦ Gaya grafik (Ctrl+Shift+G) ¦ 图形样式（Ctrl+Shift+G） ¦ Diagrammstil (Ctrl+Shift+G)
Edit node ¦ Node edit ¦ 编辑节点 ¦ Bearbeitungsknoten
The Edit node needs a 1D signal window as parent ¦ Node edit memerlukan jendela sinyal 1D sebagai induk ¦ 编辑节点需要一个一维信号窗口作为父窗口 ¦ Der Bearbeitungsknoten braucht ein 1D-Signalfenster als übergeordnetes Fenster
The formula may use numbers, + − × ÷ ^ ( ), x, y, i and functions such as sqrt or sin ¦ Rumus boleh memakai angka, + − × ÷ ^ ( ), x, y, i, dan fungsi seperti sqrt atau sin ¦ 公式可使用数字、+ − × ÷ ^ ( )、x、y、i 以及 sqrt、sin 等函数 ¦ Die Formel darf Zahlen, + − × ÷ ^ ( ), x, y, i und Funktionen wie sqrt oder sin verwenden
Unknown name in the formula: {0} ¦ Nama tidak dikenal dalam rumus: {0} ¦ 公式中有未知名称：{0} ¦ Unbekannter Name in der Formel: {0}
Restore all ¦ Pulihkan semua ¦ 全部恢复 ¦ Alle wiederherstellen
Graph ¦ Grafik ¦ 图形 ¦ Diagramm
Ready ¦ Siap ¦ 就绪 ¦ Bereit
Edited – original: {0} ¦ Diedit – asli: {0} ¦ 已编辑 – 原值：{0} ¦ Bearbeitet – Original: {0}
{0} rows · {1} edited{2} ¦ {0} baris · {1} diedit{2} ¦ {0} 行 · 已编辑 {1}{2} ¦ {0} Zeilen · {1} bearbeitet{2}
Average: {0}   Count: {1}   Sum: {2} ¦ Rata-rata: {0}   Jumlah data: {1}   Total: {2} ¦ 平均值：{0}   计数：{1}   求和：{2} ¦ Mittelwert: {0}   Anzahl: {1}   Summe: {2}
Only the Y column can be edited; X follows the sample rate. ¦ Hanya kolom Y yang dapat diedit; X mengikuti laju sampel. ¦ 只能编辑 Y 列；X 由采样率决定。 ¦ Nur die Y-Spalte lässt sich bearbeiten; X folgt der Abtastrate.
"{0}" is not a number ¦ "{0}" bukan angka ¦ “{0}”不是数字 ¦ „{0}“ ist keine Zahl
{0} cell{1} not changed: the formula gave no number ¦ {0} sel tidak diubah: rumus tidak menghasilkan angka ¦ {0} 个单元格未更改：公式没有得出数字 ¦ {0} Zelle(n) nicht geändert: Die Formel ergab keine Zahl
Select fewer rows to copy (at most 2 million). ¦ Pilih lebih sedikit baris untuk disalin (paling banyak 2 juta). ¦ 请选择较少的行进行复制（最多 200 万行）。 ¦ Weniger Zeilen zum Kopieren wählen (höchstens 2 Millionen).
Only numbers can be pasted into the table. ¦ Hanya angka yang dapat ditempel ke tabel. ¦ 只能将数字粘贴到表格中。 ¦ In die Tabelle lassen sich nur Zahlen einfügen.
{0} value{1} did not fit below the last row ¦ {0} nilai tidak muat di bawah baris terakhir ¦ 有 {0} 个值超出了最后一行 ¦ {0} Wert(e) passten nicht unter die letzte Zeile
Copied {0} row{1} ¦ {0} baris disalin ¦ 已复制 {0} 行 ¦ {0} Zeile(n) kopiert
Copying needs clipboard access ¦ Menyalin memerlukan akses papan klip ¦ 复制需要剪贴板访问权限 ¦ Kopieren braucht Zugriff auf die Zwischenablage
Type a row number or a cell such as Y100 ¦ Ketik nomor baris atau sel seperti Y100 ¦ 输入行号或单元格，例如 Y100 ¦ Eine Zeilennummer oder eine Zelle wie Y100 eingeben
This window has no values yet. ¦ Jendela ini belum memiliki nilai. ¦ 此窗口还没有数值。 ¦ Dieses Fenster hat noch keine Werte.
Edit node {0}: type into the Y column; windows linked to {1} use the edited values ¦ Node edit {0}: ketik di kolom Y; jendela yang tertaut ke {1} memakai nilai yang diedit ¦ 编辑节点 {0}：在 Y 列中输入；链接到 {1} 的窗口使用编辑后的值 ¦ Bearbeitungsknoten {0}: in die Y-Spalte schreiben; mit {1} verknüpfte Fenster verwenden die bearbeiteten Werte
Edit node (table)… ¦ Node edit (tabel)… ¦ 编辑节点（表格）… ¦ Bearbeitungsknoten (Tabelle)…
Show as table ¦ Tampilkan sebagai tabel ¦ 以表格显示 ¦ Als Tabelle anzeigen
Add edit node (table) ¦ Tambah node edit (tabel) ¦ 添加编辑节点（表格） ¦ Bearbeitungsknoten (Tabelle) hinzufügen
Video – {0} ¦ Video – {0} ¦ 视频 – {0} ¦ Video – {0}
No video file ¦ Tidak ada berkas video ¦ 没有视频文件 ¦ Keine Videodatei
synced with {0}#{1}, offset {2} s ¦ disinkronkan dengan {0}#{1}, offset {2} s ¦ 已与 {0}#{1} 同步，偏移 {2} s ¦ synchron mit {0}#{1}, Versatz {2} s
not synced with a signal ¦ tidak disinkronkan dengan sinyal ¦ 未与信号同步 ¦ nicht mit einem Signal synchronisiert
This video cannot be played here (its format or codec is not supported). ¦ Video ini tidak dapat diputar di sini (format atau codec-nya tidak didukung). ¦ 此视频无法在此播放（不支持其格式或编解码器）。 ¦ Dieses Video lässt sich hier nicht abspielen (Format oder Codec nicht unterstützt).
Loading… ¦ Memuat… ¦ 正在加载… ¦ Laden…
The video {0}is not loaded. ¦ Video {0}tidak dimuat. ¦ 视频 {0}未加载。 ¦ Das Video {0}ist nicht geladen.
Open the video file… ¦ Buka berkas video… ¦ 打开视频文件… ¦ Videodatei öffnen…
The signal time at which the video starts (s) ¦ Waktu sinyal saat video dimulai (s) ¦ 视频开始时的信号时间 (s) ¦ Signalzeit, zu der das Video beginnt (s)
The video's own sound when it plays by itself (while its signal plays, only the signal is heard) ¦ Suara video sendiri saat diputar sendiri (saat sinyalnya diputar, hanya sinyal yang terdengar) ¦ 视频单独播放时的自带声音（播放其信号时只听到信号） ¦ Der eigene Ton des Videos, wenn es allein läuft (während sein Signal spielt, ist nur das Signal zu hören)
Sound ¦ Suara ¦ 声音 ¦ Ton
Open video… ¦ Buka video… ¦ 打开视频… ¦ Video öffnen…
Open another video file in this window ¦ Buka berkas video lain di jendela ini ¦ 在此窗口中打开另一个视频文件 ¦ Eine andere Videodatei in diesem Fenster öffnen
Sync with signal… ¦ Sinkronkan dengan sinyal… ¦ 与信号同步… ¦ Mit Signal synchronisieren…
The signal this video plays in step with, and the time offset ¦ Sinyal yang berjalan bersama video ini, dan offset waktunya ¦ 此视频同步播放的信号及时间偏移 ¦ Das Signal, mit dem dieses Video im Gleichschritt läuft, und der Zeitversatz
One frame back (1/30 s) ¦ Mundur satu bingkai (1/30 s) ¦ 后退一帧（1/30 s） ¦ Ein Bild zurück (1/30 s)
One frame on (1/30 s) ¦ Maju satu bingkai (1/30 s) ¦ 前进一帧（1/30 s） ¦ Ein Bild vor (1/30 s)
Sync video with a signal ¦ Sinkronkan video dengan sinyal ¦ 将视频与信号同步 ¦ Video mit einem Signal synchronisieren
The video plays in step with the signal: with it (F5), at its cursor and with its visible part. The offset is the signal time at which the video starts – for a camera started 2.5 s after the recorder, 2.5. ¦ Video berjalan bersama sinyal: saat diputar (F5), pada kursornya, dan dengan bagian yang terlihat. Offset adalah waktu sinyal saat video dimulai – untuk kamera yang dinyalakan 2,5 s setelah perekam, 2.5. ¦ 视频与信号同步播放：随信号播放（F5）、跟随其光标及其可见部分。偏移是视频开始时的信号时间 – 若相机比记录仪晚 2.5 s 启动，则为 2.5。 ¦ Das Video läuft im Gleichschritt mit dem Signal: beim Abspielen (F5), an seinem Cursor und mit seinem sichtbaren Teil. Der Versatz ist die Signalzeit, zu der das Video beginnt – für eine Kamera, die 2,5 s nach dem Rekorder gestartet wurde, 2.5.
None – the video plays by itself ¦ Tidak ada – video diputar sendiri ¦ 无 – 视频单独播放 ¦ Keines – das Video läuft allein
Offset (s) ¦ Offset (s) ¦ 偏移 (s) ¦ Versatz (s)
{0}: this video cannot be played here (its format or codec is not supported) ¦ {0}: video ini tidak dapat diputar di sini (format atau codec-nya tidak didukung) ¦ {0}：此视频无法在此播放（不支持其格式或编解码器） ¦ {0}: Dieses Video lässt sich hier nicht abspielen (Format oder Codec nicht unterstützt)
Open the sound too? ¦ Buka suaranya juga? ¦ 同时打开声音吗？ ¦ Auch den Ton öffnen?
{0} is {1} MB. Opening its sound as a signal reads the whole file. ¦ {0} berukuran {1} MB. Membuka suaranya sebagai sinyal membaca seluruh berkas. ¦ {0} 大小为 {1} MB。将其声音作为信号打开会读取整个文件。 ¦ {0} ist {1} MB groß. Den Ton als Signal zu öffnen liest die ganze Datei.
{0} has no sound track that can be read – sync it with a signal (Sync with signal…) ¦ {0} tidak memiliki trek suara yang dapat dibaca – sinkronkan dengan sinyal (Sinkronkan dengan sinyal…) ¦ {0} 没有可读取的音轨 – 请将其与信号同步（与信号同步…） ¦ {0} hat keine lesbare Tonspur – mit einem Signal synchronisieren (Mit Signal synchronisieren…)
{0}: no picture, only the sound was opened ¦ {0}: tidak ada gambar, hanya suara yang dibuka ¦ {0}：没有画面，仅打开了声音 ¦ {0}: kein Bild, nur der Ton wurde geöffnet
{0}: the video plays with its sound – F5 in the sound window, or the video's own ▶ ¦ {0}: video diputar dengan suaranya – F5 di jendela suara, atau ▶ milik video ¦ {0}：视频与其声音一起播放 – 在声音窗口中按 F5，或使用视频自身的 ▶ ¦ {0}: Das Video läuft mit seinem Ton – F5 im Tonfenster oder das ▶ des Videos
{0} opened – Sync with signal… links it to a recording ¦ {0} dibuka – Sinkronkan dengan sinyal… menautkannya ke rekaman ¦ 已打开 {0} – “与信号同步…”可将其链接到记录 ¦ {0} geöffnet – Mit Signal synchronisieren… verknüpft es mit einer Aufnahme
The video window is gone ¦ Jendela video sudah tidak ada ¦ 视频窗口已不存在 ¦ Das Videofenster ist nicht mehr da
Video attached – set the offset if the camera started at another time than the recording ¦ Video dilampirkan – atur offset jika kamera dimulai pada waktu lain dari rekaman ¦ 已附加视频 – 若相机与记录的启动时间不同，请设置偏移 ¦ Video angehängt – den Versatz einstellen, wenn die Kamera zu einer anderen Zeit als die Aufnahme gestartet wurde
Attach a video… ¦ Lampirkan video… ¦ 附加视频… ¦ Video anhängen…
`);
