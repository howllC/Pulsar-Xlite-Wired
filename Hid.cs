using System;
using Microsoft.Win32.SafeHandles;
using System.Runtime.InteropServices;
using System.Text;
using System.Collections.Generic;
class Hid {
 [DllImport("hid")] static extern void HidD_GetHidGuid(out Guid g);
 [DllImport("cfgmgr32", CharSet=CharSet.Unicode)] static extern int CM_Get_Device_Interface_List_SizeW(out int size,ref Guid g,string id,int flags);
 [DllImport("cfgmgr32", CharSet=CharSet.Unicode)] static extern int CM_Get_Device_Interface_ListW(ref Guid g,string id,byte[] paths,int len,int flags);
 [DllImport("kernel32",CharSet=CharSet.Unicode,SetLastError=true)] internal static extern SafeFileHandle CreateFile(string name,uint access,int share,IntPtr sa,int mode,int flags,IntPtr template);
 internal static IEnumerable<string> Paths(){
 Guid g;int n;HidD_GetHidGuid(out g);
 if(CM_Get_Device_Interface_List_SizeW(out n,ref g,null,0)!=0)yield break;
 byte[] b=new byte[n*2];if(CM_Get_Device_Interface_ListW(ref g,null,b,n,0)!=0)yield break;
 foreach(string path in Encoding.Unicode.GetString(b).Split('\0')) if(path.ToLowerInvariant().StartsWith(@"\\?\hid#vid_2ea8&pid_2203&"))yield return path;
 }
}
