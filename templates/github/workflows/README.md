# 📱 GitHub Actions Workflows for giderx Mobile

## 🗂️ Workflow Files Overview

This directory contains GitHub Actions workflows for automated CI/CD of the giderx mobile application. The workflows are organized in a modular structure for better maintainability.

## 📋 Active Workflows

### Core Reusable Workflows (Building Blocks)
These workflows are not triggered directly but are called by other workflows:

| Workflow | Purpose | Called By |
|----------|---------|-----------|
| **`ios-build-deploy.yml`** | Reusable iOS build and TestFlight deployment | mobile-pipeline, dev-deploy, production-release |
| **`android-build-deploy.yml`** | Reusable Android AAB build and Play Store prep | mobile-pipeline, dev-deploy, production-release |

### Main Orchestrator Workflows

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| **`mobile-pipeline.yml`** | • Manual<br>• Push to main<br>• Pull requests | Main CI/CD pipeline that coordinates both iOS and Android builds |
| **`dev-deploy.yml`** | • Push to dev/develop | Automatic deployment for development branch with non-blocking quality checks |
| **`production-release.yml`** | • Manual only | Production releases with strict quality gates, versioning, and GitHub releases |

### Utility Workflows

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| **`ios-certificates-setup.yml`** | • Manual only | Manage iOS certificates and provisioning profiles |
| **`smart-versioning-example.yml`** | • Manual only | Demo/test smart versioning system (not for production) |

## 🚀 Quick Start Guide

### For Daily Development
```bash
# Automatic: Push to dev branch triggers dev-deploy.yml
git push origin dev

# Manual: Run specific platform build
gh workflow run mobile-pipeline.yml \
  -f platform=ios \
  -f build_type=development
```

### For Production Release
```bash
# Create a production release with version bump
gh workflow run production-release.yml \
  -f version_bump=minor \
  -f release_ios=true \
  -f release_android=true \
  -f release_notes="Bug fixes and improvements"
```

### For iOS Certificate Management
```bash
# Initial setup on new machine
gh workflow run ios-certificates-setup.yml \
  -f action=initial_setup

# Update provisioning profiles only
gh workflow run ios-certificates-setup.yml \
  -f action=update_profiles
```

## 📊 Workflow Dependencies

```
┌─────────────────────────┐
│   mobile-pipeline.yml   │ ◄── Main Entry Point
└────────┬────────────────┘
         │ calls
    ┌────▼────────────┬─────────────┐
    │ ios-build-      │ android-    │
    │ deploy.yml      │ build-      │
    │                 │ deploy.yml  │
    └─────────────────┴─────────────┘

┌─────────────────────────┐
│    dev-deploy.yml       │ ◄── Auto-triggered on dev push
└────────┬────────────────┘
         │ calls
    ┌────▼────────────┬─────────────┐
    │ ios-build-      │ android-    │
    │ deploy.yml      │ build-      │
    └─────────────────┴─────────────┘

┌─────────────────────────┐
│ production-release.yml  │ ◄── Manual production releases
└────────┬────────────────┘
         │ calls
    ┌────▼────────────┬─────────────┐
    │ ios-build-      │ android-    │
    │ deploy.yml      │ build-      │
    └─────────────────┴─────────────┘
```

## 🔧 Configuration

### Required GitHub Secrets

#### iOS Secrets
- `MATCH_GIT_URL` - URL to Match certificates repository
- `MATCH_GIT_BRANCH` - Branch for Match certificates
- `MATCH_PASSWORD` - Password for Match encryption
- `ASC_KEY_ID` - App Store Connect API Key ID
- `ASC_ISSUER_ID` - App Store Connect Issuer ID
- `ASC_KEY_P8_BASE64` - App Store Connect P8 key (base64)
- `GIDERX_BUNDLE_ID` - iOS Bundle ID
- `APPLE_ID` - Apple ID email
- `FASTLANE_TEAM_ID` - Apple Developer Team ID

#### Android Secrets
- `GOOGLE_PLAY_JSON_KEY` - Google Play service account JSON (base64)
- `ANDROID_KEYSTORE_BASE64` - Android keystore file (base64)
- `KEYSTORE_PASSWORD` - Keystore password
- `KEY_PASSWORD` - Key password
- `KEY_ALIAS` - Key alias name

## 📈 Workflow Features

### Quality Gates
- **Development**: Non-blocking quality checks (warnings allowed)
- **Production**: Strict quality gates (all must pass)
  - Flutter analyze (no issues)
  - Flutter test (all passing)
  - Dart format (properly formatted)

### Version Management
- Automatic version bumping based on commit messages
- Branch-specific version formats
- Build number calculation: `(major * 10000) + (minor * 100) + patch`

### Artifact Management
- IPA files for iOS
- AAB files for Android
- Retention: 7 days for dev, 30 days for production
- Automatic compression settings

## 🏷️ Version Strategy

| Branch | Version Format | Example |
|--------|---------------|---------|
| main | `X.Y.Z+BUILD` | `1.0.0+10000` |
| dev | `X.Y.Z-dev.BUILD.COMMIT` | `1.0.0-dev.42.abc123` |
| feature/* | `X.Y.Z-FEATURE.BUILD` | `1.0.0-auth.5` |
| release/* | `X.Y.Z-rc.N` | `1.0.0-rc.2` |
| hotfix/* | `X.Y.Z-hotfix.N` | `1.0.1-hotfix.1` |

## 📝 Maintenance Notes

### Adding New Workflows
1. Consider if it should be reusable (called by others)
2. Follow naming convention: `purpose-action.yml`
3. Update this README with the new workflow
4. Test on a feature branch first

### Debugging Workflows
1. Check workflow run logs in GitHub Actions tab
2. Use `workflow_dispatch` for manual testing
3. Add `debug: true` to problem steps
4. Check runner availability and labels

### Performance Tips
- Use `paths` filters to avoid unnecessary runs
- Cache dependencies when possible
- Run iOS and Android in parallel when appropriate
- Use conditional steps to skip unnecessary work

## 🔗 Related Documentation
- [Fastlane Documentation](https://docs.fastlane.tools)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Flutter CI/CD Best Practices](https://flutter.dev/docs/deployment/cd)

---

*Last Updated: December 2024*
*Maintained by: giderx Development Team*