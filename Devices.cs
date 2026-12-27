internal static class Devices {
 internal const string Model="Pulsar Xlite Wired 2021";
 internal const string UsbId="2EA8:2203";
 internal static object Status(){
  return new {model=Model,id=UsbId,available=Link.Device()!=null};
 }
}
