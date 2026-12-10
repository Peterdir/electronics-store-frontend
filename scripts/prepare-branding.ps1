$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$brandingPath = Join-Path $PSScriptRoot "../public/branding"
$outputPath = Join-Path $brandingPath "web"
New-Item -ItemType Directory -Path $outputPath -Force | Out-Null

function Export-TecAsset {
    param(
        [string]$SourceName,
        [string]$OutputName,
        [System.Drawing.Rectangle]$SourceBounds,
        [int]$Width,
        [int]$Height
    )

    $source = [System.Drawing.Image]::FromFile((Join-Path $brandingPath $SourceName))
    if ($SourceBounds.IsEmpty) {
        $SourceBounds = [System.Drawing.Rectangle]::new(0, 0, $source.Width, $source.Height)
    }
    $bitmap = [System.Drawing.Bitmap]::new($Width, $Height)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    try {
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $destination = [System.Drawing.Rectangle]::new(0, 0, $Width, $Height)
        $graphics.DrawImage($source, $destination, $SourceBounds, [System.Drawing.GraphicsUnit]::Pixel)
        $bitmap.Save((Join-Path $outputPath $OutputName), [System.Drawing.Imaging.ImageFormat]::Png)
    }
    finally {
        $graphics.Dispose()
        $bitmap.Dispose()
        $source.Dispose()
    }
}

# Use the edited logos without the tagline; keep the original Gemini exports.
$logoBounds = [System.Drawing.Rectangle]::Empty
Export-TecAsset "tec-logo-no-tagline.png" "tec-logo-no-tagline.png" $logoBounds 720 240
Export-TecAsset "tec-logo-no-tagline-light.png" "tec-logo-no-tagline-light.png" $logoBounds 720 240

$iconBounds = [System.Drawing.Rectangle]::new(495, 550, 1056, 1056)
foreach ($size in @(32, 180, 192)) {
    Export-TecAsset "tec-icon.png" "tec-icon-$size.png" $iconBounds $size $size
}

Get-ChildItem -LiteralPath $outputPath | Select-Object Name, Length
