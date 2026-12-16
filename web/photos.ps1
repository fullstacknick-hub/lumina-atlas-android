# Fetches the photographs listed in ph.json from Lorem Picsum (Unsplash licence) into img and refreshes lqip.json.
# Each entry needs "pid" (the Picsum id). Optional "ar" is height/width of the crop; the default is 2/3 (landscape).
# Run only when you add or change a photo:  powershell -NoProfile -ExecutionPolicy Bypass -File web/photos.ps1 [-Only key1,key2]
param([string[]]$Only = @())
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = 'Tls12'
$enc = New-Object System.Text.UTF8Encoding $false
$img = Join-Path $PSScriptRoot 'img'
$ph = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'ph.json'), $enc) | ConvertFrom-Json
$lf = Join-Path $PSScriptRoot 'lqip.json'
$old = [IO.File]::ReadAllText($lf, $enc) | ConvertFrom-Json
$lq = [ordered]@{}; foreach ($p in $old.PSObject.Properties) { $lq[$p.Name] = $p.Value }
$info = @{}
function Get-Pic($id, $w, $h, $to) {
  for ($i = 0; $i -lt 3; $i++) { try { Invoke-WebRequest -UseBasicParsing -Uri "https://picsum.photos/id/$id/$w/$h.webp" -OutFile $to; break } catch { if ($i -eq 2) { throw }; Start-Sleep 2 } }
  $b = [IO.File]::ReadAllBytes($to)
  if ($b.Length -lt 60 -or [Text.Encoding]::ASCII.GetString($b[8..11]) -ne 'WEBP') { throw "picsum $id did not return a WebP picture" }
  return $b.Length
}
foreach ($e in $ph.PSObject.Properties) {
  $k = $e.Name; $v = $e.Value; if (-not $v.pid -or ($Only.Count -and $Only -notcontains $k)) { continue }
  if (-not $info[$v.pid]) { $info[$v.pid] = Invoke-RestMethod "https://picsum.photos/id/$($v.pid)/info" }
  $ar = if ($v.ar) { [double]$v.ar } else { 2 / 3 }
  $W = [int]$info[$v.pid].width; $Hh = [int]$info[$v.pid].height
  # never ask for more pixels than the original has
  $lw = [Math]::Min([Math]::Min($(if ($ar -gt 1) { 1200 } else { 1600 }), $W), [Math]::Floor($Hh / $ar)); $sw = [Math]::Min($(if ($ar -gt 1) { 600 } else { 800 }), $lw)
  $tmp = [IO.Path]::GetTempFileName()
  $a = Get-Pic $v.pid $lw ([Math]::Round($lw * $ar)) $tmp; Move-Item -Force $tmp (Join-Path $img "l\$k.webp")
  $tmp = [IO.Path]::GetTempFileName(); $c = Get-Pic $v.pid $sw ([Math]::Round($sw * $ar)) $tmp; Move-Item -Force $tmp (Join-Path $img "s\$k.webp")
  $tmp = [IO.Path]::GetTempFileName(); [void](Get-Pic $v.pid 16 ([Math]::Round(16 * $ar)) $tmp)
  $lq[$k] = 'data:image/webp;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($tmp)); Remove-Item $tmp
  Write-Output ("{0,-10} {1}px {2} KB / {3} KB" -f $k, $lw, [Math]::Round($a / 1KB), [Math]::Round($c / 1KB))
}
[IO.File]::WriteAllText($lf, '{' + (($lq.Keys | ForEach-Object { "`"$_`": `"$($lq[$_])`"" }) -join ",`n") + '}', $enc)
