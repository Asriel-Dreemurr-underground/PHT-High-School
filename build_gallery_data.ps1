$ErrorActionPreference = 'Stop'
$src = 'C:\Users\Admin\.local\share\opencode\tool-output\tool_26d3aaf47001XdgvKCSLyQXIXJ'
$out = 'C:\Users\Admin\.gemini\antigravity\scratch\pham-hong-thai-cosmos\js\data\galleryData.js'
$raw = [System.IO.File]::ReadAllText($src, [System.Text.Encoding]::UTF8)
$json = $raw | ConvertFrom-Json
$base = 'https://c3phamhongthai.edu.vn'
$albums = @()
foreach ($a in $json.albums) {
  $imgs = @()
  foreach ($img in $a.images) {
    $rel = [string]$img
    if ($rel.StartsWith($base)) { $rel = $rel.Substring($base.Length) }
    $imgs += $rel
  }
  $thumb = [string]$a.thumb
  if ($thumb.StartsWith($base)) { $thumb = $thumb.Substring($base.Length) }
  $albums += [ordered]@{
    id     = [string]$a.id
    title  = [string]$a.title
    cat    = [string]$a.cat
    href   = [string]$a.href
    thumb  = $thumb
    year   = $a.year
    count  = $imgs.Count
    images = $imgs
  }
}
$payload = [ordered]@{
  source      = 'https://c3phamhongthai.edu.vn/vi/photos/'
  base        = $base
  generatedAt = '2026-12-13'
  totalAlbums = $albums.Count
  totalImages = ($albums | ForEach-Object { $_.count } | Measure-Object -Sum).Sum
  albums      = $albums
}
$jsonOut = $payload | ConvertTo-Json -Depth 8 -Compress
$js = "// Tự động trích xuất từ thu vien anh cua Truong THPT Pham Hong Thai (c3phamhongthai.edu.vn/vi/photos/).`r`n// Du lieu chi gom duong dan anh, khong sao chep tep. Cap nhat: 13-12-2026.`r`nwindow.PHT_GALLERY = $jsonOut;`r`n"
[System.IO.File]::WriteAllText($out, $js, (New-Object System.Text.UTF8Encoding($false)))
Write-Output "albums=$($albums.Count) images=$($payload.totalImages) bytes=$((Get-Item $out).Length)"
