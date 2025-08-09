# Flutter CI/CD Bootstrap System - Complete Documentation

## 🎯 System Overview

This Flutter CI/CD Bootstrap system provides a **safe, one-command setup** for complete Flutter mobile CI/CD pipelines. It copies proven, production-ready configurations from the giderx project without making any automatic modifications to your existing code.

### Core Philosophy: **Copy & Guide, Don't Modify**
- ✅ **Copy all necessary files** safely
- ✅ **Generate detailed instructions** for manual configuration  
- ✅ **Provide safety checks** to prevent data loss
- ❌ **Never automatically modify** existing project files
- ❌ **Never make assumptions** about project structure

## 🏗️ System Architecture

### Component Structure
```
flutter-cicd-bootstrap/
├── bin/                          # CLI Entry Point
│   └── gh-flutter-cicd          # Main executable (Node.js)
├── lib/                         # Core Logic
│   ├── pre-flight-check.js      # Safety validation system
│   ├── file-copier.js           # Safe file copying operations
│   └── guide-generator.js       # Custom setup guide generator
├── templates/                   # Source files to copy
│   ├── github/                  # GitHub Actions workflows & actions
│   ├── fastlane/               # Fastlane configuration files
│   ├── githooks/               # Git hooks for version management
│   └── android/                # Android template files
└── package.json                # NPM configuration
```

### Data Flow
```
User Input → Pre-flight Checks → File Copying → Guide Generation → Instructions
     ↓              ↓                 ↓              ↓               ↓
Configuration  Validation      Safe Copy      Custom Guide    Manual Setup
```

## 🔧 Technical Components

### 1. Pre-flight Safety System (`pre-flight-check.js`)

**Purpose**: Prevent data loss and validate environment
**Safety Checks**:
- ✅ Confirms Flutter project (checks `pubspec.yaml`)
- ✅ Validates git repository status
- ✅ Detects existing CI/CD files that would be overwritten
- ✅ Checks Flutter CLI availability
- ✅ Warns about uncommitted changes
- ✅ Validates GitHub CLI presence (optional)

**Error Handling**:
- Hard failures for missing requirements
- Warnings for potential conflicts
- Clear error messages with solutions

### 2. File Copying System (`file-copier.js`)

**Purpose**: Safely copy all CI/CD files with fallback strategies
**Copy Strategy**:
1. **Primary**: Copy from templates/ directory
2. **Fallback**: Copy from current working project (our giderx setup)
3. **Safety**: Ensure directories exist before copying
4. **Permissions**: Set executable permissions on git hooks

**Files Copied**:
```yaml
GitHub Actions:
  - .github/workflows/mobile-ci.yml    # Main CI/CD pipeline
  - .github/actions/setup-flutter/     # Flutter setup action
  - .github/actions/setup-ruby-fastlane/ # Ruby/Fastlane setup action

Fastlane:
  - fastlane/Fastfile                  # Build and deploy lanes
  - fastlane/Appfile                   # App identifiers  
  - fastlane/Matchfile                 # Certificate management

Git Hooks:
  - .githooks/pre-commit               # Version conflict prevention

Templates:
  - android/key.properties.example     # Android signing template
```

### 3. Guide Generation System (`guide-generator.js`)

**Purpose**: Generate comprehensive, personalized setup instructions
**Dynamic Elements**:
- User-specific app name, bundle ID, repository
- Branch names and runner configuration
- Platform-specific instructions (Android/iOS)
- Exact file paths and code snippets
- GitHub secrets with correct naming

**Generated Guide Sections**:
1. Configuration summary
2. Android setup (bundle ID, package structure, keystore)
3. iOS setup (Xcode project, Info.plist, Fastlane)
4. GitHub secrets and variables
5. Self-hosted runner requirements
6. Testing instructions
7. Troubleshooting guide

## 📱 Mobile CI/CD Pipeline Architecture

### Workflow Structure (`mobile-ci.yml`)
```mermaid
graph TD
    A[Push/PR] --> B[Should Deploy Check]
    B --> C[Quality Checks]
    C --> D[Android Build]
    C --> E[iOS Build] 
    D --> F[Version Management]
    E --> F
    F --> G[Pipeline Summary]
    
    D --> H[Android Deploy]
    E --> I[iOS Deploy]
```

### Job Dependencies
1. **should-deploy** → Determines if workflow should run
2. **quality** → Code quality checks (format, analyze, test)
3. **android-build** → Android AAB build + Play Store deploy
4. **ios-build** → iOS IPA build + TestFlight deploy
5. **version** → Version management (only if builds succeed)
6. **summary** → Results summary and reporting

### Deployment Logic
```yaml
Deployment Triggers:
  - Main/Dev branches: Always deploy
  - Feature branches: Only with 'deploy:' prefix + whitelisted user
  - Manual trigger: workflow_dispatch with deploy option
  - Version override: 'v1.2.3:' prefix forces specific version

Security Controls:
  - DEPLOY_WHITELIST_USERS variable for authorized users
  - github.actor validation for deploy: commits
  - Environment-based secrets (production/development/staging)
```

