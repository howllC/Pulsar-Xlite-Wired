$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force -Path .deps,dist | Out-Null
$package = '.deps/webview.zip'
$version = '1.0.2903.40'
if(!(Test-Path $package)){
    Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $package -UseBasicParsing
}
if((Get-FileHash $package).Hash -ne 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'){
    throw 'WebView2 package checksum mismatch.'
}
Expand-Archive -LiteralPath $package -DestinationPath .deps/webview -Force
Copy-Item -Path .deps/webview/lib/net462/Microsoft.Web.WebView2.Core.dll,.deps/webview/lib/net462/Microsoft.Web.WebView2.WinForms.dll,.deps/webview/runtimes/win-x64/native/WebView2Loader.dll,.deps/webview/LICENSE.txt -Destination dist
Copy-Item README.md -Destination dist
