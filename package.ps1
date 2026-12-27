$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$version='1.5.6'
$base="XLite-$version"
$wix='.deps/wix314'
if(!(Test-Path "$wix/candle.exe")){
    New-Item .deps -ItemType Directory -Force|Out-Null
    Invoke-WebRequest 'https://github.com/wixtoolset/wix3/releases/download/wix3141rtm/wix314-binaries.zip' -OutFile .deps/wix314.zip
    if((Get-FileHash .deps/wix314.zip).Hash -ne '6AC824E1642D6F7277D0ED7EA09411A508F6116BA6FAE0AA5F2C7DAA2FF43D31'){throw 'WiX checksum mismatch'}
    Expand-Archive .deps/wix314.zip $wix
}
& ./build.ps1
$out='.deps/packages'
$work=".deps/package-"+[guid]::NewGuid().ToString('N')
$portable="$work/XLite"
New-Item -ItemType Directory -Force -Path $out,$portable|Out-Null
Copy-Item START.txt dist
foreach($name in 'XLite.exe','XLite.ico','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','LICENSE.txt','START.txt'){
 Copy-Item -LiteralPath "dist/$name" -Destination $portable
}
Set-Content "$portable/portable.flag" -Value 'XLite portable' -Encoding ascii
Compress-Archive -LiteralPath $portable -DestinationPath "$out/$base-Portable-x64.zip" -Force
& "$wix/candle.exe" -nologo -arch x64 "-dVersion=$version" -out "$work/setup.wixobj" setup.wxs
if($LASTEXITCODE){throw 'candle'}
& "$wix/light.exe" -nologo -ext WixUIExtension -cultures:en-us -sval -spdb -out "$out/$base-Setup-x64.msi" "$work/setup.wixobj"
if($LASTEXITCODE){throw 'light'}
Get-FileHash "$out/$base-Setup-x64.msi","$out/$base-Portable-x64.zip"|ForEach-Object {"$($_.Hash)  $([IO.Path]::GetFileName($_.Path))"}|Set-Content "$out/$base-SHA256.txt" -Encoding ascii
Get-Content "$out/$base-SHA256.txt"
