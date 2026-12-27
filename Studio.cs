using System;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using System.Drawing;
using System.Reflection;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

partial class Studio:Form {
 readonly WebView2 view=new WebView2();
 readonly JavaScriptSerializer json=new JavaScriptSerializer{MaxJsonLength=524288};
 static string DataRoot(){return File.Exists(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"portable.flag")) ? Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Data") : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"XLITE Studio");}
 readonly string dir=DataRoot();
 string stateFile,backups;
 byte[][] baseline;
 bool busy,playing,armed,watch;
 int[] actions,delays; int times;
 [DllImport("user32")] static extern void mouse_event(uint flags,uint x,uint y,uint data,UIntPtr info);
 Timer timer=new Timer{Interval=1600};
 string lastApp="";
 bool lastUsb;
 static bool preview;
 [DllImport("user32")] static extern IntPtr GetForegroundWindow();
 [DllImport("user32")] static extern uint GetWindowThreadProcessId(IntPtr h,out int pid);
 [DllImport("user32")] static extern bool RegisterHotKey(IntPtr h,int id,uint modifiers,uint key);
 [DllImport("user32")] static extern bool UnregisterHotKey(IntPtr h,int id);
 [DllImport("user32")] static extern void keybd_event(byte key,byte scan,uint flags,UIntPtr info);
 [DllImport("user32")] static extern short GetAsyncKeyState(int vkey);
 [DllImport("user32")] static extern bool SetProcessDPIAware();
 [STAThread] static void Main(string[] args){
 preview=args.Contains("--preview");SetProcessDPIAware();Application.EnableVisualStyles();
 bool first;using(var m=new System.Threading.Mutex(true,@"Local\XLITE_Studio_2203"+(preview?"_Preview":""),out first)){
 if(!first){MessageBox.Show("XLite zaten açık.");return;}
 Application.Run(new Studio());GC.KeepAlive(m);}
 }
 Studio(){
 FormBorderStyle=FormBorderStyle.None;Text="XLite";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
 StartPosition=FormStartPosition.CenterScreen;BackColor=Color.FromArgb(13,16,22);
 MinimumSize=new Size(900,640);ClientSize=new Size(Math.Min(1240,Screen.PrimaryScreen.WorkingArea.Width-40),Math.Min(800,Screen.PrimaryScreen.WorkingArea.Height-70));
 view.Dock=DockStyle.Fill;view.DefaultBackgroundColor=BackColor;Controls.Add(view);
 FormClosing+=(s,e)=>{if(busy){e.Cancel=true;return;}Disarm();timer.Stop();};
 Shown+=async(s,e)=>{try{await Init();}catch(Exception ex){MessageBox.Show(ex.Message,"XLite");Close();}};
 }
 async Task Init(){
 Directory.CreateDirectory(dir);stateFile=Path.Combine(dir,"studio.json");backups=Path.Combine(dir,"Backups");
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(dir,preview?"PreviewView":"WebView"));
 await view.EnsureCoreWebView2Async(env);var w=view.CoreWebView2;
 w.Settings.AreDevToolsEnabled=false;w.Settings.AreDefaultContextMenusEnabled=false;w.Settings.AreBrowserAcceleratorKeysEnabled=false;
 w.Settings.IsZoomControlEnabled=false;w.Settings.AreHostObjectsAllowed=false;
 bool loaded=false;w.NavigationStarting+=(s,e)=>{if(loaded)e.Cancel=true;else loaded=true;};
 w.NewWindowRequested+=(s,e)=>e.Handled=true;
 w.PermissionRequested+=(s,e)=>e.State=CoreWebView2PermissionState.Deny;
 w.WebMessageReceived+=async(s,e)=>{try{await MessageFromUI(e.WebMessageAsJson);}catch(Exception ex){Post("error",ex.GetBaseException().Message);}};
 using(var sr=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("studio.html")))w.NavigateToString(sr.ReadToEnd());
 timer.Tick+=(s,e)=>{try{
 bool usb=Link.Device()!=null;if(!busy&&usb!=lastUsb){lastUsb=usb;if(!usb){baseline=null;Disarm();}Post("usb",usb);}
 if(watch&&usb&&!busy&&!preview){int pid;GetWindowThreadProcessId(GetForegroundWindow(),out pid);
 if(pid!=Process.GetCurrentProcess().Id)using(var proc=Process.GetProcessById(pid)){
 string name=proc.ProcessName+".exe";if(lastApp!=name){lastApp=name;Post("front",name);}}}
 }catch{}};
 }
 void Post(string kind,object data){if(!IsDisposed)view.CoreWebView2.PostWebMessageAsJson(json.Serialize(new{kind,data}));}
 class Msg {public bool watch{get;set;} public string cmd{get;set;} public string text{get;set;} public Profile profile{get;set;} public int hot{get;set;} public int repeat{get;set;} public int[] delays{get;set;} public int[] steps{get;set;}}
 internal static void SaveState(string file,string text){
 string tmp=file+".tmp";File.WriteAllText(tmp,text);
 if(File.Exists(file))File.Replace(tmp,file,file+".bak");else File.Move(tmp,file);
 }
 static string ReadText(string path){if(new FileInfo(path).Length>400000)throw new IOException("Dosya çok büyük.");return File.ReadAllText(path);}
 async Task MessageFromUI(string body){
 var m=json.Deserialize<Msg>(body);if(new[]{"max","min","drag","size","close"}.Contains(m.cmd)){Frame(m.cmd,m.text);return;}if(m.cmd=="watch"){watch=m.watch;lastApp="";return;}if(busy)return;
 if(new[]{"devices","bug","copy"}.Contains(m.cmd)){try{Support(m);}catch{Post("hubError",null);}return;}
 switch(m.cmd){
 case "start":
 lastUsb=false;timer.Start();
 string initial="";try{if(!preview&&File.Exists(stateFile))initial=ReadText(stateFile);}catch(IOException){initial="{";}catch(UnauthorizedAccessException){initial="{";}Post("init",initial);DetectGames();if(!preview)ReadSavedIcons();goto case "read";
 case "read":case "apply":
 if(m.cmd=="read"&&Link.Device()==null){baseline=null;lastUsb=false;Disarm();Post("unsupported",null);return;}
 bool write=m.cmd=="apply";if(write){
 if(preview||baseline==null)throw new Exception("Önce fareyi oku.");
 Link.Encode(baseline,m.profile);

 }
 busy=true;
 try{var old=baseline;baseline=await Task.Run(()=>write?Link.Apply(old,m.profile,backups):Link.Read());lastUsb=true;
 Post(write?"applied":"read",Link.Decode(baseline));}
 catch{baseline=null;lastUsb=Link.Device()!=null;Disarm();throw;}finally{busy=false;}
 if(preview)await RunChecks();break;
case "save":
 if(preview)return; if(m.text.Length>100000)throw new IOException("Profil sınırı aşıldı.");
 SaveState(stateFile,m.text);
 
 Post("saved",null);break;
 case "export":
 using(var d=new SaveFileDialog{Filter="XLite|*.json",FileName="XLITE-profil.json"})if(d.ShowDialog(this)==DialogResult.OK){File.WriteAllText(d.FileName,m.text);Post("exported",null);}break;
 case "import":
 using(var d=new OpenFileDialog{Filter="XLite|*.json"})if(d.ShowDialog(this)==DialogResult.OK)Post("import",ReadText(d.FileName));break;
 case "restore":
 if(!Directory.Exists(backups))throw new IOException("Henüz cihaz yedeği yok.");
 using(var d=new OpenFileDialog{Filter="XLITE Backup|*.bin",InitialDirectory=backups})if(d.ShowDialog(this)==DialogResult.OK){
 if(new FileInfo(d.FileName).Length!=128)throw new IOException("Geçersiz yedek.");
 var v=File.ReadAllBytes(d.FileName);Post("backup",Link.Decode(new[]{v.Take(64).ToArray(),v.Skip(64).ToArray()}));}break;
 case "game":using(var pick=new OpenFileDialog{Filter="Uygulama|*.exe",CheckFileExists=true})if(pick.ShowDialog(this)==DialogResult.OK){Post("installed",new[]{Path.GetFileName(pick.FileName)});SaveGameIcon(pick.FileName);Post("game",Path.GetFileName(pick.FileName));}break;
 case "off":Disarm();break;
 case "arm":
 if(preview||baseline==null||playing||m.hot<117||m.hot>121||m.repeat<1||m.repeat>3||m.steps==null||m.delays==null||m.steps.Length==0||m.steps.Length>32||m.steps.Length!=m.delays.Length||m.delays.Any(d=>d<50||d>2000)||m.steps.Any(k=>!(k>=65&&k<=90||k>=48&&k<=57||new[]{1,2,4,9,13,32,37,38,39,40}.Contains(k))))throw new Exception("Makro kullanılamıyor.");
 Disarm();armed=RegisterHotKey(Handle,8,0x4000,(uint)m.hot);if(!armed)throw new Exception("Kısayol kullanımda.");actions=m.steps;delays=m.delays;times=m.repeat;Post("armed",true);break;
 }
 }
 void Disarm(){if(armed){UnregisterHotKey(Handle,8);armed=false;Post("armed",false);}}
 protected override void WndProc(ref Message m){
 if(m.Msg==0x312&&m.WParam.ToInt32()==8&&armed&&!playing&&!busy)Play();base.WndProc(ref m);
 }
 async void Play(){
 playing=true;var target=GetForegroundWindow();var seq=actions;
 try{for(int round=0;round<times;round++)for(int i=0;i<seq.Length;i++){
 int k=seq[i];
 if(target==IntPtr.Zero||!armed||target!=GetForegroundWindow()||target==Handle||new[]{16,17,18,27,91,92,k}.Any(x=>GetAsyncKeyState(x)<0))return;
 if(k<=4){uint down=k==1?2u:k==2?8u:32u;mouse_event(down,0,0,0,UIntPtr.Zero);mouse_event(down*2,0,0,0,UIntPtr.Zero);}
 else{uint flag=k>=37&&k<=40?1u:0u;
 keybd_event((byte)k,0,flag,UIntPtr.Zero);keybd_event((byte)k,0,flag|2u,UIntPtr.Zero);}
 for(int d=delays[i];d>0;d-=25){await Task.Delay(Math.Min(25,d));if(!armed||GetAsyncKeyState(27)<0||target!=GetForegroundWindow())return;}
 }}finally{playing=false;}
 }
}
