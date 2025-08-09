const fs = require('fs-extra');
const path = require('path');

async function generateSetupGuide(config) {
  const guide = generateGuideContent(config);
  await fs.writeFile('FLUTTER_CICD_SETUP.md', guide, 'utf8');
  console.log('  📝 Generated: FLUTTER_CICD_SETUP.md');
}

function generateGuideContent(config) {
  const bundleIdPath = config.bundleId.replace(/\./g, '/');
  const bundleIdParts = config.bundleId.split('.');
  const appNameLower = config.appName.toLowerCase().replace(/[^a-z0-9]/g, '');
  
  return `# ${config.appName} - CI/CD Setup Guide

This guide will help you configure CI/CD for **${config.appName}** with the following configuration:

- **App Name**: ${config.appName}
- **Bundle ID**: ${config.bundleId}
- **GitHub Repository**: ${config.githubRepo}
- **Main Branch**: ${config.mainBranch}
- **Dev Branch**: ${config.devBranch}
- **Runner Labels**: ${config.runnerLabels}
- **Android**: ${config.includeAndroid ? '✅ Enabled' : '❌ Disabled'}
- **iOS**: ${config.includeiOS ? '✅ Enabled' : '❌ Disabled'}

## 🚨 CRITICAL: Manual Configuration Required

**The bootstrap tool has copied all CI/CD files, but YOU MUST manually configure the following:**

${config.includeAndroid ? `
## 📱 Android Configuration

### 1. Update Android Bundle ID

#### Edit \`android/app/build.gradle.kts\`:
\`\`\`kotlin
android {
    namespace = "${config.bundleId}"          // Line ~18
    
    defaultConfig {
        applicationId = "${config.bundleId}"  // Line ~44
        // ... rest unchanged
    }
}
\`\`\`

#### Edit \`android/app/src/main/AndroidManifest.xml\`:
\`\`\`xml
<application
    android:label="${config.appName}"         <!-- Update app name -->
    android:name="\${applicationName}"
    android:icon="@mipmap/ic_launcher">
    <!-- ... rest unchanged -->
</application>
\`\`\`

### 2. Update Android Package Structure

#### Create New Directory Structure:
\`\`\`bash
# Create new package directory
mkdir -p android/app/src/main/kotlin/${bundleIdPath}

# Move MainActivity.kt to new location  
mv android/app/src/main/kotlin/com/giderx/app/MainActivity.kt \\
   android/app/src/main/kotlin/${bundleIdPath}/MainActivity.kt

# Remove old directory structure
rm -rf android/app/src/main/kotlin/com/giderx/
\`\`\`

#### Edit \`MainActivity.kt\`:
\`\`\`kotlin
package ${config.bundleId}

import io.flutter.embedding.android.FlutterActivity

class MainActivity: FlutterActivity() {
}
\`\`\`

### 3. Generate Android Keystore
\`\`\`bash
cd android
keytool -genkey -v -keystore ${appNameLower}.keystore \\
        -alias ${appNameLower} \\
        -keyalg RSA -keysize 2048 -validity 10000
\`\`\`

**Store keystore password securely!**

### 4. Create key.properties
\`\`\`bash
cd android
cp key.properties.example key.properties
\`\`\`

Edit \`android/key.properties\`:
\`\`\`properties
storePassword=YOUR_KEYSTORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD  
keyAlias=${appNameLower}
storeFile=${appNameLower}.keystore
\`\`\`

**⚠️ NEVER commit key.properties to git!**
` : ''}

${config.includeiOS ? `
## 🍎 iOS Configuration

### 1. Update iOS Bundle Identifier

#### Edit \`ios/Runner/Info.plist\`:
\`\`\`xml
<key>CFBundleDisplayName</key>
<string>${config.appName}</string>           <!-- Update display name -->

<key>CFBundleName</key>  
<string>${appNameLower}</string>             <!-- Update bundle name -->
\`\`\`

### 2. Update Xcode Project
\`\`\`bash
# Open Xcode project
open ios/Runner.xcworkspace
\`\`\`

**In Xcode:**
1. Select **Runner** project in navigator
2. Select **Runner** target  
3. Go to **General** tab
4. Update **Bundle Identifier** to: \`${config.bundleId}\`
5. Update **Display Name** to: \`${config.appName}\`
6. **Save and close Xcode**

### 3. Update Fastlane Configuration

#### Edit \`fastlane/Appfile\`:
\`\`\`ruby
app_identifier("${config.bundleId}")
apple_id("YOUR_APPLE_ID_EMAIL")
team_id("YOUR_TEAM_ID")

# For more information about the Appfile, see:
# https://docs.fastlane.tools/advanced/#appfile
\`\`\`

#### Edit \`fastlane/Matchfile\`:
\`\`\`ruby
git_url("YOUR_CERTIFICATES_REPO_URL")
storage_mode("git")
type("development") # The default type, can be: appstore, adhoc, development, enterprise
app_identifier(["${config.bundleId}"])
username("YOUR_APPLE_ID_EMAIL")
\`\`\`
` : ''}

## 🔐 GitHub Secrets & Variables Setup

