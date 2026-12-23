// OpenSig desktop host: a single-file Windows exe that embeds the OpenSig web app and renders it with the
// Edge WebView2 runtime, plus a native bridge (files, folders, serial, UDP/TCP, HTTP, EMF) and command-line
// automation over a named pipe. Written for the C# 5 compiler that ships with .NET Framework 4.x (no SDK needed).
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.IO.Pipes;
using System.IO.Ports;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program
{
    // The automation pipe. An OpenSig with another data folder (OPENSIG_DATA, to try a build apart) has a pipe of its
    // own, so command-line calls and OpenSig.exe --mcp started with the same OPENSIG_DATA reach that OpenSig only.
    public static readonly string PipeName = PipeNameFor(Environment.GetEnvironmentVariable("OPENSIG_DATA"));
    static string PipeNameFor(string data)
    {
        if (string.IsNullOrEmpty(data)) return "OpenSig.Automation";
        using (System.Security.Cryptography.SHA1 sha = System.Security.Cryptography.SHA1.Create())
        {
            byte[] h = sha.ComputeHash(Encoding.UTF8.GetBytes(Path.GetFullPath(data).TrimEnd('\\').ToLowerInvariant()));
            return "OpenSig.Automation." + BitConverter.ToString(h, 0, 6).Replace("-", "").ToLowerInvariant();
        }
    }
    public static string[] StartArgs = new string[0];

    [STAThread]
    static int Main(string[] args)
    {
        AppDomain.CurrentDomain.AssemblyResolve += delegate(object s, ResolveEventArgs e)
        {
            string name = new AssemblyName(e.Name).Name;
            using (Stream st = Assembly.GetExecutingAssembly().GetManifestResourceStream("lib." + name + ".dll"))
            {
                if (st == null) return null;
                byte[] b = new byte[st.Length];
                st.Read(b, 0, b.Length);
                return Assembly.Load(b);
            }
        };
        if (args.Length > 0 && (args[0] == "--mcp" || args[0].Equals("-mcp", StringComparison.OrdinalIgnoreCase))) return McpBridge.Run();
        if (args.Length > 0 && args[0].StartsWith("/updated=", StringComparison.OrdinalIgnoreCase))
        {   // started by the version this one replaced (portable copy): it is closing, so it can let go of the profile first
            int pid;
            if (int.TryParse(args[0].Substring(9), out pid)) try { using (Process p = Process.GetProcessById(pid)) p.WaitForExit(30000); } catch (ArgumentException) { }
            args = new string[0];
        }
        if (args.Length > 0)
        {
            int code;
            if (Automation.TryRunAsClient(args, out code)) return code;
            StartArgs = args;
        }
        RemoveUpdateFiles();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Run();
        return 0;
    }

    // what an update leaves behind: the replaced exe (portable copy), an unfinished download, the installer it ran
    static void RemoveUpdateFiles()
    {
        string exe = Application.ExecutablePath;
        try { if (File.Exists(exe + ".old")) File.Delete(exe + ".old"); } catch (Exception) { }
        try { if (File.Exists(exe + ".new") && File.GetLastWriteTimeUtc(exe + ".new") < DateTime.UtcNow.AddHours(-1)) File.Delete(exe + ".new"); } catch (Exception) { }
        try { string d = Path.Combine(Path.GetTempPath(), "OpenSig-update"); if (Directory.Exists(d)) Directory.Delete(d, true); } catch (Exception) { }
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Run() { Application.Run(new MainForm()); }
}

// ---------------- Splash screen while OpenSig starts ----------------
// Shown before the main window: the chosen app icon (the page saves it as splash.png), name, version and what is
// happening, over a photo of a bridge (splash-photo.jpg) under a white layer. The main window replaces it when the page
// is ready (host request splashDone).
class SplashForm : Form
{
    [DllImport("user32.dll")] static extern bool SystemParametersInfo(int action, int param, out bool value, int winIni);
    const int SPI_GETCLIENTAREAANIMATION = 0x1042;
    // The white layer lets 80 % white through: measured over the darkest pixels under the text, black text keeps
    // 13.6:1, the grey lines (#555) 4.8:1 and the progress line (#005a9e) 4.4:1.
    const int Veil = 204;
    static readonly Color Fore = Color.Black, Muted = Color.FromArgb(0x55, 0x55, 0x55), Line = Color.FromArgb(0xaa, 0xaa, 0xaa), Accent = Color.FromArgb(0x00, 0x5a, 0x9e);
    readonly Image icon, photo;
    Bitmap backdrop;                                     // the photo under the white layer, at the window's size
    readonly float k;                                    // DPI scale
    readonly System.Windows.Forms.Timer timer;
    string status = "Starting…";
    int phase;

    public SplashForm(string dataRoot)
    {
        icon = LoadIcon(dataRoot);
        try { using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("splash-photo.jpg")) if (s != null) using (Image i = Image.FromStream(s)) photo = new Bitmap(i); } catch (Exception) { photo = null; }
        using (Graphics g = Graphics.FromHwnd(IntPtr.Zero)) k = g.DpiX / 96f;
        Text = AccessibleName = "OpenSig";
        AccessibleDescription = status;
        FormBorderStyle = FormBorderStyle.None;
        StartPosition = FormStartPosition.CenterScreen;
        ShowInTaskbar = false;
        BackColor = Color.White;
        Size = new Size((int)(440 * k), (int)(190 * k));
        DoubleBuffered = true;
        bool animate;   // Windows ▸ Accessibility ▸ Animation effects
        if (!SystemParametersInfo(SPI_GETCLIENTAREAANIMATION, 0, out animate, 0)) animate = true;
        if (animate)
        {
            timer = new System.Windows.Forms.Timer { Interval = 33 };
            timer.Tick += delegate { phase++; Invalidate(new Rectangle(0, ClientSize.Height - (int)(5 * k), ClientSize.Width, (int)(5 * k))); };
            timer.Start();
        }
    }

    // a copy, so no stream has to stay open
    static Image LoadIcon(string dataRoot)
    {
        try { string p = Path.Combine(dataRoot, "splash.png"); if (File.Exists(p)) using (MemoryStream ms = new MemoryStream(File.ReadAllBytes(p))) using (Image i = Image.FromStream(ms)) return new Bitmap(i); } catch (Exception) { }
        try { using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("splash.png")) if (s != null) using (Image i = Image.FromStream(s)) return new Bitmap(i); } catch (Exception) { }
        try { using (Icon i = Icon.ExtractAssociatedIcon(Application.ExecutablePath)) return i.ToBitmap(); } catch (Exception) { return null; }
    }

    public string Status
    {
        set { status = AccessibleDescription = value; Invalidate(); Update(); }
    }

    // drawn once per size, so the progress line's frames only copy it
    Bitmap Backdrop(int w, int h)
    {
        if (backdrop != null && backdrop.Width == w && backdrop.Height == h) return backdrop;
        if (backdrop != null) backdrop.Dispose();
        backdrop = new Bitmap(w, h);
        using (Graphics g = Graphics.FromImage(backdrop))
        {
            g.Clear(Color.White);
            if (photo != null)
            {
                g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                g.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
                g.DrawImage(photo, new Rectangle(0, 0, w, h));
                using (Brush veil = new SolidBrush(Color.FromArgb(Veil, 255, 255, 255))) g.FillRectangle(veil, 0, 0, w, h);
            }
        }
        return backdrop;
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        Graphics g = e.Graphics;
        int w = ClientSize.Width, h = ClientSize.Height;
        g.DrawImageUnscaled(Backdrop(w, h), 0, 0);
        g.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
        g.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
        g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;
        using (Pen p = new Pen(Line)) g.DrawRectangle(p, 0, 0, w - 1, h - 1);
        float x = 28 * k;
        if (icon != null) { g.DrawImage(icon, new RectangleF(x, 32 * k, 64 * k, 64 * k)); x += 84 * k; }
        using (Font title = new Font("Segoe UI", 20 * k, FontStyle.Bold, GraphicsUnit.Pixel))
        using (Font small = new Font("Segoe UI", 12.5f * k, GraphicsUnit.Pixel))
        using (Brush f = new SolidBrush(Fore))
        using (Brush m = new SolidBrush(Muted))
        {
            g.DrawString("OpenSig", title, f, x, 30 * k);
            g.DrawString("Signal analysis with linked windows", small, m, x + 1 * k, 62 * k);
            g.DrawString("Version " + BuildInfo.Version, small, m, x + 1 * k, 82 * k);
            g.DrawString(status, small, f, 28 * k, h - 44 * k);
        }
        if (timer != null)
        {   // indeterminate progress: a quarter of the width sliding along the bottom edge
            float bw = w / 4f, bx = (phase * 6 * k) % (w + bw) - bw, x0 = Math.Max(1, bx), x1 = Math.Min(bx + bw, w - 1);
            if (x1 > x0) using (Brush a = new SolidBrush(Accent)) g.FillRectangle(a, x0, h - 4 * k, x1 - x0, 3 * k);
        }
    }

    protected override void Dispose(bool disposing)
    {
        if (disposing) { if (timer != null) timer.Dispose(); if (icon != null) icon.Dispose(); if (photo != null) photo.Dispose(); if (backdrop != null) backdrop.Dispose(); }
        base.Dispose(disposing);
    }
}

// ---------------- Command-line automation (client side) ----------------
static class Automation
{
    [DllImport("kernel32.dll")] static extern bool AttachConsole(int pid);
    [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int n);

    static TextWriter Out()
    {
        IntPtr h = GetStdHandle(-11);
        if (h == IntPtr.Zero || h == new IntPtr(-1)) AttachConsole(-1);
        StreamWriter w = new StreamWriter(Console.OpenStandardOutput()); w.AutoFlush = true; return w;
    }

