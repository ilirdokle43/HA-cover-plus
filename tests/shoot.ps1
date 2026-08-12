# Renders the README screenshots with headless Chrome.
# Requires the dev server:  python -m http.server 8777
#   powershell -File tests/shoot.ps1
#
# The shot width comes from the page's own `w` parameter, not from --window-size:
# headless Chrome does not lay out at the window size reliably, so the capture
# window is simply made large enough and the page controls the real width.

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$root   = Split-Path -Parent $PSScriptRoot
$base   = "http://localhost:8777/tests/harness.html?v=fixed&scenario=shot"

New-Item -ItemType Directory -Force -Path (Join-Path $root "docs") | Out-Null

# out | page width | capture box | query
$shots = @(
  @{ out = "screenshot.png";  win = "560,274"; q = "w=520&cards=8&cols=4&names=short&theme=dark" },
  @{ out = "docs/dark.png";   win = "560,274"; q = "w=520&cards=8&cols=4&names=short&theme=dark" },
  @{ out = "docs/light.png";  win = "560,274"; q = "w=520&cards=8&cols=4&names=short&theme=light" },
  @{ out = "docs/mobile.png"; win = "430,212"; q = "w=390&cards=8&cols=4&names=long&theme=dark" },
  @{ out = "docs/narrow.png"; win = "300,272"; q = "w=260&cards=4&cols=2&names=long&theme=dark" },
  @{ out = "docs/states.png"; win = "560,150"; q = "w=520&cards=4&cols=4&names=short&theme=dark" }
)

foreach ($s in $shots) {
  $target = Join-Path $root $s.out
  if (Test-Path $target) { Remove-Item $target -Force }
  & $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 `
      --virtual-time-budget=3000 --screenshot="$target" `
      --window-size="$($s.win)" "$base&$($s.q)" 2>$null | Out-Null

  if (Test-Path $target) {
    $b = [IO.File]::ReadAllBytes($target)
    # PNG IHDR: width at byte 16, height at byte 20, big-endian.
    $w = [BitConverter]::ToUInt32(($b[19..16]), 0)
    $h = [BitConverter]::ToUInt32(($b[23..20]), 0)
    $kb = [math]::Round($b.Length / 1KB, 1)
    Write-Output ("{0,-22} {1,5}x{2,-5} {3,7} KB" -f $s.out, $w, $h, $kb)
  } else {
    Write-Output ("{0,-22} FAILED" -f $s.out)
  }
}
