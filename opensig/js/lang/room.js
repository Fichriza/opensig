/* OpenSig interface texts of the Room acoustics window (room.js) and the Loudness meter (loudness.js). Window titles, Copy
   and the Excel export stay English. English ¦ Indonesian ¦ Simplified Chinese ¦ German. See js/i18n.js. */
I18N.table(String.raw`
# Room acoustics
Room acoustics (reverberation, speech)… ¦ Akustik ruang (dengung, ucapan)… ¦ 室内声学（混响、语音）… ¦ Raumakustik (Nachhall, Sprache)…
Room acoustics of the selected signals ¦ Akustik ruang dari sinyal terpilih ¦ 所选信号的室内声学 ¦ Raumakustik der gewählten Signale
Hall: reverberation time from three claps ¦ Aula: waktu dengung dari tiga tepukan ¦ 大厅：由三次拍手得到混响时间 ¦ Saal: Nachhallzeit aus dreimal Klatschen
Room acoustics ¦ Akustik ruang ¦ 室内声学 ¦ Raumakustik
Analysing {0} ¦ Menganalisis {0} ¦ 正在分析第 {0} 个 ¦ {0} wird analysiert
Needs a sample rate of {0} Hz or more ¦ Perlu laju sampel {0} Hz atau lebih ¦ 采样率需达到 {0} Hz 或更高 ¦ Braucht eine Abtastrate von mindestens {0} Hz
No bang found: it must stand out of the noise by 15 dB or more ¦ Tidak ada letupan: harus menonjol 15 dB atau lebih di atas derau ¦ 未找到脉冲声：需高出噪声 15 dB 以上 ¦ Kein Knall gefunden: Er muss mindestens 15 dB über dem Rauschen liegen
Add recordings… ¦ Tambah rekaman… ¦ 添加录音… ¦ Aufnahmen hinzufügen…
Other places in the same room: the table shows the mean of all ¦ Posisi lain di ruang yang sama: tabel menampilkan rata-rata semuanya ¦ 同一房间的其他位置：表格显示全部的平均值 ¦ Andere Plätze im selben Raum: Die Tabelle zeigt den Mittelwert aller
Octave or third-octave bands, and the volume of the room ¦ Pita oktaf atau sepertiga oktaf, dan volume ruang ¦ 倍频程或 1/3 倍频程，以及房间体积 ¦ Oktaven oder Terzen und das Volumen des Raums
Open as signal ¦ Buka sebagai sinyal ¦ 作为信号打开 ¦ Als Signal öffnen
Open the impulse response of the row chosen as a signal, for example to hear music in this room by convolution ¦ Buka respons impuls dari baris terpilih sebagai sinyal, misalnya untuk mendengar musik di ruang ini lewat konvolusi ¦ 将所选行的脉冲响应作为信号打开，例如通过卷积试听音乐在此房间中的效果 ¦ Die Impulsantwort der gewählten Zeile als Signal öffnen, etwa um Musik durch Faltung in diesem Raum zu hören
Copy the values per band (tab-separated, for Excel or Word) ¦ Salin nilai per pita (dipisah tab, untuk Excel atau Word) ¦ 复制各频带的数值（制表符分隔，用于 Excel 或 Word） ¦ Die Werte je Band kopieren (mit Tabulatoren, für Excel oder Word)
Save the mean and every bang as an Excel workbook (.xlsx) ¦ Simpan rata-rata dan setiap letupan sebagai buku kerja Excel (.xlsx) ¦ 将平均值和每次脉冲声保存为 Excel 工作簿 (.xlsx) ¦ Mittelwert und jeden Knall als Excel-Mappe (.xlsx) speichern
{0} bang ¦ {0} letupan ¦ {0} 次脉冲声 ¦ {0} Knall
{0} bangs ¦ {0} letupan ¦ {0} 次脉冲声 ¦ {0} Knalle
{0} sweep ¦ {0} sapuan ¦ {0} 次扫频 ¦ {0} Sweep
{0} sweeps ¦ {0} sapuan ¦ {0} 次扫频 ¦ {0} Sweeps
Every bang is left out. Tick one in the table to use it. ¦ Semua letupan dikecualikan. Centang salah satu di tabel untuk memakainya. ¦ 所有脉冲声均已排除。请在表中勾选一个以使用。 ¦ Jeder Knall ist ausgelassen. Haken Sie einen in der Tabelle an, um ihn zu verwenden.
400 to 1250 Hz ¦ 400 sampai 1250 Hz ¦ 400 至 1250 Hz ¦ 400 bis 1250 Hz
500 and 1000 Hz ¦ 500 dan 1000 Hz ¦ 500 和 1000 Hz ¦ 500 und 1000 Hz
Reverberation time ¦ Waktu dengung ¦ 混响时间 ¦ Nachhallzeit
{0}, mean of {1} ¦ {0}, rata-rata {1} ¦ {0}，{1} 的平均值 ¦ {0}, Mittel aus {1}
mean of {0} ¦ rata-rata {0} ¦ {0} 的平均值 ¦ Mittel aus {0}
too much noise ¦ derau terlalu kuat ¦ 噪声过大 ¦ zu viel Rauschen
The time in which the sound falls by 60 dB ¦ Waktu yang dibutuhkan bunyi untuk turun 60 dB ¦ 声音衰减 60 dB 所需的时间 ¦ Die Zeit, in der der Schall um 60 dB abnimmt
standard deviation of the bangs ¦ simpangan baku antarletupan ¦ 各次脉冲声的标准差 ¦ Standardabweichung der Knalle
How much the reverberation time differs from bang to bang ¦ Seberapa besar waktu dengung berbeda antarletupan ¦ 各次脉冲声之间混响时间的差异 ¦ Wie stark die Nachhallzeit von Knall zu Knall abweicht
Speech ¦ Ucapan ¦ 语音 ¦ Sprache
needs all octave bands from 125 to 8000 Hz ¦ perlu semua pita oktaf dari 125 sampai 8000 Hz ¦ 需要 125 至 8000 Hz 的所有倍频程 ¦ braucht alle Oktaven von 125 bis 8000 Hz
Speech transmission index: from 0, nothing understood, to 1, everything. From the decay alone, without noise and hearing thresholds ¦ Indeks transmisi ucapan: dari 0, tidak ada yang dipahami, sampai 1, semuanya. Hanya dari peluruhan, tanpa derau dan ambang dengar ¦ 语音传输指数：0 为完全听不懂，1 为全部听懂。仅由衰减计算，不含噪声和听阈 ¦ Sprachübertragungsindex: von 0, nichts verstanden, bis 1, alles. Nur aus dem Abklingen, ohne Störgeräusch und Hörschwelle
bad ¦ buruk ¦ 差 ¦ schlecht
poor ¦ kurang ¦ 较差 ¦ schwach
fair ¦ cukup ¦ 一般 ¦ ausreichend
good ¦ baik ¦ 良好 ¦ gut
excellent ¦ sangat baik ¦ 优秀 ¦ ausgezeichnet
Clarity ¦ Kejernihan ¦ 明晰度 ¦ Klarheit
Early sound against late sound: in the first 50 ms for speech, 80 ms for music ¦ Bunyi awal terhadap bunyi akhir: 50 ms pertama untuk ucapan, 80 ms untuk musik ¦ 早期声与后期声之比：语音取前 50 ms，音乐取前 80 ms ¦ Früher gegen späten Schall: die ersten 50 ms für Sprache, 80 ms für Musik
Absorption area ¦ Luas serapan ¦ 吸声面积 ¦ Absorptionsfläche
for {0} m³ (Sabine) ¦ untuk {0} m³ (Sabine) ¦ 按 {0} m³ 计算（赛宾公式） ¦ für {0} m³ (Sabine)
The area of a perfectly absorbing surface with the same effect ¦ Luas permukaan yang menyerap sempurna dengan pengaruh yang sama ¦ 具有相同效果的全吸声表面的面积 ¦ Die Fläche eines vollkommenen Absorbers mit derselben Wirkung
Single modes below ¦ Mode tunggal di bawah ¦ 离散模态低于 ¦ Einzelne Moden unter
the reverberation time says less there ¦ waktu dengung kurang bermakna di sana ¦ 此范围内混响时间的意义有限 ¦ dort sagt die Nachhallzeit weniger aus
The Schroeder frequency of the room ¦ Frekuensi Schroeder ruang ¦ 房间的施罗德频率 ¦ Die Schroeder-Frequenz des Raums
The recording is overloaded ¦ Rekaman terlalu keras ¦ 录音过载 ¦ Die Aufnahme ist übersteuert
The peak is cut off in {0}. EDT, clarity and speech are not reliable then: record again with a lower input level. ¦ Puncak terpotong pada {0}. EDT, kejernihan, dan ucapan menjadi tidak andal: rekam lagi dengan level masukan lebih rendah. ¦ {0}的峰值被削平。此时 EDT、明晰度和语音指标不可靠：请降低输入电平重新录制。 ¦ Die Spitze ist bei {0} abgeschnitten. EDT, Klarheit und Sprache sind dann nicht verlässlich: Nehmen Sie mit niedrigerem Eingangspegel neu auf.
Play the sweep louder or longer, and switch off ventilation and machines. ¦ Putar sapuan lebih keras atau lebih lama, dan matikan ventilasi serta mesin. ¦ 请更响或更长地播放扫频，并关闭通风和机器。 ¦ Spielen Sie den Sweep lauter oder länger ab und schalten Sie Lüftung und Maschinen aus.
Use a louder bang or a sweep, and switch off ventilation and machines. ¦ Gunakan letupan yang lebih keras atau sapuan, dan matikan ventilasi serta mesin. ¦ 请使用更响的脉冲声或扫频，并关闭通风和机器。 ¦ Nehmen Sie einen lauteren Knall oder einen Sweep und schalten Sie Lüftung und Maschinen aus.
Too much noise at {0} ¦ Derau terlalu kuat pada {0} ¦ {0} 处噪声过大 ¦ Zu viel Rauschen bei {0}
Too much noise for T30 at {0} ¦ Derau terlalu kuat untuk T30 pada {0} ¦ {0} 处噪声过大，无法得到 T30 ¦ Zu viel Rauschen für T30 bei {0}
T20 is shown there; it uses less of the decay. ¦ T20 ditampilkan di sana; nilainya memakai bagian peluruhan yang lebih pendek. ¦ 该处显示 T20，它只使用较短的一段衰减。 ¦ Dort steht T20; es nutzt einen kleineren Teil des Abklingens.
The decay bends at {0} ¦ Peluruhan membelok pada {0} ¦ {0} 处的衰减曲线弯折 ¦ Das Abklingen knickt bei {0}
T20 and T30 differ by more than 10 %. The room may be open to another one, or a strong echo comes back. ¦ T20 dan T30 berbeda lebih dari 10 %. Ruang mungkin terbuka ke ruang lain, atau ada gema kuat yang kembali. ¦ T20 与 T30 相差超过 10 %。房间可能与另一空间相通，或有强回声返回。 ¦ T20 und T30 weichen um mehr als 10 % ab. Der Raum ist vielleicht zu einem anderen offen, oder ein starkes Echo kommt zurück.
Decay as short as the filter at {0} ¦ Peluruhan sependek filter pada {0} ¦ {0} 处的衰减与滤波器一样短 ¦ Abklingen so kurz wie das Filter bei {0}
The time there may be that of the filter. Octave bands can measure shorter times. ¦ Waktu di sana mungkin berasal dari filter. Pita oktaf dapat mengukur waktu yang lebih singkat. ¦ 该处的时间可能来自滤波器。倍频程可测量更短的时间。 ¦ Die Zeit dort ist vielleicht die des Filters. Oktaven können kürzere Zeiten messen.
The time there may be that of the filter. ¦ Waktu di sana mungkin berasal dari filter. ¦ 该处的时间可能来自滤波器。 ¦ Die Zeit dort ist vielleicht die des Filters.
Clear decays ¦ Peluruhan jelas ¦ 衰减清晰 ¦ Klares Abklingen
They stand out of the noise far enough for T30 in every band. ¦ Cukup menonjol di atas derau untuk T30 di setiap pita. ¦ 各频带的衰减都充分高出噪声，可得到 T30。 ¦ Es liegt in jedem Band weit genug über dem Rauschen für T30.
Only one place ¦ Hanya satu posisi ¦ 只有一个位置 ¦ Nur ein Platz
Only one bang ¦ Hanya satu letupan ¦ 只有一次脉冲声 ¦ Nur ein Knall
A room differs from place to place. Record at several and add the recordings: this window then shows the mean and the spread. ¦ Ruang berbeda dari satu posisi ke posisi lain. Rekam di beberapa posisi dan tambahkan rekamannya: jendela ini lalu menampilkan rata-rata dan sebarannya. ¦ 房间内各处的情况不同。请在多个位置录音并添加：此窗口随后显示平均值和离散度。 ¦ Ein Raum ist von Platz zu Platz verschieden. Nehmen Sie an mehreren auf und fügen Sie die Aufnahmen hinzu: Dieses Fenster zeigt dann Mittelwert und Streuung.
Use in the mean ¦ Pakai dalam rata-rata ¦ 用于平均值 ¦ Im Mittelwert verwenden
Mean of {0} ¦ Rata-rata dari {0} ¦ {0} 次的平均值 ¦ Mittel aus {0}
Untick a bang to leave it out of the mean ¦ Hapus centang untuk mengecualikan letupan dari rata-rata ¦ 取消勾选可将该脉冲声排除在平均值之外 ¦ Haken entfernen, um einen Knall aus dem Mittelwert auszulassen
Recording ¦ Rekaman ¦ 录音 ¦ Aufnahme
Bang ¦ Letupan ¦ 脉冲声 ¦ Knall
Reverberation time, mean of {0} ¦ Waktu dengung, rata-rata {0} ¦ 混响时间，{0} 的平均值 ¦ Nachhallzeit, Mittel aus {0}
Clarity for music ¦ Kejernihan untuk musik ¦ 音乐明晰度 ¦ Klarheit für Musik
Speech transmission index ¦ Indeks transmisi ucapan ¦ 语音传输指数 ¦ Sprachübertragungsindex
Early decay time, from the first 10 dB: how reverberant it sounds ¦ Waktu peluruhan awal, dari 10 dB pertama: seberapa bergema kedengarannya ¦ 早期衰减时间，取自前 10 dB：听感上的混响程度 ¦ Anfangsnachhallzeit aus den ersten 10 dB: wie hallig es klingt
Reverberation time from −5 to −25 dB ¦ Waktu dengung dari −5 sampai −25 dB ¦ −5 至 −25 dB 的混响时间 ¦ Nachhallzeit von −5 bis −25 dB
Reverberation time from −5 to −35 dB ¦ Waktu dengung dari −5 sampai −35 dB ¦ −5 至 −35 dB 的混响时间 ¦ Nachhallzeit von −5 bis −35 dB
Early against late sound, 50 ms: for speech ¦ Bunyi awal terhadap akhir, 50 ms: untuk ucapan ¦ 早期声与后期声之比，50 ms：用于语音 ¦ Früher gegen späten Schall, 50 ms: für Sprache
Early against late sound, 80 ms: for music ¦ Bunyi awal terhadap akhir, 80 ms: untuk musik ¦ 早期声与后期声之比，80 ms：用于音乐 ¦ Früher gegen späten Schall, 80 ms: für Musik
Share of the energy in the first 50 ms ¦ Porsi energi dalam 50 ms pertama ¦ 前 50 ms 内的能量占比 ¦ Anteil der Energie in den ersten 50 ms
Range (dB) ¦ Rentang (dB) ¦ 范围 (dB) ¦ Abstand (dB)
From the peak down to the noise ¦ Dari puncak sampai derau ¦ 从峰值到噪声 ¦ Von der Spitze bis zum Rauschen
Band (Hz) ¦ Pita (Hz) ¦ 频带 (Hz) ¦ Band (Hz)
A dash: too much noise. EDT and clarity need a range of 20 dB, T20 35 dB, T30 45 dB. Click a band to see its decay. ¦ Tanda strip: derau terlalu kuat. EDT dan kejernihan perlu rentang 20 dB, T20 35 dB, T30 45 dB. Klik pita untuk melihat peluruhannya. ¦ 短横线表示噪声过大。EDT 和明晰度需要 20 dB 的范围，T20 需要 35 dB，T30 需要 45 dB。点击频带可查看其衰减。 ¦ Ein Strich: zu viel Rauschen. EDT und Klarheit brauchen 20 dB Abstand, T20 35 dB, T30 45 dB. Klicken Sie auf ein Band, um sein Abklingen zu sehen.
Reverberation time over frequency ¦ Waktu dengung terhadap frekuensi ¦ 混响时间随频率的变化 ¦ Nachhallzeit über der Frequenz
Click a band to see its decay ¦ Klik pita untuk melihat peluruhannya ¦ 点击频带查看其衰减 ¦ Auf ein Band klicken, um sein Abklingen zu sehen
Decay of the sound in the band chosen ¦ Peluruhan bunyi di pita terpilih ¦ 所选频带中声音的衰减 ¦ Abklingen des Schalls im gewählten Band
Decay at {0} Hz. The dashed line is the one {1} comes from. ¦ Peluruhan pada {0} Hz. Garis putus-putus adalah dasar nilai {1}. ¦ {0} Hz 处的衰减。虚线是 {1} 所依据的直线。 ¦ Abklingen bei {0} Hz. Aus der gestrichelten Linie stammt {1}.
Decay at {0} Hz. There is too much noise for a reverberation time. ¦ Peluruhan pada {0} Hz. Derau terlalu kuat untuk waktu dengung. ¦ {0} Hz 处的衰减。噪声过大，无法得到混响时间。 ¦ Abklingen bei {0} Hz. Für eine Nachhallzeit ist zu viel Rauschen da.
Decays at {0} Hz of all {1} bangs. Choose one in the table to see the line its time comes from. ¦ Peluruhan pada {0} Hz dari semua {1} letupan. Pilih satu di tabel untuk melihat garis dasar waktunya. ¦ 全部 {1} 次脉冲声在 {0} Hz 处的衰减。在表中选择一次可查看其时间所依据的直线。 ¦ Abklingen bei {0} Hz aller {1} Knalle. Wählen Sie einen in der Tabelle, um die Linie zu sehen, aus der seine Zeit stammt.
Room acoustics settings ¦ Pengaturan akustik ruang ¦ 室内声学设置 ¦ Einstellungen der Raumakustik
Octaves ¦ Oktaf ¦ 倍频程 ¦ Oktaven
Third octaves ¦ Sepertiga oktaf ¦ 1/3 倍频程 ¦ Terzen
Volume of the room (m³, 0 = not known) ¦ Volume ruang (m³, 0 = tidak diketahui) ¦ 房间体积（m³，0 = 未知） ¦ Volumen des Raums (m³, 0 = nicht bekannt)
for the absorption area and the frequency of single modes ¦ untuk luas serapan dan frekuensi mode tunggal ¦ 用于吸声面积和离散模态频率 ¦ für die Absorptionsfläche und die Frequenz einzelner Moden
The volume is 0 or more ¦ Volume bernilai 0 atau lebih ¦ 体积须为 0 或更大 ¦ Das Volumen ist 0 oder größer
There is no other time signal. Open or record one first. ¦ Tidak ada sinyal waktu lain. Buka atau rekam dahulu. ¦ 没有其他时间信号。请先打开或录制一个。 ¦ Es gibt kein anderes Zeitsignal. Öffnen oder nehmen Sie zuerst eines auf.
Add recordings ¦ Tambah rekaman ¦ 添加录音 ¦ Aufnahmen hinzufügen
Recordings of the same room, for example at other places. ¦ Rekaman dari ruang yang sama, misalnya di posisi lain. ¦ 同一房间的录音，例如在其他位置录制的。 ¦ Aufnahmen desselben Raums, zum Beispiel an anderen Plätzen.
Reverberation time, clarity and speech intelligibility of a room. ¦ Waktu dengung, kejernihan, dan kejelasan ucapan suatu ruang. ¦ 房间的混响时间、明晰度和语音清晰度。 ¦ Nachhallzeit, Klarheit und Sprachverständlichkeit eines Raums.
Measure with ¦ Ukur dengan ¦ 测量方式 ¦ Messen mit
Bangs in a recording (claps, balloons, a starting pistol) ¦ Letupan dalam rekaman (tepukan, balon, pistol start) ¦ 录音中的脉冲声（拍手、气球、发令枪） ¦ Knalle in einer Aufnahme (Klatschen, Luftballons, Startpistole)
A recording of a sweep, and the sweep that was played ¦ Rekaman sapuan, dan sapuan yang diputar ¦ 扫频的录音，以及播放的扫频 ¦ Die Aufnahme eines Sweeps und der abgespielte Sweep
A sweep, now: play it and record it with a microphone ¦ Sapuan, sekarang: putar dan rekam dengan mikrofon ¦ 现在用扫频测量：播放并用麦克风录制 ¦ Ein Sweep, jetzt: abspielen und mit einem Mikrofon aufnehmen
Sweep that was played ¦ Sapuan yang diputar ¦ 播放的扫频 ¦ Abgespielter Sweep
Length of the sweep ¦ Panjang sapuan ¦ 扫频时长 ¦ Länge des Sweeps
20 s (for noisy rooms) ¦ 20 s (untuk ruang bising) ¦ 20 s（用于嘈杂的房间） ¦ 20 s (für laute Räume)
50 Hz to 16 kHz, then 3 s of silence ¦ 50 Hz sampai 16 kHz, lalu 3 s hening ¦ 50 Hz 至 16 kHz，随后静音 3 s ¦ 50 Hz bis 16 kHz, dann 3 s Stille
Use a loudspeaker, not headphones, and turn the volume up slowly: the tone is loud. Keep quiet until the recording ends. ¦ Gunakan pengeras suara, bukan headphone, dan naikkan volume perlahan: nadanya keras. Tetap tenang sampai rekaman selesai. ¦ 请使用扬声器而非耳机，并慢慢调高音量：声音很响。录音结束前请保持安静。 ¦ Nehmen Sie einen Lautsprecher, keinen Kopfhörer, und drehen Sie die Lautstärke langsam auf: Der Ton ist laut. Bleiben Sie still, bis die Aufnahme endet.
The recording and the sweep are the same signal ¦ Rekaman dan sapuan adalah sinyal yang sama ¦ 录音和扫频是同一个信号 ¦ Die Aufnahme und der Sweep sind dasselbe Signal
Continue ¦ Lanjutkan ¦ 继续 ¦ Weiter
Recording: keep quiet until the tone and the silence after it have ended ¦ Merekam: tetap tenang sampai nada dan hening sesudahnya selesai ¦ 正在录音：请保持安静，直到声音及其后的静音结束 ¦ Aufnahme läuft: Bleiben Sie still, bis der Ton und die Stille danach vorbei sind
Recording stopped before the end: nothing measured ¦ Rekaman dihentikan sebelum selesai: tidak ada yang diukur ¦ 录音提前停止：未进行测量 ¦ Aufnahme vor dem Ende angehalten: nichts gemessen
The recording is silent. Check the microphone. ¦ Rekaman kosong tanpa suara. Periksa mikrofon. ¦ 录音没有声音。请检查麦克风。 ¦ Die Aufnahme ist still. Prüfen Sie das Mikrofon.
There is no bang to open ¦ Tidak ada letupan untuk dibuka ¦ 没有可打开的脉冲声 ¦ Es gibt keinen Knall zum Öffnen
{0} impulse response opened ¦ {0} respons impuls dibuka ¦ 已打开 {0} 个脉冲响应 ¦ {0} Impulsantwort geöffnet
{0} impulse responses opened ¦ {0} respons impuls dibuka ¦ 已打开 {0} 个脉冲响应 ¦ {0} Impulsantworten geöffnet
Values per band copied: paste them into Excel or Word ¦ Nilai per pita disalin: tempelkan ke Excel atau Word ¦ 已复制各频带的数值：可粘贴到 Excel 或 Word ¦ Werte je Band kopiert: in Excel oder Word einfügen

# Loudness meter
Loudness meter (LUFS, true peak) ¦ Pengukur kenyaringan (LUFS, true peak) ¦ 响度计（LUFS、真峰值） ¦ Lautheitsmesser (LUFS, True Peak)
Loudness of the selected channels ¦ Kenyaringan kanal terpilih ¦ 所选声道的响度 ¦ Lautheit der gewählten Kanäle
Loudness meter ¦ Pengukur kenyaringan ¦ 响度计 ¦ Lautheitsmesser
TV and radio, EBU R 128 ¦ TV dan radio, EBU R 128 ¦ 电视和广播，EBU R 128 ¦ TV und Radio, EBU R 128
TV, ATSC A/85 ¦ TV, ATSC A/85 ¦ 电视，ATSC A/85 ¦ TV, ATSC A/85
{0}: {1} LUFS ¦ {0}: {1} LUFS ¦ {0}：{1} LUFS ¦ {0}: {1} LUFS
The two channels have different sample rates ¦ Laju sampel kedua kanal berbeda ¦ 两个声道的采样率不同 ¦ Die beiden Kanäle haben verschiedene Abtastraten
Needs 0.4 s of sound or more ¦ Perlu suara 0.4 s atau lebih ¦ 需要至少 0.4 s 的声音 ¦ Braucht mindestens 0.4 s Ton
Measuring… ¦ Mengukur… ¦ 正在测量… ¦ Wird gemessen…
Target ¦ Target ¦ 目标 ¦ Ziel
target ¦ target ¦ 目标 ¦ Ziel
The loudness and the highest peak to compare with ¦ Kenyaringan dan puncak tertinggi sebagai pembanding ¦ 用于比较的响度和最高峰值 ¦ Lautheit und höchste Spitze zum Vergleich
Bring to target… ¦ Sesuaikan ke target… ¦ 调整到目标… ¦ An das Ziel anpassen…
Make a copy of the signal with the loudness of the target ¦ Buat salinan sinyal dengan kenyaringan target ¦ 生成具有目标响度的信号副本 ¦ Eine Kopie des Signals mit der Lautheit des Ziels erstellen
The value that counts as full scale ¦ Nilai yang dianggap skala penuh ¦ 视为满刻度的数值 ¦ Der Wert, der als Vollaussteuerung gilt
Copy the values (tab-separated, for Excel or Word) ¦ Salin nilainya (dipisah tab, untuk Excel atau Word) ¦ 复制数值（制表符分隔，用于 Excel 或 Word） ¦ Die Werte kopieren (mit Tabulatoren, für Excel oder Word)
Live ¦ Langsung ¦ 实时 ¦ Live
Two channels ¦ Dua kanal ¦ 双声道 ¦ Zwei Kanäle
One channel ¦ Satu kanal ¦ 单声道 ¦ Ein Kanal
Integrated ¦ Terintegrasi ¦ 综合响度 ¦ Integriert
integrated ¦ terintegrasi ¦ 综合响度 ¦ integriert
{0} LU from the target ¦ {0} LU dari target ¦ 与目标相差 {0} LU ¦ {0} LU gegen das Ziel
silence ¦ hening ¦ 静音 ¦ Stille
highest ¦ tertinggi ¦ 最高 ¦ Höchstwert
highest {0} ¦ tertinggi {0} ¦ 最高 {0} ¦ Höchstwert {0}
limit {0} ¦ batas {0} ¦ 上限 {0} ¦ Grenze {0}
The loudness of the whole recording, quiet passages left out ¦ Kenyaringan seluruh rekaman, tanpa bagian yang pelan ¦ 整段录音的响度，不计安静段落 ¦ Die Lautheit der ganzen Aufnahme ohne leise Stellen
Short-term ¦ Jangka pendek ¦ 短期 ¦ Kurzzeitig
short-term (3 s) ¦ jangka pendek (3 s) ¦ 短期 (3 s) ¦ kurzzeitig (3 s)
The loudness of 3 s ¦ Kenyaringan selama 3 s ¦ 3 s 内的响度 ¦ Die Lautheit von 3 s
Momentary ¦ Sesaat ¦ 瞬时 ¦ Momentan
momentary (0.4 s) ¦ sesaat (0.4 s) ¦ 瞬时 (0.4 s) ¦ momentan (0.4 s)
The loudness of 0.4 s ¦ Kenyaringan selama 0.4 s ¦ 0.4 s 内的响度 ¦ Die Lautheit von 0.4 s
Loudness range ¦ Rentang kenyaringan ¦ 响度范围 ¦ Lautheitsumfang
from the quiet to the loud passages ¦ dari bagian pelan sampai bagian keras ¦ 从安静段落到响亮段落 ¦ von den leisen zu den lauten Stellen
Between the 10th and the 95th percentile of the short-term loudness ¦ Antara persentil ke-10 dan ke-95 dari kenyaringan jangka pendek ¦ 短期响度第 10 与第 95 百分位数之间 ¦ Zwischen dem 10. und dem 95. Perzentil der kurzzeitigen Lautheit
True peak ¦ True peak ¦ 真峰值 ¦ True Peak
The highest value of the sound itself, between the samples too ¦ Nilai tertinggi dari bunyinya sendiri, juga di antara sampel ¦ 声音本身的最高值，包括采样点之间 ¦ Der höchste Wert des Tons selbst, auch zwischen den Abtastwerten
Loudness over time ¦ Kenyaringan terhadap waktu ¦ 响度随时间的变化 ¦ Lautheit über der Zeit
While recording, the values cover the seconds that the signal window keeps. ¦ Selama merekam, nilai mencakup detik-detik yang disimpan jendela sinyal. ¦ 录音期间，数值涵盖信号窗口所保留的时段。 ¦ Während der Aufnahme gelten die Werte für die Sekunden, die das Signalfenster behält.
Full scale taken as {0} ¦ Skala penuh dianggap {0} ¦ 满刻度取为 {0} ¦ Vollaussteuerung mit {0} angenommen
The signal goes up to {0}. If it is not a sound recording of that scale, enter its full scale under Settings. ¦ Sinyal mencapai {0}. Jika bukan rekaman suara dengan skala itu, isi skala penuhnya di Pengaturan. ¦ 信号最高达 {0}。如果它不是该刻度的声音录音，请在“设置”中输入其满刻度。 ¦ Das Signal reicht bis {0}. Ist es keine Tonaufnahme mit dieser Skala, geben Sie die Vollaussteuerung unter Einstellungen ein.
Silence ¦ Hening ¦ 静音 ¦ Stille
Nothing is louder than −70 LUFS. ¦ Tidak ada yang lebih keras dari −70 LUFS. ¦ 没有高于 −70 LUFS 的声音。 ¦ Nichts ist lauter als −70 LUFS.
On target ¦ Sesuai target ¦ 符合目标 ¦ Im Ziel
Within {0} LU of {1} LUFS. ¦ Dalam {0} LU dari {1} LUFS. ¦ 与 {1} LUFS 相差不超过 {0} LU。 ¦ Höchstens {0} LU von {1} LUFS entfernt.
{0} dB louder than the target ¦ {0} dB lebih keras dari target ¦ 比目标响 {0} dB ¦ {0} dB lauter als das Ziel
{0} dB quieter than the target ¦ {0} dB lebih pelan dari target ¦ 比目标轻 {0} dB ¦ {0} dB leiser als das Ziel
The service may turn it down. ¦ Layanan mungkin menurunkan volumenya. ¦ 平台可能会将其调低。 ¦ Der Dienst regelt es vielleicht herunter.
Turn it down before it is broadcast. ¦ Turunkan volumenya sebelum disiarkan. ¦ 播出前请将其调低。 ¦ Vor der Sendung leiser machen.
Turned up that far, its true peak would reach {0} dBTP, over the limit of {1}. Without a limiter, {2} LUFS is as loud as it gets. ¦ Jika dinaikkan sejauh itu, true peak-nya mencapai {0} dBTP, melebihi batas {1}. Tanpa limiter, paling keras {2} LUFS. ¦ 若调高到该程度，真峰值将达到 {0} dBTP，超过上限 {1}。不使用限幅器时，最响为 {2} LUFS。 ¦ So weit angehoben, käme der True Peak auf {0} dBTP, über die Grenze von {1}. Ohne Limiter sind {2} LUFS das Höchste.
It can be turned up that far without reaching the peak limit. ¦ Dapat dinaikkan sejauh itu tanpa mencapai batas puncak. ¦ 可以调高到该程度而不会达到峰值上限。 ¦ Es lässt sich so weit anheben, ohne die Spitzengrenze zu erreichen.
True peak {0} dB over the limit ¦ True peak {0} dB di atas batas ¦ 真峰值超过上限 {0} dB ¦ True Peak {0} dB über der Grenze
It is above full scale: players and MP3 or AAC encoders can distort it. ¦ Nilainya di atas skala penuh: pemutar dan encoder MP3 atau AAC dapat membuatnya terdistorsi. ¦ 已超过满刻度：播放器以及 MP3 或 AAC 编码器可能使其失真。 ¦ Er liegt über der Vollaussteuerung: Player und MP3- oder AAC-Encoder können ihn verzerren.
MP3 and AAC encoders can push it above full scale. ¦ Encoder MP3 dan AAC dapat mendorongnya melewati skala penuh. ¦ MP3 和 AAC 编码器可能使其超过满刻度。 ¦ MP3- und AAC-Encoder können ihn über die Vollaussteuerung heben.
There is no loudness to change ¦ Tidak ada kenyaringan untuk diubah ¦ 没有可更改的响度 ¦ Es gibt keine Lautheit zu ändern
Stop the recording first ¦ Hentikan rekaman dahulu ¦ 请先停止录音 ¦ Beenden Sie zuerst die Aufnahme
Bring to target ¦ Sesuaikan ke target ¦ 调整到目标 ¦ An das Ziel anpassen
OpenSig changes the volume only; it has no limiter. ¦ OpenSig hanya mengubah volume; tidak ada limiter. ¦ OpenSig 只改变音量，没有限幅器。 ¦ OpenSig ändert nur die Lautstärke; einen Limiter hat es nicht.
Loudness ¦ Kenyaringan ¦ 响度 ¦ Lautheit
{0} LUFS: as loud as the peak limit allows ¦ {0} LUFS: sekeras yang diizinkan batas puncak ¦ {0} LUFS：峰值上限所允许的最大响度 ¦ {0} LUFS: so laut, wie es die Spitzengrenze zulässt
{0} LUFS: the true peak goes to {1} dBTP, over the limit ¦ {0} LUFS: true peak naik ke {1} dBTP, melebihi batas ¦ {0} LUFS：真峰值将达到 {1} dBTP，超过上限 ¦ {0} LUFS: Der True Peak steigt auf {1} dBTP, über die Grenze
Make a copy ¦ Buat salinan ¦ 生成副本 ¦ Kopie erstellen
Changed by {0} dB; the original signal is unchanged ¦ Diubah {0} dB; sinyal asli tidak berubah ¦ 已改变 {0} dB；原信号保持不变 ¦ Um {0} dB geändert; das ursprüngliche Signal bleibt unverändert
Loudness meter settings ¦ Pengaturan pengukur kenyaringan ¦ 响度计设置 ¦ Einstellungen des Lautheitsmessers
Full scale (0 = found by itself) ¦ Skala penuh (0 = ditentukan otomatis) ¦ 满刻度（0 = 自动确定） ¦ Vollaussteuerung (0 = wird selbst gefunden)
1 for audio files and the microphone, 32768 for whole numbers of 16 bits ¦ 1 untuk berkas audio dan mikrofon, 32768 untuk bilangan bulat 16 bit ¦ 音频文件和麦克风为 1，16 位整数为 32768 ¦ 1 für Audiodateien und das Mikrofon, 32768 für ganze Zahlen mit 16 Bit
The full scale is 0 or more ¦ Skala penuh bernilai 0 atau lebih ¦ 满刻度须为 0 或更大 ¦ Die Vollaussteuerung ist 0 oder größer
There is nothing to copy yet ¦ Belum ada yang dapat disalin ¦ 还没有可复制的内容 ¦ Es gibt noch nichts zu kopieren
Loudness values copied: paste them into Excel or Word ¦ Nilai kenyaringan disalin: tempelkan ke Excel atau Word ¦ 已复制响度数值：可粘贴到 Excel 或 Word ¦ Lautheitswerte kopiert: in Excel oder Word einfügen
The loudness meter takes one or two channels ¦ Pengukur kenyaringan menerima satu atau dua kanal ¦ 响度计适用于一个或两个声道 ¦ Der Lautheitsmesser nimmt einen oder zwei Kanäle
`);
