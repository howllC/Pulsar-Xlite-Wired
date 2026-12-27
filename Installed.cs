using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using Microsoft.Win32;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

partial class Studio {
 static bool LocalFolder(string path){
  return !string.IsNullOrWhiteSpace(path)&&Regex.IsMatch(path,@"^[A-Za-z]:[\\/]")&&new DriveInfo(path.Substring(0,1)).DriveType==DriveType.Fixed&&Directory.Exists(path);
 }
 static string[] InstalledGames(){
  var found=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
  var rows=new List<string[]>();
  using(var r=new StreamReader(typeof(Studio).Assembly.GetManifestResourceStream("catalog.tsv"))){
   string line;
   while((line=r.ReadLine())!=null)if(line.Length>0)rows.Add(line.Split('|'));
  }
  var steam=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
  try{
   var root=Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam","SteamPath",null) as string;
   if(LocalFolder(root)){
    steam.Add(root);
    var vdf=Path.Combine(root,@"steamapps\libraryfolders.vdf");
    if(File.Exists(vdf))foreach(var line in File.ReadLines(vdf).Take(3000)){
     var pair=line.Split('"');
     if(pair.Length>=4&&pair[1]=="path")steam.Add(pair[3].Replace(@"\\",@"\"));
    }
   }
  }catch(Exception){}
  foreach(var lib in steam)try{
   if(!LocalFolder(lib))continue;
   foreach(var row in rows){
    string manifest=Path.Combine(lib,"steamapps","appmanifest_"+row[0]+".acf");
    if(!File.Exists(manifest))continue;
    foreach(var line in File.ReadLines(manifest).Take(80)){
     var pair=line.Split('"');
     if(pair.Length>=4&&pair[1]=="installdir"&&pair[3].Length>0&&Path.GetFileName(pair[3])==pair[3]&&Directory.Exists(Path.Combine(lib,@"steamapps\common",pair[3])))found.Add(row[2]+".exe");
    }
   }
  }catch(Exception){}
  foreach(var hive in new[]{Registry.CurrentUser,Registry.LocalMachine})
  foreach(string key in new[]{@"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall",@"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall"})
  try{using(var list=hive.OpenSubKey(key)){
   if(list==null)continue;
   foreach(string name in list.GetSubKeyNames())try{using(var app=list.OpenSubKey(name)){
    if(app==null)continue;
    string folder=(app.GetValue("InstallLocation") as string??"").Trim('"',' ','\0');
    if(!LocalFolder(folder))continue;
    var title=(app.GetValue("DisplayName") as string??"").TrimEnd('\0');
    foreach(var row in rows){
     if(name=="Steam App "+row[0]||title.Equals(row[1],StringComparison.OrdinalIgnoreCase)||File.Exists(Path.Combine(folder,row[2]+".exe")))found.Add(row[2]+".exe");
    }
    var icon=(app.GetValue("DisplayIcon") as string??"").Split(',')[0].Trim('"');
    if(icon.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)&&icon.StartsWith(folder.TrimEnd('\\')+"\\",StringComparison.OrdinalIgnoreCase)&&File.Exists(icon))found.Add(Path.GetFileName(icon));
   }}catch(Exception){}
  }}catch(Exception){}
  try{
   var meta=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData),@"Epic\EpicGamesLauncher\Data\Manifests");
   if(Directory.Exists(meta))foreach(var f in Directory.EnumerateFiles(meta,"*.item").Take(500))try{
    if(new FileInfo(f).Length>2000000)continue;
    var obj=new System.Web.Script.Serialization.JavaScriptSerializer().DeserializeObject(File.ReadAllText(f)) as Dictionary<string,object>;
    var path=(string)obj["InstallLocation"];
    if(LocalFolder(path)&&File.Exists(Path.Combine(path,(string)obj["LaunchExecutable"]))){
     found.Add(Path.GetFileName((string)obj["LaunchExecutable"]));
     foreach(var row in rows)if(row[1].Equals(obj["DisplayName"]))found.Add(row[2]+".exe");
    }
   }catch(Exception){}
  }catch(Exception){}
  // Epic can install per user without machine-wide launcher manifests.
  const string fortnite="FortniteClient-Win64-Shipping.exe";
  foreach(var baseDir in new[]{Environment.SpecialFolder.UserProfile,Environment.SpecialFolder.ProgramFiles,Environment.SpecialFolder.ProgramFilesX86})try{
   var root=Environment.GetFolderPath(baseDir);
   if(LocalFolder(root)&&File.Exists(Path.Combine(root,@"Epic Games\Fortnite\FortniteGame\Binaries\Win64",fortnite)))found.Add(fortnite);
  }catch(IOException){}catch(UnauthorizedAccessException){}
  foreach(var desktop in new[]{Environment.SpecialFolder.DesktopDirectory,Environment.SpecialFolder.CommonDesktopDirectory})try{
   var root=Environment.GetFolderPath(desktop);
   if(!LocalFolder(root))continue;
   var shortcut=new FileInfo(Path.Combine(root,"Fortnite.url"));
   if(!shortcut.Exists||shortcut.Length>32768||(shortcut.Attributes&FileAttributes.ReparsePoint)!=0)continue;
   foreach(var line in File.ReadLines(shortcut.FullName)){
    if(!line.StartsWith("IconFile=",StringComparison.OrdinalIgnoreCase))continue;
    var path=Path.GetDirectoryName(line.Substring(9).Trim().Trim('"'));
    if(path!=null&&path.EndsWith(@"\FortniteGame\Binaries\Win64",StringComparison.OrdinalIgnoreCase)&&LocalFolder(path)&&File.Exists(Path.Combine(path,fortnite)))found.Add(fortnite);
   }
  }catch(Exception){}
  foreach(var d in DriveInfo.GetDrives())try{
   if(d.DriveType!=DriveType.Fixed)continue;
   if(File.Exists(Path.Combine(d.Name,@"Riot Games\VALORANT\live\ShooterGame\Binaries\Win64\VALORANT-Win64-Shipping.exe")))found.Add("VALORANT-Win64-Shipping.exe");
   if(File.Exists(Path.Combine(d.Name,@"Riot Games\League of Legends\Game\League of Legends.exe")))found.Add("League of Legends.exe");
  }catch(Exception){}
  return found.ToArray();
 }
 async void DetectGames(){
  try{var files=await Task.Run(()=>InstalledGames());Post("installed",files);}catch(Exception){}
 }
}
