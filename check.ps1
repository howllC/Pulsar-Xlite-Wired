param([switch]$Device)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /codepage:65001 /r:System.Web.Extensions.dll /out:Check.exe Hid.cs Link.cs Check.cs
if($LASTEXITCODE){throw 'Tests could not be compiled.'}
if($Device){ & .\Check.exe --device } else { & .\Check.exe }
if($LASTEXITCODE){throw 'Tests failed.'}