    public const string Help =
        "OpenSig command-line automation (one command per call):\r\n" +
        "  OpenSig.exe <file>                       open a signal or workspace\r\n" +
        "  -loadsws <workspace.osw> [input file]    load a workspace, optionally replacing its input signal\r\n" +
        "  -saveswsd <workspace.osw>                save the workspace with data\r\n" +
        "  -closeall | -closeapp | -list | -show | -hide | -reset | -resetall\r\n" +
        "  -daqstart | -daqstop | -daqreset <window>\r\n" +
        "  -recstart | -recstop                     data logging to file\r\n" +
        "  -playnotone | -playwithtone | -playfast | -playinloop | -playstop <window>\r\n" +
        "  -zoomin | -zoomout <window>\r\n" +
        "  -getvalue <instrument window>            prints the instrument value\r\n" +
        "  -saveascii | -savewav16 | -savewav32 | -savebitmap <window> <file>\r\n" +
        "  -savesignalmetrics <window> <file.json>\r\n" +
        "  -extractvaluestocsv <file.csv>           append all instrument values as one CSV row\r\n" +
        "  -waitms <milliseconds>\r\n" +
        "  -apistart [port] | -apistop               local HTTP API on 127.0.0.1 (default port 8790)\r\n" +
        "  --mcp                                    MCP server on stdin/stdout for AI assistants (Help > MCP server)\r\n" +
        "Windows are identified by title, \"W<n>\" or \"<n>#title\".";

    public static bool TryRunAsClient(string[] args, out int code)
    {
        code = 0;
        string first = args[0].ToLowerInvariant();
        if (first == "-help" || first == "/?" || first == "--help") { Out().WriteLine(Help); return true; }
        if (first == "-waitms") { int ms; if (args.Length > 1 && int.TryParse(args[1], out ms)) Thread.Sleep(ms); return true; }
        NamedPipeClientStream pipe = Connect(400);
        if (pipe == null)
        {
            if (first == "-closeapp") return true;
            if (!first.StartsWith("-")) return false;          // plain file argument: become the GUI instance
            Process.Start(Application.ExecutablePath);           // start the GUI, then talk to it
            Stopwatch sw = Stopwatch.StartNew();
            while (pipe == null && sw.ElapsedMilliseconds < 45000) { Thread.Sleep(300); pipe = Connect(400); }
            if (pipe == null) { Out().WriteLine("OpenSig did not start."); code = 2; return true; }
        }
        using (pipe)
        {
            JavaScriptSerializer js = new JavaScriptSerializer();
            StreamWriter w = new StreamWriter(pipe, new UTF8Encoding(false)); w.AutoFlush = true;
            StreamReader r = new StreamReader(pipe, Encoding.UTF8);
            w.WriteLine(js.Serialize(new Dictionary<string, object> { { "args", args } }));
            string line = r.ReadLine();
            if (line == null) { code = 3; return true; }
            Dictionary<string, object> res = js.Deserialize<Dictionary<string, object>>(line);
            object output; if (res.TryGetValue("output", out output) && output != null && output.ToString().Length > 0) Out().WriteLine(output.ToString());
            object ok; code = res.TryGetValue("ok", out ok) && (bool)ok ? 0 : 1;
        }
        return true;
    }

    public static NamedPipeClientStream Connect(int timeout)
    {
        NamedPipeClientStream p = new NamedPipeClientStream(".", Program.PipeName, PipeDirection.InOut);
        try { p.Connect(timeout); return p; } catch (Exception) { p.Dispose(); return null; }
    }
}

// ---------------- MCP server over stdin / stdout (OpenSig.exe --mcp) ----------------
// An AI assistant (an MCP client) starts OpenSig.exe --mcp and sends it JSON-RPC messages, one per line. initialize,
// ping and tools/list are answered here from the tools file inside this exe (web/js/mcp-tools.json), so OpenSig does not
// start until a tool is used. tools/call goes over the automation pipe to the running OpenSig, which is started when it
// is not running, and its page answers it (js/mcp.js). Only MCP messages go to stdout; notes go to stderr.
static class McpBridge
{
    static readonly object writeLock = new object(), startLock = new object();
    static readonly JavaScriptSerializer js = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    static Stream stdout;
    static TextWriter stderr;
    static Dictionary<string, object> defs;
    static int running;                                   // tool calls not answered yet

    public static int Run()
    {
        stdout = Console.OpenStandardOutput();
        stderr = new StreamWriter(Console.OpenStandardError(), new UTF8Encoding(false)) { AutoFlush = true };
        try
        {
            using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("web/js/mcp-tools.json"))
            using (StreamReader r = new StreamReader(s, Encoding.UTF8)) defs = js.Deserialize<Dictionary<string, object>>(r.ReadToEnd());
        }
        catch (Exception ex) { Note("the tools file is missing: " + ex.Message); return 1; }
        Note("OpenSig " + BuildInfo.Version + " MCP server: reading messages on stdin");
        StreamReader stdin = new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false));
        string line;
        while ((line = stdin.ReadLine()) != null)
        {
            line = line.Trim();
            if (line.Length == 0) continue;
            object msg;
            try { msg = js.DeserializeObject(line); }
            catch (Exception ex) { Send(Error(null, -32700, "The message is not JSON: " + ex.Message)); continue; }
            object[] batch = msg as object[];
            if (batch != null)
            {   // a batch (protocol 2025-03-26): the page answers it whole when it holds a tool call
                if (batch.Any(IsToolCall)) { Forward(line, null); continue; }
                List<object> answers = new List<object>();
                foreach (object m in batch) { object a = Local(m as Dictionary<string, object>); if (a != null) answers.Add(a); }
                if (answers.Count > 0) Send(answers);
                continue;
            }
            Dictionary<string, object> d = msg as Dictionary<string, object>;
            if (IsToolCall(d)) Forward(line, d["id"]);
            else { object a = Local(d); if (a != null) Send(a); }
        }
        // stdin closed: the assistant is done; answer the calls still running, for at most a minute
        for (int i = 0; i < 600 && Thread.VolatileRead(ref running) > 0; i++) Thread.Sleep(100);
        return 0;
    }

    static bool IsToolCall(object m)
    {
        Dictionary<string, object> d = m as Dictionary<string, object>;
        object method;
        return d != null && d.ContainsKey("id") && d.TryGetValue("method", out method) && "tools/call".Equals(method);
    }

    // initialize, ping, tools/list; null for notifications and responses (nothing to answer)
    static object Local(Dictionary<string, object> m)
    {
        object method, id;
        if (m == null || !"2.0".Equals(m.ContainsKey("jsonrpc") ? m["jsonrpc"] : null)) return Error(m != null && m.ContainsKey("id") ? m["id"] : null, -32600, "Not a JSON-RPC 2.0 message");
        if (!m.TryGetValue("method", out method) || !(method is string)) return null;
        if (!m.TryGetValue("id", out id)) return null;
        Dictionary<string, object> p = (m.ContainsKey("params") ? m["params"] : null) as Dictionary<string, object> ?? new Dictionary<string, object>();
        switch ((string)method)
        {
            case "initialize":
                {
                    object[] versions = ((System.Collections.IEnumerable)defs["protocolVersions"]).Cast<object>().ToArray();
                    object asked; p.TryGetValue("protocolVersion", out asked);
                    object version = asked != null && versions.Contains(asked) ? asked : versions[0];
                    object client; p.TryGetValue("clientInfo", out client);
                    Dictionary<string, object> ci = client as Dictionary<string, object>;
                    Note("initialize from " + (ci != null && ci.ContainsKey("name") ? ci["name"] : "a client") + ", protocol " + version);
                    return Result(id, new Dictionary<string, object> {
                        { "protocolVersion", version },
                        { "capabilities", new Dictionary<string, object> { { "tools", new Dictionary<string, object> { { "listChanged", false } } } } },
                        { "serverInfo", new Dictionary<string, object> { { "name", "opensig" }, { "title", "OpenSig" }, { "version", BuildInfo.Version } } },
                        { "instructions", defs["instructions"] } });
                }
            case "ping": return Result(id, new Dictionary<string, object>());
            case "tools/list": return Result(id, new Dictionary<string, object> { { "tools", defs["tools"] } });
            default: return Error(id, -32601, "Method not found: " + method);
        }
    }

    // a tool call (or a batch holding one) answered by the page, on a thread of its own: pings and further calls are read meanwhile
    static void Forward(string raw, object id)
    {
        Interlocked.Increment(ref running);
        new Thread(delegate()
        {
            try
            {
                NamedPipeClientStream pipe = Reach();
                if (pipe == null) { Send(Error(id, -32603, "OpenSig did not start.")); return; }
                using (pipe)
                {
                    StreamWriter w = new StreamWriter(pipe, new UTF8Encoding(false)); w.AutoFlush = true;
                    StreamReader r = new StreamReader(pipe, Encoding.UTF8);
                    w.WriteLine(js.Serialize(new Dictionary<string, object> { { "mcp", raw } }));
                    string line = r.ReadLine();
                    if (line == null) { Send(Error(id, -32603, "OpenSig closed the connection.")); return; }
                    Dictionary<string, object> res = js.Deserialize<Dictionary<string, object>>(line);
                    int status = res.ContainsKey("status") ? Convert.ToInt32(res["status"]) : 200;
                    string text = res.ContainsKey("text") && res["text"] != null ? res["text"].ToString() : "";
                    if (status == 200 && text.Length > 0) SendText(text);
                    else
                    {
                        string message = "OpenSig answered " + status;
                        try { Dictionary<string, object> e = js.Deserialize<Dictionary<string, object>>(text); if (e.ContainsKey("error")) message = e["error"].ToString(); } catch (Exception) { }
                        Send(Error(id, -32603, message));
                    }
                }
            }
            catch (Exception ex) { Note("tool call: " + ex.Message); Send(Error(id, -32603, "OpenSig: " + ex.Message)); }
            finally { Interlocked.Decrement(ref running); }
        }) { IsBackground = true }.Start();
    }

    // the running OpenSig (of the same data folder), started when it is not running
    static NamedPipeClientStream Reach()
    {
        NamedPipeClientStream pipe = Automation.Connect(400);
        if (pipe != null) return pipe;
        lock (startLock)
        {
            pipe = Automation.Connect(400);
            if (pipe != null) return pipe;
            Note("starting OpenSig");
            Process.Start(Application.ExecutablePath);
            Stopwatch sw = Stopwatch.StartNew();
            while (pipe == null && sw.ElapsedMilliseconds < 60000) { Thread.Sleep(300); pipe = Automation.Connect(400); }
            return pipe;
        }
    }

    static Dictionary<string, object> Result(object id, object result) { return new Dictionary<string, object> { { "jsonrpc", "2.0" }, { "id", id }, { "result", result } }; }
    static Dictionary<string, object> Error(object id, int code, string message)
    {
        return new Dictionary<string, object> { { "jsonrpc", "2.0" }, { "id", id }, { "error", new Dictionary<string, object> { { "code", code }, { "message", message } } } };
    }
    static void Send(object o) { SendText(js.Serialize(o)); }
    static void SendText(string text)
    {   // one message per line: JSON text from the serializer or the page has no line breaks of its own
        byte[] b = new UTF8Encoding(false).GetBytes(text.Replace("\r", "").Replace("\n", "") + "\n");
        lock (writeLock) { stdout.Write(b, 0, b.Length); stdout.Flush(); }
    }
    static void Note(string s) { try { lock (writeLock) stderr.WriteLine("opensig-mcp: " + s); } catch (Exception) { } }
}

