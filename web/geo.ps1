# Makes world-data.js (country outlines for the world map) from countries-50m.json,
# part of the npm package world-atlas 2.0.2: Natural Earth 1:50m, public domain.
# Only needed to change the detail of the outlines. Needs PowerShell 7:
#   pwsh -File web/geo.ps1 -In path\to\countries-50m.json
param([Parameter(Mandatory)][string]$In, [double]$Tol = 0.035, [string]$Out = (Join-Path $PSScriptRoot 'world-data.js'))
$ErrorActionPreference = 'Stop'

# UN M49 sub-regions: name key, then ISO alpha-2 + ISO numeric. XK has no numeric code.
$regions = [ordered]@{
 '002' = [ordered]@{ '015'='DZ012 EG818 LY434 MA504 SD729 TN788 EH732'; '011'='BJ204 BF854 CV132 CI384 GM270 GH288 GN324 GW624 LR430 ML466 MR478 NE562 NG566 SN686 SL694 TG768 SH654'; '017'='AO024 CM120 CF140 TD148 CG178 CD180 GQ226 GA266 ST678'; '014'='BI108 KM174 DJ262 ER232 ET231 KE404 MG450 MW454 MU480 MZ508 RW646 SC690 SO706 SS728 UG800 TZ834 ZM894 ZW716 IO086 TF260'; '018'='BW072 LS426 NA516 ZA710 SZ748' }
 '019' = [ordered]@{ '021'='BM060 CA124 GL304 PM666 US840'; '013'='BZ084 CR188 SV222 GT320 HN340 MX484 NI558 PA591'; '029'='AI660 AG028 AW533 BS044 BB052 VG092 KY136 CU192 CW531 DM212 DO214 GD308 HT332 JM388 MS500 PR630 BL652 KN659 LC662 MF663 VC670 SX534 TT780 TC796 VI850'; '005'='AR032 BO068 BR076 CL152 CO170 EC218 FK238 GY328 PY600 PE604 SR740 UY858 VE862 GS239' }
 '142' = [ordered]@{ '143'='KZ398 KG417 TJ762 TM795 UZ860'; '030'='CN156 HK344 MO446 JP392 KP408 KR410 MN496 TW158'; '035'='BN096 KH116 ID360 LA418 MY458 MM104 PH608 SG702 TH764 TL626 VN704'; '034'='AF004 BD050 BT064 IN356 IR364 MV462 NP524 PK586 LK144'; '145'='AM051 AZ031 BH048 CY196 GE268 IQ368 IL376 JO400 KW414 LB422 OM512 PS275 QA634 SA682 SY760 TR792 AE784 YE887' }
 '150' = [ordered]@{ '151'='BY112 BG100 CZ203 HU348 MD498 PL616 RO642 RU643 SK703 UA804'; '154'='AX248 DK208 EE233 FO234 FI246 IS352 IE372 IM833 LV428 LT440 NO578 SE752 GB826 GG831 JE832'; '039'='AL008 AD020 BA070 HR191 GI292 GR300 VA336 IT380 MT470 ME499 MK807 PT620 SM674 RS688 SI705 ES724 XK'; '155'='AT040 BE056 FR250 DE276 LI438 LU442 MC492 NL528 CH756' }
 '009' = [ordered]@{ '053'='AU036 NZ554 NF574 HM334'; '054'='FJ242 NC540 PG598 SB090 VU548'; '057'='GU316 KI296 MH584 FM583 NR520 MP580 PW585'; '061'='AS016 CK184 PF258 NU570 PN612 WS882 TO776 TV798 WF876' }
 'AQ' = [ordered]@{ 'AQ'='AQ010' }
}
$num = @{}; $alpha = [Collections.Generic.HashSet[string]]::new()
$tree = foreach ($c in $regions.Keys) { $subs = foreach ($s in $regions[$c].Keys) { $cc = $regions[$c][$s].Split(' ') | ForEach-Object { $a = $_.Substring(0, 2); if (-not $alpha.Add($a)) { throw "twice: $a" }; if ($_.Length -gt 2) { $num[$_.Substring(2)] = $a }; $a }; "'$s':'$($cc -join ' ')'" }; "'$c':{$($subs -join ',')}" }
# shapes without their own code follow the UN listing; the Siachen Glacier stays plain land
$byName = @{ 'Kosovo'='XK'; 'Somaliland'='SO'; 'N. Cyprus'='CY'; 'Indian Ocean Ter.'='AU'; 'Ashmore and Cartier Is.'='AU'; 'Siachen Glacier'='' }