### Repository Variables
Go to: \`https://github.com/${config.githubRepo}/settings/variables/actions\`

**Create these variables:**
\`\`\`yaml
DEPLOY_WHITELIST_USERS: "YOUR_GITHUB_USERNAME"  # Users who can force deploy
VERSION_MAJOR: "1"                               # Current major version
VERSION_MINOR: "0"                               # Current minor version  
VERSION_PATCH: "0"                               # Current patch version
\`\`\`

${config.includeAndroid ? `
### Android Secrets
Go to: \`https://github.com/${config.githubRepo}/settings/secrets/actions\`

**Create these secrets:**
\`\`\`yaml
# Google Play Console
GOOGLE_PLAY_JSON_KEY: |
  {
    "type": "service_account",
    "project_id": "...",
    ...your complete service account JSON...
  }

# Android Keystore (base64 encoded)
ANDROID_KEYSTORE_BASE64: "..." # Run: base64 -i ${appNameLower}.keystore | tr -d '\\n'
KEYSTORE_PASSWORD: "your_keystore_password"
KEY_PASSWORD: "your_key_password"  
KEY_ALIAS: "${appNameLower}"
\`\`\`

#### How to get Google Play Console JSON:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create project or select existing
3. Enable Google Play Developer API
4. Create Service Account
5. Generate JSON key
6. Add service account to Play Console with proper permissions
` : ''}

${config.includeiOS ? `
### iOS Secrets  
Go to: \`https://github.com/${config.githubRepo}/settings/secrets/actions\`

**Create these secrets:**
\`\`\`yaml
# App Store Connect API
ASC_KEY_ID: "YOUR_API_KEY_ID"
ASC_ISSUER_ID: "YOUR_ISSUER_ID" 
ASC_KEY_P8_BASE64: "..." # Run: base64 -i AuthKey_XXXXXXXXXX.p8 | tr -d '\\n'

# Certificate Management (Match)
MATCH_GIT_URL: "git@github.com:youruser/certificates.git"
MATCH_PASSWORD: "your_match_encryption_password"
MATCH_GIT_BRANCH: "${config.bundleId.replace(/\./g, '-')}-profiles"

# App Configuration
GIDERX_BUNDLE_ID: "${config.bundleId}"
FASTLANE_TEAM_ID: "YOUR_APPLE_TEAM_ID"
APPLE_ID: "your-apple-id@email.com"
\`\`\`

#### How to get App Store Connect API Key:
1. Go to [App Store Connect](https://appstoreconnect.apple.com/)  
2. Users and Access → Keys → App Store Connect API
3. Generate new key with Admin role
4. Download .p8 file 
5. Note Key ID and Issuer ID
` : ''}

## 🏃‍♂️ Self-Hosted Runner Setup

Your workflow is configured for: \`${config.runnerLabels}\`

### Runner Requirements:
- **macOS** (for iOS builds)
- **Flutter SDK** ≥3.32.8
- **Xcode** (for iOS)
- **Android SDK** (for Android)
- **Ruby** ≥3.0 with Bundler and Fastlane
- **GitHub Actions Runner** registered

### Verify Runner Setup:
\`\`\`bash
# Check Flutter
flutter --version
flutter doctor

# Check Ruby/Fastlane  
ruby --version
bundle --version
gem list fastlane

# Check Xcode (macOS only)
xcodebuild -version

# Check Android SDK
\$ANDROID_HOME/tools/bin/sdkmanager --list
\`\`\`

## 🚀 Testing Your Setup

### 1. Enable Git Hooks
\`\`\`bash
git config core.hooksPath .githooks
\`\`\`

### 2. Test Deployment
\`\`\`bash
# Add your username to whitelist first!
git add .
git commit -m "deploy: test CI/CD setup"
git push origin ${config.devBranch}
\`\`\`

### 3. Monitor Workflow
- Go to: \`https://github.com/${config.githubRepo}/actions\`
- Watch your workflow run
- Check for any errors in logs

## 📝 Commit Prefixes

| Prefix | Example | Behavior |
|--------|---------|----------|
| **\`deploy:\`** | \`deploy: add new feature\` | Triggers CI/CD on feature branches (if you're in whitelist) |
| **\`nodeploy:\`** | \`nodeploy: work in progress\` | **Skips all CI/CD workflows** |
| **\`v1.2.3:\`** | \`v1.2.3: force specific version\` | Sets exact version & triggers CI/CD |
| **\`[skip ci]\`** | \`fix: typo [skip ci]\` | Skips CI/CD (anywhere in message) |

### Branch Behavior:
- **\`${config.mainBranch}\`/\`${config.devBranch}\`** → Automatic CI/CD
- **Feature branches** → Only with \`deploy:\` prefix (and whitelist)

## 🔧 Troubleshooting

### Version Conflicts
\`\`\`bash
# Reset git hooks if needed
git config core.hooksPath .githooks
chmod +x .githooks/pre-commit
\`\`\`

### Build Failures
1. Check runner logs in GitHub Actions
2. Verify all secrets are set correctly
3. Check Flutter/Xcode/Android SDK versions
4. Ensure certificate/keystore access

### Deployment Issues
1. Verify App Store Connect/Play Console setup
2. Check API key permissions
3. Ensure apps are created in stores
4. Verify bundle IDs match everywhere

## 📚 Additional Resources

- [Flutter CI/CD Best Practices](https://docs.flutter.dev/deployment/cd)
- [Fastlane Documentation](https://docs.fastlane.tools)
- [GitHub Actions for Mobile](https://docs.github.com/en/actions)
- [App Store Connect API](https://developer.apple.com/documentation/appstoreconnectapi)
- [Google Play Console API](https://developers.google.com/android-publisher)

---

**Generated by Flutter CI/CD Bootstrap** • Update this file as needed for your project
`;
}

module.exports = { generateSetupGuide };