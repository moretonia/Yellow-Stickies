const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Expo config plugin to disable Folly coroutines
 * Fixes 'folly/coro/Coroutine.h' file not found error
 * Uses two methods for maximum compatibility:
 * 1. Modifies Podfile to add build flags
 * 2. Directly modifies Portability.h to disable coroutines
 */
const withDisableFollyCoroutines = (config) => {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const projectRoot = config.modRequest.platformProjectRoot;
      
      // Method 1: Modify Podfile to add build flags
      const podfilePath = path.join(projectRoot, 'Podfile');
      if (fs.existsSync(podfilePath)) {
        let podfileContent = fs.readFileSync(podfilePath, 'utf-8');
        
        if (!podfileContent.includes('FOLLY_CFG_NO_COROUTINES')) {
          console.log('🔧 Applying Folly coroutine fix to Podfile...');

          // Check if post_install exists
          if (podfileContent.includes('post_install do |installer|')) {
            // Find the existing post_install block and add our code
            const lines = podfileContent.split('\n');
            let inPostInstall = false;
            let postInstallEndIndex = -1;
            let indent = '  ';

            for (let i = 0; i < lines.length; i++) {
              if (lines[i].includes('post_install do |installer|')) {
                inPostInstall = true;
                const match = lines[i].match(/^(\s*)/);
                indent = match ? match[1] + '  ' : '  ';
              }
              if (inPostInstall && lines[i].trim() === 'end') {
                postInstallEndIndex = i;
                break;
              }
            }

            if (postInstallEndIndex > 0) {
              const fixCode = [
                `${indent}# Fix: Disable Folly coroutines (method 1: build flags)`,
                `${indent}installer.pods_project.targets.each do |target|`,
                `${indent}  target.build_configurations.each do |config|`,
                `${indent}    flags = config.build_settings['OTHER_CPLUSPLUSFLAGS'] || ''`,
                `${indent}    unless flags.to_s.include?('FOLLY_CFG_NO_COROUTINES')`,
                `${indent}      config.build_settings['OTHER_CPLUSPLUSFLAGS'] = flags + ' -DFOLLY_CFG_NO_COROUTINES=1'`,
                `${indent}    end`,
                `${indent}  end`,
                `${indent}end`,
                ``,
                `${indent}# Fix: Disable Folly coroutines (method 2: modify Portability.h)`,
                `${indent}Dir.glob(File.join(installer.sandbox.root, 'RCT-Folly/folly/Portability.h')) do |file|`,
                `${indent}  if File.exist?(file)`,
                `${indent}    system("chmod +w #{file}")`,
                `${indent}    contents = File.read(file)`,
                `${indent}    modified = contents.gsub(/#define FOLLY_HAS_COROUTINES 1/, '#define FOLLY_HAS_COROUTINES 0')`,
                `${indent}    File.write(file, modified)`,
                `${indent}  end`,
                `${indent}end`
              ];
              
              lines.splice(postInstallEndIndex, 0, ...fixCode);
              podfileContent = lines.join('\n');
            }
          } else {
            // Add new post_install block
            const postInstallBlock = `

# Fix: Disable Folly coroutines to prevent 'folly/coro/Coroutine.h' not found error
post_install do |installer|
  # Method 1: Add build flags
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |config|
      flags = config.build_settings['OTHER_CPLUSPLUSFLAGS'] || ''
      unless flags.to_s.include?('FOLLY_CFG_NO_COROUTINES')
        config.build_settings['OTHER_CPLUSPLUSFLAGS'] = flags + ' -DFOLLY_CFG_NO_COROUTINES=1'
      end
    end
  end
  
  # Method 2: Directly modify Portability.h
  Dir.glob(File.join(installer.sandbox.root, 'RCT-Folly/folly/Portability.h')) do |file|
    if File.exist?(file)
      system("chmod +w #{file}")
      contents = File.read(file)
      modified = contents.gsub(/#define FOLLY_HAS_COROUTINES 1/, '#define FOLLY_HAS_COROUTINES 0')
      File.write(file, modified)
    end
  end
end
`;
            podfileContent = podfileContent.trim() + postInstallBlock;
          }

          fs.writeFileSync(podfilePath, podfileContent);
          console.log('✅ Folly coroutine fix applied to Podfile');
        }
      }

      return config;
    },
  ]);
};

module.exports = withDisableFollyCoroutines;
