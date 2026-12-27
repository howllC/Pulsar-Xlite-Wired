using System;
using System.Diagnostics;
using System.IO;

partial class Studio {
 void Support(Msg m){
  if(m.cmd=="devices"){
   Post("devices",new{mouse=Devices.Status(),portable=File.Exists(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"portable.flag")),windows=Microsoft.Win32.Registry.GetValue(@"HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion","CurrentBuild","?")});
   return;
  }
  if(preview)return;
  if(m.cmd=="bug")Process.Start("https://github.com/howllC/XLite-Support/issues/new?template=bug.yml");
  if(m.cmd=="copy"&&!String.IsNullOrEmpty(m.text)&&m.text.Length<1000){
   System.Windows.Forms.Clipboard.SetText(m.text);Post("copied",null);
  }
 }
}
