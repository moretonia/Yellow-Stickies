# Setup Instructions

## Required: Upgrade Node.js to version 18 or higher

Your current Node.js version (v16.14.0) is too old. Expo CLI requires Node.js 18+.

### Option 1: Using nvm (Recommended)

1. **Install nvm** (if not already installed):
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   ```

2. **Restart your terminal** or run:
   ```bash
   source ~/.zshrc
   ```

3. **Install and use Node.js 18**:
   ```bash
   nvm install 18
   nvm use 18
   nvm alias default 18  # Set as default
   ```

4. **Verify installation**:
   ```bash
   node --version  # Should show v18.x.x or higher
   ```

### Option 2: Download from nodejs.org

1. Visit https://nodejs.org/
2. Download and install Node.js 18 LTS or higher
3. Restart your terminal

## After upgrading Node.js

1. **Reinstall dependencies** (optional but recommended):
   ```bash
   rm -rf node_modules
   bun install
   ```

2. **Start the app**:
   ```bash
   bun run start-web    # For web browser
   bun run start        # For mobile (press 'i' for iOS or 'a' for Android)
   bun run start:ios    # Direct iOS Simulator
   bun run start:android # Direct Android Emulator
   ```



