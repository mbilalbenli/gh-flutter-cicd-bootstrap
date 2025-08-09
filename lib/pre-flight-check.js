const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

async function preFlightCheck() {
  const errors = [];
  
  // Check if we're in a Flutter project
  if (!await fs.pathExists('pubspec.yaml')) {
    errors.push('Not a Flutter project (pubspec.yaml not found)');
  }
  
  // Check for android and ios directories
  const hasAndroid = await fs.pathExists('android');
  const hasiOS = await fs.pathExists('ios');
  
  if (!hasAndroid && !hasiOS) {
    errors.push('Neither android/ nor ios/ directories found');
  }

  // Check git status
  try {
    const gitStatus = execSync('git status --porcelain', { encoding: 'utf8' });
    if (gitStatus.trim().length > 0) {
      console.warn('⚠️  Warning: You have uncommitted changes. Consider committing them first.');
    }
  } catch (error) {
    console.warn('⚠️  Warning: Not a git repository or git not available');
  }

  // Check if required directories would conflict
  const potentialConflicts = [
    '.github/workflows/mobile-ci.yml',
    'fastlane/Fastfile', 
    'fastlane/Appfile',
    'fastlane/Matchfile',
    '.githooks/pre-commit'
  ];

  const existingFiles = [];
  for (const file of potentialConflicts) {
    if (await fs.pathExists(file)) {
      existingFiles.push(file);
    }
  }

  if (existingFiles.length > 0) {
    console.warn('⚠️  Warning: The following files will be overwritten:');
    existingFiles.forEach(file => console.warn(`    ${file}`));
  }

  // Check Flutter installation
  try {
    execSync('flutter --version', { stdio: 'pipe' });
  } catch (error) {
    errors.push('Flutter CLI not found. Please install Flutter first.');
  }

  // Check GitHub CLI (helpful but not required)
  try {
    execSync('gh --version', { stdio: 'pipe' });
  } catch (error) {
    console.warn('⚠️  Warning: GitHub CLI not found. You\'ll need to set up secrets manually.');
  }

  if (errors.length > 0) {
    throw new Error(errors.join('\n'));
  }

  return {
    hasAndroid,
    hasiOS,
    hasConflicts: existingFiles.length > 0,
    conflictingFiles: existingFiles
  };
}

module.exports = { preFlightCheck };