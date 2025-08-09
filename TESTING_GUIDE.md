# Flutter CI/CD Bootstrap - Testing Guide

## 🧪 Testing Instructions for New Session

### Prerequisites
1. **Clean Flutter project** (recommended)
2. **Git repository** initialized
3. **Node.js** installed (for running the CLI)

### Test Setup Commands
```bash
# Create clean test environment
flutter create test_flutter_cicd
cd test_flutter_cicd
git init
git add .
git commit -m "initial: Flutter project setup"

# Test the CLI
node /path/to/flutter-cicd-bootstrap/bin/gh-flutter-cicd
```

### Expected Test Flow
```
🚀 Flutter CI/CD Bootstrap

? App name (displayed to users): Test Flutter App
? Bundle ID (com.company.app): com.test.flutterapp  
? GitHub repository (username/repo): testuser/test-flutter-app
? Main branch name: main
? Development branch name: dev
? Self-hosted runner labels: self-hosted,macOS,test-runner
? Include Android configuration? Yes
? Include iOS configuration? Yes

📋 Configuration Summary:
[Shows all entered values]

? Proceed with file copying? Yes

📁 Copying CI/CD files...
📝 Generating your custom setup guide...
🎉 Setup completed successfully!
```

## 📋 File Copy Order & Dependencies

### Critical Copy Order (Dependency Chain)

#### Phase 1: GitHub Actions Foundation
```bash
1. .github/workflows/mobile-ci.yml           # MAIN PIPELINE (must be first)
2. .github/actions/setup-flutter/action.yml  # Required by mobile-ci.yml  
3. .github/actions/setup-ruby-fastlane/action.yml # Required by mobile-ci.yml
```

#### Phase 2: Fastlane Configuration  
```bash
4. fastlane/Appfile                          # App identifiers (used by Fastfile)
5. fastlane/Matchfile                        # Certificate config (used by Fastfile) 
6. fastlane/Fastfile                         # Main lanes (references 4&5)
```

#### Phase 3: Support Files
```bash
7. .githooks/pre-commit                      # Version management hook
8. android/key.properties.example            # Android template
9. FLUTTER_CICD_SETUP.md                     # Generated instructions (LAST)
```

### Dependency Relationships
```yaml
mobile-ci.yml depends on:
  - setup-flutter/action.yml
  - setup-ruby-fastlane/action.yml
  - Fastlane files (indirectly)

Fastfile depends on:
  - Appfile (for app identifiers)
  - Matchfile (for certificates)

Generated guide depends on:
  - All files copied successfully
  - User configuration input
```

## ✅ Verification Checklist

### After CLI Execution, Verify:

#### Files Created:
- [ ] `.github/workflows/mobile-ci.yml` exists
- [ ] `.github/actions/setup-flutter/action.yml` exists  
- [ ] `.github/actions/setup-ruby-fastlane/action.yml` exists
- [ ] `fastlane/Fastfile` exists
- [ ] `fastlane/Appfile` exists
- [ ] `fastlane/Matchfile` exists
- [ ] `.githooks/pre-commit` exists and is executable
- [ ] `android/key.properties.example` exists
- [ ] `FLUTTER_CICD_SETUP.md` generated with your config

#### Content Validation:
- [ ] `mobile-ci.yml` contains valid YAML syntax
- [ ] Action files contain proper GitHub Actions syntax
- [ ] Fastfile contains Ruby syntax (lanes defined)
- [ ] Generated guide contains your specific app name/bundle ID
- [ ] Git hook has execute permissions (755)

#### GitHub Actions Syntax Check:
```bash
# Install act (GitHub Actions local runner) for validation
# brew install act  # macOS
# Or download from: https://github.com/nektos/act

# Validate workflow syntax
act --dry-run
```

## 🔧 Testing Different Scenarios

### Scenario 1: Clean Project (Recommended)
```bash
flutter create test_clean
cd test_clean
git init && git add . && git commit -m "initial commit"
# Run CLI - should work perfectly
```

### Scenario 2: Existing CI/CD Project
```bash
# In project that already has .github/workflows/
# CLI should warn about file overwrites
# User should see conflict warnings
```

### Scenario 3: Invalid Flutter Project
```bash
mkdir fake_project
cd fake_project
# Run CLI - should fail pre-flight checks
```

### Scenario 4: Dirty Git State
```bash
# In Flutter project with uncommitted changes
echo "test" >> README.md
# Run CLI - should warn about uncommitted changes
```

## 🐛 Expected Warnings & Errors

### Normal Warnings (Expected):
```
⚠️  Warning: You have uncommitted changes. Consider committing them first.
⚠️  Warning: The following files will be overwritten:
    .github/workflows/mobile-ci.yml
⚠️  Warning: GitHub CLI not found. You'll need to set up secrets manually.
```

### Error Conditions (Should Fail):
```
❌ Pre-flight check failed: Not a Flutter project (pubspec.yaml not found)
❌ Pre-flight check failed: Flutter CLI not found. Please install Flutter first.
❌ Setup failed: Template directory not found
```

## 📱 Mobile Workflow Files - Critical Order

### Workflow Execution Dependencies:
```yaml
Jobs run in this order:
1. should-deploy (always first - determines if others run)
2. quality (depends: should-deploy success)
3. android-build & ios-build (parallel, depends: quality success)  
4. version (depends: at least one build success)
5. summary (depends: all jobs, always runs for reporting)
```

### File Load Order in Runner:
```bash
1. mobile-ci.yml loads first
2. mobile-ci.yml calls setup-flutter/action.yml
3. mobile-ci.yml calls setup-ruby-fastlane/action.yml  
4. Fastlane step loads Fastfile
5. Fastfile references Appfile and Matchfile
6. Git hooks activate on commit operations
```

## 🚨 Critical Test Points

### Must Work:
- [ ] YAML syntax validation passes
- [ ] All referenced action files exist
- [ ] Fastlane configuration is valid Ruby
- [ ] Generated guide contains user's specific values
- [ ] File permissions set correctly (git hook executable)

### Must Warn Appropriately:
- [ ] Existing files will be overwritten
- [ ] Uncommitted git changes present
- [ ] Missing optional tools (GitHub CLI)

### Must Fail Safely:
- [ ] Not a Flutter project
- [ ] Missing Flutter CLI
- [ ] Invalid user inputs (bundle ID format)

## 📊 Success Criteria

### Successful Test Run Should:
1. ✅ Complete without errors
2. ✅ Copy all 9 critical files
3. ✅ Generate custom setup guide
4. ✅ Show appropriate warnings
5. ✅ Create executable git hook
6. ✅ Preserve existing git history
7. ✅ Show next steps clearly

### Generated Setup Guide Should Include:
1. ✅ User's exact app name and bundle ID
2. ✅ Specific Android configuration steps
3. ✅ Specific iOS configuration steps  
4. ✅ GitHub repository-specific URLs
5. ✅ Branch-specific instructions
6. ✅ Runner-specific labels

## 🔄 Test Commands Summary

```bash
# Full test sequence
flutter create test_app_name
cd test_app_name  
git init
git add .
git commit -m "initial: Flutter project"

# Run the CLI tool
node /full/path/to/flutter-cicd-bootstrap/bin/gh-flutter-cicd

# Verify results
ls -la .github/workflows/
ls -la .github/actions/
ls -la fastlane/
ls -la .githooks/
cat FLUTTER_CICD_SETUP.md

# Test workflow syntax (if act installed)
act --dry-run
```

---

**Ready for Testing**: The system is prepared for testing in a new session with a different Flutter project. Follow this guide to validate all functionality works correctly.