Add-Type -TypeDefinition @'
using System;using System.Collections.Generic;using System.Text;
public static class Geo{
 const string AB="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"; // 5 bits a character, 32 = more follows
 public static void Put(StringBuilder b,long v){ulong u=(ulong)((v<<1)^(v>>63));while(u>31){b.Append(AB[(int)(u&31)+32]);u>>=5;}b.Append(AB[(int)u]);}
 static double Off(double[] p,double[] a,double[] b,double k){double dx=(b[0]-a[0])*k,dy=b[1]-a[1],px=(p[0]-a[0])*k,py=p[1]-a[1],l=dx*dx+dy*dy,t=l>0?Math.Max(0,Math.Min(1,(px*dx+py*dy)/l)):0;px-=t*dx;py-=t*dy;return Math.Sqrt(px*px+py*py);}
 static void Dp(List<double[]> p,int i,int j,double tol,bool[] keep){if(j-i<2)return;double m=-1;int at=i;double k=Math.Cos((p[i][1]+p[j][1])/2*Math.PI/180);for(int n=i+1;n<j;n++){double d=Off(p[n],p[i],p[j],k);if(d>m){m=d;at=n;}}if(m>tol){keep[at]=true;Dp(p,i,at,tol,keep);Dp(p,at,j,tol,keep);}}
 public static List<double[]> Simplify(List<double[]> p,double tol){int n=p.Count;var keep=new bool[n];keep[0]=keep[n-1]=true;
  double x0=999,x1=-999,y0=999,y1=-999;foreach(var q in p){x0=Math.Min(x0,q[0]);x1=Math.Max(x1,q[0]);y0=Math.Min(y0,q[1]);y1=Math.Max(y1,q[1]);}
  bool closed=p[0][0]==p[n-1][0]&&p[0][1]==p[n-1][1];
  if(closed&&n>3){tol=Math.Min(tol,Math.Max(x1-x0,y1-y0)/14);int f=0;double m=-1;for(int i=1;i<n-1;i++){double d=Math.Pow(p[i][0]-p[0][0],2)+Math.Pow(p[i][1]-p[0][1],2);if(d>m){m=d;f=i;}}keep[f]=true;Dp(p,0,f,tol,keep);Dp(p,f,n-1,tol,keep);}
  else Dp(p,0,n-1,tol,keep);
  var o=new List<double[]>();for(int i=0;i<n;i++)if(keep[i])o.Add(p[i]);return o;}
 public static string Encode(List<double[]> p,double g){var b=new StringBuilder();long x=0,y=0;bool first=true;foreach(var q in p){long u=(long)Math.Round(q[0]/g),v=(long)Math.Round(q[1]/g);if(!first&&u==x&&v==y)continue;Put(b,u-x);Put(b,v-y);x=u;y=v;first=false;}return b.ToString();}
}
'@
$t = [IO.File]::ReadAllText((Resolve-Path $In)) | ConvertFrom-Json -AsHashtable
$sc = $t.transform.scale; $tr = $t.transform.translate
$arcs = [Collections.Generic.List[object]]::new(); $pts = 0
$full = foreach ($a in $t.arcs) { $x = 0; $y = 0; $l = [Collections.Generic.List[double[]]]::new(); foreach ($d in $a) { $x += $d[0]; $y += $d[1]; $l.Add([double[]]@(($x * $sc[0] + $tr[0]), ($y * $sc[1] + $tr[1]))) }; , $l }
foreach ($l in $full) { $s = [Geo]::Simplify($l, $Tol); $pts += $s.Count; $arcs.Add([Geo]::Encode($s, 0.01)) }

$shapes = [ordered]@{}
foreach ($g in $t.objects.countries.geometries) {
 $name = $g.properties.name
 $cc = if ($byName.ContainsKey($name)) { $byName[$name] } elseif ($num.ContainsKey([string]$g.id)) { $num[[string]$g.id] } else { throw "no code for $name $($g.id)" }
 # assigned inside the branches: the output of an "if" loses a level of nesting
 if ($g.type -eq 'Polygon') { $polys = , $g.arcs } else { $polys = $g.arcs }
 foreach ($p in $polys) {
  # Crimea is listed with Ukraine, as in the UN's geography
  $own = $cc
  if ($cc -eq 'RU') { $q = foreach ($i in $p[0]) { $full[$(if ($i -lt 0) { -1 - $i } else { $i })] }; $m = $q | ForEach-Object { , $_ } | ForEach-Object { $_[0] } | Measure-Object -Min -Max; $n = $q | ForEach-Object { , $_ } | ForEach-Object { $_[1] } | Measure-Object -Min -Max; if ($m.Minimum -gt 32 -and $m.Maximum -lt 37 -and $n.Minimum -gt 44 -and $n.Maximum -lt 46.6) { $own = 'UA'; Write-Host 'Crimea moved' } }
  if (-not $shapes.Contains($own)) { $shapes[$own] = [Collections.Generic.List[string]]::new() }
  $shapes[$own].Add((($p | ForEach-Object { $_ -join ',' }) -join '/'))
 }
}
$missing = $alpha | Where-Object { -not $shapes.Contains($_) }
Write-Host "points $pts, arcs $($arcs.Count), countries $($shapes.Count); no outline: $missing"
$c = ($shapes.Keys | ForEach-Object { "$_`:$($shapes[$_] -join ';')" }) -join '|'
$js = "/* Generated by geo.ps1. Country outlines: Natural Earth 1:50m (public domain), by way of world-atlas 2.0.2. */`nconst WREG={$($tree -join ',')};`nconst WGEO={a:'$($arcs -join ' ')',c:'$c'};`n"
[IO.File]::WriteAllText($Out, $js, [Text.UTF8Encoding]::new($false)); Write-Host "bytes $($js.Length)"
