param(
    [string]$Configuration = 'Release',
    [string]$DotnetPath = $env:DOTNET_EXE,
    [string]$PluginId = 'dd9f9059-c2a6-46b2-ae96-d934801a4393',
    [string]$PotatoVnInstallDir = ''
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

function Resolve-DotnetCli([string]$ExplicitPath) {
    if (-not [string]::IsNullOrWhiteSpace($ExplicitPath) -and (Test-Path -LiteralPath $ExplicitPath)) {
        return $ExplicitPath
    }

    $candidates = @()
    $cmd = Get-Command dotnet -ErrorAction SilentlyContinue
    if ($cmd) { $candidates += $cmd.Source }
    if ($env:DOTNET_ROOT) { $candidates += (Join-Path $env:DOTNET_ROOT 'dotnet.exe') }
    $candidates += "$env:ProgramFiles\dotnet\dotnet.exe"
    $candidates += "$env:LOCALAPPDATA\Microsoft\dotnet\dotnet.exe"

    foreach ($cand in ($candidates | Select-Object -Unique)) {
        if ($cand -and (Test-Path -LiteralPath $cand)) {
            $sdks = (& $cand --list-sdks 2>$null) -join "`n"
            if ($sdks -match '(?m)^(8|9|10)\.') {
                return $cand
            }
        }
    }

    throw "Could not find .NET 8/9/10 SDK. Install .NET 8+ SDK or pass -DotnetPath <path\to\dotnet.exe>."
}

function Remove-WebView2Dependencies($node) {
    if ($null -eq $node) { return }
    if ($node -is [System.Array]) {
        foreach ($item in $node) { Remove-WebView2Dependencies $item }
        return
    }
    if ($node -is [System.Management.Automation.PSCustomObject]) {
        foreach ($property in @($node.PSObject.Properties)) {
            if ($property.Name -like 'Microsoft.Web.WebView2*') {
                $node.PSObject.Properties.Remove($property.Name)
                continue
            }
            Remove-WebView2Dependencies $property.Value
        }
    }
}

$dotnetExe = Resolve-DotnetCli $DotnetPath
$csproj = Join-Path $projectRoot 'PotatoVN.PlayReport.Plugin.csproj'
$submoduleProj = Join-Path $projectRoot 'PotatoVN\GalgameManager.WinApp.Base\GalgameManager.WinApp.Base.csproj'

$buildArgs = @('build', $csproj, '-c', $Configuration, "-p:PluginId=$PluginId")

if (-not (Test-Path -LiteralPath $submoduleProj)) {
    if ([string]::IsNullOrWhiteSpace($PotatoVnInstallDir)) {
        $appx = Get-AppxPackage -Name '*PotatoVN*' -ErrorAction SilentlyContinue |
            Sort-Object Version -Descending |
            Select-Object -First 1
        if ($appx -and $appx.InstallLocation) {
            $PotatoVnInstallDir = $appx.InstallLocation
        }
    }
    if ([string]::IsNullOrWhiteSpace($PotatoVnInstallDir) -or -not (Test-Path -LiteralPath $PotatoVnInstallDir)) {
        throw "No local PotatoVN installation was found. Install PotatoVN or pass -PotatoVnInstallDir."
    }
    $buildArgs += "-p:PotatoVnInstallDir=$PotatoVnInstallDir"
}

Write-Host "[1/3] Building $Configuration package using $dotnetExe ..."
& $dotnetExe @buildArgs
if ($LASTEXITCODE -ne 0) {
    throw "dotnet build failed with exit code $LASTEXITCODE"
}

$asmName = "A$PluginId"
$binCandidates = if (Test-Path -LiteralPath $submoduleProj) {
    @(
        (Join-Path $projectRoot "bin\$Configuration\net8.0-windows10.0.22621.0"),
        (Join-Path $projectRoot "bin\$Configuration\net8.0")
    )
}
else {
    @(
        (Join-Path $projectRoot "bin\$Configuration\net8.0"),
        (Join-Path $projectRoot "bin\$Configuration\net8.0-windows10.0.22621.0")
    )
}
$binDir = $binCandidates | Where-Object { Test-Path -LiteralPath (Join-Path $_ "$asmName.dll") } | Select-Object -First 1
if (-not $binDir) {
    $dllHit = Get-ChildItem -LiteralPath (Join-Path $projectRoot "bin\$Configuration") -Recurse -Filter "$asmName.dll" -File | Select-Object -First 1
    if (-not $dllHit) {
        throw "Could not locate built plugin assembly $asmName.dll under bin\$Configuration."
    }
    $binDir = $dllHit.DirectoryName
}

$distRoot = Join-Path $projectRoot 'dist'
$artifactsRoot = Join-Path $projectRoot 'artifacts'
$stageDir = Join-Path $distRoot 'PotatoVN-PlayReport'
$distZipPath = Join-Path $distRoot 'PotatoVN-PlayReport.zip'
$storeZipPath = Join-Path $artifactsRoot 'PotatoVN-PlayReport.pvnplugin.zip'

if (Test-Path -LiteralPath $stageDir) { Remove-Item -LiteralPath $stageDir -Recurse -Force }
if (Test-Path -LiteralPath $distZipPath) { Remove-Item -LiteralPath $distZipPath -Force }
if (Test-Path -LiteralPath $storeZipPath) { Remove-Item -LiteralPath $storeZipPath -Force }

New-Item -ItemType Directory -Path $stageDir -Force | Out-Null
New-Item -ItemType Directory -Path $artifactsRoot -Force | Out-Null

foreach ($ext in @('.dll', '.deps.json', '.pdb')) {
    $src = Join-Path $binDir ($asmName + $ext)
    if (Test-Path -LiteralPath $src) {
        Copy-Item -LiteralPath $src -Destination $stageDir -Force
        if ($ext -eq '.deps.json') {
            $stagedDeps = Join-Path $stageDir ($asmName + $ext)
            $depsObject = Get-Content -LiteralPath $stagedDeps -Raw | ConvertFrom-Json
            Remove-WebView2Dependencies $depsObject
            $depsJson = ConvertTo-Json -InputObject $depsObject -Depth 100 -Compress
            [System.IO.File]::WriteAllText($stagedDeps, $depsJson, [System.Text.UTF8Encoding]::new($false))
        }
    }
}

Write-Host "[2/3] Creating root-level importable archives ..."
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

foreach ($targetZip in @($distZipPath, $storeZipPath)) {
    $zipFs = [System.IO.File]::Open($targetZip, [System.IO.FileMode]::Create)
    try {
        $archive = New-Object System.IO.Compression.ZipArchive($zipFs, [System.IO.Compression.ZipArchiveMode]::Create, $false)
        try {
            $files = Get-ChildItem -LiteralPath $stageDir -Recurse -File
            foreach ($f in $files) {
                $rel = $f.FullName.Substring($stageDir.Length + 1).Replace('\', '/')
                [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                    $archive,
                    $f.FullName,
                    $rel,
                    [System.IO.Compression.CompressionLevel]::Optimal
                ) | Out-Null
            }
        }
        finally {
            $archive.Dispose()
        }
    }
    finally {
        $zipFs.Dispose()
    }
}

Write-Host "[3/3] Package complete:"
Get-ChildItem -LiteralPath $stageDir -Recurse -File | ForEach-Object {
    Write-Host ("  [DIR]   " + $_.FullName.Substring($stageDir.Length + 1) + " (" + $_.Length + " B)")
}
Write-Host ("  [LOCAL] " + $distZipPath + " (" + (Get-Item -LiteralPath $distZipPath).Length + " B)")
Write-Host ("  [STORE] " + $storeZipPath + " (" + (Get-Item -LiteralPath $storeZipPath).Length + " B)")
