$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
New-Item -ItemType Directory -Force -Path './secrets' | Out-Null
foreach ($secretName in @('db_password','db_root_password','admin_password')) {
    $secretPath = Join-Path $PSScriptRoot "secrets/$secretName.txt"
    if (-not (Test-Path -LiteralPath $secretPath)) {
        $bytes = New-Object byte[] 32
        [Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
        [IO.File]::WriteAllText($secretPath, [Convert]::ToHexString($bytes))
    }
}
docker compose config --quiet
if ($LASTEXITCODE -ne 0) { throw 'Compose configuration is invalid.' }