// ---------------- Main window and bridge ----------------
class MainForm : Form
{
    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);
    [DllImport("user32.dll")] static extern bool DestroyIcon(IntPtr handle);
    Icon exeIcon, appIcon;                                // the exe's icon, and the one chosen in Application settings
    // dark Windows title bar (attribute 20 on Windows 10 2004+ and 11, 19 on earlier Windows 10 builds)
    void SetDarkTitleBar(bool dark)
    {
        int v = dark ? 1 : 0;
        if (DwmSetWindowAttribute(Handle, 20, ref v, 4) != 0) DwmSetWindowAttribute(Handle, 19, ref v, 4);
    }
    const string Host = "opensig.app";
    readonly WebView2 web;
    // settings, WebView2 profile, host.log, unpacked app; OPENSIG_DATA: another folder, to try a build apart from them
    readonly string dataRoot = !string.IsNullOrEmpty(Environment.GetEnvironmentVariable("OPENSIG_DATA")) ? Path.GetFullPath(Environment.GetEnvironmentVariable("OPENSIG_DATA"))
        : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "OpenSig");
    readonly JavaScriptSerializer json = new JavaScriptSerializer();
    readonly Dictionary<string, TaskCompletionSource<Dictionary<string, object>>> automationWaits = new Dictionary<string, TaskCompletionSource<Dictionary<string, object>>>();
    readonly HashSet<string> approvedApps = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
    readonly Dictionary<int, UdpClient> udp = new Dictionary<int, UdpClient>();
    readonly Dictionary<int, TcpListener> tcpServers = new Dictionary<int, TcpListener>();
    readonly Dictionary<string, TcpClient> tcpClients = new Dictionary<string, TcpClient>();
    readonly Dictionary<string, SerialPort> serial = new Dictionary<string, SerialPort>();
    readonly Dictionary<string, string> media = new Dictionary<string, string>(); // files served from disk (videos, opened files): token → path
    readonly Dictionary<string, TaskCompletionSource<Dictionary<string, object>>> apiWaits = new Dictionary<string, TaskCompletionSource<Dictionary<string, object>>>();
    readonly object apiLock = new object();
    readonly List<TcpListener> apiListeners = new List<TcpListener>();
    int apiPort;
    bool pageReady;
    readonly object logLock = new object();
    void Log(string msg)
    {
        try { lock (logLock) File.AppendAllText(Path.Combine(dataRoot, "host.log"), DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff") + "  " + msg + Environment.NewLine); } catch (Exception) { }
    }

    // The window starts off screen while the splash shows, and moves to startBounds (maximized if startMaximized) when
    // the page is ready: splashDone, or a fallback timer so a page error cannot keep it hidden.
    SplashForm splash;
    Rectangle startBounds;
    bool startMaximized, revealed;
    readonly System.Windows.Forms.Timer revealTimer = new System.Windows.Forms.Timer();

    public MainForm()
    {
        json.MaxJsonLength = int.MaxValue;
        Text = "OpenSig";
        try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch (Exception) { }
        Rectangle wa = Screen.FromPoint(Cursor.Position).WorkingArea; // the screen the splash is centred on
        Size = new Size(Math.Min(1500, wa.Width - 40), Math.Min(950, wa.Height - 40));
        MinimumSize = new Size(640, 420);
        startBounds = new Rectangle(wa.Left + (wa.Width - Width) / 2, wa.Top + (wa.Height - Height) / 2, Width, Height);
        startMaximized = wa.Width < 1300;
        Rectangle vs = SystemInformation.VirtualScreen;
        StartPosition = FormStartPosition.Manual;
        Location = new Point(vs.Left - Width - 200, vs.Top - Height - 200);
        try { splash = new SplashForm(dataRoot); splash.Show(); splash.Update(); } catch (Exception ex) { Log("splash: " + ex.Message); splash = null; }
        revealTimer.Interval = 30000;
        revealTimer.Tick += delegate { Log("splash: the page did not say it was ready"); Reveal(); };
        revealTimer.Start();
        web = new WebView2();
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = Color.FromArgb(171, 171, 171);
        Controls.Add(web);
        Load += async delegate { await InitAsync(); };
        FormClosing += delegate { CloseAllIo(); CloseSplash(); };
    }

    void SetSplash(string status) { if (splash != null && !splash.IsDisposed) splash.Status = status; }
    void CloseSplash() { if (splash != null) { splash.Close(); splash.Dispose(); splash = null; } }
    void Reveal()
    {
        revealTimer.Stop();
        if (revealed || IsDisposed) return;
        revealed = true;
        Bounds = startBounds;
        if (startMaximized) WindowState = FormWindowState.Maximized;
        Activate();
        CloseSplash();
    }

    string ExtractApp()
    {
        Assembly asm = Assembly.GetExecutingAssembly();
        string root = Path.Combine(dataRoot, "app", asm.ManifestModule.ModuleVersionId.ToString("N"));
        string marker = Path.Combine(root, ".complete");
        if (!File.Exists(marker))
        {
            SetSplash("Unpacking OpenSig…");
            foreach (string res in asm.GetManifestResourceNames())
            {
                string rel;
                if (res.StartsWith("web/")) rel = Path.Combine("web", res.Substring(4).Replace('/', Path.DirectorySeparatorChar));
                else if (res.StartsWith("native.")) rel = res.Substring(7);
                else continue;
                string path = Path.Combine(root, rel);
                Directory.CreateDirectory(Path.GetDirectoryName(path));
                using (Stream src = asm.GetManifestResourceStream(res))
                using (FileStream dst = File.Create(path)) src.CopyTo(dst);
            }
            File.WriteAllText(marker, DateTime.Now.ToString("o"));
        }
        // Remove folders of older builds, but never while another OpenSig process may still be using one.
        bool othersRunning = Process.GetProcesses().Count(p => { try { return p.ProcessName.StartsWith("OpenSig", StringComparison.OrdinalIgnoreCase); } catch (Exception) { return false; } }) > 1;
        if (!othersRunning) try
        {
            foreach (string d in Directory.GetDirectories(Path.Combine(dataRoot, "app")))
                if (!string.Equals(d, root, StringComparison.OrdinalIgnoreCase)) { try { Directory.Delete(d, true); } catch (Exception) { } }
        }
        catch (Exception) { }
        return root;
    }

    async Task InitAsync()
    {
        try
        {
            string root = ExtractApp();
            SetSplash("Loading…");
            CoreWebView2Environment.SetLoaderDllFolderPath(root);
            CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(dataRoot, "WebView2"));
            await web.EnsureCoreWebView2Async(env);
            CoreWebView2 c = web.CoreWebView2;
            c.Settings.AreBrowserAcceleratorKeysEnabled = false;
            c.Settings.AreDefaultContextMenusEnabled = false;
            c.Settings.IsStatusBarEnabled = false;
            c.Settings.IsZoomControlEnabled = false;
            c.Settings.AreDevToolsEnabled = Environment.GetEnvironmentVariable("OPENSIG_DEVTOOLS") == "1";
            // Serve the app from this instance's own folder. A per-window request handler (instead of a virtual host
            // mapping, which is shared by every window of the same WebView2 profile) lets different OpenSig builds run
            // side by side; requests to the app host are always answered locally and never reach the network.
            string webRoot = Path.GetFullPath(Path.Combine(root, "web")) + Path.DirectorySeparatorChar;
            c.AddWebResourceRequestedFilter("https://" + Host + "/*", CoreWebView2WebResourceContext.All);
            c.WebResourceRequested += delegate(object s, CoreWebView2WebResourceRequestedEventArgs e)
            {
                string rel = Uri.UnescapeDataString(new Uri(e.Request.Uri).AbsolutePath).TrimStart('/');
                if (rel.StartsWith("__media/")) { e.Response = MediaResponse(env, rel, e.Request); return; }
                if (rel.Length == 0) rel = "index.html";
                string full = Path.GetFullPath(Path.Combine(webRoot, rel.Replace('/', Path.DirectorySeparatorChar)));
                if (!full.StartsWith(webRoot, StringComparison.OrdinalIgnoreCase) || !File.Exists(full))
                {
                    e.Response = env.CreateWebResourceResponse(null, 404, "Not Found", "Content-Type: text/plain");
                    return;
                }
                string ext = Path.GetExtension(full).ToLowerInvariant();
                string mime = ext == ".html" ? "text/html; charset=utf-8" : ext == ".js" ? "text/javascript; charset=utf-8" : ext == ".css" ? "text/css; charset=utf-8"
                    : ext == ".json" ? "application/json" : ext == ".wasm" ? "application/wasm" : ext == ".png" ? "image/png" : ext == ".svg" ? "image/svg+xml" : "text/plain; charset=utf-8";
                e.Response = env.CreateWebResourceResponse(new MemoryStream(File.ReadAllBytes(full)), 200, "OK", "Content-Type: " + mime + "\r\nCache-Control: no-cache");
            };
            c.WebMessageReceived += OnMessage;
            c.DownloadStarting += OnDownload;
            c.PermissionRequested += OnPermission;
            c.NewWindowRequested += delegate(object s, CoreWebView2NewWindowRequestedEventArgs e) { e.Handled = true; };
            c.NavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e)
            {
                if (!e.Uri.StartsWith("https://" + Host + "/")) e.Cancel = true;
            };
            c.NavigationCompleted += delegate
            {
                if (pageReady) return;
                pageReady = true; StartPipeServer();
                if (!revealed) { revealTimer.Stop(); revealTimer.Interval = 8000; revealTimer.Start(); } // the update check at the start takes at most 2.5 s
            };
            c.Navigate("https://" + Host + "/index.html");
        }
        catch (WebView2RuntimeNotFoundException)
        {
            CloseSplash(); // the message without this window as its owner, which is still off screen
            MessageBox.Show("OpenSig needs the Microsoft Edge WebView2 Runtime, which is part of Windows 10/11.\n\nInstall it from https://go.microsoft.com/fwlink/p/?LinkId=2124703 and start OpenSig again.",
                "OpenSig", MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
        catch (Exception ex)
        {
            CloseSplash();
            MessageBox.Show("OpenSig could not start:\n\n" + ex.Message, "OpenSig", MessageBoxButtons.OK, MessageBoxIcon.Error);
            Close();
        }
    }

    // ---------- messaging ----------
    // a registered video file (mediaUrl): whole, or the byte range the video player asks for
    CoreWebView2WebResourceResponse MediaResponse(CoreWebView2Environment env, string rel, CoreWebView2WebResourceRequest req)
    {
        string[] parts = rel.Split('/');
        string path = null;
        bool known;
        lock (media) known = parts.Length > 1 && media.TryGetValue(parts[1], out path);
        if (!known || !File.Exists(path)) return env.CreateWebResourceResponse(null, 404, "Not Found", "Content-Type: text/plain");
        string ext = Path.GetExtension(path).ToLowerInvariant();
        string mime = ext == ".webm" ? "video/webm" : ext == ".ogv" ? "video/ogg" : ext == ".mov" ? "video/quicktime" : ext == ".mkv" ? "video/x-matroska"
            : ext == ".mp4" || ext == ".m4v" ? "video/mp4" : "application/octet-stream";
        long size = new FileInfo(path).Length, start = 0, end = size - 1;
        string range = null;
        try { if (req.Headers.Contains("Range")) range = req.Headers.GetHeader("Range"); } catch (Exception) { range = null; }
        FileStream fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
        if (range == null || !range.StartsWith("bytes="))
            return env.CreateWebResourceResponse(fs, 200, "OK", "Content-Type: " + mime + "\r\nAccept-Ranges: bytes\r\nContent-Length: " + size);
        string[] se = range.Substring(6).Split(',')[0].Split('-');
        if (se[0].Trim().Length > 0) { start = long.Parse(se[0].Trim()); if (se.Length > 1 && se[1].Trim().Length > 0) end = Math.Min(size - 1, long.Parse(se[1].Trim())); }
        else if (se.Length > 1 && se[1].Trim().Length > 0) start = Math.Max(0, size - long.Parse(se[1].Trim()));
        if (start >= size || end < start) { fs.Dispose(); return env.CreateWebResourceResponse(null, 416, "Range Not Satisfiable", "Content-Range: bytes */" + size); }
        fs.Seek(start, SeekOrigin.Begin);
        long len = end - start + 1;
        return env.CreateWebResourceResponse(new RangeStream(fs, len), 206, "Partial Content",
            "Content-Type: " + mime + "\r\nAccept-Ranges: bytes\r\nContent-Range: bytes " + start + "-" + end + "/" + size + "\r\nContent-Length: " + len);
    }

    void Post(Dictionary<string, object> m)
    {
        string s = json.Serialize(m);
        if (InvokeRequired) BeginInvoke(new Action(delegate { if (web.CoreWebView2 != null) web.CoreWebView2.PostWebMessageAsJson(s); }));
        else if (web.CoreWebView2 != null) web.CoreWebView2.PostWebMessageAsJson(s);
    }
    void Reply(object id, bool ok, object result, string error)
    {
        Dictionary<string, object> m = new Dictionary<string, object> { { "id", id }, { "ok", ok } };
        if (ok) m["result"] = result; else m["error"] = error;
        Post(m);
    }
    void Event(string name, Dictionary<string, object> data)
    {
        data["event"] = name; Post(data);
    }
    // the files of a folder and of all folders inside it; what may not be read is left out, links are not followed
    static List<string> FilesBelow(string top, string pattern)
    {
        List<string> found = new List<string>(Directory.GetFiles(top, pattern)); Stack<string> todo = new Stack<string>(new[] { top });
        while (todo.Count > 0 && found.Count < 100000)
        {
            string[] inside; try { inside = Directory.GetDirectories(todo.Pop()); } catch (Exception e) { if (e is IOException || e is UnauthorizedAccessException) continue; throw; }
            foreach (string d in inside)
                try { if ((File.GetAttributes(d) & FileAttributes.ReparsePoint) != 0) continue; found.AddRange(Directory.GetFiles(d, pattern)); todo.Push(d); }
                catch (Exception e) { if (!(e is IOException || e is UnauthorizedAccessException)) throw; }
        }
        found.Sort(StringComparer.OrdinalIgnoreCase); return found;
    }
    static string S(Dictionary<string, object> m, string k) { object v; return m.TryGetValue(k, out v) && v != null ? v.ToString() : ""; }
    static int I(Dictionary<string, object> m, string k, int d) { object v; int r; return m.TryGetValue(k, out v) && v != null && int.TryParse(v.ToString(), out r) ? r : d; }
    static bool B(Dictionary<string, object> m, string k) { object v; return m.TryGetValue(k, out v) && v is bool && (bool)v; }
    static long L(Dictionary<string, object> m, string k) { object v; long r; return m.TryGetValue(k, out v) && v != null && long.TryParse(v.ToString(), out r) ? r : 0; }

    void OnMessage(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        Dictionary<string, object> m;
        try { m = json.Deserialize<Dictionary<string, object>>(e.WebMessageAsJson); } catch (Exception) { return; }
        object id; m.TryGetValue("id", out id);
        string type = S(m, "type");
        if (type == "exit") { Close(); return; }
        try { HandleRequest(type, m, id); }
        catch (Exception ex) { Log("request " + type + ": " + ex.Message); Reply(id, false, null, ex.Message); }
    }

    void HandleRequest(string type, Dictionary<string, object> m, object id)
    {
        switch (type)
        {
            case "openFiles":
                {
                    using (OpenFileDialog d = new OpenFileDialog())
                    {
                        d.Filter = S(m, "filter").Length > 0 ? S(m, "filter") : "All files (*.*)|*.*";
                        d.Multiselect = B(m, "multi");
                        bool lazy = B(m, "lazy"); // paths, sizes and times only: the page reads each file when it needs it (mediaUrl)
                        List<object> files = new List<object>();
                        if (d.ShowDialog(this) == DialogResult.OK)
                            foreach (string p in d.FileNames) files.Add(lazy ? FileInfoEntry(p) : FileEntry(p));
                        Reply(id, true, files, null);
                    }
                    break;
                }
            case "readFile": Reply(id, true, FileEntry(S(m, "path")), null); break;
            case "mediaUrl": // a file served from disk (whole or in byte ranges: a video seeks, a large CSV is read in parts)
                {               // as bytes, instead of read whole into base64 text
                    string path = S(m, "path");
                    if (!File.Exists(path)) { Reply(id, false, null, "File not found: " + path); break; }
                    string token = null;
                    lock (media)
                    {
                        foreach (KeyValuePair<string, string> kv in media) if (string.Equals(kv.Value, path, StringComparison.OrdinalIgnoreCase)) { token = kv.Key; break; }
                        if (token == null) { token = Guid.NewGuid().ToString("N"); media[token] = path; }
                    }
                    Dictionary<string, object> r = FileInfoEntry(path);
                    r["url"] = "https://" + Host + "/__media/" + token + "/" + Uri.EscapeDataString(Path.GetFileName(path));
                    Reply(id, true, r, null);
                    break;
                }
            case "pickFile": // a path only: the file is read in parts (readRange)
                {
                    using (OpenFileDialog d = new OpenFileDialog())
                    {
                        d.Filter = S(m, "filter").Length > 0 ? S(m, "filter") : "All files (*.*)|*.*";
                        Reply(id, true, d.ShowDialog(this) == DialogResult.OK ? d.FileName : null, null);
                    }
                    break;
                }
            case "readRange": // size, time and up to 32 MB from offset of a file that another program may be writing
                {
                    string p = S(m, "path"); long off = Math.Max(0, L(m, "offset")); int len = Math.Max(0, Math.Min(I(m, "length", 0), 32 << 20));
                    using (FileStream f = new FileStream(p, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
                    {
                        long size = f.Length; byte[] b = new byte[off < size ? (int)Math.Min(len, size - off) : 0];
                        int n = 0, r;
                        if (b.Length > 0) { f.Seek(off, SeekOrigin.Begin); while (n < b.Length && (r = f.Read(b, n, b.Length - n)) > 0) n += r; }
                        if (n < b.Length) Array.Resize(ref b, n);
                        long mtime = (long)(File.GetLastWriteTimeUtc(p) - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds;
                        Reply(id, true, new Dictionary<string, object> { { "size", size }, { "mtime", mtime }, { "b64", Convert.ToBase64String(b) } }, null);
                    }
                    break;
                }
            case "readPart": // up to 64 MB of a file from offset, handed to the page in shared memory: no base64, no copy on the
                {             // way. The page gets it as an ArrayBuffer in a "sharedbufferreceived" event that names this request.
                    string p = S(m, "path"); long off = Math.Max(0, L(m, "offset")); int len = Math.Max(0, Math.Min(I(m, "length", 0), 64 << 20));
                    using (FileStream f = new FileStream(p, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete, 1 << 16))
                    {
                        long size = f.Length; int n = off < size ? (int)Math.Min(len, size - off) : 0, done = 0, r;
                        using (CoreWebView2SharedBuffer sb = web.CoreWebView2.Environment.CreateSharedBuffer((ulong)Math.Max(1, n)))
                        {
                            if (n > 0)
                            {
                                f.Seek(off, SeekOrigin.Begin);
                                byte[] b = new byte[Math.Min(n, 1 << 20)];
                                using (Stream w = sb.OpenStream()) while (done < n && (r = f.Read(b, 0, Math.Min(b.Length, n - done))) > 0) { w.Write(b, 0, r); done += r; }
                            }
                            web.CoreWebView2.PostSharedBufferToScript(sb, CoreWebView2SharedBufferAccess.ReadOnly, json.Serialize(new Dictionary<string, object> { { "id", id }, { "size", done } }));
                        }
                    }
                    break;
                }
            case "exists": Reply(id, true, File.Exists(S(m, "path")) || Directory.Exists(S(m, "path")), null); break;
            case "writeFile":
                {
                    string p = S(m, "path"); Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(p)));
                    byte[] b = Convert.FromBase64String(S(m, "b64"));
                    using (FileStream f = new FileStream(p, B(m, "append") ? FileMode.Append : FileMode.Create, FileAccess.Write, FileShare.Read)) f.Write(b, 0, b.Length);
                    Reply(id, true, new Dictionary<string, object> { { "path", p }, { "size", new FileInfo(p).Length } }, null);
                    break;
                }
            case "writeText":
                {
                    string p = S(m, "path"); Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(p)));
                    if (B(m, "append")) File.AppendAllText(p, S(m, "text")); else File.WriteAllText(p, S(m, "text"));
                    Reply(id, true, new Dictionary<string, object> { { "path", p } }, null);
                    break;
                }
            case "saveDialog":
                {
                    using (SaveFileDialog d = new SaveFileDialog())
                    {
                        d.FileName = S(m, "name"); d.Filter = S(m, "filter").Length > 0 ? S(m, "filter") : "All files (*.*)|*.*"; d.OverwritePrompt = true;
                        Reply(id, true, d.ShowDialog(this) == DialogResult.OK ? d.FileName : null, null);
                    }
                    break;
                }
            case "pickFolder":
                {
                    using (FolderBrowserDialog d = new FolderBrowserDialog())
                    {
                        d.Description = S(m, "title"); d.ShowNewFolderButton = true;
                        Reply(id, true, d.ShowDialog(this) == DialogResult.OK ? d.SelectedPath : null, null);
                    }
                    break;
                }
            case "listFiles":
                {
                    string pattern = S(m, "pattern").Length > 0 ? S(m, "pattern") : "*.*";
                    if (B(m, "deep")) // off the window's thread: a music library has thousands of folders
                    {
                        string top = S(m, "folder");
                        Task.Run(delegate { try { Reply(id, true, FilesBelow(top, pattern), null); } catch (Exception e) { Reply(id, false, null, e.Message); } });
                        break;
                    }
                    string[] files = Directory.GetFiles(S(m, "folder"), pattern);
                    Array.Sort(files, StringComparer.OrdinalIgnoreCase);
                    Reply(id, true, files, null);
                    break;
                }
            case "pickExecutable":
                {
                    using (OpenFileDialog d = new OpenFileDialog())
                    {
                        d.Filter = "Programs (*.exe;*.bat;*.cmd)|*.exe;*.bat;*.cmd|All files (*.*)|*.*";
                        string chosen = d.ShowDialog(this) == DialogResult.OK ? d.FileName : null;
                        if (chosen != null) approvedApps.Add(chosen);
                        Reply(id, true, chosen, null);
                    }
                    break;
                }
            case "runApp":
                {
                    string p = S(m, "path");
                    if (!File.Exists(p)) throw new Exception("Program not found: " + p);
                    if (!approvedApps.Contains(p))
                    {
                        if (MessageBox.Show(this, "An OpenSig instrument alarm wants to start:\n\n" + p + " " + S(m, "args") + "\n\nAllow this program to be started for the rest of this session?",
                            "OpenSig", MessageBoxButtons.YesNo, MessageBoxIcon.Warning) != DialogResult.Yes) throw new Exception("Not allowed by the user");
                        approvedApps.Add(p);
                    }
                    Process.Start(new ProcessStartInfo(p, S(m, "args")) { UseShellExecute = true });
                    Reply(id, true, true, null);
                    break;
                }
            case "printPdf": PrintPdf(S(m, "path"), id); break; // the page as it prints (the report, report.js), to a file
            case "beep": System.Media.SystemSounds.Exclamation.Play(); Reply(id, true, true, null); break;
            case "toolsFolder": // custom tools (.ost) listed under Signal tools > Use custom tool
                {
                    string p = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "OpenSig", "Tools");
                    Directory.CreateDirectory(p);
                    Reply(id, true, p, null);
                    break;
                }
            case "openToolsFolder":
                {
                    string p = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "OpenSig", "Tools");
                    Directory.CreateDirectory(p);
                    Process.Start(new ProcessStartInfo("explorer.exe", "\"" + p + "\"") { UseShellExecute = true });
                    Reply(id, true, true, null);
                    break;
                }
            case "saveEmf":
                {
                    string p = S(m, "path");
                    if (p.Length == 0)
                        using (SaveFileDialog d = new SaveFileDialog()) { d.FileName = S(m, "name"); d.Filter = "Enhanced Metafile (*.emf)|*.emf"; if (d.ShowDialog(this) != DialogResult.OK) { Reply(id, true, null, null); break; } p = d.FileName; }
                    using (MemoryStream ms = new MemoryStream(Convert.FromBase64String(S(m, "png"))))
                    using (Image img = Image.FromStream(ms))
                    using (Graphics refG = CreateGraphics())
                    {
                        IntPtr hdc = refG.GetHdc();
                        using (Metafile mf = new Metafile(p, hdc, new Rectangle(0, 0, img.Width, img.Height), MetafileFrameUnit.Pixel, EmfType.EmfPlusDual))
                        {
                            refG.ReleaseHdc(hdc);
                            using (Graphics g = Graphics.FromImage(mf)) g.DrawImage(img, 0, 0, img.Width, img.Height);
                        }
                    }
                    Reply(id, true, p, null);
                    break;
                }
            case "http": HttpProxy(m, id); break;
            case "udpListen":
                {
                    int port = I(m, "port", 0);
                    if (!udp.ContainsKey(port))
                    {
                        UdpClient u = new UdpClient(port); udp[port] = u;
                        new Thread(delegate()
                        {
                            IPEndPoint ep = new IPEndPoint(IPAddress.Any, 0);
                            try { while (true) { byte[] b = u.Receive(ref ep); Event("net", new Dictionary<string, object> { { "port", port }, { "b64", Convert.ToBase64String(b) } }); } }
                            catch (Exception) { }
                        }) { IsBackground = true }.Start();
                    }
                    Reply(id, true, true, null);
                    break;
                }
            case "tcpListen":
                {
                    int port = I(m, "port", 0);
                    if (!tcpServers.ContainsKey(port))
                    {
                        TcpListener l = new TcpListener(IPAddress.Any, port); l.Start(); tcpServers[port] = l;
                        new Thread(delegate()
                        {
                            try
                            {
                                while (true)
                                {
                                    TcpClient cl = l.AcceptTcpClient();
                                    new Thread(delegate()
                                    {
                                        try { NetworkStream ns = cl.GetStream(); byte[] buf = new byte[65536]; int n; while ((n = ns.Read(buf, 0, buf.Length)) > 0) { byte[] b = new byte[n]; Array.Copy(buf, b, n); Event("net", new Dictionary<string, object> { { "port", port }, { "b64", Convert.ToBase64String(b) } }); } }
                                        catch (Exception) { }
                                    }) { IsBackground = true }.Start();
                                }
                            }
                            catch (Exception) { }
                        }) { IsBackground = true }.Start();
                    }
                    Reply(id, true, true, null);
                    break;
                }
            case "netStop":
                {
                    int port = I(m, "port", 0);
                    UdpClient u; if (udp.TryGetValue(port, out u)) { u.Close(); udp.Remove(port); }
                    TcpListener l; if (tcpServers.TryGetValue(port, out l)) { l.Stop(); tcpServers.Remove(port); }
                    Reply(id, true, true, null);
                    break;
                }
            case "netSend":
                {
                    string proto = S(m, "proto"), host = S(m, "host"); int port = I(m, "port", 0);
                    byte[] b = Convert.FromBase64String(S(m, "b64"));
                    if (proto == "tcp")
                    {
                        string key = host + ":" + port; TcpClient cl;
                        if (!tcpClients.TryGetValue(key, out cl) || !cl.Connected) { cl = new TcpClient(); cl.Connect(host, port); tcpClients[key] = cl; }
                        cl.GetStream().Write(b, 0, b.Length);
                    }
                    else using (UdpClient u = new UdpClient()) u.Send(b, b.Length, host, port);
                    Reply(id, true, b.Length, null);
                    break;
                }
            case "serialList": Reply(id, true, SerialPort.GetPortNames(), null); break;
            case "serialOpen":
                {
                    string name = S(m, "port");
                    if (serial.ContainsKey(name)) { serial[name].Close(); serial.Remove(name); }
                    SerialPort sp = new SerialPort(name, I(m, "baud", 9600), (Parity)Enum.Parse(typeof(Parity), S(m, "parity").Length > 0 ? S(m, "parity") : "None"), I(m, "dataBits", 8),
                        (StopBits)Enum.Parse(typeof(StopBits), S(m, "stopBits").Length > 0 ? S(m, "stopBits") : "One"));
                    sp.Encoding = Encoding.ASCII; sp.NewLine = "\n";
                    sp.DataReceived += delegate { try { string t = sp.ReadExisting(); if (t.Length > 0) Event("serial", new Dictionary<string, object> { { "port", name }, { "text", t } }); } catch (Exception) { } };
                    sp.Open(); serial[name] = sp;
                    Reply(id, true, true, null);
                    break;
                }
            case "serialWrite":
                {
                    SerialPort sp; if (!serial.TryGetValue(S(m, "port"), out sp)) throw new Exception("Serial port is not open");
                    sp.Write(S(m, "text")); Reply(id, true, true, null);
                    break;
                }
            case "serialClose":
                {
                    SerialPort sp; if (serial.TryGetValue(S(m, "port"), out sp)) { sp.Close(); serial.Remove(S(m, "port")); }
                    Reply(id, true, true, null);
                    break;
                }
            case "automationReply":
                {
                    TaskCompletionSource<Dictionary<string, object>> t;
                    lock (automationWaits) { if (automationWaits.TryGetValue(S(m, "token"), out t)) automationWaits.Remove(S(m, "token")); }
                    if (t != null) t.TrySetResult(m);
                    Reply(id, true, true, null);
                    break;
                }
            case "exePath": Reply(id, true, Application.ExecutablePath, null); break; // for the MCP server settings (System control ▸ MCP server…)
            case "apiServe": Reply(id, true, ApiServe(I(m, "port", 8790)), null); break;
            case "apiStop": ApiStop(); Reply(id, true, true, null); break;
            case "apiReply":
                {
                    TaskCompletionSource<Dictionary<string, object>> t;
                    lock (apiWaits) { if (apiWaits.TryGetValue(S(m, "token"), out t)) apiWaits.Remove(S(m, "token")); }
                    if (t != null) t.TrySetResult(m);
                    Reply(id, true, true, null);
                    break;
                }
            case "log": Log("page: " + S(m, "text")); Reply(id, true, true, null); break;
            case "startArgs": Reply(id, true, Program.StartArgs, null); break;
            case "darkTitleBar": SetDarkTitleBar(B(m, "dark")); Reply(id, true, true, null); break;
            case "setIcon": // window and taskbar icon (Application settings ▸ App icon): a PNG, or reset to the exe's icon; splash: a larger PNG for the splash screen
                {
                    if (exeIcon == null) exeIcon = Icon;
                    Icon old = appIcon; appIcon = null;
                    if (B(m, "reset")) Icon = exeIcon;
                    else using (MemoryStream ms = new MemoryStream(Convert.FromBase64String(S(m, "png")))) using (Bitmap bmp = new Bitmap(ms)) { appIcon = Icon.FromHandle(bmp.GetHicon()); Icon = appIcon; }
                    if (old != null) DestroyIcon(old.Handle);
                    if (S(m, "splash").Length > 0) try { File.WriteAllBytes(Path.Combine(dataRoot, "splash.png"), Convert.FromBase64String(S(m, "splash"))); } catch (Exception ex) { Log("splash.png: " + ex.Message); }
                    Reply(id, true, true, null);
                    break;
                }
            case "setTitle": Text = S(m, "title").Length > 0 ? S(m, "title") : "OpenSig"; Reply(id, true, true, null); break;
            case "show": Reveal(); WindowState = FormWindowState.Normal; Show(); Activate(); Reply(id, true, true, null); break;
            case "hide": Reveal(); WindowState = FormWindowState.Minimized; Reply(id, true, true, null); break;
            case "splash": SetSplash(S(m, "status")); Reply(id, true, true, null); break;
            case "splashDone": Reveal(); Reply(id, true, true, null); break;
            case "openUrl": // the release page of an update (a link opens in the default browser)
                {
                    string url = S(m, "url");
                    if (!url.StartsWith(RepoUrl)) throw new Exception("OpenSig opens only its own pages on GitHub.");
                    Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
                    Reply(id, true, true, null);
                    break;
                }
            case "updateInstall": UpdateDownload(m, id); break;
            case "updateCancel": // stops a download, or removes the file of one that is not installed
                {
                    updateCancel = true;
                    string f = updateFile; updateFile = null;
                    if (f != null) try { File.Delete(f); } catch (Exception) { }
                    Reply(id, true, true, null);
                    break;
                }
            case "updateRestart": UpdateRestart(); Reply(id, true, true, null); break;
            default: throw new Exception("Unknown host request: " + type);
        }
    }

    Dictionary<string, object> FileEntry(string p)
    {
        return new Dictionary<string, object> { { "path", p }, { "name", Path.GetFileName(p) }, { "b64", Convert.ToBase64String(File.ReadAllBytes(p)) } };
    }
    static Dictionary<string, object> FileInfoEntry(string p)
    {
        FileInfo f = new FileInfo(p);
        return new Dictionary<string, object> { { "path", p }, { "name", f.Name }, { "size", f.Length },
            { "mtime", (long)(f.LastWriteTimeUtc - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds } };
    }

    // HTTPS proxy for AI providers (avoids browser CORS limits). Runs off the UI thread.
    // The page's print layout (A4, margins from its @page rule) saved as PDF, without a print dialog
    async void PrintPdf(string path, object id)
    {
        try
        {
            CoreWebView2PrintSettings s = web.CoreWebView2.Environment.CreatePrintSettings();
            s.PageWidth = 210 / 25.4; s.PageHeight = 297 / 25.4; s.ShouldPrintBackgrounds = true; s.ShouldPrintHeaderAndFooter = false;
            bool ok = await web.CoreWebView2.PrintToPdfAsync(path, s);
            Reply(id, ok, ok, ok ? null : "The PDF could not be written. Is the file open in another program?");
        }
        catch (Exception ex) { Reply(id, false, null, ex.Message); }
    }

    void HttpProxy(Dictionary<string, object> m, object id)
    {
        string url = S(m, "url"), method = S(m, "method").Length > 0 ? S(m, "method") : "POST", body = S(m, "body");
        Uri u = new Uri(url);
        if (u.Scheme != "https" && !u.IsLoopback) throw new Exception("Only https URLs (or localhost) are allowed");
        object hdrObj; m.TryGetValue("headers", out hdrObj);
        Dictionary<string, object> headers = hdrObj as Dictionary<string, object> ?? new Dictionary<string, object>();
        Task.Run(delegate
        {
            try
            {
                ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(u);
                req.Method = method; req.Timeout = 300000; req.ReadWriteTimeout = 300000;
                foreach (KeyValuePair<string, object> h in headers)
                {
                    if (string.Equals(h.Key, "content-type", StringComparison.OrdinalIgnoreCase)) req.ContentType = h.Value.ToString();
                    else req.Headers[h.Key] = h.Value.ToString();
                }
                if (method != "GET" && body.Length > 0)
                {
                    byte[] b = Encoding.UTF8.GetBytes(body); req.ContentLength = b.Length;
                    using (Stream s = req.GetRequestStream()) s.Write(b, 0, b.Length);
                }
                HttpWebResponse resp;
                try { resp = (HttpWebResponse)req.GetResponse(); } catch (WebException we) { resp = we.Response as HttpWebResponse; if (resp == null) throw; }
                using (resp)
                using (StreamReader r = new StreamReader(resp.GetResponseStream(), Encoding.UTF8))
                    Reply(id, true, new Dictionary<string, object> { { "status", (int)resp.StatusCode }, { "body", r.ReadToEnd() } }, null);
            }
            catch (Exception ex) { Reply(id, false, null, ex.Message); }
        });
    }

    // ---------- updates (Help ▸ Check for updates…, and the check at the start) ----------
    // The page finds the release; the host downloads the installer (installed copy) or OpenSig.exe (portable copy) from
    // the release, checks it against GitHub's SHA-256, and on updateRestart runs the installer or swaps the exe.
    const string RepoUrl = "https://github.com/Fichriza/opensig/", Downloads = RepoUrl + "releases/download/";
    volatile bool updateCancel;
    string updateFile, updateMode;

    static bool CanWrite(string dir)
    {
        try { string t = Path.Combine(dir, ".write-test-" + Guid.NewGuid().ToString("N")); File.WriteAllText(t, ""); File.Delete(t); return true; }
        catch (Exception) { return false; }
    }

    void UpdateDownload(Dictionary<string, object> m, object id)
    {
        string exe = Application.ExecutablePath, dir = Path.GetDirectoryName(exe);
        bool installed = File.Exists(Path.Combine(dir, "Uninstall OpenSig.exe"));
        object fo; m.TryGetValue(installed ? "setup" : "exe", out fo);
        Dictionary<string, object> f = fo as Dictionary<string, object>;
        if (f == null) throw new Exception("The release has no " + (installed ? "OpenSig-Setup.exe" : "OpenSig.exe") + " to download.");
        string url = S(f, "url"), sha = S(f, "sha256").ToLowerInvariant();
        if (!url.StartsWith(Downloads)) throw new Exception("The file is not on OpenSig's release page.");
        if (sha.Length != 64 || !sha.All(Uri.IsHexDigit)) throw new Exception("GitHub gave no SHA-256 checksum for the file, so it could not be checked.");
        if (!installed && !CanWrite(dir)) throw new Exception("Windows does not allow OpenSig to replace its file in " + dir + ".");
        string target = installed ? Path.Combine(Path.GetTempPath(), "OpenSig-update", "OpenSig-Setup.exe") : exe + ".new";
        string version = S(m, "version");
        updateCancel = false; updateFile = null;
        Task.Run(delegate
        {
            try
            {
                Directory.CreateDirectory(Path.GetDirectoryName(target));
                ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
                HttpWebRequest req = (HttpWebRequest)WebRequest.Create(url);
                req.UserAgent = "OpenSig/" + BuildInfo.Version; req.Timeout = 30000; req.ReadWriteTimeout = 60000;
                long done = 0, total;
                using (HttpWebResponse resp = (HttpWebResponse)req.GetResponse())
                using (Stream src = resp.GetResponseStream())
                using (FileStream dst = File.Create(target))
                using (System.Security.Cryptography.SHA256 hash = System.Security.Cryptography.SHA256.Create())
                {
                    total = resp.ContentLength;
                    byte[] buf = new byte[81920]; int n;
                    Stopwatch tick = Stopwatch.StartNew();
                    while ((n = src.Read(buf, 0, buf.Length)) > 0)
                    {
                        if (updateCancel) throw new OperationCanceledException();
                        dst.Write(buf, 0, n); hash.TransformBlock(buf, 0, n, null, 0); done += n;
                        if (tick.ElapsedMilliseconds >= 150) { tick.Restart(); Event("updateProgress", new Dictionary<string, object> { { "done", done }, { "total", total } }); }
                    }
                    hash.TransformFinalBlock(buf, 0, 0);
                    if (BitConverter.ToString(hash.Hash).Replace("-", "").ToLowerInvariant() != sha)
                        throw new Exception("The downloaded file does not match its SHA-256 checksum on GitHub, so it was deleted.");
                }
                if (updateCancel) throw new OperationCanceledException();
                Event("updateProgress", new Dictionary<string, object> { { "done", done }, { "total", done } });
                updateFile = target; updateMode = installed ? "setup" : "exe";
                Log("update: " + version + " downloaded and checked: " + target);
                Reply(id, true, new Dictionary<string, object> { { "mode", updateMode } }, null);
            }
            catch (Exception ex)
            {
                try { File.Delete(target); } catch (Exception) { }
                Log("update: " + ex.Message);
                Reply(id, false, null, ex is OperationCanceledException ? "Cancelled." : ex is WebException ? "The download failed: " + ex.Message : ex.Message);
            }
        });
    }

    void UpdateRestart()
    {
        string file = updateFile, exe = Application.ExecutablePath, dir = Path.GetDirectoryName(exe);
        if (file == null || !File.Exists(file)) throw new Exception("The update has not been downloaded.");
        int pid = Process.GetCurrentProcess().Id;
        if (updateMode == "setup")
        {   // the installer waits until this process has closed, keeps the shortcuts and file types, and starts OpenSig again
            ProcessStartInfo psi = new ProcessStartInfo(file, "/S /UPDATE /LAUNCH /WAITPID=" + pid + " \"/D=" + dir + "\"") { UseShellExecute = true };
            if (!CanWrite(dir)) psi.Verb = "runas"; // installed for all users
            try { Process.Start(psi); }
            catch (System.ComponentModel.Win32Exception ex)
            {
                if (ex.NativeErrorCode == 1223) throw new Exception("Installing for all users needs administrator rights, and Windows' question was declined.");
                throw;
            }
        }
        else
        {   // a running exe can be renamed: this one becomes .old (deleted at the next start), the download takes its place
            string old = exe + ".old";
            if (File.Exists(old)) File.Delete(old);
            File.Move(exe, old);
            try { File.Move(file, exe); }
            catch (Exception) { File.Move(old, exe); throw; }
            Process.Start(new ProcessStartInfo(exe, "/updated=" + pid) { UseShellExecute = false, WorkingDirectory = dir });
        }
        updateFile = null;
        Log("update: restarting with the new version");
        BeginInvoke(new Action(Close));
    }

    // ---------- automation server ----------
    // One line in, one line out per connection: {"args": [...]} runs a command-line command (one at a time, as before),
    // {"mcp": "<JSON-RPC message>"} is a tool call of OpenSig.exe --mcp for the page's MCP server. Each connection has its
    // own thread, so a tool that takes long (a large file) does not hold up the next request.
    readonly object automationLock = new object();
    void StartPipeServer()
    {
        new Thread(delegate()
        {
            while (!IsDisposed)
            {
                NamedPipeServerStream pipe = null;
                try
                {
                    pipe = new NamedPipeServerStream(Program.PipeName, PipeDirection.InOut, 4, PipeTransmissionMode.Byte, PipeOptions.None);
                    pipe.WaitForConnection();
                    NamedPipeServerStream p = pipe; pipe = null;
                    new Thread(delegate() { PipeRequest(p); }) { IsBackground = true }.Start();
                }
                catch (Exception ex) { if (pipe != null) pipe.Dispose(); Log("pipe: " + ex); Thread.Sleep(200); }
            }
        }) { IsBackground = true }.Start();
        if (Program.StartArgs.Length > 0) { string[] a = Program.StartArgs; Task.Run(delegate { RunAutomation(a); }); }
    }
    void PipeRequest(NamedPipeServerStream pipe)
    {
        try
        {
            using (pipe)
            {
                StreamReader r = new StreamReader(pipe, Encoding.UTF8);
                StreamWriter w = new StreamWriter(pipe, new UTF8Encoding(false)); w.AutoFlush = true;
                string line = r.ReadLine();
                Dictionary<string, object> req = json.Deserialize<Dictionary<string, object>>(line ?? "{}"), res;
                if (req.ContainsKey("mcp"))
                {
                    res = PageRequest("POST", "/mcp", "application/json", S(req, "mcp"), null, 300000)
                        ?? new Dictionary<string, object> { { "status", 504 }, { "text", json.Serialize(new Dictionary<string, object> { { "error", "OpenSig did not answer within 5 minutes." } }) } };
                }
                else lock (automationLock) res = RunAutomation(ToStrings(req.ContainsKey("args") ? req["args"] : null));
                w.WriteLine(json.Serialize(res));
                try { pipe.WaitForPipeDrain(); } catch (Exception) { }
            }
        }
        catch (Exception ex) { Log("pipe: " + ex.Message); }
    }

    static string[] ToStrings(object a)
    {
        List<string> l = new List<string>();
        System.Collections.IEnumerable e = a as System.Collections.IEnumerable;
        if (e != null && !(a is string)) foreach (object o in e) l.Add(o == null ? "" : o.ToString());
        return l.ToArray();
    }

    Dictionary<string, object> RunAutomation(string[] args)
    {
        if (args.Length == 0) return new Dictionary<string, object> { { "ok", false }, { "output", "No command" } };
        string token = Guid.NewGuid().ToString("N");
        TaskCompletionSource<Dictionary<string, object>> t = new TaskCompletionSource<Dictionary<string, object>>();
        lock (automationWaits) automationWaits[token] = t;
        string first = args[0].ToLowerInvariant();
        Log("automation: " + string.Join(" ", args));
        if (first == "-ping") return new Dictionary<string, object> { { "ok", true }, { "output", "pong" } };
        if (first == "-closeapp") { BeginInvoke(new Action(Close)); return new Dictionary<string, object> { { "ok", true }, { "output", "" } }; }
        if (first == "-show" || first == "-hide") BeginInvoke(new Action(delegate { Reveal(); if (first == "-show") { WindowState = FormWindowState.Normal; Activate(); } else WindowState = FormWindowState.Minimized; }));
        Event("automation", new Dictionary<string, object> { { "token", token }, { "args", args } });
        if (t.Task.Wait(600000)) return t.Task.Result;
        return new Dictionary<string, object> { { "ok", false }, { "output", "Timed out" } };
    }

    // ---------- local HTTP API (Help ▸ HTTP API) ----------
    // Programs on this PC send HTTP requests to 127.0.0.1:<port>; each request goes to the page, which answers it.
    // Web pages are refused (they send an Origin header, or a Host other than this PC when a domain is pointed here),
    // so a website cannot use the API through the browser.
    int ApiServe(int port)
    {
        if (port < 1 || port > 65535) throw new Exception("The port must be 1 to 65535.");
        lock (apiLock)
        {
            if (apiListeners.Count > 0 && apiPort == port) return port;
            ApiStop();
            foreach (IPAddress a in new[] { IPAddress.Loopback, IPAddress.IPv6Loopback })
            {
                TcpListener l = new TcpListener(a, port);
                l.ExclusiveAddressUse = true; // no other program can listen on the same port
                try { l.Start(); }
                catch (SocketException)
                {
                    if (a.Equals(IPAddress.IPv6Loopback)) continue; // no IPv6 on this PC: 127.0.0.1 is enough
                    throw new Exception("Port " + port + " is used by another program. Choose another port.");
                }
                apiListeners.Add(l);
                new Thread(delegate()
                {
                    try { while (true) { TcpClient c = l.AcceptTcpClient(); new Thread(delegate() { ApiConnection(c, port); }) { IsBackground = true }.Start(); } }
                    catch (Exception) { } // stopped
                }) { IsBackground = true }.Start();
            }
            apiPort = port;
        }
        Log("api: listening on http://127.0.0.1:" + port + "/api");
        return port;
    }
    void ApiStop()
    {
        lock (apiLock)
        {
            if (apiListeners.Count == 0) return;
            foreach (TcpListener l in apiListeners) try { l.Stop(); } catch (Exception) { }
            apiListeners.Clear(); Log("api: stopped");
        }
    }
    static readonly Dictionary<int, string> HttpReasons = new Dictionary<int, string> {
        { 200, "OK" }, { 201, "Created" }, { 202, "Accepted" }, { 204, "No Content" }, { 400, "Bad Request" }, { 403, "Forbidden" }, { 404, "Not Found" },
        { 405, "Method Not Allowed" }, { 409, "Conflict" }, { 411, "Length Required" }, { 413, "Payload Too Large" }, { 415, "Unsupported Media Type" },
        { 422, "Unprocessable Entity" }, { 431, "Request Header Fields Too Large" }, { 500, "Internal Server Error" }, { 503, "Service Unavailable" }, { 504, "Gateway Timeout" } };
    static void ApiSend(Stream s, int status, string type, byte[] body, bool headOnly)
    {
        string reason; if (!HttpReasons.TryGetValue(status, out reason)) reason = "Status";
        byte[] b = body ?? new byte[0];
        byte[] head = Encoding.ASCII.GetBytes("HTTP/1.1 " + status + " " + reason + "\r\nContent-Type: " + type + "\r\nContent-Length: " + b.Length +
            "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");
        s.Write(head, 0, head.Length);
        if (!headOnly && b.Length > 0) s.Write(b, 0, b.Length);
        s.Flush();
    }
    int ApiError(Stream s, int status, string message)
    {
        ApiSend(s, status, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(json.Serialize(new Dictionary<string, object> { { "error", message } })), false);
        return status;
    }
    static bool ApiHostOk(string host, int port)
    {
        string h = (host ?? "").Trim().ToLowerInvariant();
        foreach (string n in new[] { "127.0.0.1", "localhost", "[::1]" }) if (h == n + ":" + port || (port == 80 && h == n)) return true;
        return false;
    }
    void ApiConnection(TcpClient c, int port)
    {
        string method = "", target = ""; int status = 0;
        try
        {
            using (c)
            {
                c.ReceiveTimeout = 30000; c.SendTimeout = 120000;
                NetworkStream ns = c.GetStream();
                // the request line and headers, up to the blank line; what follows is the start of the body
                MemoryStream got = new MemoryStream(); byte[] buf = new byte[65536]; int headEnd = -1;
                while (headEnd < 0)
                {
                    int n = ns.Read(buf, 0, buf.Length); if (n <= 0) return;
                    got.Write(buf, 0, n);
                    byte[] g = got.GetBuffer();
                    for (int i = Math.Max(0, (int)got.Length - n - 3); i + 3 < got.Length; i++)
                        if (g[i] == 13 && g[i + 1] == 10 && g[i + 2] == 13 && g[i + 3] == 10) { headEnd = i; break; }
                    if (headEnd < 0 && got.Length > 65536) { status = ApiError(ns, 431, "The request headers are too long."); return; }
                }
                byte[] all = got.ToArray();
                string[] lines = Encoding.ASCII.GetString(all, 0, headEnd).Split(new[] { "\r\n" }, StringSplitOptions.None);
                string[] rl = lines[0].Split(' ');
                if (rl.Length != 3 || !rl[2].StartsWith("HTTP/1.")) { status = ApiError(ns, 400, "Not an HTTP/1.x request."); return; }
                method = rl[0].ToUpperInvariant(); target = rl[1];
                Dictionary<string, string> hd = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
                for (int i = 1; i < lines.Length; i++) { int k = lines[i].IndexOf(':'); if (k > 0) hd[lines[i].Substring(0, k).Trim()] = lines[i].Substring(k + 1).Trim(); }
                string v;
                if (!ApiHostOk(hd.TryGetValue("Host", out v) ? v : null, port)) { status = ApiError(ns, 403, "Use http://127.0.0.1:" + port + "/ or http://localhost:" + port + "/."); return; }
                if (hd.ContainsKey("Origin")) { status = ApiError(ns, 403, "Requests from web pages are not accepted. Use a program or script on this PC."); return; }
                if (hd.TryGetValue("Transfer-Encoding", out v) && v.Length > 0) { status = ApiError(ns, 411, "Send the body with a Content-Length header (no chunked encoding)."); return; }
                long len = 0;
                if (hd.TryGetValue("Content-Length", out v) && (!long.TryParse(v, out len) || len < 0)) { status = ApiError(ns, 400, "Bad Content-Length."); return; }
                if (len > 512L * 1024 * 1024) { status = ApiError(ns, 413, "The body is larger than 512 MB."); return; }
                if (len > 0 && hd.TryGetValue("Expect", out v) && v.Equals("100-continue", StringComparison.OrdinalIgnoreCase))
                {
                    byte[] cont = Encoding.ASCII.GetBytes("HTTP/1.1 100 Continue\r\n\r\n"); ns.Write(cont, 0, cont.Length); ns.Flush();
                }
                byte[] body = new byte[len];
                int have = (int)Math.Min(all.Length - headEnd - 4, len);
                Array.Copy(all, headEnd + 4, body, 0, have);
                while (have < len) { int n = ns.Read(body, have, (int)Math.Min(len - have, 1 << 20)); if (n <= 0) { status = ApiError(ns, 400, "The body ended early."); return; } have += n; }
                if (!pageReady) { status = ApiError(ns, 503, "OpenSig is still starting."); return; }

                string ct = hd.TryGetValue("Content-Type", out v) ? v : "";
                bool isText = ct.StartsWith("application/json") || ct.StartsWith("text/");
                Dictionary<string, object> r = PageRequest(method, target, ct, len > 0 && isText ? Encoding.UTF8.GetString(body) : null, isText ? null : body, 300000);
                if (r == null) { status = ApiError(ns, 504, "OpenSig did not answer within 5 minutes."); return; }
                status = I(r, "status", 200);
                string type = S(r, "contentType"); if (type.Length == 0) type = "application/json; charset=utf-8";
                byte[] res = r.ContainsKey("b64") && r["b64"] != null ? Convert.FromBase64String(S(r, "b64")) : Encoding.UTF8.GetBytes(S(r, "text"));
                ApiSend(ns, status, type, res, method == "HEAD");
                try { c.Client.Shutdown(SocketShutdown.Send); } catch (Exception) { }
            }
        }
        catch (Exception ex) { Log("api: " + method + " " + target + ": " + ex.Message); }
        finally { if (status >= 400) Log("api: " + method + " " + target + " -> " + status); }
    }

    // A request for the page's api.js: from the HTTP API, and the MCP messages of OpenSig.exe --mcp (over the pipe).
    // The page's answer (status, contentType, text or b64), or null when it does not come within ms.
    Dictionary<string, object> PageRequest(string method, string target, string contentType, string text, byte[] body, int ms)
    {
        string token = Guid.NewGuid().ToString("N");
        TaskCompletionSource<Dictionary<string, object>> t = new TaskCompletionSource<Dictionary<string, object>>();
        lock (apiWaits) apiWaits[token] = t;
        Dictionary<string, object> ev = new Dictionary<string, object> { { "token", token }, { "method", method }, { "target", target }, { "contentType", contentType } };
        if (text != null) ev["text"] = text; else if (body != null && body.Length > 0) ev["b64"] = Convert.ToBase64String(body);
        Event("api", ev);
        if (t.Task.Wait(ms)) return t.Task.Result;
        lock (apiWaits) apiWaits.Remove(token);
        return null;
    }

    void CloseAllIo()
    {
        ApiStop();
        foreach (UdpClient u in udp.Values) try { u.Close(); } catch (Exception) { }
        foreach (TcpListener l in tcpServers.Values) try { l.Stop(); } catch (Exception) { }
        foreach (TcpClient c in tcpClients.Values) try { c.Close(); } catch (Exception) { }
        foreach (SerialPort s in serial.Values) try { s.Close(); } catch (Exception) { }
    }

    void OnPermission(object sender, CoreWebView2PermissionRequestedEventArgs e)
    {
        if (e.PermissionKind == CoreWebView2PermissionKind.ClipboardRead && e.Uri.StartsWith("https://" + Host + "/"))
            e.State = CoreWebView2PermissionState.Allow;
    }

    void OnDownload(object sender, CoreWebView2DownloadStartingEventArgs e)
    {
        CoreWebView2Deferral deferral = e.GetDeferral();
        BeginInvoke(new Action(delegate
        {
            try
            {
                string name = Path.GetFileName(e.ResultFilePath);
                string ext = Path.GetExtension(name).TrimStart('.').ToLowerInvariant();
                Dictionary<string, string> kinds = new Dictionary<string, string> {
                    { "wav", "WAV audio" }, { "csv", "CSV text" }, { "bin", "Raw binary" }, { "png", "PNG picture" }, { "json", "JSON" },
                    { "osw", "OpenSig workspace" }, { "ost", "OpenSig custom tool" }, { "js", "OpenSig script" }, { "bat", "Batch file" }, { "zip", "ZIP archive" }, { "md", "Markdown" } };
                using (SaveFileDialog dlg = new SaveFileDialog())
                {
                    dlg.FileName = name;
                    dlg.Filter = (kinds.ContainsKey(ext) ? kinds[ext] + " (*." + ext + ")|*." + ext + "|" : "") + "All files (*.*)|*.*";
                    dlg.OverwritePrompt = true;
                    if (dlg.ShowDialog(this) == DialogResult.OK) { e.ResultFilePath = dlg.FileName; e.Handled = true; }
                    else e.Cancel = true;
                }
            }
            finally { deferral.Complete(); }
        }));
    }
}

// the first `length` bytes of a stream (a byte range of a video file); it closes the file with it
class RangeStream : Stream
{
    readonly Stream inner;
    readonly long length;
    long done;
    public RangeStream(Stream inner, long length) { this.inner = inner; this.length = length; }
    public override int Read(byte[] buffer, int offset, int count)
    {
        if (done >= length) return 0;
        int n = inner.Read(buffer, offset, (int)Math.Min(count, length - done));
        done += n;
        return n;
    }
    public override bool CanRead { get { return true; } }
    public override bool CanSeek { get { return false; } }
    public override bool CanWrite { get { return false; } }
    public override long Length { get { return length; } }
    public override long Position { get { return done; } set { throw new NotSupportedException(); } }
    public override void Flush() { }
    public override long Seek(long offset, SeekOrigin origin) { throw new NotSupportedException(); }
    public override void SetLength(long value) { throw new NotSupportedException(); }
    public override void Write(byte[] buffer, int offset, int count) { throw new NotSupportedException(); }
    protected override void Dispose(bool disposing) { if (disposing) inner.Dispose(); base.Dispose(disposing); }
}
