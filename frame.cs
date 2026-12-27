using System;
using System.Windows.Forms;
using System.Runtime.InteropServices;
partial class Studio {
 [DllImport("user32")] static extern bool ReleaseCapture();
 [DllImport("user32")] static extern IntPtr SendMessage(IntPtr hwnd,int msg,IntPtr w,IntPtr l);
 void Fit(){MaximizedBounds=new System.Drawing.Rectangle(System.Drawing.Point.Empty,Screen.FromHandle(Handle).WorkingArea.Size);}
 void Frame(string cmd,string value){
 switch(cmd){
 case "close":Close();break;
 case "min":WindowState=FormWindowState.Minimized;break;
 case "max":Fit();WindowState=WindowState==FormWindowState.Maximized?FormWindowState.Normal:FormWindowState.Maximized;break;
 case "drag":
 case "size":
 int hit=2;
 if(cmd=="size"&&(!int.TryParse(value,out hit)||hit<10||hit>17||WindowState==FormWindowState.Maximized))return;
 if(Control.MouseButtons!=MouseButtons.Left)return;
 if(WindowState==FormWindowState.Maximized){
 var pos=Cursor.Position;double r=(pos.X-Left)/(double)Width;
 WindowState=FormWindowState.Normal;Left=pos.X-(int)(Width*r);Top=pos.Y-30;
 }
 ReleaseCapture();var pt=Cursor.Position;
 SendMessage(Handle,0xA1,(IntPtr)hit,(IntPtr)((pt.Y<<16)|(pt.X&65535)));break;
 }
 }
}
