# PowerShell script to push project to GitHub
# Run this script after installing Git

Write-Host "🚀 Pushing RFP Evaluator to GitHub..." -ForegroundColor Green
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Or use GitHub Desktop: https://desktop.github.com/" -ForegroundColor Yellow
    exit 1
}

# Check if repository is initialized
if (-not (Test-Path .git)) {
    Write-Host "📦 Initializing Git repository..." -ForegroundColor Cyan
    git init
    Write-Host "✅ Repository initialized" -ForegroundColor Green
} else {
    Write-Host "✅ Git repository already initialized" -ForegroundColor Green
}

# Check if remote exists
$remoteExists = git remote get-url origin 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "🔗 Adding GitHub remote..." -ForegroundColor Cyan
    git remote add origin https://github.com/omaroudat/Cursor_RFP.git
    Write-Host "✅ Remote added" -ForegroundColor Green
} else {
    Write-Host "✅ Remote already configured: $remoteExists" -ForegroundColor Green
    # Update remote URL in case it changed
    git remote set-url origin https://github.com/omaroudat/Cursor_RFP.git
}

# Stage all files
Write-Host ""
Write-Host "📝 Staging files..." -ForegroundColor Cyan
git add .

# Check if there are changes to commit
$status = git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host "ℹ️  No changes to commit" -ForegroundColor Yellow
} else {
    Write-Host "✅ Files staged" -ForegroundColor Green
    
    # Commit changes
    Write-Host ""
    Write-Host "💾 Committing changes..." -ForegroundColor Cyan
    $commitMessage = "Initial commit: RFP Evaluator KSA - Complete application with deployment configs"
    git commit -m $commitMessage
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Changes committed" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Commit failed or no changes to commit" -ForegroundColor Yellow
    }
}

# Push to GitHub
Write-Host ""
Write-Host "📤 Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "   Repository: https://github.com/omaroudat/Cursor_RFP.git" -ForegroundColor Gray
Write-Host ""

# Try to push to main branch first, then master
$branches = @("main", "master")
$pushed = $false

foreach ($branch in $branches) {
    try {
        git branch --show-current 2>$null | Out-Null
        $currentBranch = git branch --show-current 2>$null
        if ($currentBranch) {
            Write-Host "📤 Pushing to branch: $currentBranch" -ForegroundColor Cyan
            git push -u origin $currentBranch
            if ($LASTEXITCODE -eq 0) {
                Write-Host ""
                Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
                Write-Host "   View your repository at: https://github.com/omaroudat/Cursor_RFP" -ForegroundColor Cyan
                $pushed = $true
                break
            }
        }
    } catch {
        continue
    }
}

if (-not $pushed) {
    # Try to create and push main branch
    Write-Host "📤 Creating and pushing main branch..." -ForegroundColor Cyan
    git checkout -b main 2>$null
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
        Write-Host "   View your repository at: https://github.com/omaroudat/Cursor_RFP" -ForegroundColor Cyan
    } else {
        Write-Host ""
        Write-Host "⚠️  Push failed. You may need to:" -ForegroundColor Yellow
        Write-Host "   1. Authenticate with GitHub (use GitHub Desktop or configure Git credentials)" -ForegroundColor Yellow
        Write-Host "   2. Check if the repository exists and you have push access" -ForegroundColor Yellow
        Write-Host "   3. Run manually: git push -u origin main" -ForegroundColor Yellow
    }
}

Write-Host ""
