# reducir-l10t2.ps1 - deja las ilustraciones del Libro 10 - Tema 2 en su tamano de uso.
#   dev-*.jpg   las 5 escenas del camino (R1)  2720 x 1530 -> 640 x 360   (16:9, fondo)
#   carg-*.jpg  los 8 cargamentos      (R3)   2048 x 2048 -> 256 x 256   (1:1, ficha)
#
# La autora las genera grandes (3 MB cada una) y en el juego se ven a 360 y 40 px.
# Los originales NO se guardan en el repo: si alguna vez se necesitan grandes, hay
# que pedirselos otra vez.
#
#   powershell -ExecutionPolicy Bypass -File .planning/reducir-l10t2.ps1
#
# Se puede repetir sin miedo: salta las que ya estan reducidas.
Add-Type -AssemblyName System.Drawing
$dir = Join-Path (Split-Path -Parent $PSScriptRoot) "assets"
$grupos = @(
  @{ patron = "dev-*.jpg";  w = 640; h = 360 },
  @{ patron = "carg-*.jpg"; w = 256; h = 256 }
)
foreach ($grupo in $grupos) {
  Get-ChildItem -Path $dir -Include $grupo.patron -Recurse | ForEach-Object {
    $img = [System.Drawing.Image]::FromFile($_.FullName)
    if ($img.Width -le $grupo.w -and $img.Height -le $grupo.h) {
      $img.Dispose()
      Write-Output ("  = {0} ya estaba reducida" -f $_.Name)
      return
    }
    $antes = [math]::Round($_.Length / 1KB)
    $bmp = New-Object System.Drawing.Bitmap $grupo.w, $grupo.h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.DrawImage($img, 0, 0, $grupo.w, $grupo.h)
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
}
