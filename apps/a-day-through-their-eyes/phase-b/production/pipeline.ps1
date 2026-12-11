param([switch]$RebuildAssets,[switch]$ProbeBake,[string]$Blender='C:\Program Files\Blender Foundation\Blender 5.3\blender.exe')
$ErrorActionPreference='Stop'
$AppRoot=Split-Path $PSScriptRoot -Parent
if (!(Test-Path -LiteralPath $Blender)) { throw "Blender executable missing: $Blender. Supply -Blender with the installed location." }
Push-Location $AppRoot
try {
  if (!(Test-Path -LiteralPath 'node_modules/three/package.json')) { npm ci; if($LASTEXITCODE){throw 'npm ci failed'} }
  if ($ProbeBake) { & $Blender --background --python "$PSScriptRoot/bake-probe.py"; if($LASTEXITCODE){throw 'Bake probe failed'} }
  if ($RebuildAssets) {
    foreach($script in @('build.py','refine.py','finish.py','export.py')) {
      & $Blender --background --python "$PSScriptRoot/$script"
      if($LASTEXITCODE){throw "Asset stage failed: $script"}
    }
  }
  npm run build
  if($LASTEXITCODE){throw 'Website build failed'}
  Write-Output 'Run node production/serve.cjs for the local production preview. See README.md before replacing evidence.'
} finally { Pop-Location }
