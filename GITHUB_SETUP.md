# GitHub Setup Instructions

This guide will help you push the RFP Evaluator KSA project to your GitHub repository.

## Repository URL
**https://github.com/omaroudat/Cursor_RFP.git**

## Option 1: Using Git Command Line (Recommended)

### Step 1: Install Git

If Git is not installed on your system:

1. **Download Git for Windows:**
   - Visit: https://git-scm.com/download/win
   - Download and run the installer
   - Use default settings during installation

2. **Verify Installation:**
   ```powershell
   git --version
   ```

### Step 2: Configure Git (First Time Only)

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 3: Push to GitHub

**Method A: Use the provided script (Easiest)**
```powershell
.\push-to-github.ps1
```

**Method B: Manual commands**
```powershell
# Initialize repository (if not already done)
git init

# Add remote repository
git remote add origin https://github.com/omaroudat/Cursor_RFP.git

# Stage all files
git add .

# Commit changes
git commit -m "Initial commit: RFP Evaluator KSA - Complete application with deployment configs"

# Push to GitHub
git push -u origin main
```

**Note:** If the default branch is `master` instead of `main`, use:
```powershell
git push -u origin master
```

## Option 2: Using GitHub Desktop (Easiest for Beginners)

1. **Download GitHub Desktop:**
   - Visit: https://desktop.github.com/
   - Install and sign in with your GitHub account

2. **Add Repository:**
   - Click "File" → "Add Local Repository"
   - Browse to: `C:\Users\user\Desktop\RFP`
   - Click "Add Repository"

3. **Publish Repository:**
   - Click "Publish repository"
   - Repository name: `Cursor_RFP`
   - Owner: `omaroudat`
   - Make sure "Keep this code private" is unchecked (or checked if you want it private)
   - Click "Publish Repository"

## Option 3: Using VS Code

1. **Open VS Code** in the project folder
2. **Open Source Control** (Ctrl+Shift+G)
3. **Click "Publish to GitHub"** button
4. **Select repository:** `omaroudat/Cursor_RFP`
5. **Choose visibility** (Public/Private)
6. **Click "OK"**

## Authentication

If you encounter authentication errors:

### Personal Access Token (Recommended)

1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token with `repo` scope
3. Use the token as password when pushing

### SSH Key (Alternative)

1. Generate SSH key:
   ```powershell
   ssh-keygen -t ed25519 -C "your.email@example.com"
   ```
2. Add public key to GitHub: Settings → SSH and GPG keys
3. Change remote URL:
   ```powershell
   git remote set-url origin git@github.com:omaroudat/Cursor_RFP.git
   ```

## What Gets Pushed

The following files will be pushed:
- ✅ All source code (`src/`)
- ✅ Configuration files (`package.json`, `tsconfig.json`, etc.)
- ✅ Documentation (`README.md`, `DEPLOYMENT.md`, etc.)
- ✅ Public assets (`public/`)

The following files are **excluded** (via `.gitignore`):
- ❌ `node_modules/` (dependencies)
- ❌ `.env.local` (sensitive API keys)
- ❌ `.next/` (build output)
- ❌ Log files

## After Pushing

1. **Verify on GitHub:**
   - Visit: https://github.com/omaroudat/Cursor_RFP
   - Check that all files are present

2. **Set Repository Description:**
   - Go to repository settings
   - Add description: "RFP Evaluation System for Saudi Arabia - Analyzes Technical Proposals against RFPs with KSA-specific compliance checks"

3. **Add Topics/Tags:**
   - Click on gear icon next to "About"
   - Add topics: `nextjs`, `typescript`, `rfp-evaluator`, `saudi-arabia`, `openai`

## Troubleshooting

### "Repository not found"
- Verify the repository exists at: https://github.com/omaroudat/Cursor_RFP
- Check you have push access
- Ensure you're authenticated

### "Authentication failed"
- Use Personal Access Token instead of password
- Or set up SSH keys

### "Branch 'main' does not exist"
- Create the branch: `git checkout -b main`
- Or push to existing branch: `git push -u origin master`

### "Large files" warning
- The repository should be fine, but if you get warnings about large files, check the Excel files in `public/` folder
- Consider using Git LFS for large files if needed

## Next Steps

After pushing to GitHub:

1. **Clone on HostGator server:**
   ```bash
   git clone https://github.com/omaroudat/Cursor_RFP.git
   cd Cursor_RFP
   ```

2. **Follow deployment guide:**
   - See `DEPLOYMENT.md` for HostGator setup instructions

3. **Set up CI/CD (Optional):**
   - Consider GitHub Actions for automated deployments
   - See GitHub Actions documentation

---

**Need Help?**
- Git Documentation: https://git-scm.com/doc
- GitHub Help: https://docs.github.com
- GitHub Desktop Guide: https://docs.github.com/en/desktop
