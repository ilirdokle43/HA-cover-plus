# Renders the "cover beside a taller card" comparison shots.
# Requires the dev server:  python -m http.server 8777
#   powershell -File tests/shoot-row.ps1

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$root   = Split-Path -Parent $PSScriptRoot
$out    = Join-Path $root "tests\rowshots"
New-Item -ItemType Directory -Force -Path $out | Out-Null

# version | width | file
$shots = @(
  @{ v = "prestretch"; w = 304; f = "row-304-before.png" },
  @{ v = "fixed";    w = 304; f = "row-304-after.png"  },
  @{ v = "prestretch"; w = 500; f = "row-500-before.png" },
  @{ v = "fixed";    w = 500; f = "row-500-after.png"  }
)

foreach ($s in $shots) {
  $target = Join-Path $out $s.f
  if (Test-Path $target) { Remove-Item $target -Force }
  $url = "http://localhost:8777/tests/harness.html?v=$($s.v)&scenario=row&w=$($s.w)&names=short&state=closed"
  & $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 `
      --virtual-time-budget=4000 --screenshot="$target" `
      --window-size="$($s.w + 60),760" $url 2>$null | Out-Null
  if (Test-Path $target) {
    $b = [IO.File]::ReadAllBytes($target)
    $w = [BitConverter]::ToUInt32(($b[19..16]), 0); $h = [BitConverter]::ToUInt32(($b[23..20]), 0)
    Write-Output ("{0,-24} {1,5}x{2,-5} {3,6} KB" -f $s.f, $w, $h, [math]::Round($b.Length / 1KB, 1))
  } else { Write-Output ("{0,-24} FAILED" -f $s.f) }
}
