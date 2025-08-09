const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

async function copyFiles(config) {
  const templateDir = path.join(__dirname, '..', 'templates');
  
  // Ensure template directory exists
  if (!await fs.pathExists(templateDir)) {
    throw new Error('Template directory not found. This indicates a corrupted installation.');
  }

  // Create directories if they don't exist
  await fs.ensureDir('.github/workflows');
  await fs.ensureDir('.github/actions');
  await fs.ensureDir('fastlane');
  await fs.ensureDir('.githooks');

  console.log('  📄 Copying GitHub Actions workflow...');
  await copyWorkflowFiles(templateDir, config);

  console.log('  🚀 Copying GitHub Actions...');
  await copyActionFiles(templateDir, config);

  console.log('  📱 Copying Fastlane configuration...');
  await copyFastlaneFiles(templateDir, config);

  console.log('  🪝 Copying git hooks...');
  await copyGitHooks(templateDir, config);

  if (config.includeAndroid) {
    console.log('  🤖 Copying Android templates...');
    await copyAndroidTemplates(templateDir, config);
  }

  console.log('  ✅ All files copied successfully');
}

async function copyWorkflowFiles(templateDir, config) {
  const workflowSource = path.join(templateDir, 'github', 'workflows', 'mobile-ci.yml');
  const workflowDest = '.github/workflows/mobile-ci.yml';
  
  if (await fs.pathExists(workflowSource)) {
    await fs.copy(workflowSource, workflowDest, { overwrite: true });
  } else {
    console.warn('⚠️  Warning: Workflow template not found, copying from current project...');
    // Fallback: copy from our current working project
    const fallbackSource = path.join(process.cwd(), '.github', 'workflows', 'mobile-ci.yml');
    if (await fs.pathExists(fallbackSource)) {
      await fs.copy(fallbackSource, workflowDest, { overwrite: true });
    }
  }
}

async function copyActionFiles(templateDir, config) {
  const actionsSource = path.join(templateDir, 'github', 'actions');
  const actionsDest = '.github/actions';

  if (await fs.pathExists(actionsSource)) {
    await fs.copy(actionsSource, actionsDest, { overwrite: true });
  } else {
    console.warn('⚠️  Warning: Actions templates not found, copying from current project...');
    // Fallback: copy from our current working project  
    const fallbackSource = path.join(process.cwd(), '.github', 'actions');
    if (await fs.pathExists(fallbackSource)) {
      await fs.copy(fallbackSource, actionsDest, { overwrite: true });
    }
  }
}

async function copyFastlaneFiles(templateDir, config) {
  const fastlaneFiles = ['Fastfile', 'Appfile', 'Matchfile'];
  
  for (const file of fastlaneFiles) {
    const source = path.join(templateDir, 'fastlane', file);
    const dest = path.join('fastlane', file);
    
    if (await fs.pathExists(source)) {
      await fs.copy(source, dest, { overwrite: true });
    } else {
      console.warn(`⚠️  Warning: ${file} template not found, copying from current project...`);
      // Fallback: copy from our current working project
      const fallbackSource = path.join(process.cwd(), 'fastlane', file);
      if (await fs.pathExists(fallbackSource)) {
        await fs.copy(fallbackSource, dest, { overwrite: true });
      }
    }
  }
}

async function copyGitHooks(templateDir, config) {
  const hookSource = path.join(templateDir, 'githooks', 'pre-commit');
  const hookDest = '.githooks/pre-commit';
  
  if (await fs.pathExists(hookSource)) {
    await fs.copy(hookSource, hookDest, { overwrite: true });
    await fs.chmod(hookDest, '755'); // Make executable
  } else {
    console.warn('⚠️  Warning: Git hook template not found, copying from current project...');
    // Fallback: copy from our current working project
    const fallbackSource = path.join(process.cwd(), '.githooks', 'pre-commit');
    if (await fs.pathExists(fallbackSource)) {
      await fs.copy(fallbackSource, hookDest, { overwrite: true });
      await fs.chmod(hookDest, '755'); // Make executable
    }
  }
}

async function copyAndroidTemplates(templateDir, config) {
  // Copy Android template files
  const androidTemplates = ['key.properties.example'];
  
  await fs.ensureDir('android');
  
  for (const file of androidTemplates) {
    const source = path.join(templateDir, 'android', file);
    const dest = path.join('android', file);
    
    if (await fs.pathExists(source)) {
      await fs.copy(source, dest, { overwrite: true });
    } else {
      console.warn(`⚠️  Warning: ${file} template not found, copying from current project...`);
      // Fallback: copy from our current working project
      const fallbackSource = path.join(process.cwd(), 'android', file);
      if (await fs.pathExists(fallbackSource)) {
        await fs.copy(fallbackSource, dest, { overwrite: true });
      }
    }
  }
}

module.exports = { copyFiles };