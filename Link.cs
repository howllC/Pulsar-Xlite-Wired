using System;
using System.IO;
using System.Threading;
using System.Linq;
using System.Diagnostics;
using System.Collections.Generic;
public class Profile {
 public int[] dpi,keys;
 public int stage,mask,hz,lod,ms;
 public bool angle,ripple;
}
class Link:Hid {
 internal static string Device(){var candidates=Paths().Where(p=>p.ToLowerInvariant().Contains("&mi_01&col03#")).Take(2).ToArray();return candidates.Length==1?candidates[0]:null;}
 static FileStream Connect(){
 var path=Device();if(path==null)throw new IOException("Xlite USB bağlantısı bulunamadı.");
 var h=CreateFile(path,0xC0000000,3,IntPtr.Zero,3,0x40000000,IntPtr.Zero);
 if(h.IsInvalid)throw new IOException("USB erişimi yok. Pulsar yazılımını kapatıp yeniden dene.");
 return new FileStream(h,FileAccess.ReadWrite,64,true);
 }
 static void Check(bool ok){if(!ok)throw new InvalidDataException("Beklenmeyen Xlite verisi. İşlem durduruldu.");}
 static void Send(FileStream f,byte[] b){
 if(!f.WriteAsync(b,0,64).Wait(1200))throw new TimeoutException("USB zaman aşımı.");
 Thread.Sleep(25);
 }
 static byte[] Receive(FileStream f,int cmd){
 for(int i=0;i<6;i++){
 var b=new byte[64];var t=f.ReadAsync(b,0,64);
 if(!t.Wait(1250))throw new TimeoutException("Fare yanıt vermedi. Bağlantıyı kontrol edip yeniden oku.");
 if(t.Result==64&&b[0]==4&&b[1]==160&&b[2]==1&&b[3]==cmd)return b;
 }
 throw new IOException("Yanıt doğrulanamadı.");
 }
 static byte[] Query(int op){var b=new byte[64];b[0]=4;b[1]=160;b[2]=1;b[3]=(byte)op;return b;}
 internal static byte[][] Read(){
 using(var f=Connect()){
 Thread.Sleep(100);Send(f,Query(0));var id=Receive(f,0);Check(id[5]==10&&id[6]==36);
 Send(f,Query(1));var pair=new[]{Receive(f,1),Receive(f,1)};Decode(pair);return pair;
 }}
 static readonly int[] rates={125,250,500,1000};
 static readonly int[] codes={0,176,177,178,179,180,181,182,191,202};
 // UI order follows the physical buttons, hardware slots follow the controller.
 static readonly int[] slots={1,2,3,5,4,6,7};
 static int Offset(int i){return 7+5*(slots[i]-1);}
 internal static Profile Decode(byte[][] pair){
 Check(pair!=null&&pair.Length==2&&pair[0]!=null&&pair[1]!=null);var a=pair[0];var b=pair[1];
 for(int j=0;j<2;j++)Check(pair[j].Length==64&&pair[j].Take(7).SequenceEqual(new byte[]{4,160,1,1,(byte)(j+1),2,165}));
 Check(a[7]<7&&a[8]<=127&&(a[8]&(1<<a[7]))!=0&&a[33]<4&&a[35]<64&&(a[34]&3)>=2);
 var p=new Profile{dpi=new int[7],keys=new int[7],mask=a[8],stage=a[7],hz=rates[a[33]],lod=(a[34]&3)-1,ms=2+2*(a[35]>>2),angle=(a[35]&1)!=0,ripple=(a[35]&2)!=0};
 for(int i=0;i<7;i++){
 int n=9+3*i,x=(a[n]>>4)*256+a[n+1],y=(a[n]&15)*256+a[n+2];
 Check(x==y&&x<=299);p.dpi[i]=x<200?(x+1)*50:(x-99)*100;
 int k=Offset(i);p.keys[i]=codes.Contains((int)b[k])&&b.Skip(k+1).Take(4).All(z=>z==0)?b[k]:-1;
 }
 return p;
 }
 internal static byte[][] Encode(byte[][] original,Profile p){
 var before=Decode(original);var a=(byte[])original[0].Clone();var b=(byte[])original[1].Clone();
 Check(p!=null&&p.dpi!=null&&p.keys!=null&&p.dpi.Length==7&&p.keys.Length==7&&p.stage>=0&&p.stage<7&&p.mask>0&&p.mask<128&&(p.mask&(1<<p.stage))!=0);
 Check(rates.Contains(p.hz)&&p.lod>=1&&p.lod<=2&&p.ms>=2&&p.ms<=32&&p.ms%2==0);
 a[7]=(byte)p.stage;a[8]=(byte)p.mask;a[33]=(byte)Array.IndexOf(rates,p.hz);
 a[34]=(byte)((a[34]&252)|(p.lod+1));a[35]=(byte)((p.ms/2-1)*4+(p.angle?1:0)+(p.ripple?2:0));
 for(int i=0;i<7;i++){
 int d=p.dpi[i];Check(d>=50&&d<=20000&&d%(d<=10000?50:100)==0);
 int x=d<=10000?d/50-1:d/100+99,n=9+i*3;
 a[n]=(byte)((x>>8)*17);a[n+1]=a[n+2]=(byte)x;
 if(p.keys[i]==-1||before.keys[i]==p.keys[i])continue;
 Check(i>1&&before.keys[i]!=-1&&codes.Contains(p.keys[i]));b[Offset(i)]=(byte)p.keys[i];
 }
 return new[]{a,b};
 }
 internal static bool Same(byte[][] a,byte[][] b){return a[0].SequenceEqual(b[0])&&a[1].SequenceEqual(b[1]);}
 internal static byte[][] Apply(byte[][] baseline,Profile p,string folder){
 Check(baseline!=null);
 var clients=Process.GetProcessesByName("OemDrv");foreach(var client in clients)client.Dispose();if(clients.Length!=0)throw new IOException("Önce Pulsar yazılımından çık.");
 var old=Read();if(!Same(old,baseline))throw new IOException("Ayarlar değişmiş. Yeniden oku.");
 var next=Encode(old,p);if(Same(old,next))return old;
 Directory.CreateDirectory(folder);
 File.WriteAllBytes(Path.Combine(folder,DateTime.Now.ToString("yyyyMMdd-HHmmss-fff")+".bin"),old.SelectMany(v=>v).ToArray());
 using(var f=Connect()){
 Thread.Sleep(100);
 foreach(var page in next){
 var frame=(byte[])page.Clone();frame[3]=2;Send(f,frame);
 Receive(f,2);Thread.Sleep(25);
 }}
 Thread.Sleep(200);var actual=Read();
 if(!Same(actual,next))throw new IOException("Yazma sonrası değerler eşleşmedi. Fareyi yeniden oku.");
 return actual;
 }
}
