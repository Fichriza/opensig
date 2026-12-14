/* OpenSig interface texts, part 1 of the main window (menus, toolbar, common dialogs).
   English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js; test/i18n-extract.js lists the texts. */
I18N.table(String.raw`
# generic: a text with its shortcut or unit in brackets, the parts translated by themselves
{0} ({1}) ¦ {0} ({1}) ¦ {0}（{1}） ¦ {0} ({1})
Off ¦ Mati ¦ 关闭 ¦ Aus
On ¦ Nyala ¦ 开启 ¦ Ein
Examples ¦ Contoh ¦ 示例 ¦ Beispiele
Apply ¦ Terapkan ¦ 应用 ¦ Übernehmen
System control ¦ Kontrol sistem ¦ 系统控制 ¦ Systemsteuerung
Standard (light blue) ¦ Standar (biru muda) ¦ 标准（浅蓝） ¦ Standard (hellblau)
Classic grey (1990s) ¦ Abu-abu klasik (1990-an) ¦ 经典灰色（1990 年代） ¦ Klassisch grau (1990er)
Classic blue (2000s) ¦ Biru klasik (2000-an) ¦ 经典蓝色（2000 年代） ¦ Klassisch blau (2000er)
Glass (late 2000s) ¦ Kaca (akhir 2000-an) ¦ 玻璃（2000 年代后期） ¦ Glas (späte 2000er)
Window ¦ Jendela ¦ 窗口 ¦ Fenster
(unlinked) ¦ (tidak tertaut) ¦ （未链接） ¦ (nicht verknüpft)
Only derived windows (FFT, filters, instruments, …) can be linked to a parent. ¦ Hanya jendela turunan (FFT, filter, instrumen, …) yang dapat ditautkan ke induk. ¦ 只有派生窗口（FFT、滤波器、仪表等）可以链接到父窗口。 ¦ Nur abgeleitete Fenster (FFT, Filter, Instrumente, …) können mit einem übergeordneten Fenster verknüpft werden.
Calculator windows link to the windows named in their expression. ¦ Jendela kalkulator tertaut ke jendela yang disebut dalam ekspresinya. ¦ 计算器窗口链接到其表达式中引用的窗口。 ¦ Rechnerfenster sind mit den Fenstern verknüpft, die in ihrem Ausdruck stehen.
That would create a cycle. ¦ Itu akan membuat siklus. ¦ 这会形成循环。 ¦ Das würde einen Zyklus erzeugen.
Reference at least one window (W1, W2, …) ¦ Rujuk setidaknya satu jendela (W1, W2, …) ¦ 至少引用一个窗口（W1、W2 等） ¦ Mindestens ein Fenster angeben (W1, W2, …)
Window W{0} does not exist ¦ Jendela W{0} tidak ada ¦ 窗口 W{0} 不存在 ¦ Fenster W{0} existiert nicht
W{0} is not a signal or spectrum window ¦ W{0} bukan jendela sinyal atau spektrum ¦ W{0} 不是信号或频谱窗口 ¦ W{0} ist kein Signal- oder Spektrumfenster
A calculation cannot use its own result ¦ Perhitungan tidak dapat memakai hasilnya sendiri ¦ 计算不能使用自身的结果 ¦ Eine Berechnung kann ihr eigenes Ergebnis nicht verwenden
W{0} uses W{1} – that would make a loop ¦ W{0} memakai W{1}, itu akan membuat lingkaran ¦ W{0} 使用了 W{1}，这会形成循环 ¦ W{0} verwendet W{1}, das ergäbe eine Schleife
No parent window ¦ Tidak ada jendela induk ¦ 没有父窗口 ¦ Kein übergeordnetes Fenster
Parent window has an error ¦ Jendela induk mengalami galat ¦ 父窗口有错误 ¦ Das übergeordnete Fenster hat einen Fehler
Waiting for parent data ¦ Menunggu data induk ¦ 正在等待父窗口数据 ¦ Warte auf Daten des übergeordneten Fensters
{0}: the {1} axis is locked. Click its lock in the lower left corner of the graph to unlock it. ¦ {0}: sumbu {1} terkunci. Klik kuncinya di sudut kiri bawah grafik untuk membukanya. ¦ {0}：{1} 轴已锁定。单击图形左下角的锁即可解锁。 ¦ {0}: Die {1}-Achse ist gesperrt. Klicken Sie auf ihr Schloss unten links im Diagramm, um sie zu entsperren.
{0} axis locked: click to unlock ¦ Sumbu {0} terkunci: klik untuk membuka ¦ {0} 轴已锁定：单击解锁 ¦ {0}-Achse gesperrt: zum Entsperren klicken
Lock the {0} axis: zooming, panning and playing leave its range as it is ¦ Kunci sumbu {0}: zoom, geser, dan putar tidak mengubah rentangnya ¦ 锁定 {0} 轴：缩放、平移和播放不会改变其范围 ¦ {0}-Achse sperren: Zoomen, Verschieben und Abspielen lassen ihren Bereich unverändert
{0} axis: drag to move it, turn the wheel to zoom it, double-click to type its range ¦ Sumbu {0}: seret untuk menggeser, putar roda untuk zoom, klik ganda untuk mengetik rentangnya ¦ {0} 轴：拖动以移动，滚动滚轮以缩放，双击以输入范围 ¦ {0}-Achse: ziehen zum Verschieben, Mausrad zum Zoomen, Doppelklick zum Eingeben des Bereichs
(locked) ¦ (terkunci) ¦ （已锁定） ¦ (gesperrt)
Computing… ¦ Menghitung… ¦ 正在计算… ¦ Berechne…
(right axis) ¦ (sumbu kanan) ¦ （右轴） ¦ (rechte Achse)
{0} segments × {1} bins · {2} pts · Δf {3} Hz · Δt {4} s · {5} ¦ {0} segmen × {1} bin · {2} titik · Δf {3} Hz · Δt {4} s · {5} ¦ {0} 段 × {1} 个频点 · {2} 点 · Δf {3} Hz · Δt {4} s · {5} ¦ {0} Segmente × {1} Bins · {2} Pkt. · Δf {3} Hz · Δt {4} s · {5}
min {0} · max {1} · {2} values ¦ min {0} · maks {1} · {2} nilai ¦ 最小 {0} · 最大 {1} · {2} 个值 ¦ min {0} · max {1} · {2} Werte
cursor: t {0} · f {1} Hz · {2} ¦ kursor: t {0} · f {1} Hz · {2} ¦ 光标：t {0} · f {1} Hz · {2} ¦ Cursor: t {0} · f {1} Hz · {2}
Nothing to copy ¦ Tidak ada yang disalin ¦ 没有可复制的内容 ¦ Nichts zu kopieren
(part) ¦ (bagian) ¦ （部分） ¦ (Teil)
Only time signals can be played ¦ Hanya sinyal waktu yang dapat diputar ¦ 只能播放时间信号 ¦ Nur Zeitsignale können abgespielt werden
Nothing to play ¦ Tidak ada yang diputar ¦ 没有可播放的内容 ¦ Nichts abzuspielen
{0}: the X axis is locked, so the visible part cannot move through the signal. Unlock it (the X lock in the lower left corner of the graph) to play. ¦ {0}: sumbu X terkunci, sehingga bagian yang terlihat tidak dapat bergerak sepanjang sinyal. Buka kuncinya (kunci X di sudut kiri bawah grafik) untuk memutar. ¦ {0}：X 轴已锁定，可见部分无法在信号中移动。请解锁（图形左下角的 X 锁）后再播放。 ¦ {0}: Die X-Achse ist gesperrt, daher kann sich der sichtbare Teil nicht durch das Signal bewegen. Entsperren Sie sie (das X-Schloss unten links im Diagramm), um abzuspielen.
This browser does not allow audio input here (needs https or localhost). ¦ Browser ini tidak mengizinkan input audio di sini (perlu https atau localhost). ¦ 此浏览器不允许在此处进行音频输入（需要 https 或 localhost）。 ¦ Dieser Browser erlaubt hier keinen Audioeingang (https oder localhost nötig).
Live input{0} ({1}) ¦ Input langsung{0} ({1}) ¦ 实时输入{0}（{1}） ¦ Live-Eingang{0} ({1})
Recorded input ¦ Input terekam ¦ 录制的输入 ¦ Aufgezeichneter Eingang
Live input ¦ Input langsung ¦ 实时输入 ¦ Live-Eingang
trigger(s) ¦ pemicu ¦ 个触发 ¦ Trigger
No stopped acquisition windows. Use Data acquisition ▸ Open data acquisition first. ¦ Tidak ada jendela akuisisi yang berhenti. Gunakan dulu Akuisisi data ▸ Buka akuisisi data. ¦ 没有已停止的采集窗口。请先使用“数据采集 ▸ 打开数据采集”。 ¦ Keine angehaltenen Erfassungsfenster. Zuerst Datenerfassung ▸ Datenerfassung öffnen verwenden.
Not an OpenSig workspace file ¦ Bukan berkas ruang kerja OpenSig ¦ 不是 OpenSig 工作区文件 ¦ Keine OpenSig-Arbeitsbereichsdatei
This window is a source signal; choose "subtree only". ¦ Jendela ini adalah sinyal sumber; pilih "hanya subpohon". ¦ 此窗口是源信号；请选择“仅子树”。 ¦ Dieses Fenster ist ein Quellsignal; wählen Sie „nur Teilbaum“.
No derived windows to save. ¦ Tidak ada jendela turunan untuk disimpan. ¦ 没有可保存的派生窗口。 ¦ Keine abgeleiteten Fenster zum Speichern.
Not an OpenSig custom tool ¦ Bukan alat kustom OpenSig ¦ 不是 OpenSig 自定义工具 ¦ Kein benutzerdefiniertes OpenSig-Werkzeug
Workspace ¦ Ruang kerja ¦ 工作区 ¦ Arbeitsbereich
Peak detection… ¦ Deteksi puncak… ¦ 峰值检测… ¦ Spitzenerkennung…
Signal tools ¦ Alat sinyal ¦ 信号工具 ¦ Signalwerkzeuge
Method ¦ Metode ¦ 方法 ¦ Methode
Result ¦ Hasil ¦ 结果 ¦ Ergebnis
Name ¦ Nama ¦ 名称 ¦ Name
Peak detection ¦ Deteksi puncak ¦ 峰值检测 ¦ Spitzenerkennung
3D tools ¦ Alat 3D ¦ 3D 工具 ¦ 3D-Werkzeuge
Help ¦ Bantuan ¦ 帮助 ¦ Hilfe
Show ¦ Tampilkan ¦ 显示 ¦ Anzeigen
Hide ¦ Sembunyikan ¦ 隐藏 ¦ Ausblenden
Show all ({0}) ¦ Tampilkan semua ({0}) ¦ 全部显示（{0}） ¦ Alle anzeigen ({0})
Instruments ¦ Instrumen ¦ 仪表 ¦ Instrumente
Spectral analysis defaults ¦ Bawaan analisis spektrum ¦ 频谱分析默认设置 ¦ Standardwerte der Spektralanalyse
Signal generator ¦ Generator sinyal ¦ 信号发生器 ¦ Signalgenerator
Copy detected peaks ¦ Salin puncak yang terdeteksi ¦ 复制检测到的峰值 ¦ Erkannte Spitzen kopieren
Spectrogram view ¦ Tampilan spektrogram ¦ 频谱图视图 ¦ Spektrogrammansicht
Mesh view ¦ Tampilan mesh ¦ 网格视图 ¦ Gitteransicht
Mesh level in dB ¦ Level mesh dalam dB ¦ 网格电平（dB） ¦ Gitterpegel in dB
Cursor ¦ Kursor ¦ 光标 ¦ Cursor
Show colour map ¦ Tampilkan peta warna ¦ 显示色图 ¦ Farbskala anzeigen
Invert colours ¦ Balik warna ¦ 反转颜色 ¦ Farben umkehren
Palette ¦ Palet ¦ 调色板 ¦ Palette
Expression ¦ Ekspresi ¦ 表达式 ¦ Ausdruck
unlinked – it keeps its last result ¦ tidak tertaut, menyimpan hasil terakhirnya ¦ 未链接，保留其最后的结果 ¦ nicht verknüpft, behält sein letztes Ergebnis
Format ¦ Format ¦ 格式 ¦ Format
WAV – 32-bit float ¦ WAV – float 32-bit ¦ WAV – 32 位浮点 ¦ WAV – 32-Bit-Gleitkomma
WAV – 16-bit PCM (normalized) ¦ WAV – PCM 16-bit (dinormalisasi) ¦ WAV – 16 位 PCM（归一化） ¦ WAV – 16-Bit-PCM (normiert)
File name ¦ Nama berkas ¦ 文件名 ¦ Dateiname
"To" must be greater than "From" ¦ "Sampai" harus lebih besar dari "Dari" ¦ “到”必须大于“从” ¦ „Bis“ muss größer als „Von“ sein
FFT with default spectral analysis settings ¦ FFT dengan pengaturan analisis spektrum bawaan ¦ 使用默认频谱分析设置的 FFT ¦ FFT mit den Standardeinstellungen der Spektralanalyse
Time FFT… ¦ FFT waktu… ¦ 时间 FFT… ¦ Zeit-FFT…
Spectrogram… ¦ Spektrogram… ¦ 频谱图… ¦ Spektrogramm…
FFT filter… ¦ Filter FFT… ¦ FFT 滤波器… ¦ FFT-Filter…
Sample rate ¦ Laju sampel ¦ 采样率 ¦ Abtastrate
Sample rate (samples/s) ¦ Laju sampel (sampel/s) ¦ 采样率（样本/秒） ¦ Abtastrate (Abtastwerte/s)
Must be positive ¦ Harus positif ¦ 必须为正数 ¦ Muss positiv sein
{0}: {1} ch · {2} Hz · {3}-bit{4} ¦ {0}: {1} kanal · {2} Hz · {3}-bit{4} ¦ {0}：{1} 通道 · {2} Hz · {3} 位{4} ¦ {0}: {1} Kan. · {2} Hz · {3} Bit{4}
Close ¦ Tutup ¦ 关闭 ¦ Schließen
Min frequency (Hz) ¦ Frekuensi min (Hz) ¦ 最小频率 (Hz) ¦ Min. Frequenz (Hz)
Max frequency (Hz) ¦ Frekuensi maks (Hz) ¦ 最大频率 (Hz) ¦ Max. Frequenz (Hz)
Weighting ¦ Pembobotan ¦ 计权 ¦ Bewertung
Z (none) ¦ Z (tanpa) ¦ Z（无） ¦ Z (keine)
A-weighting ¦ Pembobotan A ¦ A 计权 ¦ A-Bewertung
C-weighting ¦ Pembobotan C ¦ C 计权 ¦ C-Bewertung
To (Hz) ¦ Sampai (Hz) ¦ 到 (Hz) ¦ Bis (Hz)
"To" must be larger than "From" ¦ "Sampai" harus lebih besar dari "Dari" ¦ “到”必须大于“从” ¦ „Bis“ muss größer als „Von“ sein
Minimum ¦ Minimum ¦ 最小值 ¦ Minimum
Tab ¦ Tab ¦ 制表符 ¦ Tabulator
Select a time-signal window first. ¦ Pilih dulu jendela sinyal waktu. ¦ 请先选择一个时间信号窗口。 ¦ Zuerst ein Zeitsignalfenster auswählen.
Magnitude ¦ Magnitudo ¦ 幅值 ¦ Betrag
Rectangle ¦ Persegi ¦ 矩形 ¦ Rechteck
Envelope (Hilbert transform) ¦ Selubung (transformasi Hilbert) ¦ 包络（希尔伯特变换） ¦ Hüllkurve (Hilbert-Transformation)
Maximum ¦ Maksimum ¦ 最大值 ¦ Maximum
Maximum position (interpolated) ¦ Posisi maksimum (diinterpolasi) ¦ 最大值位置（插值） ¦ Position des Maximums (interpoliert)
Save window as custom tool ¦ Simpan jendela sebagai alat kustom ¦ 将窗口保存为自定义工具 ¦ Fenster als benutzerdefiniertes Werkzeug speichern
Display ¦ Tampilan ¦ 显示 ¦ Anzeige
Back ¦ Kembali ¦ 后退 ¦ Zurück
File ¦ Berkas ¦ 文件 ¦ Datei
Signal from clipboard data… (ASCII / CSV) ¦ Sinyal dari data papan klip… (ASCII / CSV) ¦ 来自剪贴板数据的信号…（ASCII / CSV） ¦ Signal aus Zwischenablage… (ASCII / CSV)
Save visible signal part as… ¦ Simpan bagian sinyal yang terlihat sebagai… ¦ 将可见信号部分另存为… ¦ Sichtbaren Signalteil speichern unter…
Load workspace… ¦ Muat ruang kerja… ¦ 加载工作区… ¦ Arbeitsbereich laden…
Use custom tool from file… ¦ Pakai alat kustom dari berkas… ¦ 从文件使用自定义工具… ¦ Benutzerdefiniertes Werkzeug aus Datei…
Window and its subtree… ¦ Jendela dan subpohonnya… ¦ 窗口及其子树… ¦ Fenster mit Teilbaum…
Subtree only… ¦ Hanya subpohon… ¦ 仅子树… ¦ Nur Teilbaum…
Application settings… ¦ Pengaturan aplikasi… ¦ 应用程序设置… ¦ Programmeinstellungen…
Application settings ¦ Pengaturan aplikasi ¦ 应用程序设置 ¦ Programmeinstellungen
Edit ¦ Edit ¦ 编辑 ¦ Bearbeiten
Save picture as PNG… ¦ Simpan gambar sebagai PNG… ¦ 将图片保存为 PNG… ¦ Bild als PNG speichern…
Sample rate change (w/o resampling)… ¦ Ubah laju sampel (tanpa resampling)… ¦ 更改采样率（不重采样）… ¦ Abtastrate ändern (ohne Neuabtastung)…
Display style ¦ Gaya tampilan ¦ 显示样式 ¦ Darstellungsart
Persistence display ¦ Tampilan persistensi ¦ 余辉显示 ¦ Nachleuchtanzeige
Play & navigate ¦ Putar & navigasi ¦ 播放与导航 ¦ Wiedergabe & Navigation
Step left / right ¦ Langkah kiri / kanan ¦ 向左 / 向右步进 ¦ Schritt links / rechts
Adjust volume automatically ¦ Atur volume otomatis ¦ 自动调节音量 ¦ Lautstärke automatisch anpassen
Instantaneous frequency (Hilbert transform) ¦ Frekuensi sesaat (transformasi Hilbert) ¦ 瞬时频率（希尔伯特变换） ¦ Momentanfrequenz (Hilbert-Transformation)
Other octave plots ¦ Plot oktaf lainnya ¦ 其他倍频程图 ¦ Weitere Oktavdiagramme
Spectral analysis defaults… ¦ Bawaan analisis spektrum… ¦ 频谱分析默认设置… ¦ Standardwerte der Spektralanalyse…
Signal calculator… ¦ Kalkulator sinyal… ¦ 信号计算器… ¦ Signalrechner…
Value at (with marker)… ¦ Nilai di (dengan penanda)… ¦ 某点的值（带标记）… ¦ Wert bei (mit Markierung)…
Kurtosis ¦ Kurtosis ¦ 峰度 ¦ Kurtosis
Peak count ¦ Jumlah puncak ¦ 峰值数量 ¦ Anzahl der Spitzen
Spectrogram with default settings ¦ Spektrogram dengan pengaturan bawaan ¦ 使用默认设置的频谱图 ¦ Spektrogramm mit Standardeinstellungen
Adjust Z-axis… ¦ Atur sumbu Z… ¦ 调整 Z 轴… ¦ Z-Achse anpassen…
Show signals as overlay… ¦ Tampilkan sinyal sebagai lapisan… ¦ 叠加显示信号… ¦ Signale überlagert anzeigen…
Contents… ¦ Daftar isi… ¦ 目录… ¦ Inhalt…
ASCII / CSV files ¦ Berkas ASCII / CSV ¦ ASCII / CSV 文件 ¦ ASCII-/CSV-Dateien
Import ASCII / CSV… ¦ Impor ASCII / CSV… ¦ 导入 ASCII / CSV… ¦ ASCII / CSV importieren…
Data acquisition ¦ Akuisisi data ¦ 数据采集 ¦ Datenerfassung
Frequency (Hz) ¦ Frekuensi (Hz) ¦ 频率 (Hz) ¦ Frequenz (Hz)
From ¦ Dari ¦ 从 ¦ Von
To ¦ Sampai ¦ 到 ¦ Bis
Rename ¦ Ganti nama ¦ 重命名 ¦ Umbenennen
Channels ¦ Kanal ¦ 通道 ¦ Kanäle
Mode ¦ Mode ¦ 模态 ¦ Mode
Height ¦ Tinggi ¦ 高度 ¦ Höhe
Position ¦ Posisi ¦ 位置 ¦ Position
OpenSig User Manual ¦ Panduan Pengguna OpenSig (bahasa Inggris) ¦ OpenSig 用户手册（英文） ¦ OpenSig-Benutzerhandbuch (Englisch)
Forward ¦ Maju ¦ 前进 ¦ Vorwärts
Home ¦ Beranda ¦ 主页 ¦ Startseite
Type in the keyword to find: ¦ Ketik kata kunci yang dicari: ¦ 输入要查找的关键字： ¦ Gesuchtes Stichwort eingeben:
Type in the word(s) to search for: ¦ Ketik kata yang dicari: ¦ 输入要搜索的词： ¦ Suchbegriff(e) eingeben:
List Topics ¦ Daftar topik ¦ 列出主题 ¦ Themen auflisten
Select topic to display: ¦ Pilih topik untuk ditampilkan: ¦ 选择要显示的主题： ¦ Anzuzeigendes Thema wählen:
Title ¦ Judul ¦ 标题 ¦ Titel
Location ¦ Lokasi ¦ 位置 ¦ Ort
Rank ¦ Peringkat ¦ 排名 ¦ Rang
Show the Contents, Index and Search tabs ¦ Tampilkan tab Daftar isi, Indeks dan Cari ¦ 显示目录、索引和搜索选项卡 ¦ Registerkarten Inhalt, Index und Suche anzeigen
Hide the Contents, Index and Search tabs ¦ Sembunyikan tab Daftar isi, Indeks dan Cari ¦ 隐藏目录、索引和搜索选项卡 ¦ Registerkarten Inhalt, Index und Suche ausblenden
Contents ¦ Daftar isi ¦ 目录 ¦ Inhalt
Index ¦ Indeks ¦ 索引 ¦ Index
Search ¦ Cari ¦ 搜索 ¦ Suche
Contents ›› ¦ Daftar isi ›› ¦ 目录 ›› ¦ Inhalt ››
In this book ¦ Dalam buku ini ¦ 本书内容 ¦ In diesem Buch
Keys ¦ Tombol ¦ 按键 ¦ Tasten
Command ¦ Perintah ¦ 命令 ¦ Befehl
Host request failed ¦ Permintaan ke host gagal ¦ 主机请求失败 ¦ Host-Anfrage fehlgeschlagen
{0} could not be read ({1}) ¦ {0} tidak dapat dibaca ({1}) ¦ 无法读取 {0}（{1}） ¦ {0} konnte nicht gelesen werden ({1})
This feature needs the OpenSig desktop app (OpenSig.exe). ¦ Fitur ini memerlukan aplikasi desktop OpenSig (OpenSig.exe). ¦ 此功能需要 OpenSig 桌面应用（OpenSig.exe）。 ¦ Diese Funktion benötigt die OpenSig-Desktop-App (OpenSig.exe).
Input device ¦ Perangkat input ¦ 输入设备 ¦ Eingabegerät
Default input ¦ Input bawaan ¦ 默认输入 ¦ Standardeingang
Input ¦ Input ¦ 输入 ¦ Eingang
Device default ¦ Bawaan perangkat ¦ 设备默认 ¦ Gerätestandard
Acquisition mode ¦ Mode akuisisi ¦ 采集模式 ¦ Erfassungsmodus
Continuous acquisition (keep last N sec) ¦ Akuisisi terus-menerus (simpan N detik terakhir) ¦ 连续采集（保留最后 N 秒） ¦ Fortlaufende Erfassung (letzte N s behalten)
Timed acquisition (acquire N sec, then stop) ¦ Akuisisi berwaktu (rekam N detik, lalu berhenti) ¦ 定时采集（采集 N 秒后停止） ¦ Zeitgesteuerte Erfassung (N s erfassen, dann anhalten)
N seconds ¦ N detik ¦ N 秒 ¦ N Sekunden
Open a linked FFT window ¦ Buka jendela FFT tertaut ¦ 打开链接的 FFT 窗口 ¦ Verknüpftes FFT-Fenster öffnen
Start acquisition ¦ Mulai akuisisi ¦ 开始采集 ¦ Erfassung starten
Seconds must be between 0 and 600 ¦ Detik harus antara 0 dan 600 ¦ 秒数必须在 0 到 600 之间 ¦ Sekunden müssen zwischen 0 und 600 liegen
Open data acquisition… ¦ Buka akuisisi data… ¦ 打开数据采集… ¦ Datenerfassung öffnen…
Stop acquisition ¦ Hentikan akuisisi ¦ 停止采集 ¦ Erfassung anhalten
Acquisition stopped ¦ Akuisisi dihentikan ¦ 采集已停止 ¦ Erfassung angehalten
Dominant frequency ¦ Frekuensi dominan ¦ 主频 ¦ Dominante Frequenz
Line ¦ Garis ¦ 线条 ¦ Linie
Area ¦ Area ¦ 面积图 ¦ Fläche
Number format ¦ Format angka ¦ 数字格式 ¦ Zahlenformat
Automatic ¦ Otomatis ¦ 自动 ¦ Automatisch
Logarithmic X-axis ¦ Sumbu X logaritmik ¦ 对数 X 轴 ¦ Logarithmische X-Achse
Logarithmic Y-axis ¦ Sumbu Y logaritmik ¦ 对数 Y 轴 ¦ Logarithmische Y-Achse
Triple line width ¦ Tebal garis tiga kali ¦ 三倍线宽 ¦ Dreifache Linienbreite
Rename workspace tab ¦ Ganti nama tab ruang kerja ¦ 重命名工作区选项卡 ¦ Registerkarte des Arbeitsbereichs umbenennen
Close workspace tab ¦ Tutup tab ruang kerja ¦ 关闭工作区选项卡 ¦ Registerkarte des Arbeitsbereichs schließen
Close "{0}" and its {1} window{2}? ¦ Tutup "{0}" beserta {1} jendelanya? ¦ 关闭“{0}”及其 {1} 个窗口？ ¦ „{0}“ und seine {1} Fenster schließen?
New workspace tab ¦ Tab ruang kerja baru ¦ 新建工作区选项卡 ¦ Neue Registerkarte
{0} – {1}\nDouble-click to rename ¦ {0} – {1}\nKlik ganda untuk mengganti nama ¦ {0} – {1}\n双击重命名 ¦ {0} – {1}\nDoppelklick zum Umbenennen
Rename workspace tab… ¦ Ganti nama tab ruang kerja… ¦ 重命名工作区选项卡… ¦ Registerkarte umbenennen…
Next workspace tab ¦ Tab ruang kerja berikutnya ¦ 下一个工作区选项卡 ¦ Nächste Registerkarte
Previous workspace tab ¦ Tab ruang kerja sebelumnya ¦ 上一个工作区选项卡 ¦ Vorherige Registerkarte
Cancel ¦ Batal ¦ 取消 ¦ Abbrechen
OK ¦ OK ¦ 确定 ¦ OK
Open or select a window first (File ▸ Open signal, or Signal tools ▸ Signal generator). ¦ Buka atau pilih dulu sebuah jendela (Berkas ▸ Buka sinyal, atau Alat sinyal ▸ Generator sinyal). ¦ 请先打开或选择一个窗口（文件 ▸ 打开信号，或信号工具 ▸ 信号发生器）。 ¦ Zuerst ein Fenster öffnen oder auswählen (Datei ▸ Signal öffnen oder Signalwerkzeuge ▸ Signalgenerator).
Select a signal (2D) window first. ¦ Pilih dulu jendela sinyal (2D). ¦ 请先选择一个信号（2D）窗口。 ¦ Zuerst ein Signalfenster (2D) auswählen.
Select a uniformly sampled signal window first. ¦ Pilih dulu jendela sinyal dengan sampel merata. ¦ 请先选择一个均匀采样的信号窗口。 ¦ Zuerst ein gleichmäßig abgetastetes Signalfenster auswählen.
Select a 3D window (spectrogram / time FFT) first. ¦ Pilih dulu jendela 3D (spektrogram / FFT waktu). ¦ 请先选择一个 3D 窗口（频谱图 / 时间 FFT）。 ¦ Zuerst ein 3D-Fenster (Spektrogramm / Zeit-FFT) auswählen.
Applied tool "{0}" ({1} windows) ¦ Alat "{0}" diterapkan ({1} jendela) ¦ 已应用工具“{0}”（{1} 个窗口） ¦ Werkzeug „{0}“ angewendet ({1} Fenster)
Workspace loaded ¦ Ruang kerja dimuat ¦ 工作区已加载 ¦ Arbeitsbereich geladen
Applied tool ({0} windows) ¦ Alat diterapkan ({0} jendela) ¦ 已应用工具（{0} 个窗口） ¦ Werkzeug angewendet ({0} Fenster)
Raw binary import ¦ Impor biner mentah ¦ 原始二进制导入 ¦ Rohdaten-Binärimport
{0} has no header. Choose the sample format. ¦ {0} tidak memiliki header. Pilih format sampel. ¦ {0} 没有文件头。请选择样本格式。 ¦ {0} hat keinen Header. Wählen Sie das Abtastformat.
Sample format ¦ Format sampel ¦ 样本格式 ¦ Abtastformat
Raw binary import – {0} ¦ Impor biner mentah – {0} ¦ 原始二进制导入 – {0} ¦ Rohdaten-Binärimport – {0}
Interleaved channels ¦ Kanal berselang-seling ¦ 交错通道 ¦ Verschachtelte Kanäle
Big-endian byte order ¦ Urutan byte big-endian ¦ 大端字节序 ¦ Big-Endian-Bytereihenfolge
Sample rate must be positive ¦ Laju sampel harus positif ¦ 采样率必须为正数 ¦ Die Abtastrate muss positiv sein
Value separator ¦ Pemisah nilai ¦ 值分隔符 ¦ Werttrennzeichen
Detect automatically ¦ Deteksi otomatis ¦ 自动检测 ¦ Automatisch erkennen
Comma ¦ Koma ¦ 逗号 ¦ Komma
Semicolon ¦ Titik koma ¦ 分号 ¦ Semikolon
Space(s) ¦ Spasi ¦ 空格 ¦ Leerzeichen
1234,5 (decimal comma) ¦ 1234,5 (koma desimal) ¦ 1234,5（小数逗号） ¦ 1234,5 (Dezimalkomma)
1234.5 (decimal point) ¦ 1234.5 (titik desimal) ¦ 1234.5（小数点） ¦ 1234.5 (Dezimalpunkt)
Number format ¦ Format angka ¦ 数字格式 ¦ Zahlenformat
Read column header from row ¦ Baca judul kolom dari baris ¦ 从此行读取列标题 ¦ Spaltenüberschrift aus Zeile lesen
0 = none / auto ¦ 0 = tidak ada / otomatis ¦ 0 = 无 / 自动 ¦ 0 = keine / automatisch
Ignore these columns ¦ Abaikan kolom ini ¦ 忽略这些列 ¦ Diese Spalten ignorieren
comma-separated, 1-based ¦ dipisah koma, mulai dari 1 ¦ 以逗号分隔，从 1 开始 ¦ durch Kommas getrennt, ab 1 gezählt
Use first column to calculate the sampling rate (time column) ¦ Pakai kolom pertama untuk menghitung laju sampel (kolom waktu) ¦ 用第一列计算采样率（时间列） ¦ Erste Spalte zur Berechnung der Abtastrate verwenden (Zeitspalte)
the first column rises in even steps ¦ kolom pertama naik dengan langkah yang sama ¦ 第一列等间距递增 ¦ die erste Spalte steigt in gleichen Schritten
ASCII / CSV import ¦ Impor ASCII / CSV ¦ ASCII / CSV 导入 ¦ ASCII-/CSV-Import
Preview:\n{0} ¦ Pratinjau:\n{0} ¦ 预览：\n{0} ¦ Vorschau:\n{0}
Imported {0} column(s), {1} rows at {2} Hz ¦ {0} kolom diimpor, {1} baris pada {2} Hz ¦ 已导入 {0} 列，{1} 行，采样率 {2} Hz ¦ {0} Spalte(n) importiert, {1} Zeilen bei {2} Hz
Reading {0} ¦ Membaca {0} ¦ 正在读取 {0} ¦ Lese {0}
The file is read in parts and turned into signals as it goes. ¦ Berkas dibaca per bagian dan langsung diubah menjadi sinyal. ¦ 文件按部分读取，并随即转换为信号。 ¦ Die Datei wird in Teilen gelesen und dabei in Signale umgewandelt.
{0} of {1} MB · {2} rows ¦ {0} dari {1} MB · {2} baris ¦ {0} / {1} MB · {2} 行 ¦ {0} von {1} MB · {2} Zeilen
Reading {0} cancelled ¦ Pembacaan {0} dibatalkan ¦ 已取消读取 {0} ¦ Lesen von {0} abgebrochen
Signal from clipboard data ¦ Sinyal dari data papan klip ¦ 来自剪贴板数据的信号 ¦ Signal aus der Zwischenablage
Paste numbers (one value per line, or columns separated by comma/semicolon/tab). ¦ Tempel angka (satu nilai per baris, atau kolom yang dipisah koma/titik koma/tab). ¦ 粘贴数字（每行一个值，或以逗号/分号/制表符分隔的列）。 ¦ Zahlen einfügen (ein Wert pro Zeile oder Spalten, getrennt durch Komma/Semikolon/Tabulator).
Data ¦ Data ¦ 数据 ¦ Daten
Clipboard ¦ Papan klip ¦ 剪贴板 ¦ Zwischenablage
Export signal as CSV ¦ Ekspor sinyal sebagai CSV ¦ 将信号导出为 CSV ¦ Signal als CSV exportieren
Save visible signal part ¦ Simpan bagian sinyal yang terlihat ¦ 保存可见信号部分 ¦ Sichtbaren Signalteil speichern
Save signal as ¦ Simpan sinyal sebagai ¦ 信号另存为 ¦ Signal speichern unter
CSV – X/Y values ¦ CSV – nilai X/Y ¦ CSV – X/Y 值 ¦ CSV – X/Y-Werte
CSV – Y values only ¦ CSV – hanya nilai Y ¦ CSV – 仅 Y 值 ¦ CSV – nur Y-Werte
Raw binary – {0} ¦ Biner mentah – {0} ¦ 原始二进制 – {0} ¦ Rohdaten binär – {0}
WAV needs a uniformly sampled signal; use CSV for this window. ¦ WAV memerlukan sinyal dengan sampel merata; gunakan CSV untuk jendela ini. ¦ WAV 需要均匀采样的信号；此窗口请使用 CSV。 ¦ WAV benötigt ein gleichmäßig abgetastetes Signal; für dieses Fenster CSV verwenden.
Copied {0} rows to clipboard ¦ {0} baris disalin ke papan klip ¦ 已将 {0} 行复制到剪贴板 ¦ {0} Zeilen in die Zwischenablage kopiert
Picture copied to clipboard ¦ Gambar disalin ke papan klip ¦ 图片已复制到剪贴板 ¦ Bild in die Zwischenablage kopiert
Choose predefined value ¦ Pilih nilai yang sudah ditentukan ¦ 选择预定义值 ¦ Vordefinierten Wert wählen
Auto (takes max. value) ¦ Otomatis (memakai nilai maks.) ¦ 自动（取最大值） ¦ Automatisch (größter Wert)
Float -1..+1 range ¦ Rentang float -1..+1 ¦ 浮点 -1..+1 范围 ¦ Gleitkomma-Bereich -1..+1
Float max range ¦ Rentang float maksimum ¦ 浮点最大范围 ¦ Gleitkomma-Maximalbereich
Spectrum type ¦ Jenis spektrum ¦ 频谱类型 ¦ Spektrumtyp
Averaging ¦ Perataan ¦ 平均 ¦ Mittelung
Instantaneous spectrum (no averaging) ¦ Spektrum sesaat (tanpa perataan) ¦ 瞬时频谱（不平均） ¦ Momentanspektrum (ohne Mittelung)
Split input in overlapping segments, calculate their spectra and average the results ¦ Bagi input menjadi segmen yang tumpang tindih, hitung spektrumnya, lalu ratakan hasilnya ¦ 将输入分成重叠的段，计算各段频谱并对结果求平均 ¦ Eingang in überlappende Segmente teilen, deren Spektren berechnen und mitteln
Average last X spectra (live signals) ¦ Rata-ratakan X spektrum terakhir (sinyal langsung) ¦ 平均最近 X 个频谱（实时信号） ¦ Letzte X Spektren mitteln (Live-Signale)
Number of segments ¦ Jumlah segmen ¦ 段数 ¦ Anzahl der Segmente
Overlap (%) ¦ Tumpang tindih (%) ¦ 重叠 (%) ¦ Überlappung (%)
Average complex spectra ¦ Rata-ratakan spektrum kompleks ¦ 平均复数频谱 ¦ Komplexe Spektren mitteln
Average last … spectra ¦ Rata-ratakan … spektrum terakhir ¦ 平均最近 … 个频谱 ¦ Letzte … Spektren mitteln
Signal conditioning before spectrum calculation ¦ Pengondisian sinyal sebelum perhitungan spektrum ¦ 频谱计算前的信号调理 ¦ Signalaufbereitung vor der Spektrumberechnung
Subtract mean ¦ Kurangi rata-rata ¦ 减去均值 ¦ Mittelwert abziehen
Remove linear trend ¦ Hapus tren linear ¦ 去除线性趋势 ¦ Linearen Trend entfernen
Remove values > N · standard deviation ¦ Hapus nilai > N · simpangan baku ¦ 去除大于 N · 标准差的值 ¦ Werte > N · Standardabweichung entfernen
N (standard deviations) ¦ N (simpangan baku) ¦ N（标准差） ¦ N (Standardabweichungen)
Apply window ¦ Terapkan jendela ¦ 加窗 ¦ Fensterfunktion anwenden
Zero-padding ¦ Zero-padding ¦ 补零 ¦ Zero-Padding
Spectrum units ¦ Satuan spektrum ¦ 频谱单位 ¦ Spektrumeinheiten
Logarithmic Y-axis (dB units) ¦ Sumbu Y logaritmik (satuan dB) ¦ 对数 Y 轴（dB 单位） ¦ Logarithmische Y-Achse (dB)
Y-axis in dBFS ¦ Sumbu Y dalam dBFS ¦ Y 轴使用 dBFS ¦ Y-Achse in dBFS
Full-scale value ¦ Nilai skala penuh ¦ 满量程值 ¦ Vollausschlagswert
Full scale (signal units, 0 = highest value) ¦ Skala penuh (satuan sinyal, 0 = nilai tertinggi) ¦ 满量程（信号单位，0 = 最大值） ¦ Vollausschlag (Signaleinheiten, 0 = größter Wert)
X-axis unit ¦ Satuan sumbu X ¦ X 轴单位 ¦ Einheit der X-Achse
Hz (Cycles/sec) ¦ Hz (siklus/detik) ¦ Hz（周/秒） ¦ Hz (Zyklen/s)
CPM (Cycles/minute) ¦ CPM (siklus/menit) ¦ CPM（周/分钟） ¦ CPM (Zyklen/min)
Spectrum properties ¦ Properti spektrum ¦ 频谱属性 ¦ Spektrumeigenschaften
Show result as ¦ Tampilkan hasil sebagai ¦ 结果显示为 ¦ Ergebnis anzeigen als
Apply custom filter curve ¦ Terapkan kurva filter kustom ¦ 应用自定义滤波曲线 ¦ Benutzerdefinierte Filterkurve anwenden
None ¦ Tidak ada ¦ 无 ¦ Keine
Power spectrum ¦ Spektrum daya ¦ 功率谱 ¦ Leistungsspektrum
Power spectral density (PSD) ¦ Kerapatan spektral daya (PSD) ¦ 功率谱密度（PSD） ¦ Leistungsdichtespektrum (PSD)
Phase ¦ Fase ¦ 相位 ¦ Phase
Real part ¦ Bagian riil ¦ 实部 ¦ Realteil
Imaginary part ¦ Bagian imajiner ¦ 虚部 ¦ Imaginärteil
Smooth using weighted moving average ¦ Haluskan dengan rata-rata bergerak berbobot ¦ 使用加权移动平均平滑 ¦ Mit gewichtetem gleitendem Mittelwert glätten
Smoothing length (pts) ¦ Panjang penghalusan (titik) ¦ 平滑长度（点） ¦ Glättungslänge (Pkt.)
Triangle ¦ Segitiga ¦ 三角 ¦ Dreieck
the smoothing uses Hann weights for every choice ¦ penghalusan memakai bobot Hann untuk setiap pilihan ¦ 每种选择的平滑均使用 Hann 权重 ¦ die Glättung verwendet bei jeder Wahl Hann-Gewichte
Test for significant peaks (Siegel) ¦ Uji puncak signifikan (Siegel) ¦ 显著峰值检验（Siegel） ¦ Test auf signifikante Spitzen (Siegel)
Confidence ¦ Kepercayaan ¦ 置信度 ¦ Konfidenz
95 % confidence ¦ Kepercayaan 95 % ¦ 95 % 置信度 ¦ 95 % Konfidenz
99 % confidence ¦ Kepercayaan 99 % ¦ 99 % 置信度 ¦ 99 % Konfidenz
Displayed frequency range (OpenSig) ¦ Rentang frekuensi yang ditampilkan (OpenSig) ¦ 显示的频率范围（OpenSig） ¦ Angezeigter Frequenzbereich (OpenSig)
To (0 = up to Nyquist) ¦ Sampai (0 = hingga Nyquist) ¦ 到（0 = 至奈奎斯特频率） ¦ Bis (0 = bis Nyquist)
Averaging settings are not correct. The value must be in [2,9999] range. ¦ Pengaturan perataan tidak benar. Nilainya harus dalam rentang [2,9999]. ¦ 平均设置不正确。该值必须在 [2,9999] 范围内。 ¦ Die Mittelungseinstellungen sind falsch. Der Wert muss im Bereich [2,9999] liegen.
Full scale value must be >=0. ¦ Nilai skala penuh harus >=0. ¦ 满量程值必须 >= 0。 ¦ Der Vollausschlagswert muss >=0 sein.
Used for every new FFT-based calculation. Edit a single FFT window with Edit ▸ Properties. ¦ Dipakai untuk setiap perhitungan berbasis FFT yang baru. Ubah satu jendela FFT dengan Edit ▸ Properti. ¦ 用于每个新的基于 FFT 的计算。要编辑单个 FFT 窗口，请使用“编辑 ▸ 属性”。 ¦ Gilt für jede neue FFT-Berechnung. Ein einzelnes FFT-Fenster mit Bearbeiten ▸ Eigenschaften ändern.
Reset to defaults ¦ Kembalikan ke bawaan ¦ 恢复默认值 ¦ Auf Standardwerte zurücksetzen
Spectral defaults saved ¦ Bawaan spektrum disimpan ¦ 频谱默认设置已保存 ¦ Spektrum-Standardwerte gespeichert
FFT spectrum analysis ¦ Analisis spektrum FFT ¦ FFT 频谱分析 ¦ FFT-Spektralanalyse
Calculate ¦ Hitung ¦ 计算 ¦ Berechnen
FFT Magnitude (dB scale) ¦ Magnitudo FFT (skala dB) ¦ FFT 幅值（dB 刻度） ¦ FFT-Betrag (dB-Skala)
FFT Magnitude, averaged (dB scale) ¦ Magnitudo FFT, dirata-ratakan (skala dB) ¦ FFT 幅值，平均（dB 刻度） ¦ FFT-Betrag, gemittelt (dB-Skala)
FFT Magnitude, averaged (linear scale) ¦ Magnitudo FFT, dirata-ratakan (skala linear) ¦ FFT 幅值，平均（线性刻度） ¦ FFT-Betrag, gemittelt (lineare Skala)
FFT Magnitude, a-weighting, averaged (dB scale) ¦ Magnitudo FFT, pembobotan A, dirata-ratakan (skala dB) ¦ FFT 幅值，A 计权，平均（dB 刻度） ¦ FFT-Betrag, A-bewertet, gemittelt (dB-Skala)
FFT Magnitude, c-weighting, averaged (dB scale) ¦ Magnitudo FFT, pembobotan C, dirata-ratakan (skala dB) ¦ FFT 幅值，C 计权，平均（dB 刻度） ¦ FFT-Betrag, C-bewertet, gemittelt (dB-Skala)
Power spectrum (dB scale) ¦ Spektrum daya (skala dB) ¦ 功率谱（dB 刻度） ¦ Leistungsspektrum (dB-Skala)
Power spectrum (linear scale) ¦ Spektrum daya (skala linear) ¦ 功率谱（线性刻度） ¦ Leistungsspektrum (lineare Skala)
Power spectrum, averaged (dB scale) ¦ Spektrum daya, dirata-ratakan (skala dB) ¦ 功率谱，平均（dB 刻度） ¦ Leistungsspektrum, gemittelt (dB-Skala)
Power spectrum, averaged (linear scale) ¦ Spektrum daya, dirata-ratakan (skala linear) ¦ 功率谱，平均（线性刻度） ¦ Leistungsspektrum, gemittelt (lineare Skala)
Language ¦ Bahasa ¦ 语言 ¦ Sprache
Automatic ({0}) ¦ Otomatis ({0}) ¦ 自动（{0}） ¦ Automatisch ({0})
menus, dialogs and messages; the Help manual is in English ¦ menu, dialog, dan pesan; panduan Bantuan berbahasa Inggris ¦ 菜单、对话框和消息；帮助手册为英文 ¦ Menüs, Dialoge und Meldungen; das Hilfe-Handbuch ist auf Englisch
`);
