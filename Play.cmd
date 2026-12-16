@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop';$url='http://127.0.0.1:5199/';try{$page=Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2;if($page.Content.Contains('id=' + [char]34 + 'crt' + [char]34 + '')){Start-Process $url;exit 0}}catch{};$node=Get-Command node.exe -ErrorAction SilentlyContinue;if($node){$exe=$node.Source}else{$exe=Get-AppxPackage *CodexPrimaryRuntime* | ForEach-Object { Join-Path $_.InstallLocation 'dependencies\node\bin\node.exe' } | Where-Object {Test-Path -LiteralPath $_} | Select-Object -First 1};if(!$exe){throw 'Node.js required'};Start-Process -FilePath $exe -ArgumentList 'start.cjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden;Start-Sleep -Milliseconds 900;Start-Process $url"
if errorlevel 1 pause

