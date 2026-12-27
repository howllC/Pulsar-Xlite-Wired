using System;
using System.IO;
using System.Windows.Forms;
using System.Drawing;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

partial class Studio {
 async Task Shot(string name){
  await Task.Delay(135);
  using(var f=File.Create(Path.Combine(reportDir,name+".png")))
   await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,f);
 }
 string reportDir;
 async Task RunChecks(){
  try{
   reportDir=Path.Combine(Environment.CurrentDirectory,"qa",DateTime.Now.ToString("yyyyMMdd-HHmmss-fff"));
   Directory.CreateDirectory(reportDir);
   var w=view.CoreWebView2;
   await Task.Delay(480);await Shot("intro");await Task.Delay(1800);
   timer.Stop();
   var originalSize=Size;Frame("max",null);await Task.Delay(220);var mx=WindowState==FormWindowState.Maximized;
   Frame("max",null);await Task.Delay(250);
   if(!mx||WindowState!=FormWindowState.Normal||Size!=originalSize||FormBorderStyle!=System.Windows.Forms.FormBorderStyle.None)throw new Exception("Window controls");
   string js;
   using(var sr=new StreamReader(System.Reflection.Assembly.GetExecutingAssembly().GetManifestResourceStream("test.js")))js=sr.ReadToEnd();
   var result=await w.ExecuteScriptAsync(js);
   File.WriteAllText(Path.Combine(reportDir,"checks.json"),result);
   var sample=await w.ExecuteScriptAsync("JSON.stringify(current())");
   string path=Path.Combine(reportDir,"state.json");
   SaveState(path,"{}");SaveState(path,json.Deserialize<string>(sample));
   if(ReadText(path)!=json.Deserialize<string>(sample)||ReadText(path+".bak")!="{}")throw new IOException("State file");
   foreach(var size in new[]{new Size(900,640),new Size(1024,720),new Size(1440,900),new Size(1240,800)}){
    ClientSize=size;await Task.Delay(150);
    string layout=await w.ExecuteScriptAsync("window.checkSizes?.()");
    File.WriteAllText(Path.Combine(reportDir,"layout-"+size.Width+".json"),layout);
    await w.ExecuteScriptAsync("dark="+(size.Width==1024?"true":"false")+";en=false;page(0);");
    await Shot("ui-"+size.Width);
   }
   await w.ExecuteScriptAsync("page(2)");await Shot("mapping");await w.ExecuteScriptAsync("page(5)");await Shot("history");await w.ExecuteScriptAsync("page(3);addEvent(65);addEvent(1);addEvent(32);simulate()");
   await Task.Delay(550);await Shot("macros");
   await w.ExecuteScriptAsync("page(4);setGame('cs2.exe')");
   await Shot("profiles");await w.ExecuteScriptAsync("openSupport();window.chrome.webview.postMessage({cmd:'devices'})");for(int i=0;i<20&&await w.ExecuteScriptAsync("diagnostic===null")=="true";i++)await Task.Delay(100);await Shot("support");if(await w.ExecuteScriptAsync("diagnostic===null")=="true")throw new Exception("Device scan");await w.ExecuteScriptAsync("document.getElementById('hub').close()");await Task.Delay(80);await w.ExecuteScriptAsync("openCatalog()");await Task.Delay(170);await Shot("games");await w.ExecuteScriptAsync("closeCatalog()");
   await w.ExecuteScriptAsync("page(0);document.querySelectorAll('.pin')[3].click()");
   await Shot("menu");
   await w.ExecuteScriptAsync("closePopup();receive({kind:'usb',data:false})");
   await Shot("offline");
   File.WriteAllText(Path.Combine(reportDir,"done.txt"),"Window + persistence OK");
  }catch(Exception ex){
    Environment.ExitCode=1;if(reportDir!=null)File.WriteAllText(Path.Combine(reportDir,"failure.txt"),ex.Message);
  }finally{Close();}
 }
}
