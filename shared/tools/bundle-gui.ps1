param(
    [switch]$NoPause,
    [switch]$NonInteractive
)

$ErrorActionPreference = 'Stop'
try {
    [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
    $OutputEncoding = [Console]::OutputEncoding
} catch {}
$script:RepoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$script:BundleTool = Join-Path $script:RepoRoot 'shared\tools\bundle-html.cjs'
$script:Results = New-Object System.Collections.Generic.List[object]
$script:HadError = $false

function Write-Line([string]$Text) {
    Write-Host $Text
}

function Get-NodePath {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if ($null -eq $cmd) { throw '找不到 node.exe。请先安装 Node.js，或确保 node 在 PATH 中。' }
    return $cmd.Source
}

function Add-Result([bool]$Ok, [string]$Target, [string]$OutputPath, [long]$Size, [string]$Details) {
    $script:Results.Add([pscustomobject]@{
        Ok = $Ok
        Target = $Target
        OutputPath = $OutputPath
        Size = $Size
        Details = $Details
    }) | Out-Null
    if (-not $Ok) { $script:HadError = $true }
}

function Invoke-BundleOne([string]$Target) {
    Write-Line ''
    Write-Line "==> 打包 / Bundling: $Target"
    if (-not (Test-Path -LiteralPath $Target)) {
        $message = "输入路径不存在 / input does not exist: $Target"
        Write-Line "ERROR $message"
        Add-Result $false $Target '' 0 $message
        return
    }
    $fullTarget = [System.IO.Path]::GetFullPath($Target)
    $node = Get-NodePath
    $lines = @(& $node $script:BundleTool $fullTarget 2>&1)
    $code = $LASTEXITCODE
    foreach ($line in $lines) { Write-Host $line }
    $text = ($lines | ForEach-Object { [string]$_ }) -join [Environment]::NewLine
    if ($code -eq 0) {
        $outPath = ''
        $size = 0
        $outMatch = [regex]::Match($text, 'bundle written:\s*(.+)', 'IgnoreCase')
        if ($outMatch.Success) { $outPath = $outMatch.Groups[1].Value.Trim() }
        $sizeMatch = [regex]::Match($text, 'size:\s*(\d+)\s*bytes', 'IgnoreCase')
        if ($sizeMatch.Success) { $size = [long]$sizeMatch.Groups[1].Value }
        if (-not $outPath) { $outPath = '(未解析到输出路径)' }
        Add-Result $true $fullTarget $outPath $size $text
    } else {
        if (-not $text) { $text = "node exited with code $code" }
        Add-Result $false $fullTarget '' 0 $text
    }
}

function Select-TargetInteractive {
    Add-Type -AssemblyName System.Windows.Forms
    Add-Type -AssemblyName System.Drawing
    $folder = New-Object System.Windows.Forms.FolderBrowserDialog
    $folder.Description = '选择要打包成单文件 HTML 的项目文件夹'
    $folder.SelectedPath = $script:RepoRoot
    $folder.ShowNewFolderButton = $false
    $answer = $folder.ShowDialog()
    if ($answer -ne [System.Windows.Forms.DialogResult]::OK) { return $null }
    $selected = $folder.SelectedPath
    $index = Join-Path $selected 'index.html'
    if (Test-Path -LiteralPath $index) { return $selected }
    $htmlFiles = @(Get-ChildItem -LiteralPath $selected -File -Filter '*.html' -ErrorAction SilentlyContinue)
    if ($htmlFiles.Count -gt 0) {
        $open = New-Object System.Windows.Forms.OpenFileDialog
        $open.Title = '该文件夹没有 index.html，请选择入口 HTML 文件'
        $open.InitialDirectory = $selected
        $open.Filter = 'HTML 文件 (*.html;*.htm)|*.html;*.htm|所有文件 (*.*)|*.*'
        $open.FilterIndex = 1
        $open.Multiselect = $false
        $openAnswer = $open.ShowDialog()
        if ($openAnswer -eq [System.Windows.Forms.DialogResult]::OK) { return $open.FileName }
        return $null
    }
    return $selected
}

function Show-SummaryMessage {
    if ($NonInteractive) { return }
    try {
        Add-Type -AssemblyName System.Windows.Forms
        Add-Type -AssemblyName System.Drawing
        if ($script:HadError) {
            $parts = @()
            foreach ($r in $script:Results) {
                if (-not $r.Ok) { $parts += "FAILED: $($r.Target)`r`n$($r.Details)" }
            }
            if ($parts.Count -eq 0) { $parts = @('发生未知错误。') }
            [void][System.Windows.Forms.MessageBox]::Show(($parts -join "`r`n`r`n"), '打包失败 / Bundle failed', 'OK', 'Error')
        } elseif ($script:Results.Count -gt 0) {
            $parts = @()
            foreach ($r in $script:Results) {
                $parts += "输入: $($r.Target)`r`n输出: $($r.OutputPath)`r`n大小: $($r.Size) bytes"
            }
            [void][System.Windows.Forms.MessageBox]::Show(($parts -join "`r`n`r`n"), '打包完成 / Bundle complete', 'OK', 'Information')
        }
    } catch {
        Write-Line "无法显示 MessageBox / unable to show MessageBox: $($_.Exception.Message)"
    }
}

try {
    $targets = @()
    if ($args) { $targets = @($args | Where-Object { $_ -and $_.Trim() }) }
    if ($targets.Count -eq 0) {
        if ($NonInteractive) { throw '非交互模式必须传入至少一个文件夹或 HTML 文件路径。' }
        $chosen = Select-TargetInteractive
        if (-not $chosen) {
            Write-Line '已取消 / cancelled.'
            exit 0
        }
        $targets = @($chosen)
    }

    Write-Line "动作仓库单文件打包器 / Single-file HTML bundler"
    Write-Line "项目根目录 / project root: $script:RepoRoot"
    foreach ($target in $targets) { Invoke-BundleOne $target }

    Write-Line ''
    if ($script:HadError) {
        Write-Line '完成，但有失败项 / completed with errors.'
    } else {
        Write-Line '全部完成 / all bundles completed.'
    }
    Show-SummaryMessage
    if (-not $NoPause -and -not $NonInteractive) {
        [void](Read-Host '按 Enter 关闭窗口 / Press Enter to close')
    }
    if ($script:HadError) { exit 1 }
    exit 0
} catch {
    $message = $_.Exception.Message
    Write-Line "ERROR $message"
    $script:HadError = $true
    if (-not $NonInteractive) {
        try {
            Add-Type -AssemblyName System.Windows.Forms
            [void][System.Windows.Forms.MessageBox]::Show($message, '打包失败 / Bundle failed', 'OK', 'Error')
        } catch {}
    }
    if (-not $NoPause -and -not $NonInteractive) {
        [void](Read-Host '按 Enter 关闭窗口 / Press Enter to close')
    }
    exit 1
}
