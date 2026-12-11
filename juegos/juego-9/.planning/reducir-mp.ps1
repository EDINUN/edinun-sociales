# reducir-mp.ps1 — deja las ilustraciones del Libro 8 · Tema 5 en 256 x 256.
# Cubre las doce de la R1 (mp-*.jpg) y las seis de la R2 (pz-*.jpg).
#
# La autora las genera a 2048 (~800 KB cada una) y en el juego se ven a 54 px.
# A 256 pesan ~6-12 KB y no se nota la diferencia. Los originales NO se guardan
# en el repo: si alguna vez se necesitan grandes, hay que pedirselos otra vez.
#
#   powershell -ExecutionPolicy Bypass -File .planning\reducir-mp.ps1
#
# Se puede repetir sin miedo: salta las que ya estan a 256.
Add-Type -AssemblyName System.Drawing
$lado = 256
$dir = Join-Path (Split-Path -Parent $PSScriptRoot) "assets"
Get-ChildItem -Path $dir -Include "mp-*.jpg", "pz-*.jpg" -Recurse | ForEach-Object {
  $img = [System.Drawing.Image]::FromFile($_.FullName)
  if ($img.Width -le $lado -and $img.Height -le $lado) {
    $img.Dispose()
    Write-Output ("  = {0} ya estaba a {1} px" -f $_.Name, $lado)
    return
  }
  $antes = [math]::Round($_.Length / 1KB)
  $bmp = New-Object System.Drawing.Bitmap $lado, $lado
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($img, 0, 0, $lado, $lado)
  $g.Dispose()
  $img.Dispose()
  $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
  $par = New-Object System.Drawing.Imaging.EncoderParameters 1
  $par.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 88
  $tmp = $_.FullName + ".tmp"
  $bmp.Save($tmp, $codec, $par)
  $bmp.Dispose()
  Move-Item -Force $tmp $_.FullName
  $despues = [math]::Round((Get-Item $_.FullName).Length / 1KB)
  Write-Output ("  OK {0}  {1} KB -> {2} KB" -f $_.Name, $antes, $despues)
}
