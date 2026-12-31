/* OpenSig interface texts of the Vehicle crossings window (crossing.js) and the Fatigue window (fatigue.js), with their
   parts of the report. Window titles, Copy and the Excel export stay English. English ¦ Indonesian ¦ Simplified Chinese ¦
   German. See js/i18n.js. */
I18N.table(String.raw`
# both windows
Add signals… ¦ Tambah sinyal… ¦ 添加信号… ¦ Signale hinzufügen…
Add signals ¦ Tambah sinyal ¦ 添加信号 ¦ Signale hinzufügen
Table copied: paste it into Excel or Word ¦ Tabel disalin: tempelkan ke Excel atau Word ¦ 表格已复制：请粘贴到 Excel 或 Word 中 ¦ Tabelle kopiert: in Excel oder Word einfügen
# Vehicle crossings
Vehicle crossings (dynamic load allowance, damping) ¦ Lintasan kendaraan (faktor beban dinamis, redaman) ¦ 车辆过桥（冲击系数、阻尼） ¦ Fahrzeugüberfahrten (dynamischer Zuschlag, Dämpfung)
Vehicle crossings of the selected signals ¦ Lintasan kendaraan dari sinyal terpilih ¦ 所选信号的车辆过桥 ¦ Fahrzeugüberfahrten der gewählten Signale
Bridge: dynamic load test with one truck ¦ Jembatan: uji beban dinamis dengan satu truk ¦ 桥梁：单辆卡车的动载试验 ¦ Brücke: dynamische Probebelastung mit einem Lkw
Vehicle crossings ¦ Lintasan kendaraan ¦ 车辆过桥 ¦ Fahrzeugüberfahrten
More gauges of the same test: the table shows the crossings of all ¦ Sensor lain dari uji yang sama: tabel memuat lintasan dari semuanya ¦ 同一试验的更多测点：表中显示所有测点的过车 ¦ Weitere Messstellen desselben Versuchs: Die Tabelle zeigt die Überfahrten aller
Other gauges, or other records of the same bridge. ¦ Sensor lain, atau rekaman lain dari jembatan yang sama. ¦ 其他测点，或同一座桥的其他记录。 ¦ Andere Messstellen oder andere Aufzeichnungen derselben Brücke.
The static response, the code to compare with and the natural frequency ¦ Respons statis, peraturan pembanding, dan frekuensi alami ¦ 静态响应、用于比较的规范和固有频率 ¦ Statische Antwort, Norm zum Vergleich und Eigenfrequenz
Save every crossing as an Excel workbook (.xlsx) ¦ Simpan setiap lintasan sebagai buku kerja Excel (.xlsx) ¦ 将每次过车保存为 Excel 工作簿 (.xlsx) ¦ Jede Überfahrt als Excel-Arbeitsmappe (.xlsx) speichern
{0} crossing ¦ {0} lintasan ¦ {0} 次过车 ¦ {0} Überfahrt
{0} crossings ¦ {0} lintasan ¦ {0} 次过车 ¦ {0} Überfahrten
Dynamic load allowance ¦ Faktor beban dinamis (FBD) ¦ 冲击系数 ¦ Dynamischer Zuschlag
How much larger the response is than the static one: (total − static) / static ¦ Seberapa jauh respons melebihi respons statis: (total − statis) / statis ¦ 响应比静态响应大多少：（总响应 − 静态响应）/ 静态响应 ¦ Um wie viel die Antwort größer ist als die statische: (gesamt − statisch) / statisch
mean of {0} crossings, largest {1} % ¦ rata-rata {0} lintasan, terbesar {1} % ¦ {0} 次过车的平均值，最大 {1} % ¦ Mittel aus {0} Überfahrten, größter Wert {1} %
one crossing ¦ satu lintasan ¦ 一次过车 ¦ eine Überfahrt
no crossing to compare ¦ tidak ada lintasan untuk dibandingkan ¦ 没有可比较的过车 ¦ keine Überfahrt zum Vergleichen
Design value ¦ Nilai desain ¦ 设计值 ¦ Bemessungswert
The allowance that the code asks for ¦ Faktor yang diminta peraturan ¦ 规范要求的系数 ¦ Der Zuschlag, den die Norm verlangt
enter the span under Settings ¦ isi bentang di Pengaturan ¦ 请在“设置”中输入跨径 ¦ Stützweite unter Einstellungen eingeben
SNI 1725:2016, lane load D, span {0} m ¦ SNI 1725:2016, beban lajur D, bentang {0} m ¦ SNI 1725:2016，车道荷载 D，跨径 {0} m ¦ SNI 1725:2016, Fahrstreifenlast D, Stützweite {0} m
SNI 1725:2016, lane load D ¦ SNI 1725:2016, beban lajur D ¦ SNI 1725:2016，车道荷载 D ¦ SNI 1725:2016, Fahrstreifenlast D
SNI 1725:2016, truck load T ¦ SNI 1725:2016, beban truk T ¦ SNI 1725:2016，车辆荷载 T ¦ SNI 1725:2016, Lkw-Last T
a value of your own ¦ nilai sendiri ¦ 自定义值 ¦ ein eigener Wert
no design value ¦ tanpa nilai desain ¦ 无设计值 ¦ kein Bemessungswert
Natural frequency ¦ Frekuensi alami ¦ 固有频率 ¦ Eigenfrequenz
The frequency at which the empty bridge goes on vibrating ¦ Frekuensi getaran jembatan setelah kendaraan lewat ¦ 车辆离开后桥梁继续振动的频率 ¦ Die Frequenz, mit der die leere Brücke weiterschwingt
from the free vibration ¦ dari getaran bebas ¦ 由自由振动得到 ¦ aus der freien Schwingung
no clear free vibration ¦ tidak ada getaran bebas yang jelas ¦ 没有清晰的自由振动 ¦ keine deutliche freie Schwingung
Damping ¦ Redaman ¦ 阻尼 ¦ Dämpfung
Damping ratio, from the logarithmic decrement of the free vibration ¦ Rasio redaman, dari pengurangan logaritmik getaran bebas ¦ 阻尼比，由自由振动的对数衰减率得到 ¦ Dämpfungsgrad aus dem logarithmischen Dekrement der freien Schwingung
± {0} %, {1} decays ¦ ± {0} %, {1} peluruhan ¦ ± {0} %，{1} 次衰减 ¦ ± {0} %, {1} Ausschwingvorgänge
one decay ¦ satu peluruhan ¦ 一次衰减 ¦ ein Ausschwingvorgang
Largest response ¦ Respons terbesar ¦ 最大响应 ¦ Größte Antwort
The largest total response of the crossings used, and the static response it is compared with ¦ Respons total terbesar dari lintasan yang dipakai, dan respons statis pembandingnya ¦ 所用过车中最大的总响应，以及与之比较的静态响应 ¦ Die größte Gesamtantwort der verwendeten Überfahrten und die statische Antwort, mit der sie verglichen wird
static {0} ¦ statis {0} ¦ 静态 {0} ¦ statisch {0}
Every crossing is left out ¦ Semua lintasan dikecualikan ¦ 所有过车均已排除 ¦ Alle Überfahrten sind ausgelassen
Tick one in the table to use it. ¦ Centang salah satu di tabel untuk memakainya. ¦ 在表中勾选一次即可使用。 ¦ Eine in der Tabelle anhaken, um sie zu verwenden.
No crossing is over the design value ¦ Tidak ada lintasan yang melampaui nilai desain ¦ 没有过车超过设计值 ¦ Keine Überfahrt liegt über dem Bemessungswert
{0} crossing is over the design value ¦ {0} lintasan melampaui nilai desain ¦ {0} 次过车超过设计值 ¦ {0} Überfahrt liegt über dem Bemessungswert
{0} crossings are over the design value ¦ {0} lintasan melampaui nilai desain ¦ {0} 次过车超过设计值 ¦ {0} Überfahrten liegen über dem Bemessungswert
The design value goes with the full design load. Light vehicles often shake a bridge more, in per cent, than heavy ones. ¦ Nilai desain berlaku untuk beban rencana penuh. Kendaraan ringan sering menggetarkan jembatan lebih besar, dalam persen, daripada kendaraan berat. ¦ 设计值对应于全部设计荷载。按百分比计，轻型车辆引起的桥梁振动往往比重型车辆更大。 ¦ Der Bemessungswert gehört zur vollen Bemessungslast. Leichte Fahrzeuge bringen eine Brücke prozentual oft stärker zum Schwingen als schwere.
A slow crossing at {0} s ¦ Ada lintasan pelan pada {0} s ¦ {0} s 处有一次慢速过车 ¦ Eine langsame Überfahrt bei {0} s
If it was the same vehicle, choose it under Settings as the static response: that is more accurate than filtering. ¦ Jika kendaraannya sama, pilih lintasan itu di Pengaturan sebagai respons statis: hasilnya lebih teliti daripada penapisan. ¦ 如果是同一辆车，请在“设置”中将其选为静态响应：这比滤波更准确。 ¦ Wenn es dasselbe Fahrzeug war, unter Einstellungen als statische Antwort wählen: Das ist genauer als Filtern.
Static response by filtering ¦ Respons statis dari penapisan ¦ 静态响应由滤波得到 ¦ Statische Antwort durch Filtern
The allowance is good to about 5 points per cent, and to 9 on spans under 30 m. A slow crossing of the same vehicle is more accurate. ¦ Ketelitian faktor ini sekitar 5 poin persen, dan 9 pada bentang di bawah 30 m. Lintasan pelan dari kendaraan yang sama lebih teliti. ¦ 该系数的误差约为 5 个百分点，跨径小于 30 m 时约为 9 个百分点。使用同一车辆的慢速过车更准确。 ¦ Der Zuschlag ist auf etwa 5 Prozentpunkte genau, bei Stützweiten unter 30 m auf 9. Eine langsame Überfahrt desselben Fahrzeugs ist genauer.
Compared with the crossing at {0} s ¦ Dibandingkan dengan lintasan pada {0} s ¦ 与 {0} s 处的过车比较 ¦ Verglichen mit der Überfahrt bei {0} s
It must be the same vehicle on the same lane. ¦ Kendaraan dan lajurnya harus sama. ¦ 必须是同一车辆行驶在同一车道上。 ¦ Es muss dasselbe Fahrzeug auf demselben Fahrstreifen sein.
The slow crossing is not there ¦ Lintasan pelan itu tidak ada ¦ 该慢速过车不存在 ¦ Die langsame Überfahrt gibt es nicht
{0} has {1} crossings. ¦ {0} memiliki {1} lintasan. ¦ {0} 有 {1} 次过车。 ¦ {0} hat {1} Überfahrten.
Compared with {0} ¦ Dibandingkan dengan {0} ¦ 与 {0} 比较 ¦ Verglichen mit {0}
No static response entered ¦ Respons statis belum diisi ¦ 未输入静态响应 ¦ Keine statische Antwort eingegeben
The value under Settings, in the units of the signal. ¦ Nilai di Pengaturan, dalam satuan sinyal. ¦ “设置”中的值，单位与信号相同。 ¦ Der Wert unter Einstellungen, in der Einheit des Signals.
The record starts or ends during a crossing ¦ Rekaman mulai atau berakhir saat kendaraan melintas ¦ 记录在过车期间开始或结束 ¦ Die Aufzeichnung beginnt oder endet während einer Überfahrt
Its values may be too small. Untick it to leave it out. ¦ Nilainya mungkin terlalu kecil. Hapus centangnya untuk mengecualikannya. ¦ 其数值可能偏小。取消勾选即可排除。 ¦ Ihre Werte sind vielleicht zu klein. Haken entfernen, um sie auszulassen.
No damping from {0} ¦ Tidak ada redaman dari {0} ¦ {0}没有得到阻尼 ¦ Keine Dämpfung aus {0}
The free vibration there is too weak or too short, or two modes beat against each other. ¦ Getaran bebasnya terlalu lemah atau terlalu singkat, atau dua mode saling berlayangan. ¦ 该处自由振动太弱或太短，或两个模态相互形成拍振。 ¦ Die freie Schwingung ist dort zu schwach oder zu kurz, oder zwei Eigenformen bilden eine Schwebung.
{0} sample is missing ¦ {0} sampel hilang ¦ 缺少 {0} 个采样点 ¦ {0} Abtastwert fehlt
{0} samples are missing ¦ {0} sampel hilang ¦ 缺少 {0} 个采样点 ¦ {0} Abtastwerte fehlen
The last value before was taken in their place. ¦ Nilai terakhir sebelumnya dipakai sebagai gantinya. ¦ 已用其前的最后一个值代替。 ¦ Stattdessen wurde der letzte Wert davor genommen.
Crossing ¦ Lintasan ¦ 过车 ¦ Überfahrt
Use this crossing ¦ Pakai lintasan ini ¦ 使用此次过车 ¦ Diese Überfahrt verwenden
Untick a crossing to leave it out of the mean ¦ Hapus centang lintasan untuk mengecualikannya dari rata-rata ¦ 取消勾选可将该次过车排除在平均值之外 ¦ Haken entfernen, um eine Überfahrt aus dem Mittel zu lassen
Duration (s) ¦ Lama (s) ¦ 持续时间 (s) ¦ Dauer (s)
How long the static part lasts ¦ Lama bagian statis ¦ 静态部分的持续时间 ¦ Wie lange der statische Anteil dauert
Static peak ¦ Puncak statis ¦ 静态峰值 ¦ Statisch max.
Largest static response ¦ Respons statis terbesar ¦ 最大静态响应 ¦ Größte statische Antwort
Total peak ¦ Puncak total ¦ 总峰值 ¦ Gesamt max.
Largest response, static and dynamic ¦ Respons terbesar, statis dan dinamis ¦ 最大响应（静态与动态） ¦ Größte Antwort, statisch und dynamisch
Allowance (%) ¦ FBD (%) ¦ 冲击系数 (%) ¦ Zuschlag (%)
Dynamic load allowance: (total − static) / static ¦ Faktor beban dinamis: (total − statis) / statis ¦ 冲击系数：（总响应 − 静态响应）/ 静态响应 ¦ Dynamischer Zuschlag: (gesamt − statisch) / statisch
Frequency of the free vibration ¦ Frekuensi getaran bebas ¦ 自由振动的频率 ¦ Frequenz der freien Schwingung
Damping ratio of the free vibration ¦ Rasio redaman getaran bebas ¦ 自由振动的阻尼比 ¦ Dämpfungsgrad der freien Schwingung
A dash: not measurable. Click a crossing to see it. ¦ Tanda hubung: tidak terukur. Klik sebuah lintasan untuk melihatnya. ¦ 短横线：无法测得。单击某次过车即可查看。 ¦ Ein Strich: nicht messbar. Eine Überfahrt anklicken, um sie zu sehen.
The crossing chosen with its static part ¦ Lintasan terpilih dengan bagian statisnya ¦ 所选过车及其静态部分 ¦ Die gewählte Überfahrt mit ihrem statischen Anteil
Click to show the crossing in the signal's window ¦ Klik untuk menampilkan lintasan di jendela sinyalnya ¦ 单击可在信号窗口中显示该次过车 ¦ Klicken, um die Überfahrt im Fenster des Signals zu zeigen
signal ¦ sinyal ¦ 信号 ¦ Signal
static part ¦ bagian statis ¦ 静态部分 ¦ statischer Anteil
static response compared with ¦ respons statis pembanding ¦ 用于比较的静态响应 ¦ statische Antwort zum Vergleich
Free vibration after the crossing ¦ Getaran bebas setelah lintasan ¦ 过车后的自由振动 ¦ Freie Schwingung nach der Überfahrt
Free vibration after the crossing: {0} Hz, damping {1} % from {2} cycles. ¦ Getaran bebas setelah lintasan: {0} Hz, redaman {1} % dari {2} siklus. ¦ 过车后的自由振动：{0} Hz，阻尼 {1} %，取自 {2} 个周期。 ¦ Freie Schwingung nach der Überfahrt: {0} Hz, Dämpfung {1} % aus {2} Schwingungen.
The peaks of this free vibration do not fall evenly, so it gives no damping. ¦ Puncak getaran bebas ini tidak menurun secara merata, jadi redamannya tidak dihitung. ¦ 该自由振动的峰值没有均匀衰减，因此不给出阻尼。 ¦ Die Spitzen dieser freien Schwingung fallen nicht gleichmäßig, deshalb ergibt sie keine Dämpfung.
The free vibration after this crossing is too weak or too short for a damping. ¦ Getaran bebas setelah lintasan ini terlalu lemah atau terlalu singkat untuk menghitung redaman. ¦ 此次过车后的自由振动太弱或太短，无法得到阻尼。 ¦ Die freie Schwingung nach dieser Überfahrt ist für eine Dämpfung zu schwach oder zu kurz.
Vehicle crossings settings ¦ Pengaturan lintasan kendaraan ¦ 车辆过桥设置 ¦ Einstellungen der Fahrzeugüberfahrten
Static response from ¦ Respons statis dari ¦ 静态响应来自 ¦ Statische Antwort aus
each crossing, filtered ¦ setiap lintasan, ditapis ¦ 每次过车，经滤波 ¦ jeder Überfahrt, gefiltert
a slow crossing of the same vehicle ¦ lintasan pelan dari kendaraan yang sama ¦ 同一车辆的慢速过车 ¦ einer langsamen Überfahrt desselben Fahrzeugs
a value ¦ sebuah nilai ¦ 一个数值 ¦ einem Wert
Number of the slow crossing (0 = the longest) ¦ Nomor lintasan pelan (0 = yang terlama) ¦ 慢速过车的序号（0 = 最长的一次） ¦ Nummer der langsamen Überfahrt (0 = die längste)
counted from the start of each signal ¦ dihitung dari awal setiap sinyal ¦ 从每个信号的起点算起 ¦ gezählt vom Anfang jedes Signals
Static response, in the units of the signal ¦ Respons statis, dalam satuan sinyal ¦ 静态响应，单位与信号相同 ¦ Statische Antwort, in der Einheit des Signals
negative when the signal goes down ¦ negatif jika sinyal bergerak turun ¦ 信号向下时为负 ¦ negativ, wenn das Signal nach unten geht
Compare with ¦ Bandingkan dengan ¦ 比较对象 ¦ Vergleichen mit
Span (m) ¦ Bentang (m) ¦ 跨径 (m) ¦ Stützweite (m)
Design value (%) ¦ Nilai desain (%) ¦ 设计值 (%) ¦ Bemessungswert (%)
Finding the crossings ¦ Pencarian lintasan ¦ 查找过车 ¦ Überfahrten finden
Smallest crossing (% of the largest) ¦ Lintasan terkecil (% dari yang terbesar) ¦ 最小过车（占最大值的 %） ¦ Kleinste Überfahrt (% der größten)
Natural frequency (Hz, 0 = found by itself) ¦ Frekuensi alami (Hz, 0 = dicari sendiri) ¦ 固有频率（Hz，0 = 自动查找） ¦ Eigenfrequenz (Hz, 0 = selbst gefunden)
Static part up to (part of the natural frequency, 0 = found by itself) ¦ Bagian statis sampai (bagian dari frekuensi alami, 0 = dicari sendiri) ¦ 静态部分的上限（固有频率的比例，0 = 自动确定） ¦ Statischer Anteil bis (Teil der Eigenfrequenz, 0 = selbst gefunden)
Leave out faster than (Hz, 0 = found by itself) ¦ Abaikan yang lebih cepat dari (Hz, 0 = dicari sendiri) ¦ 忽略高于（Hz，0 = 自动确定） ¦ Schnelleres weglassen ab (Hz, 0 = selbst gefunden)
noise and electric hum; by itself 20 Hz or 5 times the natural frequency ¦ derau dan dengung listrik; bila otomatis 20 Hz atau 5 kali frekuensi alami ¦ 噪声和工频干扰；自动时为 20 Hz 或固有频率的 5 倍 ¦ Rauschen und Netzbrummen; von selbst 20 Hz oder das 5-Fache der Eigenfrequenz
The smallest crossing is between 5 and 95 % ¦ Lintasan terkecil antara 5 dan 95 % ¦ 最小过车应在 5 与 95 % 之间 ¦ Die kleinste Überfahrt liegt zwischen 5 und 95 %
The frequencies are 0 or more, and the part is between 0 and 1 ¦ Frekuensi harus 0 atau lebih, dan bagiannya antara 0 dan 1 ¦ 频率应不小于 0，比例应在 0 与 1 之间 ¦ Die Frequenzen sind 0 oder größer, und der Teil liegt zwischen 0 und 1
Enter the static response ¦ Isi respons statis ¦ 请输入静态响应 ¦ Statische Antwort eingeben
Enter the span ¦ Isi bentang ¦ 请输入跨径 ¦ Stützweite eingeben
Enter the design value ¦ Isi nilai desain ¦ 请输入设计值 ¦ Bemessungswert eingeben
# from the calculations (crossmath.js, fatiguemath.js)
More than half of the samples are missing ¦ Lebih dari separuh sampel hilang ¦ 超过一半的采样点缺失 ¦ Mehr als die Hälfte der Abtastwerte fehlt
Needs 2 s or more ¦ Perlu 2 s atau lebih ¦ 需要 2 s 或更长 ¦ Braucht 2 s oder mehr
No natural frequency found: enter it under Settings ¦ Frekuensi alami tidak ditemukan: isi di Pengaturan ¦ 未找到固有频率：请在“设置”中输入 ¦ Keine Eigenfrequenz gefunden: unter Einstellungen eingeben
No crossing found. It needs strain or displacement, and moments with an empty bridge ¦ Tidak ada lintasan. Diperlukan regangan atau perpindahan, dan saat-saat jembatan kosong ¦ 未找到过车。需要应变或位移信号，并且要有桥上无车的时段 ¦ Keine Überfahrt gefunden. Nötig sind Dehnung oder Verschiebung und Zeiten mit leerer Brücke
The signal does not change ¦ Sinyal tidak berubah ¦ 信号没有变化 ¦ Das Signal ändert sich nicht
No cycles found ¦ Tidak ada siklus ¦ 未找到循环 ¦ Keine Schwingspiele gefunden
# put together at run time: the codes with their value
SNI 1725:2016, lane load D: 30 to 40 % ¦ SNI 1725:2016, beban lajur D: 30 sampai 40 % ¦ SNI 1725:2016，车道荷载 D：30 至 40 % ¦ SNI 1725:2016, Fahrstreifenlast D: 30 bis 40 %
SNI 1725:2016, truck load T: 30 % ¦ SNI 1725:2016, beban truk T: 30 % ¦ SNI 1725:2016，车辆荷载 T：30 % ¦ SNI 1725:2016, Lkw-Last T: 30 %
# Fatigue
Fatigue (rainflow counting, life) ¦ Fatik (penghitungan rainflow, umur) ¦ 疲劳（雨流计数、寿命） ¦ Ermüdung (Rainflow-Zählung, Lebensdauer)
Fatigue of the selected signals ¦ Fatik dari sinyal terpilih ¦ 所选信号的疲劳 ¦ Ermüdung der gewählten Signale
Steel girder: fatigue from an hour of traffic ¦ Gelagar baja: fatik dari satu jam lalu lintas ¦ 钢梁：由一小时车流得到疲劳 ¦ Stahlträger: Ermüdung aus einer Stunde Verkehr
Fatigue ¦ Fatik ¦ 疲劳 ¦ Ermüdung
More strain gauges: the table shows the life at each ¦ Pengukur regangan lain: tabel memuat umur di masing-masing ¦ 更多应变片：表中显示各处的寿命 ¦ Weitere Dehnungsmessstreifen: Die Tabelle zeigt die Lebensdauer an jedem
Other gauges with the same kind of detail. ¦ Pengukur lain dengan jenis detail yang sama. ¦ 细节类型相同的其他测点。 ¦ Andere Messstellen mit derselben Art von Detail.
The detail category, the unit of the signal and the traffic ¦ Kategori detail, satuan sinyal, dan lalu lintas ¦ 细节类别、信号单位和交通 ¦ Kerbfall, Einheit des Signals und Verkehr
Save the lives and every class of cycles as an Excel workbook (.xlsx) ¦ Simpan umur dan setiap kelas siklus sebagai buku kerja Excel (.xlsx) ¦ 将寿命和各级循环保存为 Excel 工作簿 (.xlsx) ¦ Lebensdauern und jede Klasse der Schwingspiele als Excel-Arbeitsmappe (.xlsx) speichern
endless ¦ tak terbatas ¦ 无限 ¦ unbegrenzt
over 10000 years ¦ lebih dari 10000 tahun ¦ 超过 10000 年 ¦ über 10000 Jahre
under a year ¦ kurang dari setahun ¦ 不足一年 ¦ unter einem Jahr
{0} years ¦ {0} tahun ¦ {0} 年 ¦ {0} Jahre
{0} days ¦ {0} hari ¦ {0} 天 ¦ {0} Tage
Life ¦ Umur ¦ 寿命 ¦ Lebensdauer
no cycle is over the endurance limit ¦ tidak ada siklus yang melampaui batas fatik ¦ 没有循环超过疲劳极限 ¦ kein Schwingspiel liegt über der Dauerfestigkeit
with traffic like in the record, day and night ¦ dengan lalu lintas seperti di rekaman, siang dan malam ¦ 按记录中的交通，昼夜不停 ¦ bei Verkehr wie in der Aufzeichnung, Tag und Nacht
with traffic like in the record {0} h a day ¦ dengan lalu lintas seperti di rekaman {0} jam sehari ¦ 按每天 {0} 小时与记录相同的交通 ¦ bei Verkehr wie in der Aufzeichnung {0} h am Tag
The time until the damage reaches 1 (Palmgren-Miner), counted from new steel ¦ Waktu sampai kerusakan mencapai 1 (Palmgren-Miner), dihitung sejak baja baru ¦ 损伤达到 1 所需的时间（Palmgren-Miner），从新钢材算起 ¦ Die Zeit, bis die Schädigung 1 erreicht (Palmgren-Miner), gerechnet ab neuem Stahl
Damage in {0} years ¦ Kerusakan dalam {0} tahun ¦ {0} 年内的损伤 ¦ Schädigung in {0} Jahren
at 1 a fatigue crack is to be expected ¦ pada nilai 1 retak fatik diperkirakan muncul ¦ 达到 1 时预计出现疲劳裂纹 ¦ bei 1 ist mit einem Ermüdungsriss zu rechnen
The sum of the cycles divided by the cycles to failure ¦ Jumlah dari siklus dibagi siklus sampai gagal ¦ 循环次数除以破坏循环次数之和 ¦ Die Summe der Schwingspiele geteilt durch die Schwingspiele bis zum Bruch
Largest range ¦ Rentang terbesar ¦ 最大应力幅 ¦ Größte Schwingbreite
endurance limit {0} MPa ¦ batas fatik {0} MPa ¦ 疲劳极限 {0} MPa ¦ Dauerfestigkeit {0} MPa
endurance limit ¦ batas fatik ¦ 疲劳极限 ¦ Dauerfestigkeit
The largest stress range counted, and the one below which constant cycles do no harm ¦ Rentang tegangan terbesar yang terhitung, dan batas yang di bawahnya siklus tetap tidak merusak ¦ 计得的最大应力幅，以及常幅循环不造成损伤的界限 ¦ Die größte gezählte Schwingbreite und die, unter der gleich große Schwingspiele nicht schaden
Cycles ¦ Siklus ¦ 循环次数 ¦ Schwingspiele
in {0} ¦ dalam {0} ¦ {0} 内 ¦ in {0}
Stress cycles counted by the rainflow method ¦ Siklus tegangan yang dihitung dengan metode rainflow ¦ 用雨流法计得的应力循环 ¦ Spannungsspiele, gezählt nach dem Rainflow-Verfahren
Detail ¦ Detail ¦ 细节 ¦ Detail
The fatigue strength used, chosen under Settings ¦ Kekuatan fatik yang dipakai, dipilih di Pengaturan ¦ 所用的疲劳强度，在“设置”中选择 ¦ Die verwendete Ermüdungsfestigkeit, gewählt unter Einstellungen
EN 1993-1-9, category {0}, γMf {1} ¦ EN 1993-1-9, kategori {0}, γMf {1} ¦ EN 1993-1-9，类别 {0}，γMf {1} ¦ EN 1993-1-9, Kerbfall {0}, γMf {1}
AASHTO LRFD, category {0} ¦ AASHTO LRFD, kategori {0} ¦ AASHTO LRFD，类别 {0} ¦ AASHTO LRFD, Kategorie {0}
Ranges up to {0} MPa ¦ Rentang sampai {0} MPa ¦ 应力幅高达 {0} MPa ¦ Schwingbreiten bis {0} MPa
Structural steel does not carry that. Look for spikes and jumps with Noise analysis, and check the unit under Settings. ¦ Baja struktur tidak mampu menahan sebesar itu. Cari lonjakan dan loncatan dengan Analisis derau, dan periksa satuan di Pengaturan. ¦ 结构钢承受不了这样的应力。请用噪声分析查找尖峰和跳变，并检查“设置”中的单位。 ¦ Das hält Baustahl nicht aus. Mit der Rauschanalyse nach Spitzen und Sprüngen suchen und die Einheit unter Einstellungen prüfen.
All cycles are under the endurance limit ¦ Semua siklus di bawah batas fatik ¦ 所有循环均低于疲劳极限 ¦ Alle Schwingspiele liegen unter der Dauerfestigkeit
With this traffic no fatigue crack is to be expected at this detail. ¦ Dengan lalu lintas ini, retak fatik tidak diperkirakan muncul di detail ini. ¦ 在此交通条件下，该细节预计不会出现疲劳裂纹。 ¦ Bei diesem Verkehr ist an diesem Detail kein Ermüdungsriss zu erwarten.
Lasts longer than {0} years ¦ Bertahan lebih dari {0} tahun ¦ 寿命超过 {0} 年 ¦ Hält länger als {0} Jahre
Does not last {0} years ¦ Tidak bertahan sampai {0} tahun ¦ 寿命不足 {0} 年 ¦ Hält keine {0} Jahre
By this record and this detail category. The strength curves are on the safe side: at least 95 of 100 test pieces lasted longer. ¦ Menurut rekaman dan kategori detail ini. Kurva kekuatannya berada di sisi aman: sedikitnya 95 dari 100 benda uji bertahan lebih lama. ¦ 依据此记录和此细节类别。强度曲线偏于安全：100 个试件中至少有 95 个寿命更长。 ¦ Nach dieser Aufzeichnung und diesem Kerbfall. Die Festigkeitskurven liegen auf der sicheren Seite: Mindestens 95 von 100 Prüfstücken hielten länger.
The record is only {0} long ¦ Rekaman hanya {0} ¦ 记录仅长 {0} ¦ Die Aufzeichnung ist nur {0} lang
Traffic changes with the hour and the day, and one heavy vehicle counts more than many light ones. Record for several days. ¦ Lalu lintas berubah menurut jam dan hari, dan satu kendaraan berat lebih berpengaruh daripada banyak kendaraan ringan. Rekamlah beberapa hari. ¦ 交通随时段和日期变化，一辆重车的影响大于许多轻车。请记录数天。 ¦ Der Verkehr wechselt mit Stunde und Tag, und ein schweres Fahrzeug zählt mehr als viele leichte. Mehrere Tage aufzeichnen.
The signal has no unit ¦ Sinyal tidak memiliki satuan ¦ 信号没有单位 ¦ Das Signal hat keine Einheit
It is taken as microstrain (µε). Choose the unit under Settings. ¦ Dianggap sebagai mikroregangan (µε). Pilih satuannya di Pengaturan. ¦ 按微应变 (µε) 处理。请在“设置”中选择单位。 ¦ Es wird als Mikrodehnung (µε) genommen. Die Einheit unter Einstellungen wählen.
Stress = strain × {0} GPa ¦ Tegangan = regangan × {0} GPa ¦ 应力 = 应变 × {0} GPa ¦ Spannung = Dehnung × {0} GPa
This holds for a gauge in the direction of the main stress, outside of the notch of the weld. ¦ Ini berlaku untuk pengukur yang searah tegangan utama, di luar takikan las. ¦ 适用于沿主应力方向、位于焊缝缺口影响区之外的应变片。 ¦ Das gilt für einen Messstreifen in Richtung der Hauptspannung, außerhalb der Kerbe der Schweißnaht.
Largest range (MPa) ¦ Rentang terbesar (MPa) ¦ 最大应力幅 (MPa) ¦ Größte Schwingbreite (MPa)
Range (MPa) ¦ Rentang (MPa) ¦ 应力幅 (MPa) ¦ Schwingbreite (MPa)
Cycles a day ¦ Siklus per hari ¦ 每天循环次数 ¦ Schwingspiele am Tag
Cycles in the record; half a cycle counts 0.5 ¦ Siklus dalam rekaman; setengah siklus dihitung 0,5 ¦ 记录中的循环次数；半个循环计为 0.5 ¦ Schwingspiele in der Aufzeichnung; ein halbes zählt 0,5
What this class adds to the damage ¦ Sumbangan kelas ini terhadap kerusakan ¦ 该级对损伤的贡献 ¦ Was diese Klasse zur Schädigung beiträgt
Damage (%) ¦ Kerusakan (%) ¦ 损伤 (%) ¦ Schädigung (%)
Swings under {0} MPa are left out as noise. ¦ Ayunan di bawah {0} MPa diabaikan sebagai derau. ¦ 小于 {0} MPa 的波动作为噪声忽略。 ¦ Ausschläge unter {0} MPa sind als Rauschen weggelassen.
Fatigue strength of the detail and the stress ranges measured ¦ Kekuatan fatik detail dan rentang tegangan terukur ¦ 细节的疲劳强度与实测应力幅 ¦ Ermüdungsfestigkeit des Details und gemessene Schwingbreiten
strength of the detail ¦ kekuatan detail ¦ 细节强度 ¦ Festigkeit des Details
ranges in {0} years ¦ rentang dalam {0} tahun ¦ {0} 年内的应力幅 ¦ Schwingbreiten in {0} Jahren
Stress range over the number of cycles. The measured line shows how many cycles reach each range or more. ¦ Rentang tegangan terhadap jumlah siklus. Garis terukur menunjukkan banyaknya siklus yang mencapai setiap rentang atau lebih. ¦ 应力幅与循环次数的关系。实测线表示达到或超过各应力幅的循环次数。 ¦ Schwingbreite über der Zahl der Schwingspiele. Die gemessene Linie zeigt, wie viele Schwingspiele jede Schwingbreite erreichen oder übertreffen.
Cycles and damage in each class of stress range ¦ Siklus dan kerusakan di setiap kelas rentang tegangan ¦ 各级应力幅的循环次数和损伤 ¦ Schwingspiele und Schädigung in jeder Klasse der Schwingbreite
cycles (each step is 10 times more) ¦ siklus (setiap langkah 10 kali lebih banyak) ¦ 循环次数（每格为 10 倍） ¦ Schwingspiele (jede Stufe 10-mal mehr)
share of the damage ¦ bagian dari kerusakan ¦ 损伤占比 ¦ Anteil an der Schädigung
Fatigue settings ¦ Pengaturan fatik ¦ 疲劳设置 ¦ Einstellungen der Ermüdung
Fatigue strength ¦ Kekuatan fatik ¦ 疲劳强度 ¦ Ermüdungsfestigkeit
Detail category ¦ Kategori detail ¦ 细节类别 ¦ Kerbfall
MPa at 2 million cycles, from the tables of the code ¦ MPa pada 2 juta siklus, dari tabel peraturan ¦ 200 万次循环时的 MPa 值，取自规范表格 ¦ MPa bei 2 Millionen Schwingspielen, aus den Tabellen der Norm
Partial factor γMf ¦ Faktor parsial γMf ¦ 分项系数 γMf ¦ Teilsicherheitsbeiwert γMf
1.35: safe life, high consequence of failure; 1.0: damage tolerant, low ¦ 1,35: umur aman, akibat kegagalan besar; 1,0: toleran kerusakan, akibat kecil ¦ 1.35：安全寿命法，破坏后果严重；1.0：损伤容限法，后果轻微 ¦ 1,35: sichere Lebensdauer, hohe Schadensfolgen; 1,0: schadenstolerant, geringe Folgen
Unit ¦ Satuan ¦ 单位 ¦ Einheit
as the signal says ¦ sesuai sinyal ¦ 按信号的单位 ¦ wie im Signal angegeben
Modulus of elasticity (GPa) ¦ Modulus elastisitas (GPa) ¦ 弹性模量 (GPa) ¦ Elastizitätsmodul (GPa)
steel 200 to 210; only for strain ¦ baja 200 sampai 210; hanya untuk regangan ¦ 钢材 200 至 210；仅用于应变 ¦ Stahl 200 bis 210; nur für Dehnung
Leave out swings under (% of the largest) ¦ Abaikan ayunan di bawah (% dari yang terbesar) ¦ 忽略小于（占最大值的 %）的波动 ¦ Ausschläge weglassen unter (% des größten)
Traffic ¦ Lalu lintas ¦ 交通 ¦ Verkehr
Hours a day with traffic like in the record ¦ Jam per hari dengan lalu lintas seperti di rekaman ¦ 每天与记录相同交通的小时数 ¦ Stunden am Tag mit Verkehr wie in der Aufzeichnung
Life asked for (years) ¦ Umur yang diminta (tahun) ¦ 要求的寿命（年） ¦ Geforderte Lebensdauer (Jahre)
The partial factor is 1 or more ¦ Faktor parsial harus 1 atau lebih ¦ 分项系数应不小于 1 ¦ Der Teilsicherheitsbeiwert ist 1 oder größer
Enter the modulus of elasticity ¦ Isi modulus elastisitas ¦ 请输入弹性模量 ¦ Elastizitätsmodul eingeben
The swings left out are between 0 and 50 % ¦ Ayunan yang diabaikan antara 0 dan 50 % ¦ 忽略的波动应在 0 与 50 % 之间 ¦ Die weggelassenen Ausschläge liegen zwischen 0 und 50 %
A day has up to 24 hours ¦ Sehari paling banyak 24 jam ¦ 一天最多 24 小时 ¦ Ein Tag hat höchstens 24 Stunden
Enter the life asked for ¦ Isi umur yang diminta ¦ 请输入要求的寿命 ¦ Geforderte Lebensdauer eingeben
# the report
Record length ¦ Lama rekaman ¦ 记录长度 ¦ Aufzeichnungsdauer
Dynamic load test ¦ Uji beban dinamis ¦ 动载试验 ¦ Dynamische Probebelastung
The dynamic load allowance is (total − static) / static, from the largest response of the bridge during each crossing. ¦ Faktor beban dinamis adalah (total − statis) / statis, dari respons terbesar jembatan pada setiap lintasan. ¦ 冲击系数为（总响应 − 静态响应）/ 静态响应，取自每次过车时桥梁的最大响应。 ¦ Der dynamische Zuschlag ist (gesamt − statisch) / statisch, aus der größten Antwort der Brücke bei jeder Überfahrt.
The static response is that of a slow crossing. ¦ Respons statis diambil dari lintasan pelan. ¦ 静态响应取自一次慢速过车。 ¦ Die statische Antwort ist die einer langsamen Überfahrt.
The static response is {0}, entered by hand. ¦ Respons statis adalah {0}, diisi manual. ¦ 静态响应为 {0}，手动输入。 ¦ Die statische Antwort ist {0}, von Hand eingegeben.
The static response is the signal without its fast part (low-pass filter). ¦ Respons statis adalah sinyal tanpa bagian cepatnya (tapis lolos-rendah). ¦ 静态响应为去除快变部分后的信号（低通滤波）。 ¦ Die statische Antwort ist das Signal ohne seinen schnellen Anteil (Tiefpass).
The allowance of the one crossing is {0} %. ¦ Faktor dari satu-satunya lintasan adalah {0} %. ¦ 唯一一次过车的系数为 {0} %。 ¦ Der Zuschlag der einen Überfahrt beträgt {0} %.
The mean of {0} crossings is {1} %, the largest {2} %. ¦ Rata-rata dari {0} lintasan adalah {1} %, yang terbesar {2} %. ¦ {0} 次过车的平均值为 {1} %，最大值为 {2} %。 ¦ Das Mittel aus {0} Überfahrten beträgt {1} %, der größte Wert {2} %.
The design value is {0} %. ¦ Nilai desainnya {0} %. ¦ 设计值为 {0} %。 ¦ Der Bemessungswert beträgt {0} %.
SNI 1725:2016 gives {0} % for the lane load D on a span of {1} m. ¦ SNI 1725:2016 memberikan {0} % untuk beban lajur D pada bentang {1} m. ¦ SNI 1725:2016 规定跨径 {1} m 时车道荷载 D 为 {0} %。 ¦ SNI 1725:2016 gibt {0} % für die Fahrstreifenlast D bei einer Stützweite von {1} m an.
{0} gives {1} %. ¦ {0} memberikan {1} %. ¦ {0} 规定为 {1} %。 ¦ {0} gibt {1} % an.
The free vibration after the crossings gives a natural frequency of {0} Hz and a damping of {1} %. ¦ Getaran bebas setelah lintasan memberikan frekuensi alami {0} Hz dan redaman {1} %. ¦ 由过车后的自由振动得到固有频率 {0} Hz，阻尼 {1} %。 ¦ Die freie Schwingung nach den Überfahrten ergibt eine Eigenfrequenz von {0} Hz und eine Dämpfung von {1} %.
Crossings ¦ Lintasan ¦ 过车 ¦ Überfahrten
The Excel file of the Vehicle crossings window has them all. ¦ Berkas Excel dari jendela Lintasan kendaraan memuat semuanya. ¦ 车辆过桥窗口的 Excel 文件包含全部内容。 ¦ Die Excel-Datei des Fensters Fahrzeugüberfahrten enthält alle.
* left out of the means ¦ * dikecualikan dari rata-rata ¦ * 未计入平均值 ¦ * nicht in den Mittelwerten
No crossing left a free vibration clear enough for the frequency and the damping. ¦ Tidak ada lintasan yang meninggalkan getaran bebas yang cukup jelas untuk frekuensi dan redaman. ¦ 没有过车留下足够清晰的自由振动来确定频率和阻尼。 ¦ Keine Überfahrt hinterließ eine freie Schwingung, die für Frequenz und Dämpfung deutlich genug ist.
A crossing with its static part ¦ Sebuah lintasan dengan bagian statisnya ¦ 一次过车及其静态部分 ¦ Eine Überfahrt mit ihrem statischen Anteil
Crossing at {0} s in {1}: the signal (blue) and its static part (brown). ¦ Lintasan pada {0} s di {1}: sinyal (biru) dan bagian statisnya (cokelat). ¦ {1} 中 {0} s 处的过车：信号（蓝）及其静态部分（棕）。 ¦ Überfahrt bei {0} s in {1}: das Signal (blau) und sein statischer Anteil (braun).
The dashed line is the static response compared with. ¦ Garis putus-putus adalah respons statis pembandingnya. ¦ 虚线为用于比较的静态响应。 ¦ Die gestrichelte Linie ist die statische Antwort zum Vergleich.
Free vibration after this crossing. The dashed lines are the decay that the damping comes from. ¦ Getaran bebas setelah lintasan ini. Garis putus-putus adalah peluruhan yang menjadi dasar redaman. ¦ 此次过车后的自由振动。虚线为计算阻尼所用的衰减曲线。 ¦ Freie Schwingung nach dieser Überfahrt. Die gestrichelten Linien sind das Abklingen, aus dem die Dämpfung stammt.
The stress cycles were counted by the rainflow method (ASTM E1049-85) and set against the fatigue strength of the detail; their damage was summed after Palmgren and Miner. ¦ Siklus tegangan dihitung dengan metode rainflow (ASTM E1049-85) dan dibandingkan dengan kekuatan fatik detail; kerusakannya dijumlahkan menurut Palmgren dan Miner. ¦ 应力循环用雨流法（ASTM E1049-85）计数，并与细节的疲劳强度比较；其损伤按 Palmgren-Miner 法则累加。 ¦ Die Spannungsspiele wurden nach dem Rainflow-Verfahren (ASTM E1049-85) gezählt und der Ermüdungsfestigkeit des Details gegenübergestellt; ihre Schädigung wurde nach Palmgren und Miner summiert.
Detail: {0}. ¦ Detail: {0}. ¦ 细节：{0}。 ¦ Detail: {0}.
Traffic like in the record is taken for {0} hours a day. ¦ Lalu lintas seperti di rekaman dianggap berlangsung {0} jam sehari. ¦ 假定每天有 {0} 小时与记录相同的交通。 ¦ Verkehr wie in der Aufzeichnung wird für {0} Stunden am Tag angenommen.
Fatigue life ¦ Umur fatik ¦ 疲劳寿命 ¦ Ermüdungslebensdauer
Endless: no cycle is over the endurance limit. At a damage of 1 a fatigue crack is to be expected. The life is that of new steel under the traffic of the record. ¦ Tak terbatas: tidak ada siklus yang melampaui batas fatik. Pada kerusakan 1, retak fatik diperkirakan muncul. Umur ini berlaku untuk baja baru di bawah lalu lintas rekaman. ¦ 无限：没有循环超过疲劳极限。损伤达到 1 时预计出现疲劳裂纹。该寿命针对记录所示交通下的新钢材。 ¦ Unbegrenzt: Kein Schwingspiel liegt über der Dauerfestigkeit. Bei einer Schädigung von 1 ist mit einem Ermüdungsriss zu rechnen. Die Lebensdauer gilt für neuen Stahl unter dem Verkehr der Aufzeichnung.
Fatigue strength of the detail (blue) and the stress ranges in {0} years (brown): {1} ¦ Kekuatan fatik detail (biru) dan rentang tegangan dalam {0} tahun (cokelat): {1} ¦ 细节的疲劳强度（蓝）与 {0} 年内的应力幅（棕）：{1} ¦ Ermüdungsfestigkeit des Details (blau) und Schwingbreiten in {0} Jahren (braun): {1}
Plots of the first 6 of {0} signals. ¦ Grafik dari 6 sinyal pertama dari {0} sinyal. ¦ {0} 个信号中前 6 个的图。 ¦ Diagramme der ersten 6 von {0} Signalen.
Stress cycles in classes ¦ Siklus tegangan dalam kelas ¦ 分级应力循环 ¦ Spannungsspiele in Klassen
`);
