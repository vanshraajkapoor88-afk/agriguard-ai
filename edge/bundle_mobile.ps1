$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$assetDir = Join-Path $repoRoot 'mobile\assets'
New-Item -ItemType Directory -Force -Path $assetDir | Out-Null
foreach ($name in @('agriguard_int8.tflite', 'model_metadata.json', 'verification_leaf.png', 'verification.json')) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot "artifacts\$name") -Destination (Join-Path $assetDir $name)
}
Write-Output 'Bundled model, manifest and verification fixture. Run Flutter checks before building.'
