$destDir = Join-Path $PSScriptRoot 'ramen.jpg'
New-Item -ItemType Directory -Force -Path $destDir | Out-Null

$assets = 'C:\Users\rikao\.cursor\projects\empty-window\assets'

$files = @(
  @{
    Source = Join-Path $assets 'c__Users_rikao_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_S__13893634-dc755db8-5afd-4405-b3e0-b011250fa945.png'
    Dest   = 'hero-visual.png'
  },
  @{
    Source = Join-Path $assets 'c__Users_rikao_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_S__13885474-3a532127-dad3-4dc2-8d2f-ff1b25fee971.png'
    Dest   = 'teru-teru-bozu.png'
  }
)

foreach ($file in $files) {
  if (Test-Path -LiteralPath $file.Source) {
    Copy-Item -LiteralPath $file.Source -Destination (Join-Path $destDir $file.Dest) -Force
    Write-Output "Copied $($file.Dest)"
  } else {
    Write-Output "Missing $($file.Source)"
  }
}