### Version Management System
```yaml
Version Format: "major.minor.patch+buildNumber"
Build Number: major*100 + minor*10 + patch
Auto-increment: Patch version on main/dev pushes
Manual override: v1.2.3: commit prefix
Conflict resolution: Pre-commit hook auto-resolves
```

## 🛡️ Safety & Security Features

### Pre-deployment Safety
- Git status validation
- Uncommitted changes warning  
- File conflict detection
- Flutter project validation

### Runtime Safety
- Atomic file operations
- Directory structure validation
- Permission setting for executables
- Error recovery with clear messages

### Security Controls
- Deployment whitelist validation
- Branch-based environment secrets
- Commit message security checks
- No hardcoded credentials

## 🧪 Testing Strategy

### Manual Testing Checklist
1. **Clean Flutter Project Test**
   ```bash
   flutter create test_app
   cd test_app
   # Run CLI and verify all files copied
   ```

2. **Existing Project Test**
   ```bash
   cd existing_flutter_project
   # Should warn about conflicts
   # Should backup/preserve existing files
   ```

3. **Invalid Project Test**
   ```bash
   cd non_flutter_directory
   # Should fail pre-flight checks
   ```

4. **Configuration Validation**
   ```bash
   # Test invalid bundle IDs
   # Test invalid repository names
   # Test various branch naming conventions
   ```

### Expected Outputs
- All template files successfully copied
- Custom `FLUTTER_CICD_SETUP.md` generated
- No errors in console output
- Appropriate warnings for conflicts

## 📋 File Order & Dependencies

### Critical File Dependencies
```yaml
Required First:
  1. .github/workflows/mobile-ci.yml      # Main pipeline
  2. .github/actions/setup-flutter/       # Flutter setup dependency
  3. .github/actions/setup-ruby-fastlane/ # Ruby setup dependency

Fastlane Configuration:
  4. fastlane/Fastfile                    # Build/deploy logic
  5. fastlane/Appfile                     # App identifiers
  6. fastlane/Matchfile                   # Certificate management

Support Files:
  7. .githooks/pre-commit                 # Version management
  8. android/key.properties.example       # Android template
  9. FLUTTER_CICD_SETUP.md               # Generated guide
```

### Installation Order
1. **Copy GitHub Actions** (workflows + actions)
2. **Copy Fastlane configuration**
3. **Copy git hooks** + set permissions
4. **Copy platform templates**
5. **Generate setup guide**

## 🔄 Workflow Files Order & Structure

### Primary Workflow: `mobile-ci.yml`
**Dependencies**: 
- `setup-flutter/action.yml`
- `setup-ruby-fastlane/action.yml`

**Job Execution Order**:
1. `should-deploy` (conditional check)
2. `quality` (depends on should-deploy)
3. `android-build` + `ios-build` (parallel, depend on quality)
4. `version` (depends on build jobs, runs only if at least one succeeds)
5. `summary` (depends on all, runs always for reporting)

### Action Files Structure:
```yaml
.github/actions/setup-flutter/
├── action.yml              # Flutter setup action
└── (no additional files)

.github/actions/setup-ruby-fastlane/  
├── action.yml              # Ruby/Fastlane setup action
└── (no additional files)
```

### Fastlane Files Order:
```yaml
Load Order:
1. Fastfile     # Main configuration (references Appfile/Matchfile)
2. Appfile      # App identifiers (used by Fastfile)
3. Matchfile    # Certificate config (used by Fastfile)
```

## 🚨 Critical Warnings & Limitations

### What This Tool Does NOT Do:
❌ **Modify existing code** (Android Gradle, iOS Xcode projects)  
❌ **Create GitHub secrets** automatically  
❌ **Set up Apple/Google developer accounts**  
❌ **Generate certificates/keystores**  
❌ **Configure self-hosted runners**  

### Manual Steps Still Required:
✅ **Android**: Update bundle ID in `build.gradle.kts` and `AndroidManifest.xml`  
✅ **iOS**: Update bundle identifier in Xcode project and `Info.plist`  
✅ **Certificates**: Generate keystores, certificates, API keys  
✅ **Secrets**: Configure all GitHub secrets and variables  
✅ **Runner**: Set up and configure self-hosted macOS runner  

### Potential Issues:
- Existing CI/CD files will be overwritten (warned before execution)
- Custom build configurations may need adjustment
- Platform-specific dependencies must be installed manually
- Certificate/keystore setup requires external tool knowledge

## 📞 Support & Troubleshooting

### Common Issues:
1. **"Not a Flutter project"** → Run from Flutter project root
2. **"Files will be overwritten"** → Review warnings, backup manually
3. **"Flutter CLI not found"** → Install Flutter SDK
4. **Build failures after setup** → Check generated setup guide

### Testing in Another Session:
1. Create clean Flutter project: `flutter create test_project`
2. CD into project: `cd test_project`  
3. Run CLI tool: `gh flutter-cicd init` or `node /path/to/bin/gh-flutter-cicd`
4. Follow generated `FLUTTER_CICD_SETUP.md`
5. Test basic workflow: `git commit -m "deploy: test setup"`

---

**System Status**: Production-ready for copying files and generating instructions  
**Next Phase**: User testing and feedback integration  
**Maintenance**: Update templates when source project (giderx) evolves