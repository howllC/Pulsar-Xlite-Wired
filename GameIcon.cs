using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Linq;

partial class Studio {
 string IconDir {get{return Path.Combine(dir,"GameIcons");}}
 void ReadSavedIcons(){
  try{
   if(!Directory.Exists(IconDir))return;
   foreach(var f in new DirectoryInfo(IconDir).EnumerateFiles("*.exe.png").Where(f=>f.Length>0&&f.Length<32768).OrderByDescending(f=>f.LastWriteTimeUtc).Take(80)){
    if((f.Attributes&FileAttributes.ReparsePoint)!=0)continue;
    Post("gameIcon",new{file=Path.GetFileNameWithoutExtension(f.Name),png=Convert.ToBase64String(File.ReadAllBytes(f.FullName))});
   }
  }catch(IOException){}catch(UnauthorizedAccessException){}
 }
 void SaveGameIcon(string path){
  try{
   if(preview||!path.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)||path.StartsWith(@"\\")||new DriveInfo(Path.GetPathRoot(path)).DriveType!=DriveType.Fixed)return;
   string file=Path.GetFileName(path);
   using(var appIcon=Icon.ExtractAssociatedIcon(path)){
    if(appIcon==null)return;
    using(var bmp=appIcon.ToBitmap())
    using(var output=new MemoryStream()){
     bmp.Save(output,ImageFormat.Png);
     if(output.Length>=32768)return;
     byte[] data=output.ToArray();
     Post("gameIcon",new{file,png=Convert.ToBase64String(data)});
     Directory.CreateDirectory(IconDir);
     File.WriteAllBytes(Path.Combine(IconDir,file+".png"),data);
    }
   }
  }catch(Exception){ /* Missing artwork must not block profile selection. */ }
 }
}
