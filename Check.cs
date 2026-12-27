using System;
using System.Linq;
using System.IO;
using System.Web.Script.Serialization;
class Check {
 static byte[][] Sample(){
 var pages=new[]{new byte[64],new byte[64]};
 for(int j=0;j<2;j++)Array.Copy(new byte[]{4,160,1,1,(byte)(1+j),2,165},pages[j],7);
 var a=pages[0];a[8]=127;a[34]=2;a[35]=4;pages[1][22]=243;
 return pages;
 }
 static int rejected;
 static void Invalid(Action operation){
  try {operation();} catch(InvalidDataException){rejected++;return;}
  throw new Exception("Unexpected acceptance of invalid data");
 }
 static void NegativeTests(){
  Invalid(()=>Link.Decode(null));Invalid(()=>Link.Decode(new byte[1][]));
  Invalid(()=>Link.Decode(new[]{new byte[63],new byte[64]}));
  foreach(int index in new[]{0,1,2,3,4,5,6,7,8,9,10,33,34,35}){
   var pair=Sample();pair[0][index]=index==34?(byte)0:(byte)255;
   Invalid(()=>Link.Decode(pair));
  }
  var sample=Sample();
  foreach(Action<Profile> mutate in new Action<Profile>[]{
   x=>x.keys=null,x=>x.dpi=null,x=>x.keys[0]=202,x=>x.keys[1]=202,x=>x.keys[4]=0,
   x=>x.keys[2]=256,x=>x.dpi[5]=-50,x=>x.mask=0,x=>x.mask=128,x=>x.stage=7,
   x=>x.hz=4000,x=>x.ms=3,x=>x.lod=0,x=>x.ms=34}){
   var item=Link.Decode(sample);mutate(item);Invalid(()=>Link.Encode(sample,item));
  }
  if(!Link.Same(Sample(),sample))throw new Exception("Input was mutated");
 }
 static void Main(string[] args){
 NegativeTests();

 bool device=args.Contains("--device");
 var js=new JavaScriptSerializer();var a=device?Link.Read():Sample();var p=Link.Decode(a);Console.WriteLine(js.Serialize(p));
 if(!Link.Same(a,Link.Encode(a,p)))throw new Exception();
 for(int i=0;i<300;i++){
 p.mask=127;p.dpi[0]=i<200?(i+1)*50:(i-99)*100;p.stage=i%7;p.hz=125<<(i%4);p.ms=2*(i%16+1);p.lod=1+i%2;p.ripple=i%3==0;p.angle=i%4==0;if(p.keys[2]!=-1)p.keys[2]=i%2==0?178:0;
 var next=Link.Encode(a,p);if(js.Serialize(Link.Decode(next))!=js.Serialize(p))throw new Exception();
 }
 int errors=0;foreach(int v in new[]{0,25,10050,20001}){p.dpi[3]=v;try{Link.Encode(a,p);}catch(InvalidDataException){errors++;}}
 if(errors!=4)throw new Exception();if(device&&!Link.Same(a,Link.Read()))throw new Exception("Unstable read");Console.WriteLine("300 round trips passed, "+(errors+rejected)+" invalid cases rejected");
 }
}


