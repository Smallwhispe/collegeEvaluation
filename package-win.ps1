$ErrorActionPreference = "Stop"

function Require-Command($name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    throw "Missing command '$name'. Please install JDK 17+ (with jpackage) and ensure it's in PATH."
  }
}

Write-Host "== Building backend (includes frontend build) ==" -ForegroundColor Cyan
# No longer requiring global mvn/npm as we use local ones
# Require-Command "mvn"

Write-Host "== Building frontend dist ==" -ForegroundColor Cyan
Push-Location "$PSScriptRoot\frontend"
try {
  # Use local node and npm
  $nodeDir = Join-Path $PSScriptRoot "frontend\node"
  $env:Path = "$nodeDir;" + $env:Path
  
  # Use a project-local npm cache
  $env:npm_config_cache = (Join-Path $PSScriptRoot ".npm-cache")
  
  Write-Host "Using node from: $(Get-Command node | Select-Object -ExpandProperty Source)"
  
  if (-not (Test-Path "node_modules")) {
    npm install --no-audit --no-fund
  }
  npm run build
} finally {
  Pop-Location
}

Write-Host "== Building backend jar (will embed frontend dist) ==" -ForegroundColor Cyan
Push-Location "$PSScriptRoot\backend"
try {
  # Use maven wrapper and a project-local repository to make it truly portable
  $localRepo = Join-Path $PSScriptRoot ".m2-repo"
  .\mvnw.cmd -DskipTests package "-Dmaven.repo.local=$localRepo"
} finally {
  Pop-Location
}

Write-Host "== Packaging into Windows .exe with jpackage ==" -ForegroundColor Cyan
Require-Command "jpackage"

$distDir = Join-Path $PSScriptRoot "dist"
if (Test-Path $distDir) { Remove-Item -Recurse -Force $distDir }
New-Item -ItemType Directory -Path $distDir | Out-Null

$jarDir = Join-Path $PSScriptRoot "backend\target"
$jar = Join-Path $jarDir "college-eval.jar"
if (-not (Test-Path $jar)) {
  throw "Expected jar not found: $jar"
}

# NOTE: app-image does NOT require WiX and still contains a runnable .exe (portable folder).
# Output: dist\CollegeEval\CollegeEval.exe
jpackage `
  --type app-image `
  --name "CollegeEval" `
  --app-version "0.0.1" `
  --input $jarDir `
  --main-jar "college-eval.jar" `
  --dest $distDir `
  --win-console

Write-Host ""
Write-Host "Done. Output is under: $distDir" -ForegroundColor Green
Write-Host "Run: $distDir\CollegeEval\CollegeEval.exe" -ForegroundColor Green

