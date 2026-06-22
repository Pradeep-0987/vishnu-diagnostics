$repo = Get-Location
$git = Join-Path $repo '.git'
function EnsureDir($path) {
    if (-not (Test-Path $path)) {
        New-Item -ItemType Directory -Path $path | Out-Null
    }
}

EnsureDir $git
EnsureDir (Join-Path $git 'objects')
EnsureDir (Join-Path $git 'objects\info')
EnsureDir (Join-Path $git 'refs')
EnsureDir (Join-Path $git 'refs\heads')

$encoding = [System.Text.Encoding]::UTF8

function HexToBytes($hex) {
    $bytes = New-Object byte[] ($hex.Length / 2)
    for ($i = 0; $i -lt $hex.Length; $i += 2) {
        $bytes[$i / 2] = [Convert]::ToByte($hex.Substring($i, 2), 16)
    }
    return $bytes
}

function WriteObject($type, [byte[]]$content) {
    $header = $encoding.GetBytes("$type $($content.Length)`0")
    $raw = $header + $content
    $sha1 = [System.Security.Cryptography.SHA1]::Create().ComputeHash($raw)
    $hash = ([BitConverter]::ToString($sha1)).Replace('-', '').ToLower()
    $dir = Join-Path $git ('objects\' + $hash.Substring(0, 2))
    EnsureDir $dir
    $path = Join-Path $dir $hash.Substring(2)
    if (-not (Test-Path $path)) {
        $ms = New-Object System.IO.MemoryStream
        $ds = New-Object System.IO.Compression.DeflateStream($ms, [System.IO.Compression.CompressionLevel]::Optimal)
        $ds.Write($raw, 0, $raw.Length)
        $ds.Close()
        [IO.File]::WriteAllBytes($path, $ms.ToArray())
        $ms.Close()
    }
    return $hash
}

function BuildTree($dir) {
    $entries = @()

    Get-ChildItem -LiteralPath $dir -File | Sort-Object Name | ForEach-Object {
        if ($_.Name -eq '.git') { return }
        $content = [IO.File]::ReadAllBytes($_.FullName)
        $blobHash = WriteObject 'blob' $content
        $entry = ($encoding.GetBytes("100644 $($_.Name)") + ,([byte]0)) + (HexToBytes($blobHash))
        $entries += [PSCustomObject]@{ Name = $_.Name; Bytes = $entry }
    }

    Get-ChildItem -LiteralPath $dir -Directory | Sort-Object Name | ForEach-Object {
        if ($_.Name -eq '.git') { return }
        $treeHash = BuildTree $_.FullName
        $entry = ($encoding.GetBytes("40000 $($_.Name)") + ,([byte]0)) + (HexToBytes($treeHash))
        $entries += [PSCustomObject]@{ Name = $_.Name; Bytes = $entry }
    }

    $entries = $entries | Sort-Object Name
    $treeBytes = [byte[]]@()
    foreach ($entry in $entries) {
        $treeBytes += $entry.Bytes
    }
    return WriteObject 'tree' $treeBytes
}

$treeHash = BuildTree $repo
$now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$user = $env:USERNAME
if (-not $user) { $user = 'VSCodeUser' }
$author = "$user <$user@local> $now +0000"
$commitBody = "tree $treeHash`nauthor $author`ncommitter $author`n`nInitial import of Vishnu Diagnostics project`n"
$commitHash = WriteObject 'commit' $encoding.GetBytes($commitBody)
Set-Content -Path (Join-Path $git 'HEAD') -Value 'ref: refs/heads/main' -NoNewline
Set-Content -Path (Join-Path $git 'refs\heads\main') -Value $commitHash -NoNewline
Write-Host "Created commit $commitHash"
