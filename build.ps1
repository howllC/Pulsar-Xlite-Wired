$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
& .\deps.ps1
& .\icon.ps1
$ui=(Get-Content ui.html -Raw -Encoding UTF8).Replace('@@SVG@@',('<img class="mouse" alt="Pulsar Xlite Wired White" src="@@FRONT@@">')).Replace('@@JS@@',(Get-Content app.js -Raw -Encoding UTF8))
$ui=$ui.Replace('@@FRAME@@',(Get-Content frame.js -Raw -Encoding UTF8)).Replace('@@SKIN@@',(Get-Content skin.css -Raw -Encoding UTF8))
$ui=$ui.Replace('</style>',(Get-Content editor.css -Raw -Encoding UTF8)+(Get-Content polish.css -Raw -Encoding UTF8)+(Get-Content launch.css -Raw -Encoding UTF8)+'</style>').Replace("@@EDITOR@@", (Get-Content dashboard.js -Raw -Encoding UTF8)+[Environment]::NewLine+(Get-Content library.js -Raw -Encoding UTF8)+[Environment]::NewLine+(Get-Content macro.js -Raw -Encoding UTF8)+[Environment]::NewLine+(Get-Content games.js -Raw -Encoding UTF8)+[Environment]::NewLine+(Get-Content support.js -Raw -Encoding UTF8)+[Environment]::NewLine)

$ui=$ui.Replace("@@FRONT@@","data:image/svg+xml;base64,"+[Convert]::ToBase64String([IO.File]::ReadAllBytes("$PWD/mouse.svg")))
$icons=@{}
$catalog=foreach($row in Get-Content catalog.tsv -Encoding UTF8){
    if(!$row.Trim()){continue}
    $key,$label,$exe,$alias=$row.Split('|')
    $letters=($label -replace '[^a-zA-Z0-9 ]','').Split(' ',[StringSplitOptions]::RemoveEmptyEntries)
    $code=if($letters.Count -gt 1){($letters|ForEach-Object {$_.Substring(0,1)}|Select-Object -First 2) -join ''}else{$letters[0].Substring(0,[Math]::Min(2,$letters[0].Length))}
    $shade=@('#2463ae','#5440a2','#00766c','#974261','#435679','#975323')[$icons.Count % 6]
    $art='<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect fill="'+$shade+'" width="64" height="64"/><text x="32" y="41" font-family="Segoe UI,Arial" font-size="25" font-weight="bold" fill="white" text-anchor="middle">'+$code.ToUpperInvariant()+'</text></svg>'
    $icons[$key]='data:image/svg+xml;base64,'+[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($art))
    ,@($label,"$exe.exe",$key,$alias)
}
$ui=$ui.Replace('@@CATALOG@@',(ConvertTo-Json -InputObject $catalog -Compress)).Replace('@@GAME_ICONS@@',(ConvertTo-Json -InputObject $icons -Compress))
[IO.File]::WriteAllText("$PWD\studio.html",$ui)
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /codepage:65001 /win32icon:dist\XLite.ico /resource:studio.html /resource:test.js /resource:catalog.tsv /r:System.Web.Extensions.dll /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:dist\Microsoft.Web.WebView2.Core.dll /r:dist\Microsoft.Web.WebView2.WinForms.dll '/out:dist\XLite.exe' Studio.cs Link.cs Hid.cs frame.cs QA.cs GameIcon.cs Installed.cs Devices.cs Support.cs
if($LASTEXITCODE){throw 'Build failed'}
